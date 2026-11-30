# Project 3 — Seminar Registration System (QR Ticketing + Check-in)

> **Author:** Dustin Jay D. Hizon · **Section:** BSIT 3-3 · **Subject:** System Integration and Architecture (SIA) · **Project 3:** Seminar Registration (Individual)
>
> **Group 6 SIA:** Hizon, Dustin Jay D. · Falame, Egian Ceazar G. · Esmiller, Euan Matthew P. · Manzano, Joshua Kurt M. · Panes, Lawrence L.

A web-based seminar registration system:
**Registration form → database → unique QR code → email ticket → on-site QR check-in.**

Built with **Python + Flask**, **SQLite**, the **`qrcode`** library, **email via Microsoft Graph (with Gmail SMTP as a fallback)**, and an **in-browser QR scanner** (camera or USB barcode scanner).

---

## How to run (Windows / Mac)

1. Install **Python 3.10+** (python.org - on Windows tick *"Add Python to PATH"*).
2. **Easiest:** double-click `run_windows.bat` (Windows) or run `./run_mac_linux.sh` (Mac, in Terminal).
   The first time, it creates a virtual environment in `.venv`, installs the requirements, then starts the app.

   **Manual way** (same thing), in a terminal in this folder:
   ```
   # Mac / Linux
   python3 -m venv .venv
   . .venv/bin/activate
   python -m pip install -r requirements.txt
   python app.py

   # Windows (Command Prompt)
   py -3 -m venv .venv
   .venv\Scripts\activate
   python -m pip install -r requirements.txt
   python app.py
   ```
3. Open **http://127.0.0.1:8000** - the terminal also prints a `http://<your-LAN-IP>:8000` link for other devices on the same Wi-Fi.

The app uses port **8000** by default (on macOS, port 5000 is taken by AirPlay Receiver). To use another port, set `PORT=8080` in `.env`.

| Page | URL | Who |
|---|---|---|
| Registration form | `/` | Attendees |
| Ticket (QR) page | `/ticket/<token>` | Attendees (shown after registering) |
| Organizer dashboard | `/admin` | Staff - default password **`admin123`** (change `ADMIN_PASSWORD` in `.env`!) |
| Check-in scanner | `/checkin` | Staff |
| Email outbox (preview) | `/admin/outbox` | Staff |

### Start fresh before your demo (`--reset`)
The included database has sample registrations from testing. To delete **all** registrations, generated QR images and outbox emails:
```
python app.py --reset          # asks you to type YES
python app.py --reset --yes    # no question asked
```
(With the launchers: `./run_mac_linux.sh --reset` or `run_windows.bat --reset`.) Ticket numbers start again at `SEM-2026-0001`.
The old `static/qrcodes/` folder is no longer used (QR images now live in `instance/qrcodes/`) and can be deleted.

---

## The 4 steps and how each is verified

### Step 1 — Registration Form (Frontend)
- Custom HTML/CSS/JS form: **Full Name, Email, Organization, Contact Number**, optional Position, and a Data Privacy consent checkbox.
- Validation runs in the browser **and** on the server (valid email, PH/intl phone number, required fields, duplicate email blocked, capacity limit).
- **Verify:** submit a test entry → it appears in **/admin** with every field captured correctly (the data is in `instance/seminar.db`).

### Step 2 — Database & QR Code Script (Backend)
- On each new entry, `app.py` saves the row to **SQLite**, gives it a ticket number (`SEM-2026-0001`) and a random, unguessable **UUID token**, and `qr_service.py` generates a **unique QR PNG** that encodes `SEMREG:<token>`.
- The PNG is saved as `instance/qrcodes/<token>.png` - named after the random token, **not** the ticket number, and kept outside `static/`, so nobody can guess the address of someone else's QR image. It is served only at `/qr/<token>.png` (linked from that participant's own ticket page and email). The email attachment is called `SEM-2026-0001.png` for convenience.
- **Verify:** after registering, the ticket page shows the QR and the PNG file exists in `instance/qrcodes/`.

### Step 3 — Automated Email Delivery (Messaging)
- `email_service.py` builds an HTML email with the QR **embedded inline** (Content-ID) **and attached**, then delivers it in this order:
  1. **Microsoft Graph** (`graph_mailer.py`) when `EMAIL_PROVIDER=graph` — uses the Microsoft 365 app and certificate from my `simple-auth` email skill (app-only sign-in with a signed JWT, then `POST /users/{sender}/sendMail`). No password or client secret is stored in the project.
  2. **SMTP (Gmail)** when `SMTP_USER` / `SMTP_PASSWORD` are set — used if Graph is off or fails.
  3. Every email is also saved to `outbox/` (`.eml` + `.html`) and viewable at **/admin/outbox**, so the demo works even without internet or credentials.
- If sending fails, the registration is still kept and staff can click **Resend** in the dashboard. The dashboard shows the active *Email mode*.
- **Verify:** follow *Send a real test email* below, then register with your own email -> check your inbox -> the QR displays in the email.

#### Send a real test email (needed for Step 3 verification)
**Option A — Microsoft Graph (simple-auth skill, used on my Mac):**
1. The skill's one-time setup must exist: `~/.config/simple-auth/graph.env` and `graph-key.pem` (made by `setup-graph.sh`).
2. In `.env` set `EMAIL_PROVIDER=graph` and `GRAPH_SENDER=<mailbox to send as>`.
3. Restart the app. The dashboard should show *Email mode: Microsoft Graph (sender)*.
4. On **/admin**, type your address in **Send test email**, then register on `/` with your own email and confirm the QR ticket arrives.

