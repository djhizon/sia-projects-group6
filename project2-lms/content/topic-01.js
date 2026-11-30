window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 1,
  title: "Introduction to System Integration",
  focus: "What is system integration? Integration challenges, real-world examples, system components",
  summary: "Learn what system integration means and why organizations rarely run on a single application. Explore the common challenges of connecting systems, study real-world Philippine and global examples, and identify the components that make integration work.",
  duration: "45 min",
  objectives: [
    "Define system integration and explain why organizations need it.",
    "Identify the main technical and organizational challenges of integrating systems.",
    "Analyze real-world integration examples such as GCash, hospital systems, and school enrollment platforms.",
    "Describe the core components of an integrated system: applications, data stores, middleware, interfaces, and networks."
  ],
  slides: [
    {
      title: "Introduction to System Integration",
      bullets: [
        "System Integration and Architecture - Topic 1",
        "Connecting separate systems so they work as one",
        "Why it matters in every modern organization"
      ],
      notes: "Welcome the class and introduce the course. Explain that almost no organization uses a single program for everything. Today we learn how separate systems are made to cooperate."
    },
    {
      title: "What Is System Integration?",
      bullets: [
        "Process of linking different subsystems, applications, and data sources into one cooperating whole",
        "Goal: data and functions flow smoothly across system boundaries",
        "Covers software, hardware, networks, and business processes",
        "Not the same as building one giant system from scratch"
      ],
      notes: "System integration means making independently built systems exchange data and trigger each other's functions. The aim is that users experience one coherent service even if many systems are behind it. It is usually cheaper and safer than replacing everything.",
      example: "A student pays tuition through GCash. The payment app, the school's cashier system, and the registrar's records all update without anyone retyping data."
    },
    {
      title: "Why Organizations Need Integration",
      bullets: [
        "Systems grow separately: departments buy their own tools",
        "Mergers and acquisitions bring in different platforms",
        "Legacy systems still hold critical data",
        "Customers expect real-time, seamless services",
        "Eliminates duplicate data entry and errors"
      ],
      notes: "Point out that integration is rarely planned from day one. Departments choose tools that fit their needs, and years later the organization needs a single view of its data. Duplicate entry is the most visible cost of not integrating."
    },
    {
      title: "Integration Challenges: Technical",
      bullets: [
        "Heterogeneity: different languages, platforms, databases",
        "Incompatible data formats (CSV, XML, JSON, fixed-width)",
        "Different protocols and APIs",
        "Legacy systems with no modern interface",
        "Performance, latency, and scalability limits"
      ],
      notes: "Technical challenges come from differences. One system may be a COBOL mainframe and another a cloud REST service. Each difference needs translation or an adapter. Legacy systems are the hardest because documentation and expertise are often missing.",
      example: "System A date: 03/11/2026 (DD/MM/YYYY)\nSystem B date: 2026-11-03 (ISO 8601)\nSame day, but a naive copy gives 11 March in one system and 3 November in the other."
    },
    {
      title: "Integration Challenges: Organizational and Data",
      bullets: [
        "Data quality and inconsistent definitions (what is a 'customer'?)",
        "Security and privacy (Data Privacy Act of 2012 in the Philippines)",
        "Ownership: who is responsible when a connected system fails?",
        "Cost, vendor lock-in, and limited budgets",
        "Resistance to change and unclear requirements"
      ],
      notes: "Many integration projects fail for people reasons, not code. Different departments define the same term differently. Privacy law adds obligations when personal data crosses system boundaries. Make sure ownership and support responsibilities are agreed in writing."
    },
    {
      title: "Real-World Example: GCash Payments",
      bullets: [
        "Wallet app integrates with banks, merchants, telcos, and utilities",
        "Interbank transfers rely on networks such as InstaPay and PESONet",
        "Each partner exposes APIs with agreed formats and security",
        "Failures must be handled: timeouts, duplicate payments, reversals"
      ],
      notes: "Ask students how many systems are touched when they pay a bill using GCash. The wallet, a partner bank, a biller, and a notification service all take part. Reliability matters because real money moves.",
      example: "POST /payments\n{\n  \"biller\": \"MERALCO\",\n  \"account_no\": \"1234567890\",\n  \"amount\": 1850.50,\n  \"reference\": \"TXN-20261130-0042\"\n}"
    },
    {
      title: "Real-World Example: Hospitals and Schools",
      bullets: [
        "Hospital: registration, laboratory, pharmacy, billing, and PhilHealth claims systems",
        "School: enrollment, LMS, library, cashier, and registrar databases",
        "LGU: business permits, treasury, and civil registry",
        "Global: airline booking linked to airports, payment, and partner airlines"
      ],
      notes: "Walk through the hospital: when a doctor orders a lab test, the laboratory system receives the order, results return to the patient record, and billing is updated. In a school, enrollment must trigger LMS accounts and cashier balances. These are everyday integration cases."
    },
    {
      title: "Components of an Integrated System",
      bullets: [
        "Applications: the systems that do the business work",
        "Data stores: databases, files, data warehouses",
        "Interfaces: APIs, file transfers, message formats",
        "Middleware: software that connects and translates between systems",
        "Network and infrastructure: servers, cloud, security devices"
      ],
      notes: "Explain each component with one sentence. Applications produce and consume data. Interfaces define how they talk. Middleware sits in the middle to route, transform, and monitor messages. The network carries it all and must be secured.",
      example: "[Enrollment App] --REST/JSON--> [Integration Layer / Middleware] --SQL--> [Registrar DB]\n                                   |--message--> [LMS]\n                                   |--file------> [Cashier System]"
    },
    {
      title: "Common Integration Approaches",
      bullets: [
        "Point-to-point: direct connections, simple but tangled as it grows",
        "Hub-and-spoke: a central hub connects all systems",
        "Enterprise Service Bus (ESB): shared messaging backbone",
        "API-based and cloud integration (iPaaS)",
        "Data integration: ETL and shared databases"
      ],
      notes: "With n systems, point-to-point can need about n times n minus 1 divided by 2 connections, which grows quickly. A hub reduces this to n connections. Introduce these terms briefly; later topics go deeper.",
      example: "Point-to-point with 5 systems: up to 10 connections\nHub-and-spoke with 5 systems: 5 connections"
    },
    {
      title: "Goals and Benefits of Good Integration",
      bullets: [
        "Single view of data and fewer manual tasks",
        "Faster and more accurate decisions",
        "Improved customer and student experience",
        "Easier to replace or upgrade one system without breaking others",
        "Better compliance and audit trails"
      ],
      notes: "Connect benefits back to the challenges. Good integration is loosely coupled so that one system can change without breaking the rest. Audit trails help with compliance requirements such as privacy and financial regulation."
    },
    {
      title: "Summary and Recap",
      bullets: [
        "System integration links separate systems into one cooperating whole",
        "Challenges: technical differences, data quality, security, people and cost",
        "Real examples: GCash, hospitals, schools, LGUs, airlines",
        "Components: applications, data stores, interfaces, middleware, network",
        "Next topic: Fundamentals of Software Architecture"
      ],
      notes: "Recap the four big ideas: what integration is, why it is hard, where we see it, and what parts make it work. Invite questions and preview that the next topic covers architecture, which gives structure to integrated systems."
    }
  ],
  lesson: [
    {
      heading: "What is System Integration?",
      body: "System integration is the process of connecting separate computing systems, applications, and data sources so that they function together as a single coordinated whole. Instead of replacing every existing tool with one large product, an organization links what it already has so that data and functions flow across boundaries.\n\nA useful way to think about it is from the user's point of view. A student who pays tuition with GCash expects the school to know about the payment almost immediately. Behind that single action, a payment platform, a cashier system, and a registrar database may all be updated. The student sees one service; the architecture behind it is integrated."
    },
    {
      heading: "Why Integration Is Necessary",
      body: "Organizations rarely start with a single plan. Departments buy tools that suit their own needs, companies merge and inherit other platforms, and older legacy systems continue to hold critical records. Over time this produces islands of information. Staff re-type the same data into several systems, reports disagree, and customers must repeat their information.\n\nIntegration reduces this waste. It supports a single view of key data, automates repetitive work, and lets organizations offer real-time services. It also lets them modernize gradually: a legacy system can be wrapped with an interface instead of being replaced all at once."
    },
    {
      heading: "Integration Challenges",
      body: "Technical challenges arise from heterogeneity. Systems may run on different operating systems, use different programming languages and databases, expose different protocols, and store data in incompatible formats such as CSV, XML, or JSON. Even simple things like date formats or character encodings can cause errors. Legacy systems may have no API at all, forcing integrators to use file exchange or direct database access. Performance, latency, and scalability also matter when many systems depend on each other.\n\nOrganizational and data challenges are just as important. Departments may define terms differently, data may be incomplete or duplicated, and security rules such as the Philippine Data Privacy Act of 2012 restrict how personal information may be shared. Budget limits, vendor lock-in, unclear ownership, and resistance to change can slow or stop a project."
    },
    {
      heading: "Real-World Examples",
      body: "Digital payments are a clear example. GCash connects to partner banks, billers, merchants, and interbank networks such as InstaPay and PESONet. Each connection has agreed message formats, security controls, and rules for handling failures such as timeouts and duplicate requests.\n\nIn health care, a hospital information system links patient registration, laboratory, pharmacy, billing, and insurance claims such as PhilHealth. In schools, enrollment, learning management, library, and cashier systems must share student records. Local government units integrate permits, treasury, and civil registry services. Globally, airline reservation systems exchange data with airports, payment processors, and partner airlines."
    },
    {
      heading: "Components of an Integrated System",
      body: "An integrated system typically has five kinds of components. Applications perform the business work. Data stores such as databases, files, or warehouses hold the information. Interfaces, including APIs, file formats, and message schemas, define how systems communicate. Middleware, such as an integration platform, message broker, or enterprise service bus, routes and transforms messages between systems. Finally, the network and infrastructure, including servers, cloud services, and firewalls, carry traffic and enforce security.\n\nIntegration approaches differ in how these components are arranged. Point-to-point links are simple but become tangled as systems multiply. Hub-and-spoke and bus designs centralize connections, reducing the number of links and making monitoring easier. Modern teams also use API gateways and cloud integration platforms."
    }
  ],
  glossary: [
    { term: "System Integration", definition: "The process of connecting separate systems, applications, and data sources so they work together as one coordinated whole." },
    { term: "Middleware", definition: "Software that sits between applications to route, translate, and manage communication among them." },
    { term: "API (Application Programming Interface)", definition: "A defined set of rules and endpoints that lets one program request data or services from another." },
    { term: "Legacy System", definition: "An older system that is still in use and often critical, but built with outdated technology and hard to change or connect." },
    { term: "Heterogeneity", definition: "The presence of differences in platforms, languages, formats, and protocols among the systems being integrated." },
    { term: "Point-to-Point Integration", definition: "A design where each system connects directly to every other system it needs, which becomes complex as systems increase." },
    { term: "Enterprise Service Bus (ESB)", definition: "A shared messaging backbone that routes, transforms, and mediates messages among many applications." },
    { term: "ETL (Extract, Transform, Load)", definition: "A data integration process that extracts data from sources, converts it to a common format, and loads it into a target store." }
  ],
  quiz: [
    {
      q: "Which statement best defines system integration?",
      choices: ["Replacing all old systems with one new application", "Connecting separate systems so they work together as a whole", "Writing documentation for a single program", "Backing up a database nightly"],
      answer: 1,
      explain: "System integration links existing, separate systems so data and functions flow between them; it is not a total replacement."
    },
    {
      q: "A school's enrollment system must send new student records to its LMS and cashier system. This is an example of:",
      choices: ["Hardware maintenance", "System integration", "Database normalization only", "User interface design"],
      answer: 1,
      explain: "Sharing records across enrollment, LMS, and cashier systems is a typical integration need."
    },
    {
      q: "Which is a technical integration challenge?",
      choices: ["Incompatible data formats between systems", "A department's preferred office layout", "Holiday schedules", "Logo design"],
      answer: 0,
      explain: "Different formats such as CSV, XML, and JSON are a classic technical challenge from heterogeneity."
    },
    {
      q: "System A stores dates as DD/MM/YYYY while System B uses YYYY-MM-DD. What is the main risk if data is copied directly?",
      choices: ["The network will go down", "Dates may be misinterpreted or rejected", "The database will be deleted", "Users will need new passwords"],
      answer: 1,
      explain: "Format mismatch can cause wrong dates or errors, so a transformation step is needed."
    },
    {
      q: "Which law is most relevant to sharing personal data across systems in the Philippines?",
      choices: ["Data Privacy Act of 2012", "Local Government Code", "Labor Code", "Anti-Red Tape Act only"],
      answer: 0,
      explain: "The Data Privacy Act of 2012 (RA 10173) governs the processing and sharing of personal information."
    },
    {
      q: "What is the role of middleware in an integrated system?",
      choices: ["It replaces the network cables", "It routes, translates, and manages communication between applications", "It stores backups only", "It designs user screens"],
      answer: 1,
      explain: "Middleware mediates between systems by routing and transforming messages."
    },
    {
      q: "With 5 systems, how many connections are needed in a hub-and-spoke design?",
      choices: ["10", "20", "4", "5"],
      answer: 3,
      explain: "Each system connects only to the hub, so 5 systems need 5 connections; point-to-point could need up to 10."
    },
    {
      q: "Why are legacy systems often hard to integrate?",
      choices: ["They are always too fast", "They may lack modern interfaces and documentation", "They cannot store data", "They only run on phones"],
      answer: 1,
      explain: "Legacy systems often have no APIs, outdated technology, and limited documentation or expertise."
    },
    {
      q: "Which of the following is NOT typically a component of an integrated system?",
      choices: ["Data stores", "Interfaces", "Middleware", "A company's advertising slogan"],
      answer: 3,
      explain: "Applications, data stores, interfaces, middleware, and network infrastructure are components; a slogan is not."
    },
    {
      q: "When a GCash user pays a Meralco bill, which statement is most accurate?",
      choices: ["Only one system is involved", "Several systems such as the wallet, partner bank, and biller must exchange data", "No data leaves the phone", "The biller never learns about the payment"],
      answer: 1,
      explain: "A bill payment involves multiple independent systems that must cooperate reliably."
    }
  ],
  activities: [
    {
      title: "Map an Integrated System",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Choose a real service you use, such as GCash, an online enrollment portal, or a food delivery app.",
        "List at least five systems or organizations involved when you perform one action (for example, paying a bill).",
        "Draw a simple diagram showing the systems as boxes and the data flowing between them as labeled arrows.",
        "Label each box with its component type: application, data store, middleware, or network.",
        "Write three sentences identifying two integration challenges this service must handle."
      ],
      deliverable: "One page containing the diagram, the component labels, and a three-sentence challenge analysis.",
      rubric: [
        { criteria: "Diagram is complete, accurate, and shows at least five systems with labeled data flows", points: 10 },
        { criteria: "Components are correctly classified", points: 10 },
        { criteria: "Challenge analysis is specific and relevant", points: 10 }
      ]
    },
    {
      title: "Integration Challenge Case Study: Barangay Health Records",
      type: "Group",
      minutes: 25,
      instructions: [
        "Form groups of 3 to 4. Scenario: a city government wants to connect barangay health centers, the city hospital, and PhilHealth so patient records can be shared.",
        "Identify the systems involved and guess what formats and technologies each might use.",
        "List at least four technical and organizational challenges, including privacy concerns.",
        "Propose an integration approach (point-to-point, hub-and-spoke, or API-based) and justify it in a short paragraph.",
        "Present your proposal to the class in two minutes."
      ],
      deliverable: "A one-page group proposal listing systems, challenges, and the recommended approach with justification, plus a two-minute presentation.",
      rubric: [
        { criteria: "Challenges identified are realistic and include both technical and organizational issues", points: 10 },
        { criteria: "Chosen integration approach is justified with sound reasoning", points: 10 },
        { criteria: "Clarity of the proposal and presentation, and teamwork", points: 10 }
      ]
    }
  ],
  references: [
    "Hohpe, G., & Woolf, B. (2003). Enterprise integration patterns: Designing, building, and deploying messaging solutions. Addison-Wesley.",
    "Linthicum, D. S. (2000). Enterprise application integration. Addison-Wesley.",
    "Sommerville, I. (2016). Software engineering (10th ed.). Pearson.",
    "Bass, L., Clements, P., & Kazman, R. (2021). Software architecture in practice (4th ed.). Addison-Wesley."
  ]
});
