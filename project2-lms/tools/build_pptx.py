"""Build one PowerPoint (.pptx) per group topic from content/topic-XX.js.

Usage:  python tools/build_pptx.py      (needs: pip install python-pptx, and Node.js)
Output: pptx/Group-XX-<Title>.pptx  (with speaker notes)

Each deck contains:
  * a title slide (real title placeholder) with "Presented by: Dustin Jay D. Hizon"
    and a "BSIT 3-3 · System Integration and Architecture (SIA)" line,
  * the topic slides (real title placeholders, real bulleted paragraphs with a
    hanging indent, optional example/code box sized to its content),
  * a native-shape diagram slide (inserted after slide 3), defined as data in
    DIAGRAMS below and rendered generically,
  * a closing "References" slide built from the topic's `references` array.
"""
import json
import math
import os
import re
import subprocess

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE_DASH_STYLE
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ACCENT = RGBColor(0x25, 0x63, 0xEB)
ACCENT_LIGHT = RGBColor(0xEF, 0xF6, 0xFF)
ACCENT_MID = RGBColor(0xBF, 0xDB, 0xFE)
TEXT = RGBColor(0x11, 0x18, 0x27)
MUTED = RGBColor(0x6B, 0x72, 0x80)
BORDER = RGBColor(0xE5, 0xE7, 0xEB)
CODE_BG = RGBColor(0xF8, 0xFA, 0xFC)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

SLIDE_W, SLIDE_H = 13.333, 7.5
CONTENT_TOP = 1.55          # inches: top of body text / code box
CONTENT_BOTTOM = 6.85       # inches: keep clear of the footer at 7.0in
DIAGRAM_AFTER = 3           # diagram slide goes after this original slide

