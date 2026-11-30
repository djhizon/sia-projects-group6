"""
Seminar Registration System
---------------------------
Step 1  Registration form (frontend)          -> GET/POST /
Step 2  Database + QR code generation         -> SQLite + qrcode library
Step 3  Automated email delivery (QR ticket)  -> SMTP (Gmail) or local outbox
Step 4  On-site check-in scanner              -> /checkin (camera / USB scanner)

Run:  python app.py            (http://127.0.0.1:8000)
      python app.py --https    (HTTPS on your LAN so phones can use the camera)
      python app.py --reset    (delete ALL registrations, QR images and outbox emails)
"""
import csv
import io
import os
import re
import secrets
import socket
import sqlite3
import sys
import tempfile
import uuid
from datetime import datetime
from functools import wraps

from flask import (Flask, Response, abort, flash, g, jsonify, redirect,
                   render_template, request, send_from_directory, session,
                   url_for)

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:  # dotenv is optional
    pass

import email_service
import turnstile
import qr_service

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# Vercel's disk is read-only except /tmp, so the live site keeps its data there
# (temporary: it can be cleared when Vercel restarts the app).
RUNTIME_DIR = "/tmp/seminar" if os.getenv("VERCEL") else BASE_DIR

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")
# Accepts PH mobile (09XXXXXXXXX / +639XXXXXXXXX) or any 7-15 digit number
PHONE_RE = re.compile(r"^\+?[0-9][0-9\s\-()]{6,18}$")


