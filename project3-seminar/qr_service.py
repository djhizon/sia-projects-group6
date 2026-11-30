"""STEP 2 - Generate a unique QR code image for each participant."""
import os

import qrcode
from PIL import Image, ImageDraw, ImageFont


def qr_payload(token):
    """What is encoded inside the QR code. The token is a random UUID, so it
    cannot be guessed from the participant's name or email."""
    return f"SEMREG:{token}"


def _font(size):
    for name in ("DejaVuSans-Bold.ttf", "arialbd.ttf", "Arial Bold.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    try:
        return ImageFont.load_default(size=size)  # Pillow >= 10.1: scalable default font
    except TypeError:
        return ImageFont.load_default()


def generate_qr(token, ticket_code, folder):
    """Create <token>.png in `folder` and return the file name.
    The file is named after the random token (not the ticket number) so that
    nobody can guess the URL of another participant's QR image."""
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=3)
    qr.add_data(qr_payload(token))
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white").convert("RGB")

    # Add the human-readable ticket code under the QR (useful for manual check-in)
    w, h = img.size
    canvas = Image.new("RGB", (w, h + 50), "white")
    canvas.paste(img, (0, 0))
    draw = ImageDraw.Draw(canvas)
    font = _font(26)
    tw = draw.textlength(ticket_code, font=font)
    draw.text(((w - tw) / 2, h + 6), ticket_code, fill="black", font=font)

    filename = f"{token}.png"
    canvas.save(os.path.join(folder, filename))
    return filename
