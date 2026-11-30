window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  "id": 2,
  "title": "Fundamentals of Software Architecture",
  "focus": "Architecture vs. design, components, layers, quality attributes",
  "summary": "Understand what software architecture is and how it differs from detailed design. Learn about components, connectors, and layers, and see how quality attributes such as performance, security, and availability drive architectural decisions.",
  "duration": "45 min",
  "objectives": [
    "Distinguish software architecture from detailed software design.",
    "Identify the main structural elements of an architecture: components, connectors, and layers.",
    "Explain key quality attributes and how they influence architectural decisions.",
    "Evaluate simple trade-offs between competing quality attributes in a given scenario."
  ],
  "slides": [
    {
      "title": "Fundamentals of Software Architecture",
      "bullets": [
        "System Integration and Architecture - Topic 2",
        "The big decisions that shape a system",
        "Components, layers, and quality attributes"
      ],
      "notes": "Welcome students back. Last time we saw why systems need to be integrated. Today we study the blueprint that makes this possible: software architecture."
    },
    {
      "title": "What Is Software Architecture?",
      "bullets": [
        "The fundamental organization of a system: its elements, their relationships, and guiding principles",
        "A set of significant decisions that are costly to change later",
        "Acts as a blueprint and as a communication tool among stakeholders",
        "Shaped by requirements, constraints, and quality goals"
      ],
      "notes": "A common definition says architecture is the set of structures needed to reason about a system. Emphasize that architecture is about the decisions that are hard to reverse, such as the choice of platform, how parts communicate, and where data lives.",
      "example": "Early decision: build the school enrollment system as a web app with one central database.\nHard to change later: moving to many separate services after 50,000 students are enrolled."
    },
    {
      "title": "Architecture vs. Design",
      "bullets": [
        "Architecture: high-level structure, major components, technology choices, quality goals",
        "Design: detailed structure inside a component - classes, methods, algorithms, data structures",
        "Architecture decisions are broad and costly to change; design decisions are local and easier to change",
        "The boundary is a spectrum, not a sharp line"
      ],
      "notes": "Use a house analogy. Architecture decides how many floors, where the load-bearing walls and utilities go. Design decides the cabinet layout in one room. Both matter, but changing the foundation is far more costly than moving a cabinet.",
      "example": "Architecture: 'Use a REST API between the mobile app and the server.'\nDesign: 'The PaymentService class uses the Strategy pattern for payment methods.'"
    },
    {
      "title": "Why Architecture Matters",
      "bullets": [
        "Determines quality: speed, security, reliability",
        "Enables teams to work in parallel on separate parts",
        "Controls cost of change and long-term maintenance",
        "Reduces project risk by exposing problems early",
        "Supports integration with other systems"
      ],
      "notes": "Many project failures come from architecture mistakes made early. A good architecture lets several teams work at once and lets the system evolve. It also documents why decisions were made."
    },
    {
      "title": "Components and Connectors",
      "bullets": [
        "Component: a modular unit with a defined responsibility and interface",
        "Connector: the mechanism by which components interact (function call, HTTP, message queue)",
        "Interface: the contract that hides internal details",
        "Good components are cohesive and loosely coupled"
      ],
      "notes": "Components are the boxes and connectors are the arrows in an architecture diagram. Stress high cohesion, meaning a component does one thing well, and low coupling, meaning it depends on few other components and only through interfaces.",
      "example": "Component: PaymentService\nInterface:  POST /payments, GET /payments/{id}\nConnector:  HTTPS + JSON from the Web App component"
    },
    {
      "title": "Layers in Architecture",
      "bullets": [
        "Layering organizes components into levels of abstraction",
        "A layer uses services of the layer below and serves the layer above",
        "Typical: Presentation, Business Logic, Data Access, Database",
        "Benefits: separation of concerns, easier testing and replacement",
        "Cost: possible performance overhead and extra code"
      ],
      "notes": "Draw four stacked boxes. Explain the strict rule that a layer talks only to its neighbor below. Layers let you swap a database or user interface without rewriting the business rules.",
      "example": "Presentation   -> web pages, mobile screens\nBusiness Logic -> enrollment rules, fee computation\nData Access    -> repositories, queries\nDatabase       -> MySQL / PostgreSQL"
    },
    {
      "title": "Quality Attributes",
      "bullets": [
        "Non-functional properties describing how well the system performs its job",
        "Performance, scalability, availability, reliability",
        "Security, privacy, and compliance",
        "Maintainability, modifiability, testability",
        "Interoperability, usability, portability"
      ],
      "notes": "Functional requirements say what the system does. Quality attributes say how well. Architecture is mostly driven by quality attributes, because almost any functionality can be built in many ways, but speed or security depend heavily on structure."
    },
    {
      "title": "Key Quality Attributes Explained",
      "bullets": [
        "Performance: response time and throughput",
        "Scalability: ability to handle growth in users or data",
        "Availability: percentage of time the system is operational",
        "Security: protection of data and access",
        "Modifiability: how easily the system can be changed"
      ],
      "notes": "Give a concrete case. During enrollment week, thousands of students log in at once, so scalability and availability matter more than elegant code. A banking app puts security first.",
      "example": "Availability 99.9% -> about 8.8 hours of downtime per year\nAvailability 99.99% -> about 53 minutes of downtime per year"
    },
    {
      "title": "Quality Attribute Scenarios",
      "bullets": [
        "Make vague goals measurable: source, stimulus, response, measure",
        "Example: 'fast' becomes '95% of page loads under 2 seconds with 5,000 users'",
        "Scenarios can be tested and compared",
        "Used to evaluate candidate architectures"
      ],
      "notes": "Vague goals like 'the system must be fast' cannot be tested. A scenario states who does what, under what conditions, and how success is measured. This is the foundation of architecture evaluation methods.",
      "example": "Source: 5,000 students | Stimulus: log in during enrollment week\nResponse: system serves requests | Measure: 95% under 2 seconds, no downtime"
    },
    {
      "title": "Trade-offs Between Attributes",
      "bullets": [
        "Quality attributes often conflict",
        "Security checks can reduce performance",
        "High availability increases cost and complexity",
        "Flexibility can reduce speed and simplicity",
        "Architects document trade-offs and rank priorities with stakeholders"
      ],
      "notes": "No architecture is best at everything. Encrypting every field improves security but adds processing time. The architect's job is to choose the balance that fits the stakeholders' priorities and record why.",
      "example": "Decision record: Use a read cache for course listings.\nGain: faster pages. Cost: data may be up to 5 minutes stale."
    },
    {
      "title": "Summary and Recap",
      "bullets": [
        "Architecture = significant, hard-to-change structural decisions",
        "Design = detailed decisions within components",
        "Building blocks: components, connectors, interfaces, layers",
        "Quality attributes drive architecture; they must be measurable",
        "Trade-offs are unavoidable and must be documented",
        "Next topic: Architectural Styles and Patterns"
      ],
      "notes": "Recap the five points. Ask students to name a quality attribute that would dominate for a hospital system and one for a mobile game. Preview that next time we study named styles that package common architectural decisions."
    }
  ],
  "lesson": [
    {
      "heading": "What Software Architecture Is",
      "body": "Software architecture is the fundamental organization of a system, expressed through its components, the relationships among them, and the principles that guide its design and evolution. It is made up of the most significant decisions about a system: those that are difficult and expensive to change later, such as the choice of platform, how major parts communicate, and where data is stored.\n\nArchitecture serves two purposes. It is a blueprint that guides construction, and it is a shared vocabulary that lets developers, managers, and clients discuss the system. Because it connects requirements to implementation, it is the natural starting point for system integration work."
    },
    {
      "heading": "Architecture Versus Design",
      "body": "Architecture and design are related but not identical. Architecture concerns the system as a whole: its major components, how they interact, the technologies used, and the quality goals it must meet. Design concerns the inside of those components: the classes, methods, algorithms, and data structures that implement them.\n\nA helpful rule of thumb is cost of change. A decision that would force many teams to rework large parts of the system is architectural. A decision that affects only one module is usually design. In practice the line is blurry and depends on the size of the system, but keeping the distinction helps teams focus on the right level of detail at the right time."
    },
    {
      "heading": "Components, Connectors, and Layers",
      "body": "A component is a modular unit with a clear responsibility and a well-defined interface. Connectors describe how components interact, for example through function calls, HTTP requests, or message queues. Good components are cohesive, meaning each does one job well, and loosely coupled, meaning they depend on others only through stable interfaces.\n\nLayering is the most common way to organize components. Each layer provides services to the layer above and uses services from the layer below. A typical enterprise application has presentation, business logic, data access, and database layers. Layering supports separation of concerns and makes parts replaceable, though too many layers can add overhead."
    },
    {
      "heading": "Quality Attributes",
      "body": "Functional requirements describe what a system does; quality attributes describe how well it does it. Important quality attributes include performance, scalability, availability, reliability, security, maintainability, modifiability, testability, interoperability, and usability. Architecture influences these properties more than any other factor. For instance, a system that runs on a single server cannot easily become highly available, no matter how clean its code is.\n\nTo make quality attributes useful, they must be expressed as measurable scenarios. Instead of saying a system must be fast, state that ninety-five percent of enrollment page requests must complete in under two seconds when five thousand students are logged in."
    },
    {
      "heading": "Trade-offs and Architectural Decisions",
      "body": "Quality attributes frequently conflict. Strong encryption and thorough access checks improve security but may slow responses. Adding redundant servers raises availability but increases cost and complexity. Designing for flexibility can reduce performance and make the system harder to understand.\n\nBecause no architecture can maximize every attribute, architects work with stakeholders to rank priorities and then record decisions and their reasons, often in short architecture decision records. This documentation helps future teams understand why the system looks the way it does and prevents repeating past mistakes."
    }
  ],
  "glossary": [
    {
      "term": "Software Architecture",
      "definition": "The fundamental organization of a system, including its components, their relationships, and the principles guiding its design and evolution."
    },
    {
      "term": "Software Design",
      "definition": "The detailed definition of the internal structure of components, such as classes, methods, and algorithms."
    },
    {
      "term": "Component",
      "definition": "A modular, replaceable unit of a system with a defined responsibility and interface."
    },
    {
      "term": "Connector",
      "definition": "A mechanism that enables interaction between components, such as a procedure call, HTTP request, or message queue."
    },
    {
      "term": "Layer",
      "definition": "A grouping of components at one level of abstraction that provides services to the layer above and uses services of the layer below."
    },
    {
      "term": "Quality Attribute",
      "definition": "A measurable non-functional property of a system, such as performance, security, or availability."
    },
    {
      "term": "Cohesion and Coupling",
      "definition": "Cohesion is how focused a component is on one responsibility; coupling is how strongly components depend on one another. Aim for high cohesion and low coupling."
    },
    {
      "term": "Architecture Decision Record (ADR)",
      "definition": "A short document that records an architectural decision, its context, alternatives considered, and consequences."
    }
  ],
  "quiz": [
    {
      "q": "Which best describes software architecture?",
      "choices": [
        "The significant structural decisions about a system, including components and their relationships",
        "The color scheme of a user interface",
        "The syntax of a programming language",
        "The list of employees on a project"
      ],
      "answer": 0,
      "explain": "Architecture is the high-level organization of a system and the major decisions that shape it."
    },
    {
      "q": "Which of the following is an architectural decision rather than a detailed design decision?",
      "choices": [
        "Naming a local variable",
        "Choosing a sorting algorithm inside one method",
        "Deciding that the system will use a REST API between mobile app and server",
        "Choosing the loop structure in a function"
      ],
      "answer": 2,
      "explain": "How major parts communicate affects the whole system and is costly to change, so it is architectural."
    },
    {
      "q": "A component that does one job well and depends on few others is described as:",
      "choices": [
        "Low cohesion, high coupling",
        "High cohesion, high coupling",
        "Low cohesion, low coupling",
        "High cohesion, low coupling"
      ],
      "answer": 3,
      "explain": "Good components are cohesive (focused) and loosely coupled (few dependencies)."
    },
    {
      "q": "In a strictly layered architecture, which layer typically talks directly to the database?",
      "choices": [
        "Presentation layer",
        "Data access layer",
        "Network layer of the user's browser",
        "Any layer equally"
      ],
      "answer": 1,
      "explain": "The data access layer encapsulates database operations; the upper layers use it rather than the database directly."
    },
    {
      "q": "Which is a quality attribute?",
      "choices": [
        "The system shall let students enroll in courses",
        "The registrar can print a report",
        "The login button is blue",
        "Availability"
      ],
      "answer": 3,
      "explain": "Availability is a non-functional quality attribute; the others describe functions or surface features."
    },
    {
      "q": "A system must stay operational 99.9% of the time. Which quality attribute is this?",
      "choices": [
        "Availability",
        "Usability",
        "Portability",
        "Testability"
      ],
      "answer": 0,
      "explain": "Availability measures the proportion of time a system is operational."
    },
    {
      "q": "Why should the requirement 'the system must be fast' be rewritten as a quality attribute scenario?",
      "choices": [
        "To make it longer",
        "Because speed does not matter",
        "To make it measurable and testable",
        "To remove stakeholders"
      ],
      "answer": 2,
      "explain": "Scenarios specify stimulus, response, and a measure so the goal can be verified."
    },
    {
      "q": "Adding redundant servers to improve availability most likely has which trade-off?",
      "choices": [
        "Lower cost and lower complexity",
        "Reduced security always",
        "No effect on cost",
        "Higher cost and complexity"
      ],
      "answer": 3,
      "explain": "Redundancy improves availability but requires more hardware, money, and coordination."
    },
    {
      "q": "What is the role of a connector in an architecture?",
      "choices": [
        "It defines how components interact",
        "It stores data permanently",
        "It draws the user interface",
        "It compiles the code"
      ],
      "answer": 0,
      "explain": "Connectors such as HTTP calls or message queues are the interaction mechanisms between components."
    },
    {
      "q": "Why are architectural decisions recorded in documents such as ADRs?",
      "choices": [
        "To satisfy printing requirements",
        "To avoid using diagrams",
        "So future teams understand why choices were made",
        "To replace testing"
      ],
      "answer": 2,
      "explain": "Recording context and consequences preserves the reasoning behind decisions for later maintenance and evolution."
    }
  ],
  "activities": [
    {
      "title": "Architecture vs. Design Sorting and Quality Scenarios",
      "type": "Individual",
      "minutes": 20,
      "instructions": [
        "You are given a list of ten decisions for an online enrollment system (for example: use a cloud database, name the method calculateFee, split the system into web, API, and database tiers, use a for-loop for totals).",
        "Classify each decision as Architecture or Design and give a one-sentence reason based on cost of change.",
        "Choose three quality attributes most important for an enrollment system.",
        "Write one measurable quality attribute scenario for each, stating source, stimulus, response, and measure."
      ],
      "deliverable": "A table with ten classified decisions and reasons, plus three written quality attribute scenarios.",
      "rubric": [
        {
          "criteria": "Decisions correctly classified with sound reasoning",
          "points": 10
        },
        {
          "criteria": "Quality attributes appropriate to the context",
          "points": 10
        },
        {
          "criteria": "Scenarios are specific and measurable",
          "points": 10
        }
      ]
    },
    {
      "title": "Trade-off Workshop: Hospital Appointment System",
      "type": "Group",
      "minutes": 25,
      "instructions": [
        "Form groups of 3 to 4. Scenario: a provincial hospital needs an online appointment system used by patients, doctors, and clerks.",
        "Rank the top five quality attributes for this system and justify the ranking.",
        "Sketch a layered architecture with at least four layers, naming two components in each layer.",
        "Identify two trade-offs between quality attributes in your design and state which side your group chose and why.",
        "Present your design and trade-offs to the class."
      ],
      "deliverable": "A one-page layered architecture sketch, a ranked list of quality attributes, and a short write-up of two trade-offs.",
      "rubric": [
        {
          "criteria": "Layered sketch is logical, with appropriate components per layer",
          "points": 10
        },
        {
          "criteria": "Quality attribute ranking and trade-off reasoning is well justified",
          "points": 10
        },
        {
          "criteria": "Clarity of presentation and group collaboration",
          "points": 10
        }
      ]
    }
  ],
  references: [
    "Bass, L., Clements, P., & Kazman, R. (2021). Software architecture in practice (4th ed.). Addison-Wesley.",
    "Richards, M., & Ford, N. (2020). Fundamentals of software architecture: An engineering approach. O'Reilly Media.",
    "ISO/IEC/IEEE. (2011). ISO/IEC/IEEE 42010:2011 Systems and software engineering: Architecture description. International Organization for Standardization.",
    "ISO/IEC. (2011). ISO/IEC 25010:2011 Systems and software engineering: Systems and software quality requirements and evaluation (SQuaRE): System and software quality models. International Organization for Standardization."
  ]
});
