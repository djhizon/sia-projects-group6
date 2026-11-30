window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 10,
  title: "Cloud and Hybrid System Integration",
  focus: "Cloud services, SaaS/PaaS/IaaS, hybrid integration",
  summary: "Explore the cloud service models (IaaS, PaaS, SaaS), deployment models, and how organizations integrate on-premises systems with cloud services. Covers hybrid connectivity, iPaaS, and common pitfalls such as latency, cost and vendor lock-in.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can distinguish IaaS, PaaS and SaaS and give an example of each.",
    "By the end of this topic, you can compare public, private, hybrid and multi-cloud deployment models.",
    "By the end of this topic, you can describe common patterns for integrating on-premises systems with cloud services.",
    "By the end of this topic, you can evaluate risks and trade-offs such as latency, data residency, cost and vendor lock-in."
  ],
  slides: [
    {
      title: "Cloud and Hybrid System Integration",
      bullets: [
        "Integrating systems across cloud and on-premises",
        "Topic 10 - System Integration and Architecture",
        "Focus: cloud services, SaaS/PaaS/IaaS, hybrid integration"
      ],
      notes: "Welcome to Topic 10. Few organizations are fully in the cloud or fully on-premises. Today we learn the cloud service models and how to stitch cloud and local systems together reliably and securely."
    },
    {
      title: "What Is Cloud Computing?",
      bullets: [
        "On-demand access to shared computing resources over the network",
        "Five NIST characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service",
        "Pay-as-you-go replaces large upfront hardware purchases",
        "Providers: AWS, Microsoft Azure, Google Cloud, Alibaba Cloud",
        "Local data centers also matter for data residency"
      ],
      notes: "The NIST definition is the standard reference. The key idea is that you rent capacity rather than owning it, and you can scale up or down in minutes. A school can add servers during enrollment week and release them afterward."
    },
    {
      title: "IaaS, PaaS, SaaS",
      bullets: [
        "IaaS: virtual machines, storage, networks (you manage OS and up)",
        "PaaS: managed runtime, databases, queues (you manage code and data)",
        "SaaS: complete application used through browser or API",
        "Also: FaaS / serverless, functions run on demand",
        "More managed means less control but less operations work"
      ],
      notes: "Think of it as a stack of responsibility. In IaaS you patch the operating system. In PaaS the provider handles the OS and runtime and you deploy code. In SaaS you simply use the software and configure it.",
      example: "IaaS: AWS EC2, Azure VM\nPaaS: Azure App Service, Google App Engine, Heroku\nSaaS: Google Workspace, Microsoft 365, Salesforce, Moodle Cloud\nFaaS: AWS Lambda, Azure Functions"
    },
    {
      title: "Shared Responsibility Model",
      bullets: [
        "Provider secures the cloud infrastructure itself",
        "Customer secures what they put in the cloud",
        "Division shifts: IaaS customer does most, SaaS customer does least",
        "Customer always owns data, identities and access configuration",
        "Misconfiguration is the top cause of cloud breaches"
      ],
      notes: "A common misconception is that moving to the cloud makes security the provider's problem. The provider protects data centers and hypervisors, but a public storage bucket or weak password is still the customer's fault.",
      example: "Typical failure: object storage bucket set to public-read exposing student records."
    },
    {
      title: "Deployment Models",
      bullets: [
        "Public cloud: shared infrastructure operated by a provider",
        "Private cloud: dedicated to one organization (on-prem or hosted)",
        "Hybrid cloud: public and private connected and used together",
        "Multi-cloud: services from more than one public provider",
        "Community cloud: shared by organizations with common needs"
      ],
      notes: "Hybrid and multi-cloud are often confused. Hybrid combines private or on-premises with public cloud. Multi-cloud means using more than one public provider, for example AWS plus Azure. An organization can be both."
    },
    {
      title: "Why Hybrid Integration?",
      bullets: [
        "Legacy systems that cannot move easily (mainframe, core banking)",
        "Data residency and regulation, e.g. Philippine Data Privacy Act",
        "Burst capacity to cloud during peak load",
        "Gradual migration instead of big-bang cutover",
        "Disaster recovery in a second location"
      ],
      notes: "A rural bank may keep its core banking system on premises for regulatory reasons but use cloud SaaS for email and a cloud mobile app backend. The challenge is making those pieces work as one system."
    },
    {
      title: "Connectivity Options",
      bullets: [
        "Site-to-site VPN over the public internet (IPsec)",
        "Dedicated private links: AWS Direct Connect, Azure ExpressRoute",
        "API gateways exposing on-prem services securely",
        "Hybrid agents and connectors (e.g. on-prem data gateway)",
        "Consider bandwidth, latency, cost and reliability"
      ],
      notes: "A VPN is quick and cheap but depends on the internet. Dedicated links give predictable latency and throughput but cost more and take time to provision. Many organizations start with VPN and move critical workloads to private links.",
      example: "On-prem LAN 10.10.0.0/16  <== IPsec VPN ==>  Cloud VPC 172.31.0.0/16\nRoutes: 172.31.0.0/16 via vpn-gw ; 10.10.0.0/16 via cloud-vgw"
    },
    {
      title: "Integration Platform as a Service (iPaaS)",
      bullets: [
        "Cloud-hosted tool for building integrations with little code",
        "Prebuilt connectors for SaaS apps and databases",
        "Handles mapping, orchestration, monitoring and retries",
        "Examples: MuleSoft, Dell Boomi, Azure Logic Apps, Zapier",
        "Watch for connector limits, cost per transaction and lock-in"
      ],
      notes: "iPaaS speeds up integration because common connectors already exist. A flow can trigger on a new row in an on-prem database and create a record in a SaaS CRM. The trade-off is dependency on the vendor's platform and pricing.",
      example: "Trigger: new paid invoice (on-prem ERP)\n -> Map fields\n -> Create record in cloud CRM\n -> Send confirmation email\n -> On error: retry 3x then alert"
    },
    {
      title: "Integration Patterns in Hybrid Systems",
      bullets: [
        "Lift and shift: move VMs unchanged (IaaS)",
        "Strangler: replace legacy features piece by piece",
        "API facade: wrap legacy system behind modern API",
        "Event streaming between on-prem and cloud (Kafka, Pub/Sub)",
        "Data replication: on-prem DB to cloud analytics"
      ],
      notes: "Not all migrations are alike. Lift and shift is fast but gains few cloud benefits. The strangler pattern gradually routes functionality to new cloud services while the legacy system keeps running. An API facade lets new apps talk to old systems without knowing their quirks."
    },
    {
      title: "Challenges and Risks",
      bullets: [
        "Latency between sites and chatty protocols",
        "Cost surprises: egress fees, idle resources",
        "Vendor lock-in through proprietary services",
        "Data residency, privacy and compliance",
        "Consistent identity and monitoring across environments"
      ],
      notes: "Cloud costs can grow quickly if nobody watches them. Moving data out of a cloud (egress) is often charged. Use open standards such as containers and SQL where practical, and tag resources so costs can be tracked per project."
    },
    {
      title: "Example: Containerized Service Deployment",
      bullets: [
        "Containers package app and dependencies for any environment",
        "Same image runs on-prem and in any cloud",
        "Kubernetes orchestrates containers across clusters",
        "Reduces lock-in compared with provider-specific services",
        "Config and secrets injected per environment"
      ],
      notes: "Containers help hybrid strategies because the same artifact runs everywhere. Kubernetes gives a common control plane whether the cluster is in your data center or a managed cloud service.",
      example: "apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: enrollment-api }\nspec:\n  replicas: 3\n  selector: { matchLabels: { app: enrollment-api } }\n  template:\n    metadata: { labels: { app: enrollment-api } }\n    spec:\n      containers:\n      - name: api\n        image: registry.school.edu.ph/enrollment-api:1.4.2"
    },
    {
      title: "Summary and Recap",
      bullets: [
        "IaaS, PaaS, SaaS differ in who manages what",
        "Hybrid and multi-cloud are different deployment models",
        "Connect environments with VPN, private links, gateways, iPaaS",
        "Shared responsibility: you still own data and access",
        "Plan for latency, cost, compliance and lock-in"
      ],
      notes: "To recap, cloud is a spectrum of services and deployment choices. Successful hybrid integration needs secure connectivity, clear patterns, and ongoing attention to cost and compliance."
    }
  ],
  lesson: [
    {
      heading: "Understanding Cloud Service Models",
      body: "Cloud computing delivers computing resources on demand over a network and charges for what is used. The three classic service models differ in how much the provider manages. Infrastructure as a Service gives virtual machines, storage and networks; the customer installs and manages operating systems and software. Platform as a Service adds a managed runtime, databases and messaging so developers deploy code without managing servers. Software as a Service delivers a finished application, such as an email suite or CRM, accessed through a browser or API.\n\nFunction as a Service, often called serverless, runs small pieces of code in response to events and bills per execution. Each step up the stack reduces operational work but also reduces control and customization."
    },
    {
      heading: "Deployment Models and the Shared Responsibility Model",
      body: "Public clouds are operated by providers for many customers. Private clouds serve a single organization. A hybrid cloud connects private or on-premises resources with public cloud so workloads and data can move between them, while multi-cloud uses more than one public provider.\n\nSecurity in the cloud follows a shared responsibility model. The provider secures physical facilities and core services; the customer secures configuration, identities, applications and data. The boundary moves with the service model: an IaaS customer patches the operating system, while a SaaS customer mainly manages users and sharing settings."
    },
    {
      heading: "Why and How Organizations Go Hybrid",
      body: "Few organizations can move everything to the cloud at once. Legacy applications may be too costly to rewrite, regulations may restrict where certain data can live, and latency-sensitive systems may need to remain close to users or equipment. A hybrid approach lets these systems stay in place while new capabilities are built in the cloud.\n\nConnectivity is the foundation. Site-to-site VPNs offer quick and affordable encrypted tunnels over the internet. Dedicated links such as AWS Direct Connect or Azure ExpressRoute provide predictable performance. On top of the network, API gateways, message brokers and agents allow applications on both sides to exchange data without exposing internal systems directly."
    },
    {
      heading: "Integration Platforms and Patterns",
      body: "An integration Platform as a Service provides hosted tooling for building and monitoring integrations, with prebuilt connectors to popular SaaS applications and databases. It shortens delivery time, but costs often scale with the number of messages or connectors and flows built there can be hard to move elsewhere.\n\nArchitectural patterns guide migration. Lift and shift moves workloads unchanged. The strangler pattern gradually replaces legacy features by routing traffic to new services. An API facade wraps a legacy system so modern applications can use it without knowing its internals. Event streaming and data replication keep on-premises and cloud data stores aligned."
    },
    {
      heading: "Risks, Costs and Governance",
      body: "Hybrid integration brings challenges. Network latency makes chatty protocols slow across sites. Costs can rise from idle resources and data egress charges. Heavy reliance on proprietary services creates vendor lock-in, which can be reduced by favoring open standards such as containers, Kubernetes and SQL.\n\nGovernance matters as well. Organizations need consistent identity management, centralized logging and monitoring, tagging of resources for cost tracking, and clear compliance rules, such as keeping personal data in approved locations under the Philippine Data Privacy Act of 2012."
    }
  ],
  glossary: [
    { term: "IaaS", definition: "Infrastructure as a Service: virtual machines, storage and networking rented on demand, with the customer managing OS and applications." },
    { term: "PaaS", definition: "Platform as a Service: a managed environment for building and running applications without managing servers or operating systems." },
    { term: "SaaS", definition: "Software as a Service: complete applications delivered over the internet, such as email suites or CRM systems." },
    { term: "Hybrid Cloud", definition: "An environment that connects private or on-premises infrastructure with public cloud services so they work together." },
    { term: "Multi-cloud", definition: "The use of cloud services from two or more public cloud providers." },
    { term: "iPaaS", definition: "Integration Platform as a Service: a cloud-hosted platform with connectors and tools for building and managing integrations." },
    { term: "Vendor Lock-in", definition: "Dependence on one provider's proprietary services that makes switching providers costly or difficult." },
    { term: "Serverless (FaaS)", definition: "A model where code runs in managed, event-triggered functions and the provider handles servers and scaling." }
  ],
  quiz: [
    {
      q: "Which service model gives you virtual machines and networks where you manage the operating system?",
      choices: ["SaaS","PaaS","IaaS","DaaS"],
      answer: 2,
      explain: "IaaS provides raw infrastructure; the customer manages the OS, middleware and applications."
    },
    {
      q: "Google Workspace and Microsoft 365 are examples of which model?",
      choices: ["SaaS","IaaS","PaaS","On-premises"],
      answer: 0,
      explain: "They are complete applications delivered over the internet, which is SaaS."
    },
    {
      q: "A company uses both AWS and Microsoft Azure. This is best described as:",
      choices: ["Private cloud","Community cloud","Single-tenant hosting","Multi-cloud"],
      answer: 3,
      explain: "Using more than one public cloud provider is multi-cloud."
    },
    {
      q: "A hospital keeps its patient records system on-premises but uses cloud services for analytics, connected over a VPN. This is:",
      choices: ["Public cloud only","Hybrid cloud","Serverless","Edge computing only"],
      answer: 1,
      explain: "Combining on-premises or private systems with public cloud is a hybrid deployment."
    },
    {
      q: "In the shared responsibility model, who is always responsible for configuring access to their own data?",
      choices: ["The cloud provider","The internet service provider","The customer","No one"],
      answer: 2,
      explain: "Customers own their data and access settings regardless of the service model."
    },
    {
      q: "Which connectivity option typically offers the most predictable latency between on-premises and cloud?",
      choices: ["Public Wi-Fi","Dedicated link such as ExpressRoute or Direct Connect","Site-to-site VPN over the internet","Email attachments"],
      answer: 1,
      explain: "Dedicated private connections avoid the variability of the public internet."
    },
    {
      q: "What does an iPaaS primarily provide?",
      choices: ["Bare virtual machines","A relational database engine only","Physical servers","Hosted tools and connectors for building integrations"],
      answer: 3,
      explain: "An iPaaS offers a hosted platform with prebuilt connectors, mapping, orchestration and monitoring for integration flows."
    },
    {
      q: "Gradually replacing parts of a legacy system by routing functionality to new services is called the:",
      choices: ["Strangler pattern","Big-bang pattern","Lift-and-drop pattern","Mirror pattern"],
      answer: 0,
      explain: "The strangler pattern incrementally replaces legacy functionality until the old system can be retired."
    },
    {
      q: "Which is a common cause of unexpected cloud bills when moving large datasets between environments?",
      choices: ["Using HTTPS","Using JSON","Egress (data transfer out) charges","Writing comments in code"],
      answer: 2,
      explain: "Providers commonly charge for data leaving their network, which can surprise teams that move large volumes."
    },
    {
      q: "Which practice most helps reduce vendor lock-in?",
      choices: ["Using only proprietary services","Avoiding documentation","Running a single large VM","Using open standards such as containers and SQL"],
      answer: 3,
      explain: "Open standards and portable technologies like containers make it easier to move workloads between providers."
    }
  ],
  activities: [
    {
      title: "Classify and Map Cloud Services",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Choose a real organization you know (for example, your school, a local government unit, or an e-commerce shop).",
        "List at least eight IT services it uses (email, enrollment system, payment gateway, website hosting, backups, and so on).",
        "Classify each service as on-premises, IaaS, PaaS, SaaS or FaaS and explain why in one sentence.",
        "Identify which party (provider or customer) is responsible for security patching and for access control in each case.",
        "Recommend one service to migrate or keep on-premises and justify your choice."
      ],
      deliverable: "A table with service, model, responsibility split and justification, plus a short recommendation paragraph.",
      rubric: [
        { criteria: "Correct classification of services into models", points: 10 },
        { criteria: "Accurate shared responsibility analysis", points: 10 },
        { criteria: "Quality of recommendation and justification", points: 10 }
      ]
    },
    {
      title: "Design a Hybrid Integration for a Rural Bank",
      type: "Group",
      minutes: 25,
      instructions: [
        "In groups of 3 to 4, consider a rural bank with an on-premises core banking system that wants a cloud-hosted mobile app and SaaS CRM.",
        "Choose connectivity between the bank and the cloud (VPN or dedicated link) and justify it.",
        "Decide where the API gateway, message broker and integration logic will run.",
        "List three risks (for example latency, compliance, cost) and a mitigation for each.",
        "Sketch the architecture diagram labeling networks, security boundaries and data flows, then present it."
      ],
      deliverable: "An architecture diagram and a one-page rationale covering connectivity, component placement and risk mitigation.",
      rubric: [
        { criteria: "Sound architecture and component placement", points: 10 },
        { criteria: "Justified connectivity and security choices", points: 10 },
        { criteria: "Risk analysis, diagram clarity and presentation", points: 10 }
      ]
    }
  ],
  references: [
    "Mell, P., & Grance, T. (2011). The NIST definition of cloud computing (NIST Special Publication 800-145). National Institute of Standards and Technology. https://doi.org/10.6028/NIST.SP.800-145",
    "Erl, T., Mahmood, Z., & Puttini, R. (2013). Cloud computing: Concepts, technology & architecture. Prentice Hall.",
    "Amazon Web Services. (n.d.). AWS Well-Architected Framework. https://aws.amazon.com/architecture/well-architected/",
    "Microsoft. (n.d.). Cloud design patterns. Azure Architecture Center. https://learn.microsoft.com/en-us/azure/architecture/patterns/"
  ]
});
