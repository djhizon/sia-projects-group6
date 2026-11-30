window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  "id": 3,
  "title": "Architectural Styles and Patterns",
  "focus": "Layered, client-server, MVC, SOA, event-driven architecture",
  "summary": "Survey the most widely used architectural styles: layered, client-server, MVC, service-oriented, and event-driven architecture. Learn what problem each solves, its strengths and weaknesses, and how to choose a suitable style for a given system.",
  "duration": "50 min",
  "objectives": [
    "Describe the structure and purpose of layered, client-server, MVC, SOA, and event-driven styles.",
    "Differentiate an architectural style from an architectural pattern.",
    "Compare the strengths and weaknesses of each style against quality attributes.",
    "Select and justify an appropriate style for a given real-world scenario."
  ],
  "slides": [
    {
      "title": "Architectural Styles and Patterns",
      "bullets": [
        "System Integration and Architecture - Topic 3",
        "Reusable solutions to recurring structural problems",
        "Layered, client-server, MVC, SOA, event-driven"
      ],
      "notes": "Welcome the class. In the previous topic we learned about components, layers, and quality attributes. Today we meet named, proven structures that architects reuse instead of inventing from scratch."
    },
    {
      "title": "Styles vs. Patterns",
      "bullets": [
        "Architectural style: a broad organizing principle for the whole system (components, connectors, constraints)",
        "Architectural pattern: a reusable solution to a specific recurring problem at architecture level",
        "In practice the terms overlap; MVC and layered are called both",
        "Real systems usually combine several styles"
      ],
      "notes": "Do not get stuck on terminology. A style gives a vocabulary such as 'clients and servers' while a pattern is a recipe for a problem. What matters is knowing what each structure offers and costs. Most real systems mix styles."
    },
    {
      "title": "Layered Architecture",
      "bullets": [
        "Components organized in horizontal layers, each using only the layer below",
        "Typical: presentation, business, persistence, database",
        "Strengths: separation of concerns, easy to understand, testable",
        "Weaknesses: performance overhead, risk of the monolithic 'big ball of mud'",
        "Common for enterprise and school information systems"
      ],
      "notes": "Layered architecture is the default starting point for many business applications. It is easy to teach and staff. The danger is that every request must pass through every layer and the layers can become tightly tied together over time.",
      "example": "Browser -> Controller (presentation)\n       -> EnrollmentService (business rules)\n       -> StudentRepository (persistence)\n       -> MySQL (database)"
    },
    {
      "title": "Client-Server Architecture",
      "bullets": [
        "Clients request services; servers provide them",
        "Communication over a network using protocols such as HTTP",
        "Servers centralize data and logic; clients focus on presentation",
        "Strengths: central control, shared resources, easy updates",
        "Weaknesses: server is a bottleneck and single point of failure"
      ],
      "notes": "Almost every web and mobile app is client-server. Ask students to identify the client and server in GCash. The phone app is the client; the provider's servers are the server. Note that scaling and failure of the server must be planned.",
      "example": "GET /api/courses/CS101 HTTP/1.1\nHost: sis.school.edu.ph\nAccept: application/json\n\nHTTP/1.1 200 OK\n{\"code\":\"CS101\",\"units\":3}"
    },
    {
      "title": "MVC: Model-View-Controller",
      "bullets": [
        "Model: data and business rules",
        "View: what the user sees",
        "Controller: handles input, updates model, selects view",
        "Separates user interface from logic so each can change independently",
        "Used by frameworks such as Laravel, Django (MTV), Spring MVC, ASP.NET MVC"
      ],
      "notes": "MVC is a pattern for the presentation layer. The user clicks, the controller interprets the action, the model changes state, and the view renders the new state. It lets designers work on views while programmers work on models.",
      "example": "User submits form -> Controller.enroll(studentId, courseId)\nController asks Model to save enrollment\nController selects View 'enrollment_success'"
    },
    {
      "title": "Service-Oriented Architecture (SOA)",
      "bullets": [
        "Business functions exposed as reusable, loosely coupled services",
        "Services have published contracts (WSDL, REST/OpenAPI) and communicate over a network",
        "Often uses an Enterprise Service Bus for routing and transformation",
        "Strengths: reuse, interoperability, integration of legacy systems",
        "Weaknesses: governance overhead, network latency, complex ESB"
      ],
      "notes": "SOA is directly relevant to system integration. A bank may expose 'Check Balance' as a service used by its app, ATM, and partner wallets. Microservices are a modern, finer-grained evolution of the same idea, with lightweight communication instead of a heavy central bus.",
      "example": "Service: StudentRecordService\nOperation: GET /students/{id}\nConsumers: LMS, Library, Cashier, Mobile App\nContract: OpenAPI document"
    },
    {
      "title": "Event-Driven Architecture (EDA)",
      "bullets": [
        "Components communicate by producing and consuming events",
        "Event: a notification that something happened (OrderPlaced)",
        "Producers do not know who consumes; a broker delivers events",
        "Strengths: loose coupling, scalability, real-time reactions",
        "Weaknesses: harder to trace and debug, eventual consistency"
      ],
      "notes": "In EDA the enrollment system just announces 'StudentEnrolled'. The LMS, cashier, and email service each react on their own. Adding a new consumer requires no change to the producer. The price is harder debugging because the flow is not a simple call chain.",
      "example": "{\n  \"event\": \"StudentEnrolled\",\n  \"studentId\": \"2026-00123\",\n  \"course\": \"CS101\",\n  \"time\": \"2026-08-04T09:30:00+08:00\"\n}"
    },
    {
      "title": "Event-Driven Building Blocks",
      "bullets": [
        "Producer (publisher) emits events",
        "Broker or message queue (Kafka, RabbitMQ) stores and routes them",
        "Consumer (subscriber) reacts to events",
        "Publish/subscribe: many consumers per event",
        "Asynchronous: producer does not wait for consumers"
      ],
      "notes": "Explain the mailbox analogy. The producer drops a message in a channel and moves on. Consumers pick it up when ready. This allows spikes in traffic to be absorbed by the queue.",
      "example": "[Enrollment Service] --publish--> [Broker: topic enrollments]\n[Broker] --> [LMS Account Service]\n[Broker] --> [Billing Service]\n[Broker] --> [Email Notifier]"
    },
    {
      "title": "Comparing the Styles",
      "bullets": [
        "Layered: simple, good maintainability; weaker scalability",
        "Client-server: central control; server bottleneck",
        "MVC: clean UI separation; applies mainly to the presentation tier",
        "SOA: strong reuse and integration; governance cost",
        "EDA: high scalability and decoupling; complex tracing"
      ],
      "notes": "Relate each style back to quality attributes from last topic. No style wins everywhere. The comparison helps us choose based on what the system values most."
    },
    {
      "title": "Choosing and Combining Styles",
      "bullets": [
        "Start from the top quality attributes and constraints",
        "Small campus system: layered client-server with MVC",
        "Many partner systems to connect: SOA or API-based services",
        "Real-time notifications and high volume: add event-driven",
        "Avoid over-engineering; add complexity only when needed"
      ],
      "notes": "Real systems combine styles. A school portal can be a layered client-server web app using MVC internally, exposing services to partners, and publishing events for notifications. Warn against choosing a trendy style without a real need.",
      "example": "Enrollment portal = Client-Server (web) + Layered (backend) + MVC (UI) + EDA (notifications)"
    },
    {
      "title": "Summary and Recap",
      "bullets": [
        "Styles are reusable organizing structures with known strengths and costs",
        "Layered and client-server are foundations for many systems",
        "MVC separates presentation concerns",
        "SOA and EDA enable loosely coupled integration",
        "Choose by quality attributes and combine thoughtfully",
        "Next topic: System Architecture Modeling"
      ],
      "notes": "Recap by asking which style fits a flash-sale shopping app, a legacy bank integration, and a small barangay records app. Preview that next we learn how to draw and document these architectures with UML and diagrams."
    }
  ],
  "lesson": [
    {
      "heading": "Architectural Styles and Patterns",
      "body": "An architectural style is a broad organizing principle that defines the kinds of components in a system, the connectors between them, and the rules about how they may be combined. An architectural pattern is a reusable solution to a specific recurring architectural problem. The two ideas overlap, and well-known structures such as layered architecture and MVC are called both. What matters in practice is understanding what problem each structure solves and what it costs.\n\nReal systems almost never use a single style. A typical enterprise application may be layered internally, exposed to users through a client-server web interface, structured with MVC in the presentation tier, and connected to other systems through services and events."
    },
    {
      "heading": "Layered and Client-Server Architectures",
      "body": "In layered architecture, components are grouped into horizontal layers such as presentation, business logic, persistence, and database. Each layer depends only on the one beneath it. This yields separation of concerns, easier testing, and the freedom to replace a layer, but it can add overhead and, if not disciplined, grow into a tightly tangled monolith.\n\nClient-server architecture divides a system into clients that request services and servers that provide them over a network. Web browsers and mobile apps are clients; application and database servers are servers. Central control makes security, updates, and data sharing easier, but the server can become a performance bottleneck and a single point of failure unless it is replicated and monitored."
    },
    {
      "heading": "Model-View-Controller",
      "body": "MVC separates an interactive application into three parts. The model holds data and business rules, the view presents information to the user, and the controller receives input, updates the model, and chooses the next view. Because each part has a distinct responsibility, user interface changes do not require changes to business logic, and the model can be tested without a screen.\n\nMVC is mainly a pattern for the presentation tier, not for the whole system. Many popular web frameworks such as Laravel, Spring MVC, and ASP.NET MVC are built around it, and Django uses a close variant often called MTV."
    },
    {
      "heading": "Service-Oriented Architecture",
      "body": "Service-oriented architecture structures an organization's capabilities as services: self-contained, reusable units with published contracts that communicate over a network. A student records service, for example, might be consumed by the LMS, library, cashier, and mobile app, so the logic exists once and is reused. SOA is valuable for integration because legacy systems can be wrapped as services and combined into new business processes.\n\nTraditional SOA often used SOAP, WSDL, and an enterprise service bus. Microservices are a more recent evolution with smaller, independently deployable services and lightweight communication such as REST or messaging. Both approaches require strong governance, versioning, and attention to network latency and failure."
    },
    {
      "heading": "Event-Driven Architecture and Choosing a Style",
      "body": "In event-driven architecture, components communicate by publishing and consuming events, which are notifications that something has happened. Producers do not know who will react; a broker such as Kafka or RabbitMQ delivers events to interested consumers. This produces loose coupling and good scalability, and new consumers can be added without modifying the producer. The trade-offs are harder debugging, since there is no single call chain, and eventual consistency between components.\n\nChoosing a style begins with the most important quality attributes and constraints. Prefer the simplest structure that meets the needs: a small campus system may need only a layered client-server design with MVC, while a payment network or large integration project benefits from services and events. Combine styles deliberately and avoid adopting a style only because it is fashionable."
    }
  ],
  "glossary": [
    {
      "term": "Architectural Style",
      "definition": "A broad organizing principle describing component types, connectors, and constraints for a family of systems."
    },
    {
      "term": "Architectural Pattern",
      "definition": "A reusable solution to a recurring problem in software architecture, such as MVC."
    },
    {
      "term": "Layered Architecture",
      "definition": "A style that organizes components in layers where each layer uses only the services of the layer below."
    },
    {
      "term": "Client-Server",
      "definition": "A style where clients request services over a network and servers fulfil those requests."
    },
    {
      "term": "MVC (Model-View-Controller)",
      "definition": "A pattern separating data and rules (model), presentation (view), and input handling (controller)."
    },
    {
      "term": "SOA (Service-Oriented Architecture)",
      "definition": "A style in which business capabilities are offered as reusable, loosely coupled network services with defined contracts."
    },
    {
      "term": "Event-Driven Architecture",
      "definition": "A style in which components communicate asynchronously by producing and consuming events through a broker."
    },
    {
      "term": "Message Broker",
      "definition": "Middleware, such as RabbitMQ or Kafka, that receives, stores, and routes messages or events between producers and consumers."
    }
  ],
  "quiz": [
    {
      "q": "In a layered architecture, a layer typically depends on:",
      "choices": [
        "Only the layer directly below it",
        "Every other layer",
        "Only the layer above it",
        "No other layer"
      ],
      "answer": 0,
      "explain": "Layers use the services of the layer beneath them, which keeps dependencies orderly."
    },
    {
      "q": "In the client-server style, which is the server's role?",
      "choices": [
        "Send requests for services",
        "Draw the user's screen locally",
        "Provide services in response to client requests",
        "Replace the network"
      ],
      "answer": 2,
      "explain": "Servers provide services and resources; clients initiate requests."
    },
    {
      "q": "In MVC, which component handles user input and decides which view to show?",
      "choices": [
        "Model",
        "View",
        "Database",
        "Controller"
      ],
      "answer": 3,
      "explain": "The controller interprets user input, updates the model, and selects the view."
    },
    {
      "q": "What is a major weakness of the client-server style?",
      "choices": [
        "No central control",
        "The server can be a bottleneck and single point of failure",
        "Clients cannot use networks",
        "It cannot be used for web applications"
      ],
      "answer": 1,
      "explain": "Centralizing services on a server creates a potential performance and availability risk."
    },
    {
      "q": "Which style is best described as exposing business functions as reusable, loosely coupled services with published contracts?",
      "choices": [
        "Layered",
        "MVC",
        "Pipe-and-filter only",
        "SOA"
      ],
      "answer": 3,
      "explain": "SOA structures capabilities as services with defined contracts."
    },
    {
      "q": "In event-driven architecture, how does a producer relate to consumers?",
      "choices": [
        "The producer publishes an event without knowing who consumes it",
        "The producer calls each consumer directly and waits",
        "Consumers must edit the producer's code",
        "There are no consumers"
      ],
      "answer": 0,
      "explain": "Producers publish events to a broker; consumers subscribe independently, giving loose coupling."
    },
    {
      "q": "Which is a common drawback of event-driven architecture?",
      "choices": [
        "Tight coupling between producers and consumers",
        "It cannot scale",
        "Difficulty tracing and debugging the flow of events",
        "It requires no network"
      ],
      "answer": 2,
      "explain": "Without a single call chain, following an event through many consumers is harder; consistency is also eventual."
    },
    {
      "q": "A school wants one student-records capability reused by the LMS, library, and cashier. Which style fits best?",
      "choices": [
        "Copying the database into each system by hand",
        "Using only MVC",
        "Building three separate unrelated systems",
        "SOA with a shared student record service"
      ],
      "answer": 3,
      "explain": "SOA offers the capability once as a service that many consumers reuse."
    },
    {
      "q": "MVC is mainly applied to which part of a system?",
      "choices": [
        "The presentation tier of an application",
        "The network hardware",
        "The operating system kernel",
        "Backup scheduling"
      ],
      "answer": 0,
      "explain": "MVC organizes user interface handling; it is usually used inside the presentation tier."
    },
    {
      "q": "Which statement about choosing architectural styles is most accurate?",
      "choices": [
        "Always use the newest style",
        "A system may use only one style, never more",
        "Real systems often combine styles based on key quality attributes",
        "Style choice never affects quality attributes"
      ],
      "answer": 2,
      "explain": "Styles are chosen and combined according to priorities such as scalability, maintainability, and integration needs."
    }
  ],
  "activities": [
    {
      "title": "Match the Style: Scenario Analysis",
      "type": "Individual",
      "minutes": 20,
      "instructions": [
        "Read four scenarios: (a) a small barangay residents database, (b) a bank exposing balance checks to partner wallets, (c) a flash-sale shopping app with sudden traffic spikes, (d) a web portal where designers and developers work separately.",
        "For each scenario, choose the best-fitting primary style from layered, client-server, MVC, SOA, or event-driven.",
        "Justify each choice in two or three sentences, naming at least one quality attribute.",
        "State one weakness of each chosen style in that scenario."
      ],
      "deliverable": "A four-row table with the chosen style, justification, and one weakness per scenario.",
      "rubric": [
        {
          "criteria": "Style choices are appropriate for each scenario",
          "points": 10
        },
        {
          "criteria": "Justifications reference quality attributes accurately",
          "points": 10
        },
        {
          "criteria": "Weaknesses are correctly identified and relevant",
          "points": 10
        }
      ]
    },
    {
      "title": "Design a Hybrid Architecture: Campus Enrollment Platform",
      "type": "Group",
      "minutes": 30,
      "instructions": [
        "Form groups of 3 to 4. Design an enrollment platform that must serve web and mobile users, integrate with the cashier and LMS, and send notifications.",
        "Draw a diagram that combines at least three styles (for example client-server, layered, MVC, and event-driven).",
        "Label each part of your diagram with the style it uses and list the events and services involved.",
        "Write a short rationale explaining why each style was selected and one risk of the combination.",
        "Present for two minutes and answer one question from another group."
      ],
      "deliverable": "A labeled hybrid architecture diagram, a list of services and events, and a one-paragraph rationale including one risk.",
      "rubric": [
        {
          "criteria": "Diagram correctly combines at least three styles with clear labels",
          "points": 10
        },
        {
          "criteria": "Rationale and risk analysis are sound",
          "points": 10
        },
        {
          "criteria": "Presentation clarity and team participation",
          "points": 10
        }
      ]
    }
  ],
  references: [
    "Buschmann, F., Meunier, R., Rohnert, H., Sommerlad, P., & Stal, M. (1996). Pattern-oriented software architecture, Volume 1: A system of patterns. Wiley.",
    "Fowler, M. (2002). Patterns of enterprise application architecture. Addison-Wesley.",
    "Richards, M., & Ford, N. (2020). Fundamentals of software architecture: An engineering approach. O'Reilly Media.",
    "Bass, L., Clements, P., & Kazman, R. (2021). Software architecture in practice (4th ed.). Addison-Wesley.",
    "Erl, T. (2005). Service-oriented architecture: Concepts, technology, and design. Prentice Hall."
  ]
});