# --------------------------------------------------------------------------
# Diagram specs (inches, relative coordinates; each diagram is auto-centered).
# box:   id -> dict(label, x, y, w, h, style)   style: box | accent | note | text | group | node
# arrow: dict(a=from_id, b=to_id, label, lo=(dx, dy) label offset, off=perpendicular
#             offset for parallel arrows, both=True for two-way, dash=True)
# --------------------------------------------------------------------------
DIAGRAMS = {
    1: {
        "title": "Diagram: Systems Connected Through an Integration Layer",
        "caption": "Each system connects once to the integration layer instead of to every other system.",
        "boxes": {
            "hub": dict(label="Integration Layer\n(APIs / middleware)", x=4.2, y=2.0, w=3.4, h=1.2, style="accent"),
            "sis": dict(label="Student Information\nSystem", x=0, y=0, w=2.8, h=1.0),
            "lms": dict(label="Learning Management\nSystem", x=9.0, y=0, w=2.8, h=1.0),
            "fin": dict(label="Finance / Cashier", x=0, y=4.2, w=2.8, h=1.0),
            "hr": dict(label="HR / Payroll", x=9.0, y=4.2, w=2.8, h=1.0),
        },
        "arrows": [
            dict(a="sis", b="hub", label="student records", both=True),
            dict(a="lms", b="hub", label="enrollments", both=True),
            dict(a="hub", b="fin", label="assessed fees", both=True),
            dict(a="hr", b="hub", label="faculty data", both=True),
        ],
    },
    2: {
        "title": "Diagram: Layered Architecture",
        "caption": "Each layer only calls the layer directly below it (separation of concerns).",
        "boxes": {
            "user": dict(label="User /\nBrowser", x=0, y=0, w=2.0, h=0.9, style="note"),
            "pres": dict(label="Presentation layer  (UI, web pages, controllers)", x=3.2, y=0, w=7.0, h=0.9, style="accent"),
            "biz": dict(label="Business layer  (services, rules, validation)", x=3.2, y=1.4, w=7.0, h=0.9),
            "data": dict(label="Data access layer  (repositories, ORM)", x=3.2, y=2.8, w=7.0, h=0.9),
            "db": dict(label="Database  (MySQL / PostgreSQL)", x=3.2, y=4.2, w=7.0, h=0.9, style="note"),
        },
        "arrows": [
            dict(a="user", b="pres", label="request", lo=(0, -0.3)),
            dict(a="pres", b="biz", label="calls", lo=(0.55, 0)),
            dict(a="biz", b="data", label="calls", lo=(0.55, 0)),
            dict(a="data", b="db", label="SQL", lo=(0.5, 0)),
        ],
    },
    3: {
        "title": "Diagram: Model-View-Controller (MVC)",
        "caption": "The controller handles input, the model holds data and rules, the view renders output.",
        "boxes": {
            "model": dict(label="Model\n(data + business rules)", x=4.4, y=0, w=3.0, h=1.0, style="accent"),
            "view": dict(label="View\n(HTML template / UI)", x=0.8, y=3.0, w=3.0, h=1.0),
            "ctrl": dict(label="Controller\n(handles requests)", x=8.0, y=3.0, w=3.0, h=1.0),
            "user": dict(label="User", x=4.9, y=4.3, w=2.0, h=0.8, style="note"),
        },
        "arrows": [
            dict(a="user", b="ctrl", label="1. input (click, form)", lo=(0.55, 0.35)),
            dict(a="ctrl", b="model", label="2. update / query", lo=(0.9, 0)),
            dict(a="model", b="view", label="3. data for display", lo=(-0.9, 0)),
            dict(a="view", b="user", label="4. rendered page", lo=(-0.5, 0.35)),
        ],
    },
    4: {
        "title": "Diagram: UML Deployment View with Components",
        "caption": "3-D boxes are nodes (devices / servers); the boxes inside them are deployed components.",
        "boxes": {
            "n1": dict(label="«device» Student Laptop", x=0, y=0.6, w=3.2, h=3.0, style="node"),
            "n2": dict(label="«server» Web Server", x=4.2, y=0, w=3.8, h=4.4, style="node"),
            "n3": dict(label="«server» Database Server", x=9.0, y=0.6, w=3.2, h=3.0, style="node"),
            "browser": dict(label="«component»\nWeb Browser", x=0.3, y=1.9, w=2.4, h=1.0),
            "app": dict(label="«component»\nEnrollment Web App", x=4.5, y=1.3, w=3.0, h=1.0),
            "api": dict(label="«component»\nREST API", x=4.5, y=3.0, w=3.0, h=1.0),
            "db": dict(label="«component»\nMySQL", x=9.3, y=1.9, w=2.4, h=1.0),
        },
        "arrows": [
            dict(a="browser", b="app", label="HTTPS", lo=(0, -0.3)),
            dict(a="app", b="api", label="uses", lo=(0.45, 0), dash=True),
            dict(a="api", b="db", label="TCP 3306", lo=(0.1, 0.35)),
        ],
    },
    5: {
        "title": "Diagram: Enterprise Hub via Middleware / ESB",
        "caption": "Hub-and-spoke: 5 systems need 5 connections to the bus instead of 10 point-to-point links.",
        "boxes": {
            "esb": dict(label="Middleware / ESB\n(routing, transformation)", x=4.0, y=2.1, w=3.8, h=1.1, style="accent"),
            "erp": dict(label="ERP\n(finance, inventory)", x=0, y=0, w=2.8, h=1.0),
            "crm": dict(label="CRM\n(customers, sales)", x=9.0, y=0, w=2.8, h=1.0),
            "pos": dict(label="E-commerce / POS", x=4.5, y=0, w=2.8, h=0.9),
            "hris": dict(label="HRIS\n(employees, payroll)", x=0, y=4.2, w=2.8, h=1.0),
            "leg": dict(label="Legacy system\n(file adapter)", x=9.0, y=4.2, w=2.8, h=1.0),
        },
        "arrows": [
            dict(a="erp", b="esb", label="orders, invoices", both=True),
            dict(a="crm", b="esb", label="customers", both=True),
            dict(a="pos", b="esb", label="sales", both=True, lo=(0.55, 0)),
            dict(a="hris", b="esb", label="employees", both=True),
            dict(a="leg", b="esb", label="nightly file", both=True),
        ],
    },
    6: {
        "title": "Diagram: REST Request / Response Flow",
        "caption": "The client never touches the database: the API validates, queries and returns JSON.",
        "boxes": {
            "client": dict(label="Client\n(web / mobile app)", x=0, y=0.5, w=2.6, h=1.3),
            "api": dict(label="REST API\n/api/students", x=4.6, y=0.5, w=2.6, h=1.3, style="accent"),
            "db": dict(label="Database", x=9.2, y=0.5, w=2.6, h=1.3),
            "note": dict(label="GET = read    POST = create    PUT / PATCH = update    DELETE = remove\n"
                               "Status codes: 200 OK · 201 Created · 400 Bad Request · 401 Unauthorized · 404 Not Found",
                         x=0.6, y=3.3, w=10.6, h=1.2, style="note"),
        },
        "arrows": [
            dict(a="client", b="api", label="GET /students/101", off=-0.3, lo=(0, -0.33)),
            dict(a="api", b="client", label="200 OK + JSON", off=-0.3, lo=(0, -0.33)),
            dict(a="api", b="db", label="SELECT ...", off=-0.3, lo=(0, -0.33)),
            dict(a="db", b="api", label="row", off=-0.3, lo=(0, -0.33)),
        ],
    },
    7: {
        "title": "Diagram: SOAP vs. REST Side by Side",
        "caption": "SOAP: one endpoint, operation named in an XML envelope. REST: resources addressed by URL + HTTP verbs.",
        "boxes": {
            "gs": dict(label="SOAP web service", x=0, y=0, w=5.7, h=4.6, style="group"),
            "gr": dict(label="REST API", x=6.3, y=0, w=5.7, h=4.6, style="group"),
            "sc": dict(label="Client", x=0.3, y=0.9, w=1.8, h=0.9),
            "ss": dict(label="StudentService\n(WSDL contract)", x=3.4, y=0.9, w=2.0, h=0.9, style="accent"),
            "sn": dict(label="POST /StudentService\n<soap:Envelope>\n  <getStudent id=\"101\"/>\n</soap:Envelope>\nXML only · WS-Security",
                       x=0.3, y=2.3, w=5.1, h=2.0, style="note"),
            "rc": dict(label="Client", x=6.6, y=0.9, w=1.8, h=0.9),
            "rs": dict(label="Resource\n/students/101", x=9.7, y=0.9, w=2.0, h=0.9, style="accent"),
            "rn": dict(label="GET /students/101\nAccept: application/json\n200 OK {\"id\":101}\nJSON or XML · stateless · cacheable",
                       x=6.6, y=2.3, w=5.1, h=2.0, style="note"),
        },
        "arrows": [
            dict(a="sc", b="ss", label="SOAP XML", lo=(0, -0.32), both=True),
            dict(a="rc", b="rs", label="GET · JSON", lo=(0, -0.32), both=True),
        ],
    },
    8: {
        "title": "Diagram: Publish / Subscribe Through a Message Broker",
        "caption": "Asynchronous: the producer publishes once and continues; each consumer reads at its own pace.",
        "boxes": {
            "prod": dict(label="Producer\n(Enrollment service)", x=0, y=1.8, w=2.6, h=1.1),
            "brk": dict(label="Message broker (RabbitMQ / Kafka)", x=3.6, y=0.8, w=4.4, h=3.1, style="group"),
            "topic": dict(label="Topic / exchange\nstudent.enrolled", x=3.9, y=1.8, w=3.8, h=1.1, style="accent"),
            "c1": dict(label="Billing service", x=9.2, y=0.3, w=2.6, h=0.9),
            "c2": dict(label="LMS account service", x=9.2, y=1.9, w=2.6, h=0.9),
            "c3": dict(label="Email notifier", x=9.2, y=3.5, w=2.6, h=0.9),
        },
        "arrows": [
            dict(a="prod", b="topic", label="publish", lo=(0, -0.3)),
            dict(a="topic", b="c1", label="deliver", lo=(0, -0.25)),
            dict(a="topic", b="c2", label="deliver", lo=(0, -0.3)),
            dict(a="topic", b="c3", label="deliver", lo=(0, 0.25)),
        ],
    },
    9: {
        "title": "Diagram: ETL Pipeline into a Data Warehouse",
        "caption": "Extract from many sources, transform (clean, map, de-duplicate), then load for reporting.",
        "boxes": {
            "s1": dict(label="SIS (MySQL)", x=0, y=0.2, w=2.2, h=0.8, style="note"),
            "s2": dict(label="Finance (CSV)", x=0, y=1.5, w=2.2, h=0.8, style="note"),
            "s3": dict(label="LMS (REST API)", x=0, y=2.8, w=2.2, h=0.8, style="note"),
            "e": dict(label="Extract", x=3.0, y=1.4, w=1.7, h=1.0),
            "t": dict(label="Transform\n(clean, map)", x=5.4, y=1.4, w=1.9, h=1.0, style="accent"),
            "l": dict(label="Load", x=8.0, y=1.4, w=1.6, h=1.0),
            "w": dict(label="Data\nwarehouse", x=10.3, y=1.4, w=1.8, h=1.0),
            "r": dict(label="Reports / dashboards", x=9.6, y=3.6, w=2.5, h=0.8, style="note"),
        },
        "arrows": [
            dict(a="s1", b="e"), dict(a="s2", b="e"), dict(a="s3", b="e"),
            dict(a="e", b="t", label="raw rows", lo=(0, -0.62)),
            dict(a="t", b="l", label="clean rows", lo=(0, -0.62)),
            dict(a="l", b="w", label="insert", lo=(0, -0.62)),
            dict(a="w", b="r", label="query", lo=(0.5, 0)),
        ],
    },
    10: {
        "title": "Diagram: Hybrid On-Premises + Cloud Integration",
        "caption": "You manage less as you move up the cloud stack: IaaS → PaaS → SaaS.",
        "boxes": {
            "op": dict(label="On-premises (campus data center)", x=0, y=0, w=4.2, h=4.6, style="group"),
            "db": dict(label="Legacy SIS database", x=0.3, y=1.0, w=3.6, h=1.0),
            "ad": dict(label="Active Directory\n(identity)", x=0.3, y=2.9, w=3.6, h=1.0),
            "gw": dict(label="VPN /\nintegration\ngateway", x=4.75, y=1.65, w=1.7, h=1.4, style="accent"),
            "cl": dict(label="Public cloud", x=7.0, y=0, w=5.0, h=4.6, style="group"),
            "saas": dict(label="SaaS: Google Workspace, Microsoft 365", x=7.3, y=0.7, w=4.4, h=1.0),
            "paas": dict(label="PaaS: App Engine, Azure App Service", x=7.3, y=1.85, w=4.4, h=1.0),
            "iaas": dict(label="IaaS: virtual machines, storage", x=7.3, y=3.0, w=4.4, h=1.0),
        },
        "arrows": [
            dict(a="db", b="gw", label="sync", both=True, lo=(0, -0.28), fill=True),
            dict(a="ad", b="gw", label="SSO", both=True, lo=(0, 0.3), fill=True),
            dict(a="gw", b="paas", label="HTTPS", both=True, lo=(0, -0.28)),
        ],
    },
    11: {
        "title": "Diagram: API Gateway, Microservices and Service Registry",
        "caption": "Clients call one gateway; services register themselves and each owns its own database.",
        "boxes": {
            "web": dict(label="Web app", x=0, y=0.6, w=1.9, h=0.8, style="note"),
            "mob": dict(label="Mobile app", x=0, y=2.4, w=1.9, h=0.8, style="note"),
            "gw": dict(label="API Gateway\n(routing, auth,\nrate limiting)", x=2.8, y=1.1, w=2.3, h=1.6, style="accent"),
            "s1": dict(label="Student service", x=6.2, y=0, w=2.5, h=0.8),
            "s2": dict(label="Enrollment service", x=6.2, y=1.5, w=2.5, h=0.8),
            "s3": dict(label="Payment service", x=6.2, y=3.0, w=2.5, h=0.8),
            "d1": dict(label="Student DB", x=9.9, y=0, w=1.9, h=0.8, style="note"),
            "d2": dict(label="Enrollment DB", x=9.9, y=1.5, w=1.9, h=0.8, style="note"),
            "d3": dict(label="Payment DB", x=9.9, y=3.0, w=1.9, h=0.8, style="note"),
            "reg": dict(label="Service registry (Consul / Eureka)", x=2.3, y=4.3, w=4.0, h=0.8),
        },
        "arrows": [
            dict(a="web", b="gw"), dict(a="mob", b="gw"),
            dict(a="gw", b="s1"), dict(a="gw", b="s2"), dict(a="gw", b="s3"),
            dict(a="s1", b="d1"), dict(a="s2", b="d2"), dict(a="s3", b="d3"),
            dict(a="s3", b="reg", label="register", lo=(0.75, -0.05), dash=True),
            dict(a="gw", b="reg", label="lookup", lo=(-0.45, 0), dash=True),
        ],
    },
    12: {
        "title": "Diagram: Token-Based Authentication (OAuth 2.0 + JWT)",
        "caption": "The API never sees the password: it only verifies the token's signature, expiry and scope.",
        "boxes": {
            "client": dict(label="Client app", x=0, y=1.9, w=2.4, h=1.1),
            "auth": dict(label="Authorization server\n(issues tokens)", x=4.6, y=0, w=3.2, h=1.1, style="accent"),
            "api": dict(label="Resource API", x=4.6, y=3.8, w=3.2, h=1.1),
            "chk": dict(label="Verify JWT:\nsignature · exp · scope", x=9.2, y=3.8, w=2.8, h=1.1, style="note"),
        },
        "arrows": [
            dict(a="client", b="auth", label="1. log in (credentials)", off=-0.18, lo=(-0.9, -0.15)),
            dict(a="auth", b="client", label="2. access token (JWT)", off=-0.18, lo=(1.05, 0.25)),
            dict(a="client", b="api", label="3. request + Bearer token", off=-0.18, lo=(1.1, -0.2)),
            dict(a="api", b="client", label="4. 200 data / 401", off=-0.18, lo=(-0.75, 0.25)),
            dict(a="api", b="chk", label="check", lo=(0, -0.3)),
        ],
    },
    13: {
        "title": "Diagram: The Testing Pyramid",
        "caption": "Write many fast unit tests, fewer integration and system tests, and only a few end-to-end tests.",
        "boxes": {
            "e2e": dict(label="End-to-end (UI)", x=3.4, y=0, w=2.8, h=0.9, style="accent"),
            "sys": dict(label="System tests", x=2.4, y=1.1, w=4.8, h=0.9),
            "int": dict(label="Integration / API tests", x=1.4, y=2.2, w=6.8, h=0.9),
            "unit": dict(label="Unit tests", x=0.4, y=3.3, w=8.8, h=0.9),
            "few": dict(label="Few · slow · costly", x=9.9, y=0.05, w=2.3, h=0.8, style="text"),
            "many": dict(label="Many · fast · cheap", x=9.9, y=3.35, w=2.3, h=0.8, style="text"),
        },
        "arrows": [
            dict(a="many", b="few", label="more realistic,\nbut slower"),
        ],
    },
    14: {
        "title": "Diagram: CI/CD Pipeline",
        "caption": "Every push is built and tested automatically; a failure stops the pipeline and notifies the team.",
        "boxes": {
            "ci": dict(label="Continuous Integration", x=-0.15, y=0.3, w=7.15, h=2.1, style="group"),
            "cd": dict(label="Continuous Delivery / Deployment", x=7.25, y=0.3, w=4.75, h=2.1, style="group"),
            "code": dict(label="Code\n(git push)", x=0.1, y=1.0, w=1.9, h=1.0),
            "build": dict(label="Build", x=2.6, y=1.0, w=1.8, h=1.0),
            "test": dict(label="Automated\ntests", x=5.0, y=1.0, w=1.8, h=1.0, style="accent"),
            "pkg": dict(label="Package\n(Docker image)", x=7.45, y=1.0, w=2.0, h=1.0),
            "dep": dict(label="Deploy\n(staging → prod)", x=10.0, y=1.0, w=1.85, h=1.0),
            "fb": dict(label="Feedback: failed build or test notifies the developer", x=0.1, y=3.4, w=6.7, h=0.9, style="note"),
        },
        "arrows": [
            dict(a="code", b="build"), dict(a="build", b="test"),
            dict(a="test", b="pkg"),
            dict(a="pkg", b="dep"),
            dict(a="test", b="fb", label="fail", lo=(0.35, 0)),
        ],
    },
    15: {
        "title": "Diagram: Load Balancer, App Servers, Cache and Database",
        "caption": "Scale out by adding servers behind the load balancer; the cache absorbs repeated reads.",
        "boxes": {
            "users": dict(label="Users", x=0, y=1.9, w=1.8, h=1.0, style="note"),
            "lb": dict(label="Load\nbalancer", x=2.7, y=1.9, w=2.0, h=1.0, style="accent"),
            "a1": dict(label="App server 1", x=5.9, y=0.3, w=2.2, h=0.9),
            "a2": dict(label="App server 2", x=5.9, y=1.95, w=2.2, h=0.9),
            "a3": dict(label="App server 3", x=5.9, y=3.6, w=2.2, h=0.9),
            "cache": dict(label="Cache (Redis)", x=9.5, y=0.8, w=2.4, h=0.9),
            "db": dict(label="Database\n(primary + replica)", x=9.5, y=3.0, w=2.4, h=1.0),
        },
        "arrows": [
            dict(a="users", b="lb", label="HTTPS", lo=(0, -0.3)),
            dict(a="lb", b="a1"), dict(a="lb", b="a2"), dict(a="lb", b="a3"),
            dict(a="a1", b="cache"), dict(a="a2", b="cache"), dict(a="a3", b="cache"),
            dict(a="cache", b="db", label="on a miss", lo=(0.6, 0)),
        ],
    },
    16: {
        "title": "Diagram: Integration Project Lifecycle",
        "caption": "Panel feedback during the defense feeds back into the design for the final revision.",
        "boxes": {
            "p": dict(label="1. Proposal\n(problem, scope)", x=0, y=0.3, w=2.9, h=1.1),
            "d": dict(label="2. Design\n(architecture, APIs)", x=4.45, y=0.3, w=2.9, h=1.1),
            "b": dict(label="3. Build\n(integrate systems)", x=8.9, y=0.3, w=2.9, h=1.1),
            "t": dict(label="4. Test\n(unit, API, end-to-end)", x=8.9, y=3.3, w=2.9, h=1.1),
            "def": dict(label="5. Present & defend\n(demo, Q&A)", x=4.45, y=3.3, w=2.9, h=1.1, style="accent"),
            "ev": dict(label="Evaluation\n(rubric score)", x=0, y=3.3, w=2.9, h=1.1, style="note"),
        },
        "arrows": [
            dict(a="p", b="d", label="approved", lo=(0, -0.3)),
            dict(a="d", b="b", label="design doc", lo=(0, -0.3)),
            dict(a="b", b="t", label="working build", lo=(0.85, 0)),
            dict(a="t", b="def", label="test report", lo=(0, -0.3)),
            dict(a="def", b="ev"),
            dict(a="def", b="d", label="revise from feedback", lo=(1.15, 0), dash=True),
        ],
    },
}


