"""Cloudflare Turnstile ("I'm not a robot") check for the registration form.

Turned on only when TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set (e.g. on
the live Vercel site). Each registration sends a real email, so the live site
uses this to stop bots from making it email strangers.
"""
import json
import urllib.parse
import urllib.request

from graph_mailer import _SSL

VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


def _post(url, data):
    req = urllib.request.Request(url, data=data, method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=8, context=_SSL) as res:
        return json.loads(res.read().decode("utf-8", "replace"))


def verify(secret, token, remote_ip=None):
    """True only if Cloudflare confirms the token. Tokens work once."""
    if not token:
        return False
    fields = {"secret": secret, "response": token}
    if remote_ip:
        fields["remoteip"] = remote_ip
    try:
        return bool(_post(VERIFY_URL, urllib.parse.urlencode(fields).encode()).get("success"))
    except Exception:
        return False  # fail closed: no verification, no registration
