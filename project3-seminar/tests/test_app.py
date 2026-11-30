"""Automated verification for the 4 project steps.

Run:  python -m pytest -v
"""
import email
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app import create_app  # noqa: E402

TEST_PERSON = dict(full_name="Juan Dela Cruz", email="juan.test@example.com",
                   organization="ABC University", contact="09171234567",
                   position="BSIT 3rd Year", consent="1")


@pytest.fixture
def app(tmp_path):
    app = create_app({
        "TESTING": True,
        "DATABASE": str(tmp_path / "test.db"),
        "QR_FOLDER": str(tmp_path / "qrcodes"),
        "OUTBOX_FOLDER": str(tmp_path / "outbox"),
        "SMTP_USER": "", "SMTP_PASSWORD": "",
        "EMAIL_PROVIDER": "smtp", "GRAPH_CONFIG_DIR": str(tmp_path / "no-graph"), "GRAPH_SENDER": "", "GRAPH_TENANT_ID": "", "GRAPH_CLIENT_ID": "", "GRAPH_CERT_THUMBPRINT": "", "GRAPH_PRIVATE_KEY_B64": "",
        "TURNSTILE_SITE_KEY": "", "TURNSTILE_SECRET_KEY": "",
        "ADMIN_PASSWORD": "test-pass",
    })
    os.makedirs(app.config["QR_FOLDER"], exist_ok=True)
    os.makedirs(app.config["OUTBOX_FOLDER"], exist_ok=True)
    return app


@pytest.fixture
def client(app):
    return app.test_client()


def register(client, **overrides):
    data = {**TEST_PERSON, **overrides}
    return client.post("/", data=data)


def get_row(app, email_addr=TEST_PERSON["email"]):
    with app.app_context():
        return app.get_db().execute("SELECT * FROM participants WHERE email=?", (email_addr,)).fetchone()


def login(client):
    return client.post("/admin/login", data={"password": "test-pass"})


def csrf_of(client):
    with client.session_transaction() as sess:
        return sess["csrf"]


# ---------------------------------------------------------------- STEP 1
class TestStep1RegistrationForm:
    def test_form_page_shows_all_fields(self, client):
        html = client.get("/").get_data(as_text=True)
        for field in ("full_name", "email", "organization", "contact"):
            assert f'name="{field}"' in html

    def test_test_entry_is_saved_accurately(self, app, client):
        res = register(client)
        assert res.status_code == 302 and "/ticket/" in res.headers["Location"]
        row = get_row(app)
        assert row["full_name"] == "Juan Dela Cruz"
        assert row["email"] == "juan.test@example.com"
        assert row["organization"] == "ABC University"
        assert row["contact"] == "09171234567"
        assert row["position"] == "BSIT 3rd Year"

    @pytest.mark.parametrize("field,value", [
        ("full_name", ""), ("email", "not-an-email"), ("organization", ""),
        ("contact", "abc"), ("consent", ""),
    ])
    def test_required_fields_are_validated(self, app, client, field, value):
        res = register(client, **{field: value})
        assert res.status_code == 200          # stays on the form
        assert get_row(app) is None            # nothing saved

    def test_duplicate_email_rejected(self, app, client):
        register(client)
        res = register(client, full_name="Someone Else")
        assert "already registered" in res.get_data(as_text=True)