def create_app(test_config=None):
    app = Flask(__name__, instance_path=os.path.join(BASE_DIR, "instance"))
    def env(name, default=""):
        # "or default" so that a blank line in .env (e.g. "MAIL_FROM=") uses the default
        return os.getenv(name) or default

    app.config.update(
        SECRET_KEY=env("SECRET_KEY") or secrets.token_hex(32),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        DATABASE=env("DATABASE_PATH", os.path.join(RUNTIME_DIR, "instance", "seminar.db")),
        # QR images are kept out of static/ and named <random token>.png
        QR_FOLDER=env("QR_FOLDER", os.path.join(RUNTIME_DIR, "instance", "qrcodes")),
        OUTBOX_FOLDER=env("OUTBOX_FOLDER", os.path.join(RUNTIME_DIR, "outbox")),
        ADMIN_PASSWORD=env("ADMIN_PASSWORD", "admin123"),
        EVENT_NAME=env("EVENT_NAME", "System Integration & Architecture Seminar 2026"),
        EVENT_DATE=env("EVENT_DATE", "December 12, 2026 - 8:00 AM to 5:00 PM"),
        EVENT_VENUE=env("EVENT_VENUE", "University Auditorium, Main Campus"),
        EVENT_CAPACITY=int(env("EVENT_CAPACITY") or 300),
        SMTP_HOST=env("SMTP_HOST", "smtp.gmail.com"),
        SMTP_PORT=int(env("SMTP_PORT") or 587),
        SMTP_USER=env("SMTP_USER"),
        SMTP_PASSWORD=env("SMTP_PASSWORD"),
        MAIL_FROM=env("MAIL_FROM") or env("SMTP_USER") or "seminar@example.com",
        # Microsoft Graph via the simple-auth skill (see graph_mailer.py)
        EMAIL_PROVIDER=env("EMAIL_PROVIDER", "smtp").lower(),
        GRAPH_CONFIG_DIR=env("GRAPH_CONFIG_DIR", "~/.config/simple-auth"),
        GRAPH_SENDER=env("GRAPH_SENDER"),
        # For hosting (Vercel): the same Graph settings as environment variables
        GRAPH_TENANT_ID=env("GRAPH_TENANT_ID"),
        GRAPH_CLIENT_ID=env("GRAPH_CLIENT_ID"),
        GRAPH_CERT_THUMBPRINT=env("GRAPH_CERT_THUMBPRINT"),
        GRAPH_PRIVATE_KEY_B64=env("GRAPH_PRIVATE_KEY_B64"),
        # Cloudflare Turnstile bot check on the registration form (live site)
        TURNSTILE_SITE_KEY=env("TURNSTILE_SITE_KEY"),
        TURNSTILE_SECRET_KEY=env("TURNSTILE_SECRET_KEY"),
        TESTING=False,
    )
    if test_config:
        app.config.update(test_config)

    os.makedirs(os.path.dirname(app.config["DATABASE"]), exist_ok=True)
    os.makedirs(app.config["QR_FOLDER"], exist_ok=True)
    os.makedirs(app.config["OUTBOX_FOLDER"], exist_ok=True)

    # ------------------------------------------------------------------ DB
    def get_db():
        if "db" not in g:
            g.db = sqlite3.connect(app.config["DATABASE"])
            g.db.row_factory = sqlite3.Row
        return g.db

    @app.teardown_appcontext
    def close_db(_exc):
        db = g.pop("db", None)
        if db is not None:
            db.close()

    def init_db():
        db = sqlite3.connect(app.config["DATABASE"])
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS participants (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_code   TEXT UNIQUE NOT NULL,
                token         TEXT UNIQUE NOT NULL,
                full_name     TEXT NOT NULL,
                email         TEXT UNIQUE NOT NULL,
                organization  TEXT NOT NULL,
                contact       TEXT NOT NULL,
                position      TEXT,
                qr_file       TEXT,
                email_status  TEXT DEFAULT 'pending',
                email_error   TEXT,
                registered_at TEXT NOT NULL,
                checked_in    INTEGER DEFAULT 0,
                checked_in_at TEXT
            );
            """
        )
        db.commit()
        db.close()

    init_db()
    app.get_db = get_db

    # --------------------------------------------------------------- helpers
    def admin_required(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            if not session.get("is_admin"):
                if request.path.startswith("/api/"):
                    return jsonify(ok=False, status="unauthorized",
                                   message="Please log in as staff."), 401
                return redirect(url_for("admin_login", next=request.path))
            return view(*args, **kwargs)
        return wrapped

    def now():
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    def check_csrf():
        """Reject admin POSTs that don't carry the token issued at login."""
        sent = request.form.get("csrf") or ""
        expected = session.get("csrf") or ""
        if not expected or not secrets.compare_digest(sent, expected):
            abort(400, "Invalid or missing form token. Please reload the page and try again.")

    def ensure_qr(p):
        """Return the participant's QR file name, (re)creating it if needed.
        Older rows used <ticket_code>.png under static/; those are regenerated as
        <token>.png in QR_FOLDER the first time they are needed."""
        expected = f"{p['token']}.png"
        path = os.path.join(app.config["QR_FOLDER"], expected)
        if p["qr_file"] != expected or not os.path.isfile(path):
            qr_service.generate_qr(p["token"], p["ticket_code"], app.config["QR_FOLDER"])
            db = get_db()
            db.execute("UPDATE participants SET qr_file=? WHERE id=?", (expected, p["id"]))
            db.commit()
        return expected

    def stats():
        db = get_db()
        row = db.execute(
            """SELECT COUNT(*) total,
                      COALESCE(SUM(checked_in),0) checked,
                      COALESCE(SUM(email_status='sent'),0) sent,
                      COALESCE(SUM(email_status='saved'),0) saved,
                      COALESCE(SUM(email_status='failed'),0) failed
               FROM participants"""
        ).fetchone()
        return dict(row)

    def deliver_ticket(p):
        """Generate the email for participant p and record the status."""
        qr_path = os.path.join(app.config["QR_FOLDER"], ensure_qr(p))
        status, error = email_service.send_ticket(app.config, dict(p), qr_path)
        get_db().execute(
            "UPDATE participants SET email_status=?, email_error=? WHERE id=?",
            (status, error, p["id"]),
        )
        get_db().commit()
        return status, error

    @app.context_processor
    def inject_event():
        return dict(event=dict(name=app.config["EVENT_NAME"],
                               date=app.config["EVENT_DATE"],
                               venue=app.config["EVENT_VENUE"]),
                    is_admin=session.get("is_admin", False),
                    turnstile_site_key=app.config["TURNSTILE_SITE_KEY"] if app.config["TURNSTILE_SECRET_KEY"] else "",
                    csrf_token=session.get("csrf", ""))

    # ------------------------------------------------- STEP 1: registration
    @app.route("/", methods=["GET", "POST"])
    def register():
        form = {k: "" for k in ("full_name", "email", "organization", "contact", "position")}
        errors = {}
        if request.method == "POST":
            form = {k: (request.form.get(k) or "").strip() for k in form}
            form["email"] = form["email"].lower()
            if len(form["full_name"]) < 2:
                errors["full_name"] = "Please enter your full name."
            if not EMAIL_RE.match(form["email"]):
                errors["email"] = "Please enter a valid email address."
            if not form["organization"]:
                errors["organization"] = "Please enter your school, company or organization."
            digits = re.sub(r"\D", "", form["contact"])
            if not PHONE_RE.match(form["contact"]) or not 7 <= len(digits) <= 15:
                errors["contact"] = "Please enter a valid contact number (e.g. 09171234567)."
            if not request.form.get("consent"):
                errors["consent"] = "Please agree to the data privacy notice to continue."

            db = get_db()
            if not errors and db.execute(
                    "SELECT 1 FROM participants WHERE email=?", (form["email"],)).fetchone():
                errors["email"] = ("This email is already registered. "
                                   "Check your inbox for your ticket or contact the organizers.")
            if not errors and stats()["total"] >= app.config["EVENT_CAPACITY"]:
                errors["form"] = "Sorry, registration is full."
            if not errors and app.config["TURNSTILE_SECRET_KEY"]:
                ip = (request.headers.get("X-Forwarded-For") or request.remote_addr or "").split(",")[0].strip()
                if not turnstile.verify(app.config["TURNSTILE_SECRET_KEY"],
                                        request.form.get("cf-turnstile-response", ""), ip):
                    errors["form"] = "Please complete the \"I'm not a robot\" check, then register again."

            if not errors:
                # ------------------------------ STEP 2: DB row + unique QR
                token = uuid.uuid4().hex
                try:
                    cur = db.execute(
                        """INSERT INTO participants
                           (ticket_code, token, full_name, email, organization, contact,
                            position, registered_at)
                           VALUES (?,?,?,?,?,?,?,?)""",
                        ("TMP-" + token, token, form["full_name"], form["email"],
                         form["organization"], form["contact"], form["position"], now()),
                    )
                except sqlite3.IntegrityError:
                    # two submissions with the same email at the same moment
                    db.rollback()
                    errors["email"] = ("This email is already registered. "
                                       "Check your inbox for your ticket or contact the organizers.")
                    return render_template("register.html", form=form, errors=errors)
                pid = cur.lastrowid
                ticket_code = f"SEM-{datetime.now():%Y}-{pid:04d}"
                qr_file = qr_service.generate_qr(token, ticket_code, app.config["QR_FOLDER"])
                db.execute("UPDATE participants SET ticket_code=?, qr_file=? WHERE id=?",
                           (ticket_code, qr_file, pid))
                db.commit()
                p = db.execute("SELECT * FROM participants WHERE id=?", (pid,)).fetchone()
                # ------------------------------ STEP 3: email the ticket
                deliver_ticket(p)
                return redirect(url_for("ticket", token=token, new=1))
        return render_template("register.html", form=form, errors=errors)

    @app.route("/ticket/<token>")
    def ticket(token):
        p = get_db().execute("SELECT * FROM participants WHERE token=?", (token,)).fetchone()
        if not p:
            abort(404)
        if ensure_qr(p) != p["qr_file"]:
            p = get_db().execute("SELECT * FROM participants WHERE id=?", (p["id"],)).fetchone()
        return render_template("ticket.html", p=p, new=request.args.get("new"))

    @app.route("/qr/<path:filename>")
    def qr_image(filename):
        return send_from_directory(app.config["QR_FOLDER"], filename)

    # -------------------------------------------------- STEP 4: check-in
    @app.route("/checkin")
    @admin_required
    def checkin():
        return render_template("checkin.html", s=stats())

    @app.route("/api/checkin", methods=["POST"])
    @admin_required
    def api_checkin():
        data = request.get_json(silent=True) or {}  # JSON only (no cross-site form posts)
        if not isinstance(data, dict):
            data = {}
        code = str(data.get("code") or "").strip()
        # QR content is "SEMREG:<token>"; also accept raw token or ticket code
        if code.upper().startswith("SEMREG:"):
            code = code.split(":", 1)[1]
        db = get_db()
        p = db.execute("SELECT * FROM participants WHERE token=? OR UPPER(ticket_code)=UPPER(?)",
                       (code, code)).fetchone()
        if not p:
            return jsonify(ok=False, status="invalid",
                           message="Ticket not found. This QR code is not registered."), 404
        info = dict(name=p["full_name"], organization=p["organization"],
                    ticket_code=p["ticket_code"], email=p["email"])
        if p["checked_in"]:
            return jsonify(ok=False, status="duplicate",
                           message=f"Already checked in at {p['checked_in_at']}.",
                           checked_in_at=p["checked_in_at"], participant=info, stats=stats())
        ts = now()
        db.execute("UPDATE participants SET checked_in=1, checked_in_at=? WHERE id=?", (ts, p["id"]))
        db.commit()
        return jsonify(ok=True, status="checked_in", message="Checked In",
                       checked_in_at=ts, participant=info, stats=stats())

    @app.route("/api/recent")
    @admin_required
    def api_recent():
        rows = get_db().execute(
            """SELECT full_name, organization, ticket_code, checked_in_at FROM participants
               WHERE checked_in=1 ORDER BY checked_in_at DESC LIMIT 10""").fetchall()
        return jsonify(recent=[dict(r) for r in rows], stats=stats())

    # -------------------------------------------------------------- admin
    @app.route("/admin/login", methods=["GET", "POST"])
    def admin_login():
        error = None
        if request.method == "POST":
            if secrets.compare_digest(request.form.get("password") or "",
                                      app.config["ADMIN_PASSWORD"]):
                session.clear()
                session["is_admin"] = True
                session["csrf"] = secrets.token_urlsafe()
                return redirect(safe_next(request.args.get("next")))
            error = "Incorrect password."
        return render_template("admin_login.html", error=error)

    def safe_next(nxt):
        """Only allow redirects to a path on this site (blocks //evil.com, /\\evil.com)."""
        if nxt and nxt.startswith("/") and not nxt.startswith("//") and "\\" not in nxt:
            return nxt
        return url_for("admin")

    @app.route("/admin/logout", methods=["POST"])
    def admin_logout():
        check_csrf()
        session.clear()
        return redirect(url_for("register"))

    @app.route("/admin")
    @admin_required
    def admin():
        q = (request.args.get("q") or "").strip()
        f = request.args.get("filter", "all")
        sql = "SELECT * FROM participants WHERE 1=1"
        args = []
        if q:
            sql += " AND (full_name LIKE ? OR email LIKE ? OR organization LIKE ? OR ticket_code LIKE ?)"
            args += [f"%{q}%"] * 4
        if f == "checked":
            sql += " AND checked_in=1"
        elif f == "pending":
            sql += " AND checked_in=0"
        sql += " ORDER BY id DESC"
        rows = get_db().execute(sql, args).fetchall()
        mode = email_service.describe_mode(app.config)
        return render_template("admin.html", rows=rows, s=stats(), q=q, f=f, mail_mode=mode,
                               capacity=app.config["EVENT_CAPACITY"])

    @app.route("/admin/participant/<int:pid>/<action>", methods=["POST"])
    @admin_required
    def admin_action(pid, action):
        check_csrf()
        db = get_db()
        p = db.execute("SELECT * FROM participants WHERE id=?", (pid,)).fetchone()
        if not p:
            abort(404)
        if action == "resend":
            status, err = deliver_ticket(p)
            flash(f"Ticket email for {p['full_name']}: {status}" + (f" ({err})" if err else ""),
                  "ok" if status != "failed" else "error")
        elif action == "checkin":
            db.execute("UPDATE participants SET checked_in=1, checked_in_at=? WHERE id=?", (now(), pid))
            flash(f"{p['full_name']} marked as Checked In.", "ok")
        elif action == "undo":
            db.execute("UPDATE participants SET checked_in=0, checked_in_at=NULL WHERE id=?", (pid,))
            flash(f"Check-in undone for {p['full_name']}.", "ok")
        elif action == "delete":
            db.execute("DELETE FROM participants WHERE id=?", (pid,))
            try:
                os.remove(os.path.join(app.config["QR_FOLDER"], os.path.basename(p["qr_file"])))
            except (OSError, TypeError):
                pass
            flash(f"Deleted registration of {p['full_name']}.", "ok")
        else:
            abort(400)
        db.commit()
        return redirect(request.referrer or url_for("admin"))

    @app.route("/admin/test-email", methods=["POST"])
    @admin_required
    def admin_test_email():
        """Send a sample ticket email to any address (to check the SMTP settings)."""
        check_csrf()
        addr = (request.form.get("email") or "").strip()
        if not EMAIL_RE.match(addr):
            flash("Please enter a valid email address for the test email.", "error")
            return redirect(url_for("admin"))
        token = uuid.uuid4().hex
        dummy = dict(full_name="Test Participant", email=addr, organization="Sample Organization",
                     ticket_code="TEST-" + token[:6].upper(), token=token)
        with tempfile.TemporaryDirectory() as tmp:
            qr_file = qr_service.generate_qr(token, dummy["ticket_code"], tmp)
            status, err = email_service.send_ticket(app.config, dummy, os.path.join(tmp, qr_file))
        if status == "sent":
            flash(f"Test email sent to {addr} via {email_service.describe_mode(app.config)}. "
                  "Check the inbox (and spam).", "ok")
        elif status == "saved":
            flash("No email sender is configured (EMAIL_PROVIDER=graph or SMTP_USER / SMTP_PASSWORD in .env), so the test "
                  "email was only saved to the Email Outbox.", "error")
        else:
            flash(f"Test email FAILED: {err}", "error")
        return redirect(url_for("admin"))

    @app.route("/admin/export.csv")
    @admin_required
    def export_csv():
        rows = get_db().execute("SELECT * FROM participants ORDER BY id").fetchall()
        buf = io.StringIO()
        w = csv.writer(buf)
        cols = ["ticket_code", "full_name", "email", "organization", "contact", "position",
                "registered_at", "email_status", "checked_in", "checked_in_at"]
        w.writerow(cols)
        for r in rows:
            w.writerow([r[c] for c in cols])
        return Response(buf.getvalue(), mimetype="text/csv",
                        headers={"Content-Disposition": "attachment; filename=participants.csv"})

    @app.route("/admin/outbox")
    @admin_required
    def outbox():
        files = sorted(os.listdir(app.config["OUTBOX_FOLDER"]), reverse=True)
        files = [f for f in files if f.endswith(".html")]
        return render_template("outbox.html", files=files)

    @app.route("/admin/outbox/<path:filename>")
    @admin_required
    def outbox_file(filename):
        return send_from_directory(app.config["OUTBOX_FOLDER"], filename)

    @app.errorhandler(400)
    def bad_request(e):
        return render_template("message.html", title="Bad request",
                               message=getattr(e, "description", "Bad request.")), 400

    @app.errorhandler(404)
    def not_found(_e):
        return render_template("message.html", title="Not found",
                               message="The page or ticket you are looking for does not exist."), 404

    return app


