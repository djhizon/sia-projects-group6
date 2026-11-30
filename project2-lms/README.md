# Project 2 — SIA Learn: Web-based LMS for System Integration & Architecture

> **Author:** Dustin Jay D. Hizon · **Section:** BSIT 3-3 · **Subject:** System Integration and Architecture (SIA) · **Project 2 (Individual)**
>
> **Group 6 SIA:** Hizon, Dustin Jay D. · Falame, Egian Ceazar G. · Esmiller, Euan Matthew P. · Manzano, Joshua Kurt M. · Panes, Lawrence L.

A web-based **Learning Management System** that covers all **16 group topics** from the course list. Every topic includes **slides (PPT)**, a **reading/lesson**, a **10-item quiz**, **2 hands-on activities with rubrics**, a **glossary**, and a list of **references** (3–5 real textbooks, standards and official docs).

## How to open
**No installation needed.** Double-click **`index.html`** — it opens in Chrome, Edge or Safari and works offline.

(Optional, to host it like a website: run `python -m http.server 8000` in this folder and open http://localhost:8000.)

## Features
| Area | What it does |
|---|---|
| **Sign-in** | Student enters name, section and group; their group's module gets highlighted |
| **Dashboard** | Overall progress, modules completed, quizzes taken, average score, "pick up where you left off" |
| **Modules** | 16 module cards (Group 1–16), each with a progress bar |
| **Group Topics** | The official topic table: Grp / Topic / Suggested Student Focus |
| **Slides (PPT)** | In-browser slide viewer: ← → keys, **Present** (full-screen) mode, speaker notes, slide checklist, **Download PPT** |
| **Reading** | Lesson text for self-study |
| **Quiz** | 10 multiple-choice items with instant scoring, correct answers and explanations; retake allowed; best score saved; 70% passing |
| **Activities** | 2 hands-on activities per topic with steps, deliverable and rubric (30 pts); answers auto-save; mark as submitted; download as .txt |
| **Glossary** | 8 key terms per topic |
| **My Grades** | Slides viewed, best quiz score, attempts, activities submitted, progress per module; export to CSV, print |
| **Search** | Find topics, slide titles and glossary terms instantly |
| **Mobile** | Responsive layout with a menu button on phones |

Progress is saved in the browser (localStorage), so it stays after closing the page.

## PowerPoint files
`pptx/` contains a real **.pptx** deck for each of the 16 topics (`Group-01-…pptx` to `Group-16-…pptx`, numbered by the course's topic list), with speaker notes. Each deck (13–14 slides) has:

- **Title slide** with "Presented by: Dustin Jay D. Hizon" and "BSIT 3-3 · System Integration and Architecture (SIA)".
- The topic slides from the LMS, using real slide titles (good for accessibility and the outline view), real bulleted paragraphs, and example/code boxes sized so text stays inside the box.
- A **diagram slide** (after slide 3) drawn with native PowerPoint shapes and arrows, so it can be edited — e.g. MVC triangle (Group 3), UML deployment view (Group 4), pub/sub broker (Group 8), ETL pipeline (Group 9), testing pyramid (Group 13), CI/CD pipeline (Group 14).
- A closing **References** slide (APA style) built from the topic's `references` list.

To regenerate them after editing content: `pip install python-pptx`, then `python tools/build_pptx.py` (needs Node.js). Diagram layouts are defined as data in `DIAGRAMS` inside `tools/build_pptx.py`.

## Instructor mode
Choose **Instructor** on the welcome screen and enter the passcode **teacher123** (set in `content/course.js`). Instructors can post announcements, set due dates, view answer keys, import students' exported progress files into the **Gradebook**, score activities by rubric, and export the gradebook to CSV. Students export their progress file from **My Grades**.

## The 16 topics
| Grp | Topic | Focus |
|---|---|---|
| 1 | Introduction to System Integration | What is system integration? Challenges, real-world examples, system components |
| 2 | Fundamentals of Software Architecture | Architecture vs. design, components, layers, quality attributes |
| 3 | Architectural Styles and Patterns | Layered, client-server, MVC, SOA, event-driven |
| 4 | System Architecture Modeling | UML, architecture diagrams, component and deployment diagrams |
| 5 | Enterprise Systems Integration | ERP, CRM, HRIS, legacy systems, enterprise integration challenges |
| 6 | Application Programming Interfaces (APIs) | REST APIs, HTTP methods, JSON, authentication, API testing |
| 7 | Web Services and Service Integration | SOAP vs REST, web services, service communication |
| 8 | Middleware and Message-Based Integration | Message queues, brokers, async communication, RabbitMQ/Kafka |
| 9 | Database Integration | Database connectivity, ETL, synchronization, APIs and databases |
| 10 | Cloud and Hybrid System Integration | Cloud services, SaaS/PaaS/IaaS, hybrid integration |
| 11 | Microservices and Distributed Systems | Monolith vs microservices, service discovery, distributed challenges |
| 12 | Security in System Integration | Authentication, authorization, API security, encryption |
| 13 | Testing Integrated Systems | Unit, integration, system and API testing; Postman |
| 14 | DevOps and Deployment | CI/CD, containers, Git, Docker, automated deployment |
| 15 | Performance and Scalability | Load balancing, caching, bottlenecks, horizontal vs vertical scaling |
| 16 | System Integration Project Development | Project presentation, architecture defense, demonstration and evaluation |

## Structure
```
index.html           App entry (open this)
assets/app.js        LMS logic: routing, slides, quiz engine, progress, grades
assets/style.css     Plain white, clean UI
content/topic-XX.js  Course content for each topic (slides, lesson, quiz, activities, glossary, references)
pptx/                16 PowerPoint decks
tools/build_pptx.py  Generates the PowerPoint decks from the content files
```

## Editing content
Each topic is one file in `content/` (e.g. `topic-06.js`). Edit the slides, quiz questions or activities there, refresh the page, and rerun `tools/build_pptx.py` to update the PPT.

## Tested
An automated browser test opened every tab of all 16 modules with zero JavaScript errors, then took a quiz, submitted an activity, checked grades, search and the mobile layout.