def load_topics():
    js = ("global.window={};const fs=require('fs'),p=require('path');"
          f"const d=p.join({json.dumps(ROOT)},'content');"
          "fs.readdirSync(d).filter(f=>/^topic-\\d+\\.js$/.test(f)).sort().forEach(f=>require(p.join(d,f)));"
          "process.stdout.write(JSON.stringify(window.TOPICS));")
    out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout
    return sorted(json.loads(out), key=lambda t: t["id"])


# ---------------------------------------------------------------- helpers ---
def bar(slide):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(0.18), Inches(SLIDE_H))
    s.fill.solid(); s.fill.fore_color.rgb = ACCENT; s.line.fill.background()
    s.shadow.inherit = False


def style_run(p, size, bold=False, color=TEXT, font="Calibri", italic=False):
    for r in p.runs:
        r.font.size = Pt(size); r.font.bold = bold; r.font.italic = italic
        r.font.color.rgb = color; r.font.name = font


def textbox(slide, x, y, w, h, text, size, bold=False, color=TEXT, align=PP_ALIGN.LEFT,
            anchor=MSO_ANCHOR.TOP, italic=False):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = anchor
    for i, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line; p.alignment = align
        style_run(p, size, bold, color, italic=italic)
    return tb


def set_bullet(p, size, char="•", indent_in=0.32):
    """Real bullet: a:buChar with a hanging indent (marL / negative indent)."""
    pPr = p._p.get_or_add_pPr()
    pPr.set("marL", str(Inches(indent_in)))
    pPr.set("indent", str(-Inches(indent_in)))
    for tag in ("a:buNone", "a:buChar", "a:buAutoNum", "a:buFont", "a:buClr", "a:buSzPct"):
        for el in pPr.findall(qn(tag)):
            pPr.remove(el)
    clr = pPr.makeelement(qn("a:buClr"), {})
    srgb = clr.makeelement(qn("a:srgbClr"), {"val": "2563EB"}); clr.append(srgb)
    font = pPr.makeelement(qn("a:buFont"), {"typeface": "Arial"})
    bu = pPr.makeelement(qn("a:buChar"), {"char": char})
    for el in (clr, font, bu):
        pPr.append(el)


