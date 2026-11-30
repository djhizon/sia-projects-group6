# SIA Projects — Group 6

System Integration and Architecture (SIA) · BSIT 3-3

| Project | What it is | How to run | Guide |
|---|---|---|---|
| [Project 2 — SIA Learn](project2-lms/) | Web-based LMS for all 16 SIA topics: slides, readings, quizzes, activities, gradebook, plus 16 PowerPoint decks | Open `project2-lms/index.html` in a browser | [PDF](project2-lms/Project%202%20-%20SIA%20Learn%20Instruction%20Guide.pdf) |
| [Project 3 — Seminar Registration](project3-seminar/) | Flask app: registration form → SQLite → unique QR ticket → email → on-site QR check-in | `cd project3-seminar && ./run_mac_linux.sh` (or `run_windows.bat`), then open http://127.0.0.1:8000 | [PDF](project3-seminar/Project%203%20-%20Seminar%20Registration%20Instruction%20Guide.pdf) |

**Live sites:** [sia-learn-group6.vercel.app](https://sia-learn-group6.vercel.app) (Project 2) · [sia-seminar-group6.vercel.app](https://sia-seminar-group6.vercel.app) (Project 3). The live Project 3 sends real emails through Microsoft Graph, has a Cloudflare Turnstile "I'm not a robot" check, a 50-registration cap, and keeps its data in temporary storage (it can reset).

**Demo videos** (silent, with subtitles): [Project 2 — SIA Learn](demo-videos/Project2-LMS-demo.mp4) (3:14) · [Project 3 — Seminar Registration](demo-videos/Project3-Seminar-demo.mp4) (5:16, ends with a live recording of the real email and a real phone scan).

**Project 2 — SIA Learn**

https://github.com/user-attachments/assets/b23f63b3-91ed-4746-a249-a610e7ae02c7

**Project 3 — Seminar Registration**

https://github.com/user-attachments/assets/18112260-8a45-4f8b-a78e-8bc78b562f25


Each project folder has its own README with full details. Project 3's tests: `python -m pytest -q` (52 pass).

## Code size
Non-blank lines in this repository (excluding the bundled `html5-qrcode.min.js` scanner library):

| Project | Code | Lines |
|---|---|---|
| Project 2 — SIA Learn | JavaScript app (`assets/app.js`) | 864 |
| | Course content: 16 topics of slides, readings, quizzes, activities (`content/*.js`) | 3,947 |
| | PowerPoint generator (`tools/build_pptx.py`) | 703 |
| | HTML + CSS | 242 |
| | **Total** | **5,756** |
| Project 3 — Seminar Registration | Python app (Flask, QR, email, Graph, Turnstile) | 844 |
| | Automated tests (52 tests) | 457 |
| | HTML templates | 378 |
| | CSS, SQL, launch scripts, Vercel config | 138 |
| | **Total** | **1,817** |

Secrets are never in the code: Project 3 reads its email key, admin password and CAPTCHA secret from environment variables (`.env` locally, Vercel settings online). `.env.example` lists every setting with blank values.

## Group 6 SIA
- Hizon, Dustin Jay D. (developed these outputs)
- Falame, Egian Ceazar G.
- Esmiller, Euan Matthew P.
- Manzano, Joshua Kurt M.
- Panes, Lawrence L.
