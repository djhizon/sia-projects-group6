window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 4,
  title: "System Architecture Modeling",
  focus: "UML, architecture diagrams, component and deployment diagrams",
  summary: "Learn how architects communicate and document designs using models. Study UML diagram types, architecture diagrams, and in particular component and deployment diagrams, including how to write them in PlantUML.",
  duration: "50 min",
  objectives: [
    "Explain why modeling is important for communicating and documenting architecture.",
    "Identify the main UML diagram types and when each is used.",
    "Read and draw UML component diagrams showing components, interfaces, and dependencies.",
    "Read and draw UML deployment diagrams showing nodes, artifacts, and communication paths."
  ],
  slides: [
    {
      title: "System Architecture Modeling",
      bullets: [
        "System Integration and Architecture - Topic 4",
        "Making architecture visible with diagrams",
        "UML, component diagrams, and deployment diagrams"
      ],
      notes: "Welcome the class. We have discussed what architecture is and which styles exist. Now we learn how to show an architecture to others in a clear, standard way."
    },
    {
      title: "Why Model Architecture?",
      bullets: [
        "Communicate with developers, clients, and operations teams",
        "Understand complex systems by abstraction",
        "Discover problems before coding",
        "Document decisions for maintenance and onboarding",
        "Support integration planning between systems"
      ],
      notes: "A model is a simplified representation that leaves out unneeded detail. Teams can review a diagram in minutes but cannot review thousands of lines of code. Diagrams also help new members and partner teams understand how to connect to the system."
    },
    {
      title: "What Is UML?",
      bullets: [
        "Unified Modeling Language: a standard visual notation maintained by the OMG",
        "Defines 14 diagram types in two groups",
        "Structure diagrams: class, component, deployment, package, object",
        "Behavior diagrams: use case, activity, state machine, sequence, communication",
        "Tool-independent: sketches, draw.io, Lucidchart, PlantUML"
      ],
      notes: "UML is a language with agreed symbols, so diagrams mean the same thing to everyone. You do not need all fourteen diagrams. Architects mainly use component, deployment, sequence, and sometimes class and use case diagrams."
    },
    {
      title: "Choosing the Right Diagram",
      bullets: [
        "Use case: what users want from the system",
        "Class: static structure inside a component",
        "Component: logical building blocks and their interfaces",
        "Deployment: physical placement on hardware and environments",
        "Sequence: message order between components over time"
      ],
      notes: "Match the question to the diagram. If the question is 'what are the parts' use component. If it is 'where do they run' use deployment. If it is 'in what order do they call each other' use sequence."
    },
    {
      title: "Architecture Diagrams and Views",
      bullets: [
        "No single diagram shows everything; use multiple views",
        "Logical view: components and responsibilities",
        "Process view: runtime behavior and interactions",
        "Deployment (physical) view: hardware and network",
        "C4 model: Context, Containers, Components, Code - zoom levels"
      ],
      notes: "The idea of views comes from the 4+1 model and similar approaches. The C4 model is popular because it gives simple zoom levels: system context, containers such as web app and database, components, and code. Always add a legend and a title.",
      example: "C4 Level 1 (Context): Student -> [Enrollment System] -> [Payment Gateway], [LMS]\nC4 Level 2 (Containers): Web App, API, Database, Message Broker"
    },
    {
      title: "Component Diagram: Notation",
      bullets: [
        "Component: rectangle with the component stereotype or icon",
        "Provided interface: lollipop (circle) - what the component offers",
        "Required interface: socket (half circle) - what the component needs",
        "Dependency: dashed arrow from user to provider",
        "Ports and subsystems can group components"
      ],
      notes: "Explain lollipop and socket with a plug-and-socket analogy. A component offers an interface through a lollipop, and another component that needs it connects with a socket. This shows replaceable parts clearly.",
      example: "[Web App] ..> (Payment API) : requires\n[Payment Service] -- (Payment API) : provides"
    },
    {
      title: "Component Diagram in PlantUML",
      bullets: [
        "PlantUML turns text into diagrams, so diagrams can live in version control",
        "Components in square brackets; interfaces with ()",
        "Arrows show dependencies between components",
        "Easy to update and review in pull requests"
      ],
      notes: "Show students that diagrams can be written as code. This keeps diagrams in sync with the project and lets teams review changes. Students can try the snippet in any PlantUML online editor.",
      example: "@startuml\n[Web App] --> [Enrollment API]\n[Enrollment API] --> [Student DB]\n[Enrollment API] --> [Payment Gateway]\n[Enrollment API] ..> [Message Broker]\n@enduml"
    },
    {
      title: "Deployment Diagram: Notation",
      bullets: [
        "Node: a physical or virtual execution environment (server, VM, container, device)",
        "Artifact: a deployable file such as a WAR, JAR, or Docker image",
        "Communication path: a line between nodes, labeled with the protocol",
        "Nodes can be nested (a container inside a server)",
        "Shows scaling, redundancy, and network zones"
      ],
      notes: "A deployment diagram answers where software runs. Nodes are drawn as 3D boxes. Artifacts are placed inside nodes. Label connections with protocols like HTTPS or TCP 5432 so operations teams can configure firewalls."
    },
    {
      title: "Deployment Diagram in PlantUML",
      bullets: [
        "Use node, database, and cloud elements",
        "Nest artifacts inside nodes",
        "Label links with protocols and ports",
        "Add replicas to show redundancy"
      ],
      notes: "Walk through the snippet line by line. Two web servers behind a load balancer show a redundancy decision. The database sits in a private zone, which also communicates a security decision.",
      example: "@startuml\nnode \"Load Balancer\" as lb\nnode \"App Server 1\" as a1 { artifact \"enroll.jar\" }\nnode \"App Server 2\" as a2 { artifact \"enroll.jar\" }\ndatabase \"PostgreSQL\" as db\nlb --> a1 : HTTP 8080\nlb --> a2 : HTTP 8080\na1 --> db : TCP 5432\na2 --> db : TCP 5432\n@enduml"
    },
    {
      title: "Good Modeling Practices",
      bullets: [
        "Define the purpose and audience of each diagram",
        "Keep each diagram focused; avoid cramming everything",
        "Use consistent naming, notation, and a legend",
        "Show key quality attribute decisions (redundancy, security zones)",
        "Keep diagrams updated and stored with the code"
      ],
      notes: "Common mistakes are mixing abstraction levels, unlabeled arrows, and diagrams that nobody updates. A diagram that cannot be understood in a minute should be split. Treat diagrams as living documentation."
    },
    {
      title: "Summary and Recap",
      bullets: [
        "Models communicate and document architecture",
        "UML provides a standard notation; use the right diagram for the question",
        "Component diagrams show logical parts and interfaces",
        "Deployment diagrams show where software runs and how nodes connect",
        "Use multiple views and keep them current",
        "Next: apply modeling to a complete integration design"
      ],
      notes: "Recap by asking which diagram would answer each of three questions: what parts exist, where do they run, and in what order do they interact. Encourage students to practice with PlantUML and to use diagrams in their projects."
    }
  ],
  lesson: [
    {
      heading: "Why We Model Architecture",
      body: "A model is a simplified representation of a system that emphasizes some aspects and hides others. Architecture models allow teams to discuss and review a system's structure without reading the code. They help stakeholders with different concerns, such as developers, managers, and operations staff, to understand the same system and to spot problems early, when changes are cheap.\n\nModels also serve as documentation. A new team member or a partner organization connecting its system to yours can learn the main parts and interfaces from a good diagram much faster than from source code."
    },
    {
      heading: "UML and Architecture Diagrams",
      body: "The Unified Modeling Language, or UML, is a standard visual notation maintained by the Object Management Group. It defines fourteen diagram types, divided into structure diagrams such as class, component, and deployment diagrams, and behavior diagrams such as use case, activity, state machine, and sequence diagrams. Architects rarely need all of them; component, deployment, and sequence diagrams are the most common for architecture work.\n\nNo single diagram can describe an architecture completely, so architects use multiple views. A logical view shows components and responsibilities, a process view shows runtime interaction, and a physical or deployment view shows hardware and network placement. The C4 model offers a simple way to zoom from system context to containers, components, and code."
    },
    {
      heading: "Component Diagrams",
      body: "A UML component diagram shows the logical building blocks of a system, the interfaces they provide and require, and the dependencies among them. A component is drawn as a rectangle with a component icon or stereotype. A provided interface is shown as a lollipop symbol and a required interface as a socket; connecting a socket to a lollipop shows that one component uses a service offered by another.\n\nComponent diagrams are excellent for integration planning because they make interfaces explicit. For an enrollment system, a diagram might show a web app, an enrollment API, a student database, a payment gateway, and a message broker, with arrows showing which components depend on which interfaces."
    },
    {
      heading: "Deployment Diagrams",
      body: "A UML deployment diagram shows how software is physically arranged on hardware and execution environments. Nodes represent servers, virtual machines, containers, or devices; artifacts are the deployable files, such as JAR files or Docker images, placed on those nodes; and communication paths show how nodes connect, usually labeled with protocols and ports.\n\nDeployment diagrams reveal decisions about quality attributes. Two application servers behind a load balancer indicate redundancy for availability, while a database placed in a private network zone shows a security choice. Operations teams use these diagrams to configure servers and firewalls, so accurate protocol and port labels are valuable."
    },
    {
      heading: "Modeling with PlantUML and Good Practices",
      body: "PlantUML is a text-based tool that generates UML diagrams from simple code. Because diagrams are plain text, they can be stored in version control, reviewed in pull requests, and updated along with the software. Other popular tools include draw.io, Lucidchart, and Visual Paradigm.\n\nWhatever the tool, good practice applies. Decide the purpose and audience of each diagram, keep it focused on one level of abstraction, use consistent names and notation, add a title and legend, and label every arrow. Finally, keep diagrams current; outdated diagrams are worse than none because they mislead readers."
    }
  ],
  glossary: [
    { term: "UML (Unified Modeling Language)", definition: "A standard visual notation for specifying, visualizing, and documenting software systems." },
    { term: "Component Diagram", definition: "A UML structure diagram showing components, their provided and required interfaces, and dependencies." },
    { term: "Deployment Diagram", definition: "A UML structure diagram showing nodes, the artifacts deployed on them, and the communication paths between nodes." },
    { term: "Node", definition: "A physical or virtual execution environment, such as a server, VM, container, or device, in a deployment diagram." },
    { term: "Artifact", definition: "A physical file produced or used by a system, such as a JAR file, executable, or Docker image." },
    { term: "Interface (provided/required)", definition: "A contract of operations a component offers (provided) or depends on (required)." },
    { term: "Sequence Diagram", definition: "A UML behavior diagram that shows the order of messages exchanged between components over time." },
    { term: "C4 Model", definition: "A set of architecture diagram levels - Context, Containers, Components, Code - used to zoom in on a system." }
  ],
  quiz: [
    {
      q: "What does UML stand for?",
      choices: ["Universal Machine Language", "Unified Modeling Language", "User Module Layout", "Unified Memory Logic"],
      answer: 1,
      explain: "UML is the Unified Modeling Language, a standard visual notation for software systems."
    },
    {
      q: "Which UML diagram best shows where software runs on servers and how the servers connect?",
      choices: ["Use case diagram", "Class diagram", "Deployment diagram", "Activity diagram"],
      answer: 2,
      explain: "Deployment diagrams show nodes, deployed artifacts, and communication paths."
    },
    {
      q: "In a component diagram, a lollipop symbol represents:",
      choices: ["A required interface", "A provided interface", "A database", "A user"],
      answer: 1,
      explain: "The lollipop shows an interface that a component provides; the socket shows one it requires."
    },
    {
      q: "Which diagram shows the order of messages between components over time?",
      choices: ["Sequence diagram", "Deployment diagram", "Component diagram", "Package diagram"],
      answer: 0,
      explain: "Sequence diagrams focus on the ordering of interactions."
    },
    {
      q: "In a deployment diagram, a Docker image or JAR file is shown as a(n):",
      choices: ["Node", "Actor", "Artifact", "Lifeline"],
      answer: 2,
      explain: "Artifacts are deployable files placed on nodes."
    },
    {
      q: "Why might a deployment diagram show two application servers behind a load balancer?",
      choices: ["To show redundancy for availability", "To show the user interface colors", "To list the classes", "To show database tables"],
      answer: 0,
      explain: "Multiple servers behind a load balancer indicate redundancy and scalability decisions."
    },
    {
      q: "What is a major advantage of text-based tools such as PlantUML?",
      choices: ["Diagrams can be version-controlled and reviewed like code", "They cannot be edited", "They only work offline on paper", "They replace all documentation"],
      answer: 0,
      explain: "Because diagrams are plain text, they fit into version control and review workflows."
    },
    {
      q: "Which statement about architecture views is correct?",
      choices: ["One diagram can show every concern in detail", "Multiple views are used because no single diagram shows everything", "Views are unnecessary for large systems", "Views only apply to hardware"],
      answer: 1,
      explain: "Different views address different stakeholder concerns, so architects combine several diagrams."
    },
    {
      q: "Which is a good modeling practice?",
      choices: ["Mixing high-level and code-level detail in one diagram", "Leaving arrows unlabeled", "Defining the audience and purpose of each diagram", "Never updating diagrams after release"],
      answer: 2,
      explain: "Knowing the audience and purpose keeps diagrams focused and useful."
    },
    {
      q: "In the C4 model, which level shows a system's applications and data stores such as a web app, API, and database?",
      choices: ["Context", "Containers", "Code", "Use cases"],
      answer: 1,
      explain: "The Containers level (level 2) shows the separately runnable applications and data stores that make up the system."
    }
  ],
  activities: [
    {
      title: "Draw a Component Diagram in PlantUML",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Choose a system such as a school enrollment portal or a hospital appointment system.",
        "List at least five components (for example web app, API, database, payment gateway, notification service).",
        "Write a PlantUML component diagram connecting them, and label at least two interfaces or dependencies.",
        "Render it using any PlantUML online editor or draw it by hand if no tool is available.",
        "Add a one-sentence title and a short legend."
      ],
      deliverable: "The PlantUML source text plus a screenshot or hand-drawn image of the resulting component diagram.",
      rubric: [
        { criteria: "Components are appropriate and the diagram includes at least five elements", points: 10 },
        { criteria: "Dependencies and interfaces are correct and labeled", points: 10 },
        { criteria: "Syntax is valid and the diagram is readable with title and legend", points: 10 }
      ]
    },
    {
      title: "Deployment Model for a Barangay Services Portal",
      type: "Group",
      minutes: 30,
      instructions: [
        "Form groups of 3 to 4. Scenario: a municipality is launching an online portal for barangay clearances with payment through an e-wallet.",
        "Produce a deployment diagram showing at least a load balancer, two application servers, a database, and an external payment gateway.",
        "Label every communication path with a protocol and port, and place the database in a private network zone.",
        "Annotate two quality attribute decisions (for example availability and security) directly on the diagram.",
        "Swap diagrams with another group and give two pieces of written feedback."
      ],
      deliverable: "A labeled deployment diagram with two annotated quality attribute decisions and written peer feedback for another group.",
      rubric: [
        { criteria: "Diagram has required nodes, artifacts, and correctly labeled communication paths", points: 10 },
        { criteria: "Quality attribute annotations are accurate and justified", points: 10 },
        { criteria: "Quality of peer feedback and teamwork", points: 10 }
      ]
    }
  ],
  references: [
    "Booch, G., Rumbaugh, J., & Jacobson, I. (2005). The unified modeling language user guide (2nd ed.). Addison-Wesley.",
    "Object Management Group. (2017). OMG Unified Modeling Language (UML), Version 2.5.1. https://www.omg.org/spec/UML/2.5.1",
    "Fowler, M. (2003). UML distilled: A brief guide to the standard object modeling language (3rd ed.). Addison-Wesley.",
    "Brown, S. (n.d.). The C4 model for visualising software architecture. https://c4model.com"
  ]
});