def set_hanging(p, indent_in=0.45):
    """Hanging indent with no bullet (APA-style reference list)."""
    pPr = p._p.get_or_add_pPr()
    pPr.set("marL", str(Inches(indent_in)))
    pPr.set("indent", str(-Inches(indent_in)))
    pPr.append(pPr.makeelement(qn("a:buNone"), {}))


def est_rows(text, width_in, size, char_em=0.5):
    """Estimate wrapped rows for proportional text (Calibri/Carlito avg ~0.5em)."""
    per_line = max(8, int(width_in * 72 / (size * char_em)))
    rows = 0
    for para in text.split("\n"):
        words, cur, r = para.split(" "), 0, 1
        for wd in words:
            L = len(wd) + (1 if cur else 0)
            if cur + L > per_line and cur:
                r += 1; cur = len(wd)
            else:
                cur += L
        rows += r
    return rows


def set_title(slide, text, x, y, w, h, size, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    t = slide.shapes.title
    t.left, t.top, t.width, t.height = Inches(x), Inches(y), Inches(w), Inches(h)
    tf = t.text_frame
    tf.text = text; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = Inches(0.05)
    for p in tf.paragraphs:
        p.alignment = align
        style_run(p, size, True, TEXT)
    return t


def slide_title(slide, text):
    size = 32
    while size > 24 and est_rows(text, 11.9, size, 0.52) > 1:
        size -= 2
    set_title(slide, text, 0.65, 0.4, 12.0, 0.95, size, anchor=MSO_ANCHOR.MIDDLE)


def footer(slide, t, n, total):
    textbox(slide, 0.6, SLIDE_H - 0.5, 12.0, 0.4,
            f"Topic {t['id']} · {t['title']}    {n}/{total}", 11, color=MUTED)


# ---------------------------------------------------------- slide types ---
def title_slide(prs, t, s):
    sl = prs.slides.add_slide(prs.slide_layouts[5])   # Title Only
    bar(sl)
    textbox(sl, 0.9, 1.2, 11.5, 0.5, f"TOPIC {t['id']} · SYSTEM INTEGRATION & ARCHITECTURE (SIA)", 14, True, ACCENT)
    size = 44 if est_rows(s["title"], 11.5, 44, 0.52) <= 1 else 38
    set_title(sl, s["title"], 0.85, 1.7, 11.6, 1.5, size, anchor=MSO_ANCHOR.MIDDLE)
    subs = s.get("bullets", [])
    ssize = 20 if len(subs) <= 3 else 18
    rows = sum(est_rows(b, 11.3, ssize) for b in subs)
    lh = ssize * 1.2 / 72 + 4 / 72
    sub = textbox(sl, 0.9, 3.3, 11.5, max(0.5, rows * lh + 0.1), "\n".join(subs), ssize, color=MUTED)
    for p in sub.text_frame.paragraphs:
        p.space_after = Pt(4)
    y = max(4.75, 3.3 + rows * lh + 0.3)
    line = sl.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(0.9), Inches(y), Inches(5.4), Inches(y))
    line.line.color.rgb = BORDER; line.line.width = Pt(1.25)
    textbox(sl, 0.9, y + 0.2, 11.5, 0.5, "Presented by: Dustin Jay D. Hizon", 20, True, TEXT)
    textbox(sl, 0.9, y + 0.75, 11.5, 0.5, "BSIT 3-3 · System Integration and Architecture (SIA)", 18, color=MUTED)
    textbox(sl, 0.9, y + 1.2, 11.5, 0.5, "Group 6 SIA: Hizon · Falame · Esmiller · Manzano · Panes", 16, color=MUTED)
    return sl