# ---------------------------------------------------------------- STEP 2
class TestStep2QRCode:
    def test_unique_qr_image_created(self, app, client):
        register(client)
        register(client, email="maria.test@example.com", full_name="Maria Santos")
        a, b = get_row(app), get_row(app, "maria.test@example.com")
        assert a["token"] != b["token"] and a["ticket_code"] != b["ticket_code"]
        for row in (a, b):
            path = os.path.join(app.config["QR_FOLDER"], row["qr_file"])
            assert os.path.isfile(path) and os.path.getsize(path) > 500

    def test_qr_file_name_is_unguessable(self, app, client):
        register(client)
        row = get_row(app)
        assert row["qr_file"] == f"{row['token']}.png"
        assert row["ticket_code"] not in row["qr_file"]
        assert client.get(f"/qr/{row['ticket_code']}.png").status_code == 404

    def test_default_qr_folder_is_not_public_static(self):
        import app as app_module
        cfg = app_module.app.config
        assert os.path.join("instance", "qrcodes") in cfg["QR_FOLDER"]
        assert "static" not in cfg["QR_FOLDER"]

    def test_legacy_qr_file_is_regenerated(self, app, client):
        register(client)
        row = get_row(app)
        os.remove(os.path.join(app.config["QR_FOLDER"], row["qr_file"]))
        with app.app_context():
            db = app.get_db()
            db.execute("UPDATE participants SET qr_file=? WHERE id=?",
                       (row["ticket_code"] + ".png", row["id"]))
            db.commit()
        html = client.get(f"/ticket/{row['token']}").get_data(as_text=True)
        assert f"/qr/{row['token']}.png" in html
        assert client.get(f"/qr/{row['token']}.png").status_code == 200
        assert get_row(app)["qr_file"] == f"{row['token']}.png"

    def test_qr_decodes_to_participant_token(self, app, client):
        zxingcpp = pytest.importorskip("zxingcpp")
        from PIL import Image
        register(client)
        row = get_row(app)
        img = Image.open(os.path.join(app.config["QR_FOLDER"], row["qr_file"]))
        results = zxingcpp.read_barcodes(img)
        assert results and results[0].text == f"SEMREG:{row['token']}"

    def test_ticket_page_embeds_qr(self, app, client):
        register(client)
        row = get_row(app)
        html = client.get(f"/ticket/{row['token']}").get_data(as_text=True)
        assert row["qr_file"] in html and row["ticket_code"] in html
        assert client.get(f"/qr/{row['qr_file']}").status_code == 200


# ---------------------------------------------------------------- STEP 3
class TestStep3Email:
    def test_confirmation_email_contains_qr(self, app, client):
        register(client)
        row = get_row(app)
        assert row["email_status"] == "saved"   # no SMTP in tests -> outbox
        emls = [f for f in os.listdir(app.config["OUTBOX_FOLDER"]) if f.endswith(".eml")]
        assert len(emls) == 1
        with open(os.path.join(app.config["OUTBOX_FOLDER"], emls[0]), "rb") as fh:
            msg = email.message_from_bytes(fh.read())
        assert msg["To"] == TEST_PERSON["email"]
        assert row["ticket_code"] in msg["Subject"]
        parts = list(msg.walk())
        html = next(p for p in parts if p.get_content_type() == "text/html").get_payload(decode=True).decode()
        assert "cid:qrticket" in html                          # QR shown inline in the body
        images = [p for p in parts if p.get_content_type() == "image/png"]
        assert any(p["Content-ID"] == "<qrticket>" for p in images)
        assert len(images) == 2                                 # inline + attachment
        assert all(p.get_filename() == f"{row['ticket_code']}.png" for p in images)

    def test_smtp_is_used_when_configured(self, app, client, monkeypatch):
        sent = []

        class FakeSMTP:
            def __init__(self, host, port, timeout=None): sent.append(("connect", host, port, timeout))
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def starttls(self): sent.append(("tls",))
            def login(self, u, p): sent.append(("login", u))
            def send_message(self, m): sent.append(("send", m["To"]))

        import email_service
        monkeypatch.setattr(email_service.smtplib, "SMTP", FakeSMTP)
        app.config.update(SMTP_USER="organizer@gmail.com", SMTP_PASSWORD="app-pass")
        register(client)
        assert ("send", TEST_PERSON["email"]) in sent
        assert ("connect", "smtp.gmail.com", 587, 8) in sent
        assert get_row(app)["email_status"] == "sent"

    def test_email_failure_keeps_registration(self, app, client, monkeypatch):
        import email_service

        def boom(*a, **k): raise OSError("network down")
        monkeypatch.setattr(email_service.smtplib, "SMTP", boom)
        app.config.update(SMTP_USER="organizer@gmail.com", SMTP_PASSWORD="app-pass")
        register(client)
        row = get_row(app)
        assert row is not None and row["email_status"] == "failed"


