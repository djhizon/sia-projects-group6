window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 11,
  title: "Microservices and Distributed Systems",
  focus: "Monolith vs microservices, service discovery, communication, distributed challenges",
  summary: "Compare monolithic and microservice architectures, and learn how services find and talk to each other. Understand the hard problems of distributed systems such as partial failure, network latency, data consistency and observability.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can compare monolithic and microservices architectures and state when each is appropriate.",
    "By the end of this topic, you can explain how service discovery and API gateways work.",
    "By the end of this topic, you can contrast synchronous and asynchronous communication between services.",
    "By the end of this topic, you can identify distributed system challenges and the patterns that mitigate them."
  ],
  slides: [
    {
      title: "Microservices and Distributed Systems",
      bullets: [
        "Building systems from small, independent services",
        "Topic 11 - System Integration and Architecture",
        "Focus: monolith vs microservices, discovery, communication, distributed challenges"
      ],
      notes: "Welcome to Topic 11. Modern platforms such as e-commerce and ride-hailing apps are often split into many small services. We will see what that means, how services find each other, and why distributed systems are hard."
    },
    {
      title: "The Monolith",
      bullets: [
        "Single deployable unit containing all features",
        "One codebase, one database, one release cycle",
        "Simple to develop, test and deploy at small scale",
        "Scale by cloning the entire application",
        "Grows harder to change, build and understand over time"
      ],
      notes: "Monoliths are not bad. For a small team or a new product they are often the best starting point. Problems appear when the codebase and team grow, builds slow down, and one bug can crash the whole system.",
      example: "Campus app: enrollment + grading + billing + library all in one WAR file and one MySQL schema."
    },
    {
      title: "Microservices Architecture",
      bullets: [
        "Application split into small services around business capabilities",
        "Each service owns its code and its data",
        "Independently deployable and scalable",
        "Services communicate over the network (HTTP, gRPC, messaging)",
        "Teams can choose suitable technology per service"
      ],
      notes: "The key phrase is business capability. We split by what the business does, such as orders, payments, and notifications, not by technical layers. Each service can be released on its own schedule.",
      example: "enrollment-svc  (PostgreSQL)\ngrading-svc     (MongoDB)\nbilling-svc     (MySQL)\nnotify-svc      (Redis + queue)"
    },
    {
      title: "Monolith vs Microservices",
      bullets: [
        "Deployment: single unit vs many independent units",
        "Scaling: whole app vs only the hot service",
        "Fault isolation: weak vs strong",
        "Complexity: in the code vs in the network and operations",
        "Best fit: small teams and simple domains vs large, fast-changing systems"
      ],
      notes: "Microservices trade code complexity for operational complexity. You need automation, monitoring and strong DevOps practices. Many successful companies start with a modular monolith and extract services later when there is a clear need."
    },
    {
      title: "Containers and Orchestration",
      bullets: [
        "Containers package each service with its dependencies",
        "Docker builds and runs images",
        "Kubernetes schedules, scales and heals containers",
        "Health checks restart failed instances",
        "Service meshes (Istio, Linkerd) manage traffic between services"
      ],
      notes: "Containers make it practical to run dozens of services consistently. Kubernetes restarts crashed containers and spreads load across machines. A service mesh adds features like retries and encryption without changing application code.",
      example: "FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD [\"node\", \"server.js\"]"
    },
    {
      title: "Service Discovery",
      bullets: [
        "Service instances start, stop and change IP addresses constantly",
        "Registry stores the list of healthy instances (Consul, Eureka, etcd)",
        "Client-side discovery: caller queries registry and picks an instance",
        "Server-side discovery: load balancer or Kubernetes DNS does it",
        "Health checks remove failed instances"
      ],
      notes: "In a dynamic environment you cannot hard-code addresses. Services register themselves and callers look them up. In Kubernetes, a Service object gives a stable DNS name that routes to healthy pods.",
      example: "# Kubernetes DNS name\nhttp://billing-svc.default.svc.cluster.local:8080/invoices/42\n\n# Consul query\nGET /v1/health/service/billing-svc?passing"
    },
    {
      title: "API Gateway",
      bullets: [
        "Single entry point for external clients",
        "Routes requests to the right service",
        "Handles authentication, rate limiting, logging, TLS",
        "Can aggregate responses from several services",
        "Examples: Kong, NGINX, AWS API Gateway, Azure API Management"
      ],
      notes: "Without a gateway, mobile apps would need to know every service address and handle security separately for each. The gateway centralizes those cross-cutting concerns.",
      example: "GET /api/orders/77   -> orders-svc\nGET /api/payments/12 -> payments-svc\nAll require: Authorization: Bearer <token>"
    },
    {
      title: "Communication Styles",
      bullets: [
        "Synchronous: REST or gRPC request and response",
        "Asynchronous: messages through a broker (RabbitMQ, Kafka)",
        "Sync is simple but couples availability of services",
        "Async decouples services and absorbs spikes",
        "Events: services publish facts such as OrderPlaced"
      ],
      notes: "If service A calls B synchronously and B is down, A fails too. Asynchronous messaging lets A drop a message in a queue and continue. The price is eventual consistency and more complex debugging.",
      example: "{\n  \"event\": \"OrderPlaced\",\n  \"orderId\": \"ORD-1001\",\n  \"total\": 1250.00,\n  \"currency\": \"PHP\"\n}"
    },
    {
      title: "Challenges of Distributed Systems",
      bullets: [
        "The network is unreliable: latency, loss, partitions",
        "Partial failure: some parts work while others fail",
        "No global clock, so ordering of events is hard",
        "Data consistency across many databases",
        "Debugging and monitoring across many services"
      ],
      notes: "The classic fallacies of distributed computing warn us that the network is not reliable and latency is not zero. Designers must assume that any remote call can fail, be slow, or be delivered twice."
    },
    {
      title: "Resilience and Consistency Patterns",
      bullets: [
        "Timeouts, retries with backoff, idempotent operations",
        "Circuit breaker stops calls to a failing service",
        "Saga: sequence of local transactions with compensations",
        "CAP theorem: under a partition choose consistency or availability",
        "Observability: logs, metrics, distributed tracing with correlation IDs"
      ],
      notes: "A circuit breaker fails fast after repeated errors so the caller is not stuck waiting. Sagas replace distributed transactions: if payment fails after stock was reserved, a compensating step releases the stock. Tracing with a correlation ID follows one request across all services.",
      example: "Saga: CreateOrder -> ReserveStock -> ChargePayment\nIf ChargePayment fails -> ReleaseStock -> CancelOrder"
    },
    {
      title: "Case Study: Food Delivery Platform",
      bullets: [
        "Services: users, restaurants, orders, payments, riders, notifications",
        "Gateway exposes one API to the mobile app",
        "Order placement publishes events to Kafka",
        "Rider matching scales independently during lunch peaks",
        "Circuit breaker on payment provider protects the order flow"
      ],
      notes: "Apps like Grab and foodpanda operate at this scale. Lunch and dinner peaks stress ordering and rider matching but not the restaurant catalog, so independent scaling saves cost. Failures in notifications should never block order creation."
    },
    {
      title: "Summary and Recap",
      bullets: [
        "Monolith is simple; microservices give independence at a cost",
        "Service discovery and gateways manage dynamic addresses and entry",
        "Choose sync or async communication based on coupling needs",
        "Design for failure: timeouts, retries, circuit breakers, sagas",
        "Invest in observability and automation"
      ],
      notes: "To recap, microservices are a trade-off, not a goal. Adopt them when team size, scaling and release independence justify the added operational complexity."
    }
  ],
  lesson: [
    {
      heading: "From Monolith to Microservices",
      body: "A monolithic application packages all features into one deployable unit with a shared database. This keeps development, testing and deployment simple, and is often the right choice for small teams or new products. As the application and team grow, however, builds become slow, changes risk breaking unrelated features, and the entire application must be scaled even if only one feature is under heavy load.\n\nA microservices architecture divides the application into small services aligned with business capabilities. Each service owns its data, can be deployed independently, and can be scaled separately. The cost is complexity moved into the network: many more moving parts to deploy, monitor and secure."
    },
    {
      heading: "Service Discovery and Gateways",
      body: "Service instances are created and destroyed constantly by autoscalers and orchestrators, so their network addresses change. A service registry such as Consul, Eureka or etcd keeps a live list of healthy instances. With client-side discovery the caller queries the registry and chooses an instance. With server-side discovery a load balancer or platform feature such as Kubernetes DNS performs the lookup.\n\nAn API gateway sits at the edge as the single entry point for external clients. It routes requests, terminates TLS, authenticates callers, applies rate limits and can combine data from several services into one response, keeping those concerns out of individual services."
    },
    {
      heading: "Communication Between Services",
      body: "Services communicate synchronously or asynchronously. Synchronous calls over REST or gRPC are easy to understand, but they couple the caller to the availability and speed of the callee. Asynchronous messaging through brokers such as RabbitMQ or Kafka lets services exchange messages or publish events without waiting, which improves resilience and helps absorb traffic spikes.\n\nAsynchronous designs usually lead to eventual consistency: data in different services becomes consistent after a short delay. Messages may be delivered more than once, so consumers should be idempotent. Choose synchronous calls when the caller needs an immediate answer, and events when other services merely need to react."
    },
    {
      heading: "The Hard Parts of Distributed Systems",
      body: "Distributed systems face problems that do not exist inside a single process. Networks drop or delay messages, parts of the system can fail while others keep running, and there is no single shared clock to order events. The CAP theorem states that during a network partition a system must choose between consistency and availability.\n\nBecause each microservice owns its database, a business operation spanning several services cannot use a simple ACID transaction. The saga pattern coordinates a series of local transactions, each with a compensating action that undoes it if a later step fails."
    },
    {
      heading: "Resilience and Observability",
      body: "Resilient services assume that dependencies will fail. They use timeouts so calls do not hang, retries with exponential backoff for transient errors, and circuit breakers that stop calling an unhealthy service so it can recover. Bulkheads isolate resources so one failing dependency cannot exhaust all threads.\n\nObservability is essential. Centralized logs, metrics dashboards and distributed tracing, where a correlation ID travels with each request through every service, allow teams to find where a slow or failed request went wrong. Automated testing, continuous delivery and infrastructure as code are prerequisites for running microservices safely."
    }
  ],
  glossary: [
    { term: "Monolith", definition: "An application built and deployed as a single unit with all features sharing one codebase and typically one database." },
    { term: "Microservice", definition: "A small, independently deployable service that implements one business capability and owns its data." },
    { term: "Service Discovery", definition: "The mechanism that lets services find the current network locations of other services, usually via a registry or DNS." },
    { term: "API Gateway", definition: "A single entry point that routes client requests to backend services and handles cross-cutting concerns such as authentication and rate limiting." },
    { term: "Circuit Breaker", definition: "A pattern that stops calls to a failing service after repeated errors to prevent cascading failures." },
    { term: "Saga", definition: "A pattern for managing a multi-service business transaction as a series of local transactions with compensating actions." },
    { term: "Eventual Consistency", definition: "A guarantee that, given no new updates, all copies of data will become consistent after some delay." },
    { term: "Distributed Tracing", definition: "A technique that follows a single request across multiple services using a shared correlation or trace ID." }
  ],
  quiz: [
    {
      q: "Which statement best describes a monolithic application?",
      choices: ["A single deployable unit containing all features","Many independently deployed services","A set of serverless functions","A database-only system"],
      answer: 0,
      explain: "A monolith packages all functionality together as one deployable unit."
    },
    {
      q: "In a well-designed microservices architecture, who owns the data of a service?",
      choices: ["A single shared database for all services","The API gateway","The client application","The service itself"],
      answer: 3,
      explain: "Each microservice owns its data store, which keeps services loosely coupled."
    },
    {
      q: "Why is service discovery needed?",
      choices: ["To compress JSON","Because instance addresses change dynamically","To replace the database","To draw UML diagrams"],
      answer: 1,
      explain: "Instances are started, stopped and moved frequently, so callers need a way to look up current addresses."
    },
    {
      q: "Which of the following is a typical responsibility of an API gateway?",
      choices: ["Storing business data","Compiling source code","Routing, authentication and rate limiting","Replicating databases"],
      answer: 2,
      explain: "Gateways act as the entry point handling routing and cross-cutting concerns like authentication and rate limiting."
    },
    {
      q: "What is a key advantage of asynchronous messaging between services?",
      choices: ["It guarantees immediate consistency","It decouples services so the sender need not wait for the receiver","It removes the need for a network","It eliminates duplicate messages"],
      answer: 1,
      explain: "Async messaging lets the sender continue without waiting, improving resilience, though it leads to eventual consistency."
    },
    {
      q: "A service keeps calling a payment provider that is failing, causing slow responses everywhere. Which pattern helps?",
      choices: ["Monolith","Shared database","Screen scraping","Circuit breaker"],
      answer: 3,
      explain: "A circuit breaker stops calls to a failing dependency, failing fast and preventing cascading failures."
    },
    {
      q: "Which pattern manages a transaction spanning several services using compensating actions?",
      choices: ["Saga","Singleton","Facade","Observer"],
      answer: 0,
      explain: "A saga chains local transactions and uses compensations to undo earlier steps if a later step fails."
    },
    {
      q: "According to the CAP theorem, during a network partition a system must choose between:",
      choices: ["Cost and Speed","Security and Privacy","Consistency and Availability","Latency and Bandwidth"],
      answer: 2,
      explain: "CAP says that when a partition occurs you can preserve either consistency or availability, not both."
    },
    {
      q: "Which is a commonly cited drawback of microservices compared to a monolith?",
      choices: ["They cannot be scaled","They require a single language","They cannot use containers","Greater operational complexity"],
      answer: 3,
      explain: "Microservices add operational complexity: more deployments, network calls, monitoring and failure modes."
    },
    {
      q: "What does distributed tracing with a correlation ID allow you to do?",
      choices: ["Encrypt database rows","Increase CPU speed","Follow one request across multiple services","Remove the need for logs"],
      answer: 2,
      explain: "A correlation or trace ID travels with a request so its path through many services can be reconstructed."
    }
  ],
  activities: [
    {
      title: "Decompose a Monolith",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Take a monolithic campus information system with modules for Enrollment, Grades, Billing, Library, Notifications and User Accounts.",
        "Identify the business capabilities and propose at least five microservices, naming the data each service owns.",
        "Draw how the services communicate and mark each interaction as synchronous or asynchronous with a reason.",
        "Identify one operation that spans services (for example, enrolling and paying) and write the saga steps including compensations.",
        "State one reason you might keep part of the system as a monolith."
      ],
      deliverable: "A diagram of services with data ownership and communication types, plus a written saga sequence.",
      rubric: [
        { criteria: "Sensible service boundaries and data ownership", points: 10 },
        { criteria: "Appropriate sync/async choices with reasoning", points: 10 },
        { criteria: "Correct saga with compensating steps and trade-off discussion", points: 10 }
      ]
    },
    {
      title: "Run Two Services with Docker Compose",
      type: "Group",
      minutes: 25,
      instructions: [
        "In groups of 3, write two tiny HTTP services (for example, orders and inventory) in any language.",
        "Create a Dockerfile for each and a docker-compose.yml that starts both on the same network.",
        "Have the orders service call the inventory service using its service name as the host (Compose DNS acts as service discovery).",
        "Stop the inventory container and observe the failure. Add a timeout and a fallback response to the orders service.",
        "Document what you observed and how the timeout or fallback improved resilience."
      ],
      deliverable: "Source code, docker-compose.yml, and a short report with screenshots of success and failure cases.",
      rubric: [
        { criteria: "Both services run and communicate through service names", points: 10 },
        { criteria: "Failure handling with timeout and fallback implemented", points: 10 },
        { criteria: "Quality of report and explanation of distributed challenges", points: 10 }
      ]
    }
  ],
  references: [
    "Newman, S. (2021). Building microservices: Designing fine-grained systems (2nd ed.). O'Reilly Media.",
    "Lewis, J., & Fowler, M. (2014, March 25). Microservices. martinfowler.com. https://martinfowler.com/articles/microservices.html",
    "Richardson, C. (2018). Microservices patterns. Manning.",
    "Kleppmann, M. (2017). Designing data-intensive applications. O'Reilly Media."
  ]
});