CODE_START = re.compile(r"^(GET|POST|PUT|PATCH|DELETE|HEAD|curl|SELECT|INSERT|UPDATE|HTTP/|\$|docker|git|kubectl)\b")


def is_prose(example):
    """Single-line sentence-like examples render in Calibri italic; code stays monospace."""
    if "\n" in example or len(example) <= 55:
        return False
    if CODE_START.match(example) or re.search(r"[{}<>=$|\\]|\(\)|  ", example):
        return False
    tokens = example.split()
    words = [w for w in tokens if re.fullmatch(r"[A-Za-z][a-z'’,.:;!?-]*", w)]
    return len(words) >= 0.6 * len(tokens)


def code_box(sl, example, x, y, w, max_h):
    """Rounded example box sized from a conservative wrap estimate.

    Monospace (Consolas, rendered as DejaVu Sans Mono by LibreOffice) is ~0.6em wide.
    The font shrinks from 14pt down to 10pt until the wrapped text fits max_h.
    Single-line prose examples use Calibri instead of a code font."""
    lines = example.split("\n")
    prose = is_prose(example)
    margin = 0.18
    inner_w = w - 2 * margin - 0.04
    fits = []   # (size, rows, needed height) for every size that fits
    for size in ((18, 17, 16, 15, 14) if prose else (14, 13, 12, 11, 10)):
        if prose:
            rows = est_rows(example, inner_w, size, 0.52)
            line_h = size * 1.22
        else:
            per_line = max(10, int(inner_w * 72 / (size * 0.6)))
            rows = sum(max(1, math.ceil(len(l.rstrip()) / per_line)) for l in lines)
            line_h = size * 1.2
        need = 2 * margin + 0.1 + rows * line_h / 72
        if need <= max_h:
            fits.append((size, rows, need))
    if not fits:            # last resort: smallest size, box capped at max_h
        fits.append((size, rows, need))
    # prefer the largest size whose code lines do not wrap (>= 11pt), else the largest that fits
    nowrap = [f for f in fits if not prose and f[1] == len(lines) and f[0] >= 11]
    size, rows, need = (nowrap or fits)[0]
    height = min(max_h, need + 0.15)
    box = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(height))
    box.fill.solid(); box.fill.fore_color.rgb = CODE_BG
    box.line.color.rgb = BORDER; box.adjustments[0] = 0.05
    box.shadow.inherit = False
    tf = box.text_frame; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Inches(margin)
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line; p.alignment = PP_ALIGN.LEFT
        p.line_spacing = 1.0
        style_run(p, size, color=TEXT, font="Calibri" if prose else "Consolas", italic=prose)
    return box