**Option B — Gmail SMTP (works on any computer):**
1. Use a Gmail account and turn on **2-Step Verification**: Google Account -> Security -> 2-Step Verification.
2. Create an **App Password**: Google Account -> Security -> 2-Step Verification -> **App passwords** (or open https://myaccount.google.com/apppasswords). Name it e.g. "Seminar", click Create, and copy the 16-character password (spaces don't matter). Your normal Gmail password will **not** work.
3. Copy `.env.example` to `.env` (same folder as `app.py`) and fill in:
   ```
   SMTP_USER=yourgmail@gmail.com
   SMTP_PASSWORD=abcdefghijklmnop
   MAIL_FROM=yourgmail@gmail.com
   ```
4. Restart the app (Ctrl+C, then run it again). The dashboard should show *Email mode: SMTP (yourgmail@gmail.com)*.
5. On **/admin**, type your address in **Send test email** and click the button. A sample ticket (dummy participant + QR code) is sent and a message shows whether it worked. If it fails, the message shows the error (e.g. wrong App Password).
6. Then do the real check: register on `/` with your own email and confirm the QR ticket arrives (check Spam too).

> **Tip:** school/campus Wi-Fi often blocks outgoing email (port 587), which shows up as a timeout. Connect the laptop to your **phone's hotspot** and try again.

#### Live site (Vercel)
`vercel.json` runs `app.py` as a Vercel Python function. On Vercel the database, QR images and outbox live in `/tmp` (temporary). Settings are Vercel environment variables: `EMAIL_PROVIDER=graph`, `GRAPH_*` (including `GRAPH_PRIVATE_KEY_B64`), `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`, `ADMIN_PASSWORD`, `SECRET_KEY` and `EVENT_CAPACITY`. With Turnstile set, a registration is accepted only after Cloudflare confirms the "I'm not a robot" check.

### Step 4 — On-site Check-in Scanner (Event Day)
- **/checkin** works three ways:
  1. **Laptop/phone camera** — click *Start camera* and point it at the QR.
  2. **USB barcode scanner** — it types into the focused box and presses Enter automatically.
  3. **Manual entry** — type the ticket number (e.g. `SEM-2026-0001`).
- Results: **green ✔ Checked In** (with name and organization), **yellow Already checked in** (shows the time), **red Invalid ticket**, each with a beep. Multiple devices stay in sync (refreshes every 5 seconds).
- **Phones:** browsers only allow the camera on HTTPS. Run `python app.py --https`, connect the phone to the same Wi-Fi, open the `https://<laptop-IP>:8000/checkin` link printed in the terminal, and accept the certificate warning.
- **Verify:** scan the test QR → status becomes **Checked In** in the dashboard.

---

## Automated tests

Install the test tools once (inside the activated `.venv`), then run the tests:
```
python -m pip install -r requirements-dev.txt
python -m pytest -v
```
The tests cover all 4 steps: form fields saved accurately, validation, duplicate emails, unique QR files that **decode back to the right token**, an email with the inline + attached QR, real SMTP path (mocked), email failure handling, check-in / duplicate / invalid / manual entry, the staff login, plus security checks (CSRF tokens, safe login redirects, JSON-only check-in API) and `--reset`. The tests use a temporary database, so your real data is not touched.

The app was also tested end to end in a real browser, including a camera scan of a QR code through a simulated webcam.

---

## Project structure
```
app.py               Flask app: routes, validation, database, check-in API, admin, --reset
qr_service.py        Step 2 – QR image generation
email_service.py     Step 3 – email builder + sender (Graph -> SMTP) + outbox
graph_mailer.py      Step 3 – Microsoft Graph sender (from the simple-auth skill)
templates/           HTML pages (form, ticket, admin, check-in, outbox)
static/              CSS, QR scanner library (html5-qrcode, works offline)
instance/            seminar.db (SQLite) and qrcodes/ (generated QR images)
outbox/              copy of every email (.eml + .html preview)
tests/test_app.py    Automated verification for all 4 steps
requirements.txt     Packages needed to run the app
requirements-dev.txt Extra packages for the tests (pytest, zxing-cpp)
run_windows.bat      Windows launcher (creates .venv, installs, runs)
run_mac_linux.sh     Mac/Linux launcher (creates .venv, installs, runs)
supabase/schema.sql  TEMPLATE – Supabase table (not active yet)
supabase_service.py  TEMPLATE – Supabase functions to finish later (not used by the app yet)
.env.example         Settings: event details, admin password, Graph/Gmail email, Supabase
```

## System flow
```
Attendee ──► Registration Form ──► Flask backend ──► SQLite (participants)
                                         │
                                         ├──► qrcode → instance/qrcodes/<token>.png
                                         └──► Microsoft Graph / SMTP → attendee inbox  (+ outbox copy)
Event day: QR ──► Scanner (camera / USB) ──► POST /api/checkin ──► mark "Checked In"
```

## Supabase (template — to finish later)
`supabase/schema.sql` and `supabase_service.py` are placeholders with TODOs. The app does **not** use them yet; it runs fully on SQLite + SMTP. To switch: run the SQL in Supabase, fill `SUPABASE_URL` and `SUPABASE_KEY` in `.env`, implement the TODO functions, and call them from `app.py`.
