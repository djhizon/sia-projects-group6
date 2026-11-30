"""TEMPLATE - Supabase integration (NOT ACTIVE YET).

This file is intentionally unfinished so you can set it up later with your
own Supabase project / skill. The app currently uses SQLite (instance/seminar.db)
and SMTP/outbox for email, and does NOT import this module.

To finish:
  1. pip install supabase           (and uncomment it in requirements.txt)
  2. Run supabase/schema.sql in the Supabase SQL editor
  3. Fill SUPABASE_URL / SUPABASE_KEY in .env
  4. Implement the TODOs below
  5. In app.py, call these functions where the SQLite queries / send_ticket are used
"""
import os

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")
QR_BUCKET = os.getenv("SUPABASE_QR_BUCKET", "qrcodes")


def get_client():
    """TODO: return a Supabase client.
    from supabase import create_client
    return create_client(SUPABASE_URL, SUPABASE_KEY)
    """
    raise NotImplementedError("Supabase is not set up yet - see supabase_service.py")


def save_participant(data: dict) -> dict:
    """TODO (Step 1/2): insert a participant row and return it.
    get_client().table("participants").insert(data).execute()
    """
    raise NotImplementedError


def find_by_token_or_code(code: str):
    """TODO (Step 4): look up a participant by QR token or ticket code."""
    raise NotImplementedError


def mark_checked_in(participant_id: int) -> None:
    """TODO (Step 4): set checked_in = true, checked_in_at = now()."""
    raise NotImplementedError


def upload_qr(local_path: str, filename: str) -> str:
    """TODO (Step 2): upload the QR PNG to Storage and return a URL for it.
    Use a PRIVATE bucket (a QR code is a ticket - anyone with the image can
    check in) and hand out short-lived signed URLs instead of public URLs:
        bucket = get_client().storage.from_(QR_BUCKET)
        with open(local_path, "rb") as fh:
            bucket.upload(filename, fh.read(), {"content-type": "image/png"})
        return bucket.create_signed_url(filename, 60 * 60 * 24 * 30)["signedURL"]
    """
    raise NotImplementedError


def send_ticket_email(participant: dict, qr_url: str) -> str:
    """TODO (Step 3): send the ticket email (e.g. via a Supabase Edge Function
    or your email skill). Return 'sent' or 'failed'."""
    raise NotImplementedError