def content_slide(prs, t, s):
    sl = prs.slides.add_slide(prs.slide_layouts[5])
    bar(sl)
    slide_title(sl, s["title"])
    has_ex = bool(s.get("example"))
    # wide code (long lines) gets a wider box and a narrower bullet column
    wide = has_ex and max(len(l.rstrip()) for l in s["example"].split("\n")) > 40
    w = (5.75 if wide else 6.55) if has_ex else 11.8
    bullets = s.get("bullets", [])
    avail = CONTENT_BOTTOM - CONTENT_TOP
    size = 20 if has_ex else 22
    while size > 14:
        gap = size * 0.45
        need = sum(est_rows(b, w - 0.45, size) * size * 1.2 + gap for b in bullets) / 72
        if need <= avail - 0.1:
            break
        size -= 1
    tb = sl.shapes.add_textbox(Inches(0.7), Inches(CONTENT_TOP), Inches(w), Inches(avail))
    tf = tb.text_frame; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
    for i, b in enumerate(bullets):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = b
        p.space_after = Pt(round(size * 0.45))
        set_bullet(p, size)
        style_run(p, size, color=TEXT)
    if has_ex:
        if wide:
            code_box(sl, s["example"], 6.7, CONTENT_TOP, 6.15, avail)
        else:
            code_box(sl, s["example"], 7.55, CONTENT_TOP, 5.3, avail)
    return sl