# ---------------------------------------------------------------- STEP 4
class TestStep4CheckIn:
    def test_scanner_requires_staff_login(self, client):
        assert client.get("/checkin").status_code == 302
        assert client.post("/api/checkin", json={"code": "x"}).status_code == 401

    def test_scan_marks_attendee_checked_in(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        res = client.post("/api/checkin", json={"code": f"SEMREG:{row['token']}"})
        data = res.get_json()
        assert res.status_code == 200 and data["status"] == "checked_in"
        assert data["participant"]["name"] == "Juan Dela Cruz"
        row = get_row(app)
        assert row["checked_in"] == 1 and row["checked_in_at"]

    def test_second_scan_is_flagged_duplicate(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        client.post("/api/checkin", json={"code": f"SEMREG:{row['token']}"})
        data = client.post("/api/checkin", json={"code": f"SEMREG:{row['token']}"}).get_json()
        assert data["status"] == "duplicate"

    def test_manual_ticket_code_entry(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        data = client.post("/api/checkin", json={"code": row["ticket_code"].lower()}).get_json()
        assert data["status"] == "checked_in"

    def test_invalid_qr_rejected(self, client):
        login(client)
        res = client.post("/api/checkin", json={"code": "SEMREG:fake-token"})
        assert res.status_code == 404 and res.get_json()["status"] == "invalid"

    def test_admin_dashboard_and_csv(self, app, client):
        register(client)
        login(client)
        assert "Juan Dela Cruz" in client.get("/admin").get_data(as_text=True)
        csv_text = client.get("/admin/export.csv").get_data(as_text=True)
        assert "juan.test@example.com" in csv_text


# ------------------------------------------------------------ security / tools
class TestSecurity:
    def test_admin_action_requires_csrf(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        url = f"/admin/participant/{row['id']}/delete"
        assert client.post(url).status_code == 400
        assert client.post(url, data={"csrf": "wrong"}).status_code == 400
        assert get_row(app) is not None
        res = client.post(url, data={"csrf": csrf_of(client)})
        assert res.status_code == 302
        assert get_row(app) is None
        assert not os.path.exists(os.path.join(app.config["QR_FOLDER"], row["qr_file"]))

    def test_checkin_action_with_csrf(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        client.post(f"/admin/participant/{row['id']}/checkin", data={"csrf": csrf_of(client)})
        assert get_row(app)["checked_in"] == 1

    def test_delete_confirm_uses_data_attribute(self, app, client):
        register(client, full_name="Liam O'Brien")
        login(client)
        html = client.get("/admin").get_data(as_text=True)
        assert 'data-name="Liam O&#39;Brien"' in html
        assert "this.dataset.name" in html
        assert "confirm('Delete Liam" not in html

    def test_logout_requires_post_and_csrf(self, client):
        login(client)
        assert client.get("/admin/logout").status_code == 405
        assert client.post("/admin/logout", data={"csrf": "wrong"}).status_code == 400
        assert client.get("/admin").status_code == 200        # still logged in
        res = client.post("/admin/logout", data={"csrf": csrf_of(client)})
        assert res.status_code == 302
        assert client.get("/admin").status_code == 302        # logged out

    @pytest.mark.parametrize("nxt", ["//evil.com", "https://evil.com", "/\\evil.com",
                                     "/\\/evil.com", "evil.com"])
    def test_login_rejects_open_redirect(self, client, nxt):
        res = client.post("/admin/login", query_string={"next": nxt},
                          data={"password": "test-pass"})
        assert res.status_code == 302
        assert res.headers["Location"] == "/admin"

    def test_login_allows_local_next(self, client):
        res = client.post("/admin/login?next=/checkin", data={"password": "test-pass"})
        assert res.headers["Location"] == "/checkin"

    def test_wrong_password(self, client):
        res = client.post("/admin/login", data={"password": "nope"})
        assert res.status_code == 200 and "Incorrect password" in res.get_data(as_text=True)

    def test_checkin_api_accepts_json_only(self, app, client):
        register(client)
        row = get_row(app)
        login(client)
        res = client.post("/api/checkin", data={"code": row["ticket_code"]})
        assert res.status_code == 404
        assert get_row(app)["checked_in"] == 0

    def test_session_cookie_samesite(self, app):
        assert app.config["SESSION_COOKIE_SAMESITE"] == "Lax"

    def test_duplicate_email_race_is_handled(self, app, client, monkeypatch):
        """If two requests pass the duplicate check at once, the UNIQUE
        constraint fires; the user must see a friendly error, not a crash."""
        register(client)
        import sqlite3
        real_connect = sqlite3.connect

        class Conn:
            def __init__(self, c): object.__setattr__(self, "_c", c)
            def __getattr__(self, n): return getattr(self._c, n)
            def __setattr__(self, n, v): setattr(self._c, n, v)
            def execute(self, sql, args=()):
                if sql.startswith("SELECT 1 FROM participants WHERE email"):
                    return self._c.execute("SELECT 1 WHERE 0")
                return self._c.execute(sql, args)

        import app as app_module
        monkeypatch.setattr(app_module.sqlite3, "connect",
                            lambda *a, **k: Conn(real_connect(*a, **k)))
        res = register(client, full_name="Someone Else")
        assert res.status_code == 200
        assert "already registered" in res.get_data(as_text=True)


class TestTools:
    def test_send_test_email_outbox_only(self, app, client):
        login(client)
        res = client.post("/admin/test-email", data={"email": "me@example.com",
                                                     "csrf": csrf_of(client)},
                          follow_redirects=True)
        assert "No email sender is configured" in res.get_data(as_text=True)
        emls = [f for f in os.listdir(app.config["OUTBOX_FOLDER"]) if f.endswith(".eml")]
        assert len(emls) == 1
        with open(os.path.join(app.config["OUTBOX_FOLDER"], emls[0]), "rb") as fh:
            msg = email.message_from_bytes(fh.read())
        assert msg["To"] == "me@example.com"
        assert os.listdir(app.config["QR_FOLDER"]) == []        # dummy QR not kept

    def test_send_test_email_via_smtp(self, app, client, monkeypatch):
        sent = []

        class FakeSMTP:
            def __init__(self, *a, **k): pass
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def starttls(self): pass
            def login(self, u, p): pass
            def send_message(self, m): sent.append(m["To"])

        import email_service
        monkeypatch.setattr(email_service.smtplib, "SMTP", FakeSMTP)
        app.config.update(SMTP_USER="organizer@gmail.com", SMTP_PASSWORD="app-pass")
        login(client)
        res = client.post("/admin/test-email", data={"email": "me@example.com",
                                                     "csrf": csrf_of(client)},
                          follow_redirects=True)
        assert sent == ["me@example.com"]
        assert "Test email sent" in res.get_data(as_text=True)

    def test_send_test_email_requires_csrf_and_login(self, client):
        assert client.post("/admin/test-email", data={"email": "me@example.com"}).status_code == 302
        login(client)
        assert client.post("/admin/test-email", data={"email": "me@example.com"}).status_code == 400

    def test_reset_data(self, app, client):
        from app import reset_data
        register(client)
        register(client, email="maria.test@example.com", full_name="Maria Santos")
        n, q, o = reset_data(app)
        assert (n, q, o) == (2, 2, 4)
        assert get_row(app) is None
        assert os.listdir(app.config["QR_FOLDER"]) == []
        assert os.listdir(app.config["OUTBOX_FOLDER"]) == []
        register(client)
        assert get_row(app)["ticket_code"].endswith("-0001")


def test_blank_env_values_use_defaults(monkeypatch, tmp_path):
    for k in ("MAIL_FROM", "SMTP_USER", "EVENT_CAPACITY", "SMTP_PORT", "SECRET_KEY",
              "ADMIN_PASSWORD"):
        monkeypatch.setenv(k, "")
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "x.db"))
    monkeypatch.setenv("QR_FOLDER", str(tmp_path / "qr"))
    monkeypatch.setenv("OUTBOX_FOLDER", str(tmp_path / "out"))
    a = create_app()
    assert a.config["MAIL_FROM"] == "seminar@example.com"
    assert a.config["EVENT_CAPACITY"] == 300 and a.config["SMTP_PORT"] == 587
    assert len(a.config["SECRET_KEY"]) >= 32
    assert a.config["ADMIN_PASSWORD"] == "admin123"
    assert a.config["DATABASE"] == str(tmp_path / "x.db")
    assert os.path.isdir(tmp_path / "qr") and os.path.isdir(tmp_path / "out")


# ------------------------------------------------ STEP 3: Microsoft Graph
@pytest.fixture
def graph_dir(tmp_path):
    """A fake simple-auth folder with a throwaway key (no real credentials)."""
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    d = tmp_path / "simple-auth"
    d.mkdir()
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    (d / "graph-key.pem").write_bytes(key.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    (d / "graph.env").write_text("GRAPH_TENANT_ID=tenant-x\nGRAPH_CLIENT_ID=client-x\n"
                                 "GRAPH_CERT_THUMBPRINT=AB:CD:EF:01\nGRAPH_SENDER=no-reply@school.test\n")
    return d


@pytest.fixture
def fake_graph(monkeypatch):
    import graph_mailer
    graph_mailer._token_cache.clear()
    calls = []

    def fake_post(url, data, headers):
        calls.append((url, data, headers))
        if "login.microsoftonline.com" in url:
            return 200, '{"access_token": "tok", "expires_in": 3600}'
        return 202, ""
    monkeypatch.setattr(graph_mailer, "_post", fake_post)
    return calls


class TestStep3Graph:
    def test_graph_sends_with_inline_qr(self, app, client, graph_dir, fake_graph):
        import json
        import urllib.parse
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(graph_dir))
        register(client)
        row = get_row(app)
        assert row["email_status"] == "sent"
        token_call, send_call = fake_graph
        assert "/tenant-x/oauth2/v2.0/token" in token_call[0]
        form = urllib.parse.parse_qs(token_call[1].decode())
        assert form["client_id"] == ["client-x"] and form["client_assertion"][0].count(".") == 2
        assert send_call[0].endswith("/users/no-reply%40school.test/sendMail")
        assert send_call[2]["Authorization"] == "Bearer tok"
        msg = json.loads(send_call[1])["message"]
        assert msg["toRecipients"][0]["emailAddress"]["address"] == TEST_PERSON["email"]
        assert "cid:qrticket" in msg["body"]["content"]
        inline = [a for a in msg["attachments"] if a.get("isInline")]
        assert len(inline) == 1 and inline[0]["contentId"] == "qrticket"
        assert len(msg["attachments"]) == 2
        # outbox copy is still saved
        assert any(f.endswith(".eml") for f in os.listdir(app.config["OUTBOX_FOLDER"]))

    def test_graph_failure_falls_back_to_smtp(self, app, client, graph_dir, monkeypatch):
        import email_service
        import graph_mailer
        graph_mailer._token_cache.clear()
        monkeypatch.setattr(graph_mailer, "_post", lambda *a: (401, '{"error_description": "bad cert"}'))
        sent = []

        class FakeSMTP:
            def __init__(self, *a, **k): pass
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def starttls(self): pass
            def login(self, u, p): pass
            def send_message(self, m): sent.append(m["To"])
        monkeypatch.setattr(email_service.smtplib, "SMTP", FakeSMTP)
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(graph_dir),
                          SMTP_USER="organizer@gmail.com", SMTP_PASSWORD="app-pass")
        register(client)
        assert sent == [TEST_PERSON["email"]]
        assert get_row(app)["email_status"] == "sent"

    def test_graph_failure_without_smtp_is_failed(self, app, client, graph_dir, monkeypatch):
        import graph_mailer
        graph_mailer._token_cache.clear()
        monkeypatch.setattr(graph_mailer, "_post", lambda *a: (401, '{"error_description": "bad cert"}'))
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(graph_dir))
        register(client)
        row = get_row(app)
        assert row["email_status"] == "failed" and "bad cert" in row["email_error"]

    def test_graph_missing_setup_is_reported(self, app, client, tmp_path):
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(tmp_path / "missing"))
        register(client)
        row = get_row(app)
        assert row["email_status"] == "failed" and "not set up" in row["email_error"]

    def test_dashboard_shows_graph_mode(self, app, client, graph_dir):
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(graph_dir))
        login(client)
        html = client.get("/admin").get_data(as_text=True)
        assert "Microsoft Graph (no-reply@school.test)" in html


