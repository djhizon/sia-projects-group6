"""STEP 3 (real email) - send the ticket through Microsoft Graph.

This is a Python port of the mailer in the student's `simple-auth` Claude Code
skill (~/.claude/skills/simple-auth/assets/_shared/mailer.ts). It uses the same
Microsoft 365 app and certificate that the skill set up once on this Mac:

    ~/.config/simple-auth/graph.env     GRAPH_TENANT_ID, GRAPH_CLIENT_ID,
                                        GRAPH_CERT_THUMBPRINT, GRAPH_SENDER
    ~/.config/simple-auth/graph-key.pem certificate private key (never commit/share)

How it works (app-only "client credentials" sign-in, no password, no client secret):
  1. Sign a short JWT ("client assertion") with the certificate's private key.
  2. Trade it at login.microsoftonline.com for a Graph access token.
  3. POST /users/{sender}/sendMail with the HTML email and the QR image attached
     inline (contentId "qrticket"), so <img src="cid:qrticket"> shows in the body.

Only enabled when EMAIL_PROVIDER=graph in .env. The sender is fixed by config
(GRAPH_SENDER); a request can never choose who the email is sent as.
"""
import base64
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

import ssl

try:  # use certifi's CA list when available (pyenv/python.org Pythons may lack one)
    import certifi
    _SSL = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    _SSL = ssl.create_default_context()

GRAPH_URL = "https://graph.microsoft.com/v1.0"
TIMEOUT = 10
_token_cache = {}


def _read_env_file(path):
    values = {}
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    values[k.strip()] = v.strip()
    return values


def load_settings(cfg):
    """Merge ~/.config/simple-auth/graph.env with any GRAPH_* values in app config.
    Returns a dict, or raises ValueError naming what is missing."""
    folder = os.path.expanduser(cfg.get("GRAPH_CONFIG_DIR") or "~/.config/simple-auth")
    s = _read_env_file(os.path.join(folder, "graph.env"))
    for k in ("GRAPH_TENANT_ID", "GRAPH_CLIENT_ID", "GRAPH_CERT_THUMBPRINT", "GRAPH_SENDER"):
        if cfg.get(k):
            s[k] = cfg[k]
    s["GRAPH_KEY_FILE"] = os.path.expanduser(cfg.get("GRAPH_KEY_FILE") or os.path.join(folder, "graph-key.pem"))
    if cfg.get("GRAPH_PRIVATE_KEY_B64"):  # hosting: the PEM key, base64-encoded, in an env var
        s["GRAPH_KEY_PEM"] = base64.b64decode(cfg["GRAPH_PRIVATE_KEY_B64"])
    missing = [k for k in ("GRAPH_TENANT_ID", "GRAPH_CLIENT_ID", "GRAPH_CERT_THUMBPRINT", "GRAPH_SENDER")
               if not s.get(k)]
    if not s.get("GRAPH_KEY_PEM") and not os.path.isfile(s["GRAPH_KEY_FILE"]):
        missing.append("GRAPH_KEY_FILE")
    if missing:
        raise ValueError("Microsoft Graph is not set up (missing: " + ", ".join(missing) + ")")
    return s


def _b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _client_assertion(s, token_url):
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import padding

    thumb = "".join(ch for ch in s["GRAPH_CERT_THUMBPRINT"] if ch in "0123456789abcdefABCDEF")
    header = {"alg": "RS256", "typ": "JWT", "x5t": _b64url(bytes.fromhex(thumb))}
    now = int(time.time())
    claims = {"aud": token_url, "iss": s["GRAPH_CLIENT_ID"], "sub": s["GRAPH_CLIENT_ID"],
              "jti": str(uuid.uuid4()), "nbf": now, "iat": now, "exp": now + 600}
    unsigned = _b64url(json.dumps(header).encode()) + "." + _b64url(json.dumps(claims).encode())
    pem = s.get("GRAPH_KEY_PEM")
    if not pem:
        with open(s["GRAPH_KEY_FILE"], "rb") as fh:
            pem = fh.read()
    key = serialization.load_pem_private_key(pem, password=None)
    sig = key.sign(unsigned.encode(), padding.PKCS1v15(), hashes.SHA256())
    return unsigned + "." + _b64url(sig)


def _post(url, data, headers):
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT, context=_SSL) as res:
            return res.status, res.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode("utf-8", "replace")


def get_token(s):
    cached = _token_cache.get(s["GRAPH_CLIENT_ID"])
    if cached and cached[1] > time.time() + 60:
        return cached[0]
    token_url = f"https://login.microsoftonline.com/{s['GRAPH_TENANT_ID']}/oauth2/v2.0/token"
    body = urllib.parse.urlencode({
        "client_id": s["GRAPH_CLIENT_ID"],
        "scope": "https://graph.microsoft.com/.default",
        "grant_type": "client_credentials",
        "client_assertion_type": "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
        "client_assertion": _client_assertion(s, token_url),
    }).encode()
    status, text = _post(token_url, body, {"Content-Type": "application/x-www-form-urlencoded"})
    try:
        data = json.loads(text)
    except ValueError:
        data = {}
    if status != 200 or "access_token" not in data:
        raise RuntimeError("Microsoft sign-in failed: " + str(data.get("error_description") or status)[:200])
    _token_cache[s["GRAPH_CLIENT_ID"]] = (data["access_token"], time.time() + int(data.get("expires_in", 3600)))
    return data["access_token"]


def send_mail(s, to, subject, html, text, png, png_name):
    """Send one email through Graph. Raises on failure."""
    png_b64 = base64.b64encode(png).decode()
    message = {
        "subject": subject,
        "body": {"contentType": "HTML", "content": html},
        "toRecipients": [{"emailAddress": {"address": to}}],
        "attachments": [
            # inline copy: shown inside the body via <img src="cid:qrticket">
            {"@odata.type": "#microsoft.graph.fileAttachment", "name": png_name,
             "contentType": "image/png", "contentBytes": png_b64,
             "isInline": True, "contentId": "qrticket"},
            # normal attachment as a fallback (same as the SMTP email)
            {"@odata.type": "#microsoft.graph.fileAttachment", "name": png_name,
             "contentType": "image/png", "contentBytes": png_b64},
        ],
    }
    url = f"{GRAPH_URL}/users/{urllib.parse.quote(s['GRAPH_SENDER'])}/sendMail"
    status, resp = _post(url, json.dumps({"message": message, "saveToSentItems": False}).encode(),
                         {"Authorization": "Bearer " + get_token(s), "Content-Type": "application/json"})
    if status != 202:
        raise RuntimeError(f"Graph sendMail returned {status}: {resp[:200]}")