def _center(b):
    return b["x"] + b["w"] / 2, b["y"] + b["h"] / 2


def _edge_point(b, tx, ty):
    """Point where the ray from box centre toward (tx, ty) leaves the box."""
    cx, cy = _center(b)
    dx, dy = tx - cx, ty - cy
    if dx == 0 and dy == 0:
        return cx, cy
    sx = (b["w"] / 2) / abs(dx) if dx else float("inf")
    sy = (b["h"] / 2) / abs(dy) if dy else float("inf")
    k = min(sx, sy)
    return cx + dx * k, cy + dy * k


def _arrowheads(conn, head_end=True, head_start=False):
    ln = conn.line._get_or_add_ln()
    for tag, on in (("a:headEnd", head_start), ("a:tailEnd", head_end)):
        if on:
            ln.append(ln.makeelement(qn(tag), {"type": "triangle", "w": "med", "len": "med"}))


def diagram_slide(prs, t, spec):
    sl = prs.slides.add_slide(prs.slide_layouts[5])
    bar(sl)
    slide_title(sl, spec["title"])
    boxes = {k: dict(v) for k, v in spec["boxes"].items()}
    # auto-centre the diagram in the area between the title and the caption
    minx = min(b["x"] for b in boxes.values()); maxx = max(b["x"] + b["w"] for b in boxes.values())
    miny = min(b["y"] for b in boxes.values()); maxy = max(b["y"] + b["h"] for b in boxes.values())
    area_x0, area_x1, area_y0, area_y1 = 0.6, SLIDE_W - 0.4, 1.55, 6.35
    # shrink geometry (not fonts) if the diagram is larger than the area
    k = min(1.0, (area_x1 - area_x0) / (maxx - minx), (area_y1 - area_y0) / (maxy - miny))
    ox = area_x0 + (area_x1 - area_x0 - (maxx - minx) * k) / 2
    oy = area_y0 + (area_y1 - area_y0 - (maxy - miny) * k) / 2
    for b in boxes.values():
        b["x"] = ox + (b["x"] - minx) * k; b["y"] = oy + (b["y"] - miny) * k
        b["w"] *= k; b["h"] *= k

    def add_box(b):
        st = b.get("style", "box")
        if st == "group":
            shp = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(b["x"]), Inches(b["y"]), Inches(b["w"]), Inches(b["h"]))
            shp.adjustments[0] = 0.04
            shp.fill.background(); shp.line.color.rgb = MUTED; shp.line.width = Pt(1.25)
            shp.line.dash_style = MSO_LINE_DASH_STYLE.DASH; shp.shadow.inherit = False
            textbox(sl, b["x"] + 0.15, b["y"] + 0.08, b["w"] - 0.3, 0.4, b["label"], 13, True, MUTED)
            return
        if st == "node":
            shp = sl.shapes.add_shape(MSO_SHAPE.CUBE, Inches(b["x"]), Inches(b["y"]), Inches(b["w"]), Inches(b["h"]))
            shp.adjustments[0] = 0.08
            shp.fill.solid(); shp.fill.fore_color.rgb = CODE_BG
            shp.line.color.rgb = MUTED; shp.line.width = Pt(1.25); shp.shadow.inherit = False
            d = 0.08 * min(b["w"], b["h"])
            textbox(sl, b["x"] + 0.12, b["y"] + d + 0.08, b["w"] - d - 0.24, 0.4, b["label"], 13, True, TEXT)
            return
        if st == "text":
            textbox(sl, b["x"], b["y"], b["w"], b["h"], b["label"], 14, True, MUTED,
                    align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
            return
        shp = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(b["x"]), Inches(b["y"]), Inches(b["w"]), Inches(b["h"]))
        shp.adjustments[0] = 0.12; shp.shadow.inherit = False
        fill, line, color, size, font = ACCENT_LIGHT, ACCENT, TEXT, 14, "Calibri"
        if st == "accent":
            fill, line, color = ACCENT, ACCENT, WHITE
        elif st == "note":
            fill, line, color, size = CODE_BG, BORDER, TEXT, 13
            if "<" in b["label"] or "{" in b["label"]:
                font = "Consolas"; size = 12
        shp.fill.solid(); shp.fill.fore_color.rgb = fill
        shp.line.color.rgb = line; shp.line.width = Pt(1.25)
        tf = shp.text_frame; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.margin_left = tf.margin_right = Inches(0.08); tf.margin_top = tf.margin_bottom = Inches(0.04)
        for i, line_txt in enumerate(b["label"].split("\n")):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.text = line_txt
            p.alignment = PP_ALIGN.LEFT if font == "Consolas" else PP_ALIGN.CENTER
            style_run(p, size, bold=(st == "accent" or (i == 0 and font != "Consolas")), color=color, font=font)

    order = sorted(boxes.values(), key=lambda b: {"group": 0, "node": 0}.get(b.get("style", "box"), 1))
    for b in order:
        add_box(b)

    labels = []
    for a in spec.get("arrows", []):
        A, B = boxes[a["a"]], boxes[a["b"]]
        (ax, ay), (bx, by) = _center(A), _center(B)
        off = a.get("off", 0)
        if off:   # shift both centres perpendicular to the line (parallel arrows)
            L = math.hypot(bx - ax, by - ay)
            nx, ny = -(by - ay) / L * off, (bx - ax) / L * off
            ax, ay, bx, by = ax + nx, ay + ny, bx + nx, by + ny
            A2 = dict(A, x=A["x"] + nx, y=A["y"] + ny); B2 = dict(B, x=B["x"] + nx, y=B["y"] + ny)
        else:
            A2, B2 = A, B
        x1, y1 = _edge_point(A2, bx, by)
        x2, y2 = _edge_point(B2, ax, ay)
        # small gap so arrowheads do not sit on the box outline
        L = math.hypot(x2 - x1, y2 - y1) or 1
        g = 0.06
        x1, y1 = x1 + (x2 - x1) / L * g, y1 + (y2 - y1) / L * g
        x2, y2 = x2 - (x2 - x1) / L * g, y2 - (y2 - y1) / L * g
        conn = sl.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
        conn.line.color.rgb = MUTED if a.get("dash") else TEXT
        conn.line.width = Pt(1.75)
        if a.get("dash"):
            conn.line.dash_style = MSO_LINE_DASH_STYLE.DASH
        _arrowheads(conn, True, a.get("both", False))
        if a.get("label"):
            dx, dy = a.get("lo", (0, 0))
            fill = a.get("fill", (dx, dy) == (0, 0))   # white backing only when sitting on the line
            labels.append(((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, a["label"], fill))
    for mx, my, text, fill in labels:   # labels last so they sit on top of the lines
        rows = text.count("\n") + 1
        wid = max(len(l) for l in text.split("\n")) * 12 * 0.52 / 72 + 0.3
        hgt = rows * 12 * 1.25 / 72 + 0.1
        tb = textbox(sl, mx - wid / 2, my - hgt / 2, wid, hgt, text, 12, False, TEXT,
                     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        if fill:
            tb.fill.solid(); tb.fill.fore_color.rgb = WHITE
        tf = tb.text_frame
        tf.margin_left = tf.margin_right = Inches(0.04); tf.margin_top = tf.margin_bottom = Inches(0.02)
    textbox(sl, 0.7, 6.45, 12.0, 0.45, spec["caption"], 14, False, MUTED, align=PP_ALIGN.CENTER, italic=True)
    sl.notes_slide.notes_text_frame.text = (
        "Walk through the diagram from left to right (or top to bottom). " + spec["caption"] +
        " Ask the class to point out where data enters, where it is transformed, and what happens if one box fails.")
    return sl


def references_slide(prs, t):
    sl = prs.slides.add_slide(prs.slide_layouts[5])
    bar(sl)
    slide_title(sl, "References")
    refs = t.get("references", [])
    w, avail = 11.8, CONTENT_BOTTOM - CONTENT_TOP
    size = 18
    while size > 12:
        need = sum(est_rows(r, w - 0.6, size) * size * 1.2 + size * 0.6 for r in refs) / 72
        if need <= avail - 0.1:
            break
        size -= 1
    tb = sl.shapes.add_textbox(Inches(0.7), Inches(CONTENT_TOP), Inches(w), Inches(avail))
    tf = tb.text_frame; tf.word_wrap = True; tf.auto_size = MSO_AUTO_SIZE.NONE
    for i, r in enumerate(refs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = r; p.space_after = Pt(round(size * 0.6))
        set_hanging(p)
        style_run(p, size, color=TEXT)
    sl.notes_slide.notes_text_frame.text = (
        "These are the main sources for this topic. Encourage students to read at least one of them "
        "and to cite sources in APA style in their own reports and presentations.")
    return sl


def build(t):
    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(SLIDE_W), Inches(SLIDE_H)
    plan = []
    for n, s in enumerate(t["slides"], 1):
        plan.append(("content", s))
        if n == DIAGRAM_AFTER and t["id"] in DIAGRAMS:
            plan.append(("diagram", DIAGRAMS[t["id"]]))
    if t.get("references"):
        plan.append(("refs", None))
    total = len(plan)
    for n, (kind, s) in enumerate(plan, 1):
        if kind == "diagram":
            sl = diagram_slide(prs, t, s)
        elif kind == "refs":
            sl = references_slide(prs, t)
        elif n == 1:
            sl = title_slide(prs, t, s)
            notes = s.get("notes", "")
            if s.get("example"):
                notes = (notes + "\n\nOpening example: " + s["example"]).strip()
            if notes:
                sl.notes_slide.notes_text_frame.text = notes
        else:
            sl = content_slide(prs, t, s)
            if s.get("notes"):
                sl.notes_slide.notes_text_frame.text = s["notes"]
        footer(sl, t, n, total)
    name = re.sub(r"[^A-Za-z0-9]+", "-", t["title"]).strip("-")
    path = os.path.join(ROOT, "pptx", f"Group-{t['id']:02d}-{name}.pptx")
    prs.save(path)
    return path, total


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "pptx"), exist_ok=True)
    for t in load_topics():
        path, total = build(t)
        print("built", os.path.relpath(path, ROOT), f"({total} slides)")