# ------------------------------------------- live-site extras (Vercel)
class TestLiveSite:
    def test_turnstile_blocks_registration_without_check(self, app, client, monkeypatch):
        import turnstile
        seen = []
        monkeypatch.setattr(turnstile, "_post", lambda url, data: seen.append(data) or {"success": False})
        app.config.update(TURNSTILE_SITE_KEY="site-x", TURNSTILE_SECRET_KEY="secret-x")
        html = register(client, **{"cf-turnstile-response": "bad-token"}).get_data(as_text=True)
        assert "not a robot" in html
        assert get_row(app) is None                              # nothing saved, no email sent
        assert b"secret=secret-x" in seen[0] and b"response=bad-token" in seen[0]

    def test_turnstile_missing_token_is_rejected_without_network(self, app, client, monkeypatch):
        import turnstile
        monkeypatch.setattr(turnstile, "_post", lambda *a: pytest.fail("no call expected"))
        app.config.update(TURNSTILE_SITE_KEY="site-x", TURNSTILE_SECRET_KEY="secret-x")
        register(client)
        assert get_row(app) is None

    def test_turnstile_pass_allows_registration(self, app, client, monkeypatch):
        import turnstile
        monkeypatch.setattr(turnstile, "_post", lambda url, data: {"success": True})
        app.config.update(TURNSTILE_SITE_KEY="site-x", TURNSTILE_SECRET_KEY="secret-x")
        register(client, **{"cf-turnstile-response": "good-token"})
        assert get_row(app)["email_status"] == "saved"

    def test_form_shows_widget_only_when_configured(self, app, client):
        assert "cf-turnstile" not in client.get("/").get_data(as_text=True)
        app.config.update(TURNSTILE_SITE_KEY="site-x", TURNSTILE_SECRET_KEY="secret-x")
        html = client.get("/").get_data(as_text=True)
        assert 'data-sitekey="site-x"' in html and "challenges.cloudflare.com/turnstile" in html

    def test_graph_key_from_env_variable(self, app, client, graph_dir, fake_graph, tmp_path):
        import base64
        pem = (graph_dir / "graph-key.pem").read_bytes()
        app.config.update(EMAIL_PROVIDER="graph", GRAPH_CONFIG_DIR=str(tmp_path / "none"),
                          GRAPH_TENANT_ID="tenant-y", GRAPH_CLIENT_ID="client-y",
                          GRAPH_CERT_THUMBPRINT="ABCDEF01", GRAPH_SENDER="no-reply@school.test",
                          GRAPH_PRIVATE_KEY_B64=base64.b64encode(pem).decode())
        register(client)
        assert get_row(app)["email_status"] == "sent"
        assert "/tenant-y/oauth2/v2.0/token" in fake_graph[0][0]