def reset_data(app):
    """Empty the participants table and delete generated QR images and outbox
    emails. Returns (participants, qr_files, outbox_files) removed."""
    db = sqlite3.connect(app.config["DATABASE"])
    n = db.execute("SELECT COUNT(*) FROM participants").fetchone()[0]
    db.execute("DELETE FROM participants")
    try:  # restart ticket numbers at SEM-YYYY-0001
        db.execute("DELETE FROM sqlite_sequence WHERE name='participants'")
    except sqlite3.OperationalError:
        pass
    db.commit()
    db.close()

    def wipe(folder, exts):
        count = 0
        if os.path.isdir(folder):
            for name in os.listdir(folder):
                if name.lower().endswith(exts):
                    os.remove(os.path.join(folder, name))
                    count += 1
        return count

    q = wipe(app.config["QR_FOLDER"], (".png",))
    o = wipe(app.config["OUTBOX_FOLDER"], (".eml", ".html"))
    return n, q, o


def lan_ip():
    """Best guess of this laptop's Wi-Fi/LAN address (no packets are sent)."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
        finally:
            s.close()
    except OSError:
        return None


app = create_app()

if __name__ == "__main__":
    if "--reset" in sys.argv:
        print("\n  This deletes ALL registrations, QR images and outbox emails:")
        print("    database : " + app.config["DATABASE"])
        print("    QR images: " + app.config["QR_FOLDER"])
        print("    outbox   : " + app.config["OUTBOX_FOLDER"])
        if "--yes" not in sys.argv:
            try:
                answer = input("  Type YES to confirm: ")
            except EOFError:
                answer = ""
            if answer.strip() != "YES":
                print("  Cancelled. Nothing was deleted.")
                sys.exit(1)
        n, q, o = reset_data(app)
        print(f"  Done. Removed {n} registrations, {q} QR images, {o} outbox files.")
        sys.exit(0)

    https = "--https" in sys.argv
    port = int(os.getenv("PORT") or 8000)
    scheme = "https" if https else "http"
    ip = lan_ip()
    print("\n  Seminar Registration System")
    print(f"  On this laptop : {scheme}://127.0.0.1:{port}/")
    if ip and not ip.startswith("127."):
        print(f"  Same Wi-Fi     : {scheme}://{ip}:{port}/   (phones / other laptops)")
    print("  Admin          : /admin    Check-in: /checkin")
    if app.config["ADMIN_PASSWORD"] == "admin123":
        print("  Admin password : admin123  (change ADMIN_PASSWORD in .env before the event)")
    print("  Press Ctrl+C to stop.\n")
    app.run(host="0.0.0.0", port=port, debug=False,
            ssl_context="adhoc" if https else None)
