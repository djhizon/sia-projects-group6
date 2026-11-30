window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 16,
  title: "System Integration Project Development",
  focus: "Project presentation, architecture defense, demonstration and evaluation",
  summary: "This capstone topic guides you through planning, building, documenting, presenting and defending a system integration project. You will learn how to write a proposal, justify architecture decisions, run a convincing demo and understand how your work is evaluated.",
  duration: "60 min",
  objectives: [
    "By the end of this topic, you can write a project proposal with problem, scope, architecture, integration points and timeline.",
    "By the end of this topic, you can document a system using architecture diagrams, API documentation and a test report.",
    "By the end of this topic, you can structure and deliver a clear project presentation and live demonstration.",
    "By the end of this topic, you can defend architecture decisions by explaining trade-offs, risks and alternatives, and evaluate your project against a rubric."
  ],
  slides: [
    {
      title: "System Integration Project Development",
      bullets: [
        "From idea to working, documented, defended system",
        "Plan, build, document, present, defend",
        "Applying everything from Topics 1 to 15",
        "Topic 16: capstone for System Integration and Architecture"
      ],
      notes: "Welcome to the final topic. Here you bring together APIs, middleware, data integration, security, testing, deployment and scalability into one project. The goal is not only a working system but also the ability to explain and justify it like a professional architect."
    },
    {
      title: "Choosing a Project",
      bullets: [
        "Integrate at least three components or services, such as web app, database, and third-party API",
        "Solve a real local problem: enrollment, clinic queueing, LGU permits, e-commerce with GCash sandbox",
        "Keep scope achievable in one term",
        "Define clear users and measurable success criteria"
      ],
      notes: "A good project shows genuine integration: data flowing between systems that were built separately. Choose something you can finish. A small project that works, is tested and well documented beats an ambitious one that only half runs.",
      example: "Idea: Barangay Health Appointment System\n- Web app (React) + API (Node)\n- Database (PostgreSQL)\n- SMS gateway (Semaphore or Twilio sandbox)\n- Maps API for nearest clinic\n- Docker Compose deployment"
    },
    {
      title: "Planning: The Project Proposal",
      bullets: [
        "Problem statement and objectives",
        "Scope, users and requirements",
        "Proposed architecture and integration points",
        "Technology choices, timeline, risks and roles"
      ],
      notes: "The proposal is your contract with the panel. It should be short and specific. Notice the section on integration points: the panel wants to see exactly which systems talk to which and through what protocol.",
      example: "1. Title and team\n2. Problem and objectives\n3. Scope / out of scope\n4. Requirements (functional, non-functional)\n5. Architecture diagram + integration points\n6. Tech stack and justification\n7. Test and deployment plan\n8. Timeline (Gantt) and roles\n9. Risks and mitigation"
    },
    {
      title: "Designing the Architecture",
      bullets: [
        "Draw context, component and deployment diagrams",
        "Define APIs and data contracts (OpenAPI/JSON schemas)",
        "Decide integration style: REST, messaging, file, database",
        "Record key decisions as short Architecture Decision Records (ADR)"
      ],
      notes: "Before coding, sketch how the parts connect. An ADR is a half-page note recording a decision, its context, the options considered and the consequences. These notes become your best material during the defense, because they show reasoned thinking.",
      example: "ADR-003: Use REST for payment service\nContext: partner provides REST sandbox only\nOptions: REST, SOAP, message queue\nDecision: REST with JSON over HTTPS\nConsequence: need retry + timeout handling"
    },
    {
      title: "Building and Managing the Work",
      bullets: [
        "Use Git with feature branches and pull requests",
        "Work in short iterations (sprints) with a task board",
        "Automate tests and builds with CI; containerize with Docker",
        "Integrate early: connect real components in week 1, not the final week"
      ],
      notes: "The biggest risk in integration projects is leaving integration for last. Build a thin end-to-end slice first, then thicken it. Use a board such as Trello or GitHub Projects so everyone sees who is doing what, and keep commits balanced so contribution is visible."
    },
    {
      title: "Documentation Package",
      bullets: [
        "README: purpose, setup, run instructions",
        "Architecture document with diagrams and ADRs",
        "API documentation (Postman collection or OpenAPI)",
        "Test report, deployment guide and user manual"
      ],
      notes: "Documentation is graded and also saves you during the demo. A teammate or panelist should be able to clone your repo and run the system by following the README. Include screenshots and a list of known limitations; honesty is valued."
    },
    {
      title: "Presenting Your Project",
      bullets: [
        "10 to 15 minutes: problem, solution, architecture, demo, results",
        "One idea per slide; diagrams over paragraphs",
        "Everyone on the team speaks",
        "Rehearse with a timer"
      ],
      notes: "Tell a story: who has the problem, how your system solves it, how it works inside, and proof that it works. Practice transitions between speakers. Keep text large and minimal; the audience should look at you and the demo, not read the slides.",
      example: "Presentation outline (12 min)\n1. Problem and users (1)\n2. Solution overview (1)\n3. Architecture + integrations (3)\n4. Live demo (4)\n5. Testing + deployment results (1)\n6. Limitations + future work (1)\n7. Q and A"
    },
    {
      title: "Running the Demonstration",
      bullets: [
        "Script the demo around one or two realistic user stories",
        "Prepare seed data and test accounts beforehand",
        "Have a backup: recorded video and screenshots",
        "Show integration visibly: logs, API calls, database changes"
      ],
      notes: "Demos fail at the worst times, so prepare. Do not rely on a venue Wi-Fi if you can run locally or use a mobile hotspot. Show evidence that real integration happens: for example, a payment sandbox callback appearing in the log and the order status changing in the database."
    },
    {
      title: "Defending the Architecture",
      bullets: [
        "Be ready to justify each technology and integration choice",
        "Explain trade-offs, alternatives considered and risks",
        "Address security, scalability, failure handling and testing",
        "Admit limitations honestly and describe how you would improve"
      ],
      notes: "The defense is a conversation, not an interrogation. Typical panel questions: Why REST instead of messaging? What happens if the payment API is down? How would the system handle ten times the users? Where are secrets stored? Answer directly, use your diagrams, and say I do not know yet but here is how I would find out when needed.",
      example: "Likely questions\n- Why this architecture over alternatives?\n- What if service X is unavailable?\n- How is data secured (auth, HTTPS, validation)?\n- How did you test the integrations?\n- How would it scale 10x?\n- What would you change next?"
    },
    {
      title: "Evaluation and Sample Defense Rubric",
      bullets: [
        "Architecture and design quality: 25",
        "Working integration and demo: 25",
        "Testing, security and deployment: 20",
        "Documentation: 15",
        "Presentation and defense: 15"
      ],
      notes: "Know the rubric before you start building. Notice that working integration and architecture together are half the grade. Individual grades often adjust based on Git contributions and answers during Q and A, so every member must understand the whole system.",
      example: "Total 100\nArchitecture and design ......... 25\nWorking integration + demo ...... 25\nTesting, security, deployment ... 20\nDocumentation ................... 15\nPresentation + defense .......... 15"
    },
    {
      title: "Recap: From Plan to Defense",
      bullets: [
        "Pick a realistic project with real integration points",
        "Plan with a proposal, diagrams and ADRs; build and integrate early",
        "Document, test and deploy so others can run it",
        "Present clearly, demo reliably and defend decisions with evidence"
      ],
      notes: "To conclude: a strong integration project is planned, built incrementally, tested, documented and explained honestly. If you can justify your choices and demonstrate them live, you are ready to work as a junior system integrator. Good luck with your defense."
    }
  ],
  lesson: [
    {
      heading: "Planning a System Integration Project",
      body: "A system integration project combines separate components into a coordinated whole, for example a web front end, an API, a database and one or more third-party services. Start by choosing a real problem with clear users, such as a clinic appointment system for a barangay, an enrollment and payment system for a school, or a permit tracking system for a municipal office. Define what is in scope and what is not, and state measurable success criteria like 95 percent of API calls succeed within 500 milliseconds.\n\nA sample project proposal outline: (1) Title and team members; (2) Problem statement and objectives; (3) Scope and out-of-scope; (4) Functional and non-functional requirements; (5) Proposed architecture diagram and integration points; (6) Technology stack with justification; (7) Testing and deployment plan; (8) Timeline and responsibilities; (9) Risks and mitigation. Keep it to a few pages."
    },
    {
      heading: "Designing and Building the System",
      body: "Design before coding. Produce a context diagram showing the system and external actors, a component diagram showing modules and their interfaces, and a deployment diagram showing where each part runs. Define API contracts early, using OpenAPI or example JSON, so teammates can work in parallel. Choose an integration style deliberately: REST for request-response, messaging for decoupled asynchronous work, file or database integration only when the situation demands it.\n\nDuring the build, work in short iterations. Begin with a thin end-to-end slice, for example a user logs in, creates a record and sees a confirmation SMS, then add features. Use Git branches and pull requests, automate tests and builds with a CI pipeline, and package services with Docker so that the system runs the same on every laptop. Integrate continuously; leaving integration to the last week is the most common cause of failure."
    },
    {
      heading: "Documenting the Project",
      body: "Documentation proves that the system can be understood, run and maintained by others. The minimum package includes a README with setup and run instructions, an architecture document with diagrams and Architecture Decision Records, API documentation (a Postman collection or OpenAPI file), a test report summarizing test cases and results, a deployment guide, and a short user manual with screenshots.\n\nAn Architecture Decision Record is a brief note with the title, context, options considered, decision and consequences. Writing them as decisions are made gives you ready answers for the defense and demonstrates engineering maturity. Include a section on known limitations and future work; being honest about weaknesses earns more credit than hiding them."
    },
    {
      heading: "Presenting and Demonstrating",
      body: "A strong presentation tells a story in about 10 to 15 minutes: the problem and users, the solution, the architecture and integrations, a live demonstration, test and deployment results, then limitations and future work. Use diagrams rather than paragraphs, make every team member speak, and rehearse with a timer.\n\nFor the demonstration, script one or two realistic user stories and prepare seed data and test accounts in advance. Show the integration actually happening: an API call in the logs, a webhook arriving, a database row changing. Prepare for failure with a recorded video and screenshots, and avoid depending on unreliable venue internet. A calm recovery from a failed step often impresses a panel more than a flawless but shallow demo."
    },
    {
      heading: "Defending Your Architecture",
      body: "The architecture defense is a question-and-answer session in which the panel tests whether you understand your design. Expect questions on why you chose a technology, what alternatives you considered, what happens when a component fails, how data is secured, how the system was tested and how it would scale. Answer with reasoning and evidence: point to diagrams, ADRs, test results and load test numbers.\n\nUse the structure claim, reason, trade-off. For example: We used REST because the partner only offers a REST sandbox; the trade-off is tight request-response coupling, so we added timeouts and retries. If you do not know an answer, say so and explain how you would find it. Every member should understand the entire system, not just their own module."
    },
    {
      heading: "Evaluation and the Sample Defense Rubric",
      body: "Projects are usually evaluated on both the product and the process. A sample 100-point defense rubric: Architecture and design quality (25), including clarity of diagrams, appropriate integration styles and justified decisions; Working integration and demonstration (25), including real data flow between components; Testing, security and deployment (20), including unit and API tests, authentication and a repeatable deployment; Documentation (15); and Presentation and defense (15), including clarity, teamwork and quality of answers.\n\nPeers and instructors may also use a self-evaluation: what worked, what failed, lessons learned. Individual grades may be adjusted using Git contribution history and performance during questioning. Reading the rubric at the start of the project lets you plan your time against the criteria that carry the most points."
    }
  ],
  glossary: [
    { term: "System Integration", definition: "The process of connecting separate software, hardware or services so they work together as one coordinated system." },
    { term: "Project Proposal", definition: "A document stating the problem, objectives, scope, proposed solution, schedule and risks of a project for approval." },
    { term: "Integration Point", definition: "A place where two components or systems exchange data or commands, such as an API endpoint or message queue." },
    { term: "Architecture Decision Record (ADR)", definition: "A short document capturing an important design decision, its context, the options considered and its consequences." },
    { term: "Architecture Defense", definition: "A panel session where the team justifies its design decisions, trade-offs and risks through questions and answers." },
    { term: "Thin Vertical Slice", definition: "A minimal end-to-end implementation of one feature through all layers, used to prove integration early." },
    { term: "User Story", definition: "A short description of a feature from the user's viewpoint, such as: As a patient, I want to book an appointment online." },
    { term: "Rubric", definition: "A scoring guide listing evaluation criteria and the points assigned to each level of performance." }
  ],
  quiz: [
    {
      q: "What makes a project a system integration project?",
      choices: ["It has a colorful user interface", "It combines separate components or services so they exchange data and work together", "It uses only one programming language", "It runs on a single laptop with no network"],
      answer: 1,
      explain: "Integration means connecting independent components or services into a coordinated whole."
    },
    {
      q: "Which section of a proposal specifically tells the panel how components communicate?",
      choices: ["Acknowledgments", "Timeline", "Team biography", "Architecture and integration points"],
      answer: 3,
      explain: "The architecture section with integration points shows which systems exchange data and how."
    },
    {
      q: "When should integration between components first be attempted?",
      choices: ["As early as possible, with a thin end-to-end slice", "The week before the defense", "After documentation is finished", "Never; unit tests are enough"],
      answer: 0,
      explain: "Early integration exposes interface problems while there is still time to fix them."
    },
    {
      q: "What is an Architecture Decision Record (ADR)?",
      choices: ["A budget spreadsheet", "A log of server errors", "A short note recording a design decision, options considered and consequences", "A user manual"],
      answer: 2,
      explain: "ADRs capture the reasoning behind decisions, which is valuable during the defense and maintenance."
    },
    {
      q: "Which is the best way to prepare for a live demo that might fail?",
      choices: ["Hope the venue internet works", "Skip the demo", "Demo only slides", "Prepare seed data, rehearse, and keep a recorded backup video"],
      answer: 3,
      explain: "Preparation and a backup protect you from environment problems such as poor connectivity."
    },
    {
      q: "A panelist asks: What happens if the payment API is down? What is the strongest kind of answer?",
      choices: ["That will not happen", "We handle it with timeouts, retries and a clear pending status, as shown in our tests", "I did not work on that module", "Ask my groupmate"],
      answer: 1,
      explain: "A strong answer shows a designed failure-handling strategy backed by evidence."
    },
    {
      q: "Which is the best structure for answering defense questions?",
      choices: ["Claim, reason, trade-off", "Apologize, change topic, end", "Read the slide aloud", "Give the longest answer possible"],
      answer: 0,
      explain: "Stating a claim, its reason and its trade-off shows that the decision was deliberate."
    },
    {
      q: "In the sample rubric, which criteria group carries the largest points together with working integration?",
      choices: ["Presentation and defense (15)", "Documentation (15)", "Architecture and design quality (25)", "Testing, security and deployment (20)"],
      answer: 2,
      explain: "Architecture and design quality and working integration each carry 25 points, the largest weights."
    },
    {
      q: "Which item belongs in a minimum documentation package?",
      choices: ["Personal passwords", "A README with setup and run instructions", "Unrelated tutorials", "A copy of the competitor's source code"],
      answer: 1,
      explain: "A README lets anyone set up and run the system; credentials must never be published."
    },
    {
      q: "What is the best response if you are asked something you do not know during the defense?",
      choices: ["Make up a confident answer", "Stay silent", "Say you do not know yet and explain how you would find out", "Blame another team member"],
      answer: 2,
      explain: "Honesty combined with a plan to find the answer shows professionalism and critical thinking."
    }
  ],
  activities: [
    {
      title: "Draft a Project Proposal and Architecture Diagram",
      type: "Group",
      minutes: 30,
      instructions: [
        "Choose a local problem (for example an LGU permit tracker, clinic queueing, school enrollment with online payment or a campus canteen ordering system).",
        "Write a 2 to 3 page proposal following the outline: problem, objectives, scope, requirements, architecture and integration points, tech stack, test and deployment plan, timeline, risks.",
        "Draw a component diagram showing at least three components or external services and label each integration point with its protocol (for example REST/JSON, webhook, SMTP).",
        "Write two Architecture Decision Records for important choices, each listing at least two alternatives.",
        "Present the proposal in 5 minutes and answer two questions from another group."
      ],
      deliverable: "Proposal document (PDF), architecture diagram, two ADRs and the peer feedback notes.",
      rubric: [
        { criteria: "Problem, scope and measurable objectives are clear and realistic", points: 7 },
        { criteria: "Architecture diagram with labeled integration points", points: 9 },
        { criteria: "ADRs with alternatives and trade-offs", points: 8 },
        { criteria: "Quality of the 5-minute pitch and handling of questions", points: 6 }
      ]
    },
    {
      title: "Mock Architecture Defense",
      type: "Group",
      minutes: 40,
      instructions: [
        "Using your proposal (or a project in progress), prepare a 7-minute presentation with a 3-minute scripted demo or screenshot walkthrough.",
        "Prepare answers to at least eight likely panel questions about alternatives, failure handling, security, testing and scalability, using the claim-reason-trade-off format.",
        "Present to a panel of two or three classmates acting as evaluators, followed by 5 minutes of questions.",
        "Panelists score the team using the defense rubric (architecture, integration and demo, testing and security, documentation, presentation) and give written comments.",
        "Write a half-page reflection listing three strengths, three weaknesses and an improvement plan."
      ],
      deliverable: "Presentation slides, the question and answer preparation sheet, the completed panel score sheets and the reflection.",
      rubric: [
        { criteria: "Presentation structure, clarity and timing", points: 7 },
        { criteria: "Demo quality and visible evidence of integration", points: 8 },
        { criteria: "Depth and honesty of answers during the defense", points: 10 },
        { criteria: "Reflection and improvement plan based on feedback", points: 5 }
      ]
    }
  ],
  references: [
    "Project Management Institute. (2021). A guide to the project management body of knowledge (PMBOK guide) (7th ed.). Project Management Institute.",
    "Sommerville, I. (2016). Software engineering (10th ed.). Pearson.",
    "Bass, L., Clements, P., & Kazman, R. (2021). Software architecture in practice (4th ed.). Addison-Wesley.",
    "Brown, S. (n.d.). The C4 model for visualising software architecture. https://c4model.com"
  ]
});
