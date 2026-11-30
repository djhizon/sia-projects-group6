"""STEP 3 - Email the QR code ticket to the participant.

* If EMAIL_PROVIDER=graph, the email is sent through Microsoft Graph using the
  student's simple-auth skill setup (see graph_mailer.py). If Graph fails, the
  SMTP path below is tried next (when configured).
* If SMTP_USER / SMTP_PASSWORD are set (e.g. a Gmail account + App Password),
  the email is really sent through SMTP.
* Every email is ALSO saved to the ./outbox folder (.eml + .html preview) so
  you can demo/verify delivery even without internet or credentials.
"""
import base64
import os
import smtplib
from datetime import datetime
from email.message import EmailMessage
from html import escape

import graph_mailer


def build_html(cfg, p, cid_src):
    e = lambda s: escape(str(s or ""))
    return f"""<!doctype html><html><body style="margin:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#111">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e5e5e5;border-radius:12px">
<tr><td style="padding:28px 32px 8px">
  <p style="margin:0;font-size:13px;color:#666;letter-spacing:.08em;text-transform:uppercase">Registration confirmed</p>
  <h1 style="margin:6px 0 0;font-size:22px">{e(cfg['EVENT_NAME'])}</h1>
</td></tr>
<tr><td style="padding:8px 32px">
  <p style="font-size:15px;line-height:1.5">Hi {e(p['full_name'])},<br>Thank you for registering! Please present the QR code below at the registration desk on the event day.</p>
</td></tr>
<tr><td align="center" style="padding:8px 32px">
  <img src="{cid_src}" alt="QR ticket {e(p['ticket_code'])}" width="260" style="display:block;border:1px solid #eee;border-radius:8px">
</td></tr>
<tr><td style="padding:16px 32px">
  <table width="100%" style="font-size:14px;border-collapse:collapse">
    <tr><td style="padding:6px 0;color:#666;width:130px">Ticket No.</td><td style="padding:6px 0"><b>{e(p['ticket_code'])}</b></td></tr>
    <tr><td style="padding:6px 0;color:#666">Name</td><td style="padding:6px 0">{e(p['full_name'])}</td></tr>
    <tr><td style="padding:6px 0;color:#666">Organization</td><td style="padding:6px 0">{e(p['organization'])}</td></tr>
    <tr><td style="padding:6px 0;color:#666">Date</td><td style="padding:6px 0">{e(cfg['EVENT_DATE'])}</td></tr>
    <tr><td style="padding:6px 0;color:#666">Venue</td><td style="padding:6px 0">{e(cfg['EVENT_VENUE'])}</td></tr>
  </table>
</td></tr>
<tr><td style="padding:8px 32px 28px;font-size:12px;color:#888;line-height:1.5">
  This QR code is unique to you — please do not share it. The QR image is also attached to this email in case it does not display.
</td></tr>
</table></td></tr></table></body></html>"""


def build_message(cfg, p, qr_path):
    with open(qr_path, "rb") as fh:
        png = fh.read()
    msg = EmailMessage()
    msg["Subject"] = f"Your ticket: {cfg['EVENT_NAME']} ({p['ticket_code']})"
    msg["From"] = cfg["MAIL_FROM"]
    msg["To"] = p["email"]
    msg.set_content(
        f"Hi {p['full_name']},\n\nYou are registered for {cfg['EVENT_NAME']}.\n"
        f"Ticket No.: {p['ticket_code']}\nDate: {cfg['EVENT_DATE']}\nVenue: {cfg['EVENT_VENUE']}\n\n"
        "Please present the attached QR code at the registration desk.\n")
    msg.add_alternative(build_html(cfg, p, "cid:qrticket"), subtype="html")
    attach_name = f"{p['ticket_code']}.png"
    # embed QR inline (Content-ID) so it shows inside the email body
    msg.get_payload()[1].add_related(png, maintype="image", subtype="png", cid="<qrticket>",
                                     filename=attach_name)
    # and as a normal attachment as a fallback
    msg.add_attachment(png, maintype="image", subtype="png", filename=attach_name)
    return msg, png


def save_to_outbox(cfg, p, msg, png):
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    base = os.path.join(cfg["OUTBOX_FOLDER"], f"{stamp}_{p['ticket_code']}")
    with open(base + ".eml", "wb") as fh:
        fh.write(bytes(msg))
    data_uri = "data:image/png;base64," + base64.b64encode(png).decode()
    header = (f"<div style='font-family:monospace;font-size:12px;padding:10px;background:#fffbe6;"
              f"border-bottom:1px solid #eee'>To: {escape(p['email'])}<br>Subject: {escape(msg['Subject'])}</div>")
    with open(base + ".html", "w", encoding="utf-8") as fh:
        fh.write(header + build_html(cfg, p, data_uri))
    return base


def graph_enabled(cfg):
    return (cfg.get("EMAIL_PROVIDER") or "").lower() == "graph"


def smtp_enabled(cfg):
    return bool(cfg.get("SMTP_USER") and cfg.get("SMTP_PASSWORD"))


def describe_mode(cfg):
    """Short label for the dashboard, e.g. 'Microsoft Graph (no-reply@...)'."""
    parts = []
    if graph_enabled(cfg):
        try:
            parts.append("Microsoft Graph (" + graph_mailer.load_settings(cfg)["GRAPH_SENDER"] + ")")
        except ValueError as exc:
            parts.append("Microsoft Graph - NOT READY: " + str(exc))
    if smtp_enabled(cfg):
        parts.append("SMTP (" + cfg["SMTP_USER"] + ")")
    return " -> fallback ".join(parts) if parts else "Local outbox (no email sender configured)"


def send_ticket(cfg, p, qr_path):
    """Returns (status, error). status: 'sent' | 'saved' | 'failed'.

    Order: Microsoft Graph (if EMAIL_PROVIDER=graph) -> SMTP (if configured).
    A copy always goes to the outbox folder."""
    graph = None
    errors = []
    if graph_enabled(cfg):
        try:
            graph = graph_mailer.load_settings(cfg)
        except ValueError as exc:
            errors.append(str(exc))
    if graph:
        cfg = {**cfg, "MAIL_FROM": graph["GRAPH_SENDER"]}
    msg, png = build_message(cfg, p, qr_path)
    save_to_outbox(cfg, p, msg, png)
    if graph:
        try:
            graph_mailer.send_mail(graph, p["email"], msg["Subject"],
                                   build_html(cfg, p, "cid:qrticket"), None, png,
                                   f"{p['ticket_code']}.png")
            return "sent", None
        except Exception as exc:  # fall through to SMTP
            errors.append("Graph: " + str(exc)[:200])
    if smtp_enabled(cfg):
        try:
            with smtplib.SMTP(cfg["SMTP_HOST"], cfg["SMTP_PORT"], timeout=8) as s:
                s.starttls()
                s.login(cfg["SMTP_USER"], cfg["SMTP_PASSWORD"])
                s.send_message(msg)
            return "sent", None
        except Exception as exc:  # keep the registration even if email fails
            errors.append("SMTP: " + str(exc)[:200])
    if errors:
        return "failed", "; ".join(errors)[:300]
    return "saved", None
