window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 14,
  title: "DevOps and Deployment",
  focus: "CI/CD, containers, Git, Docker concepts, automated deployment",
  summary: "DevOps joins development and operations so software can be built, tested and released quickly and reliably. This topic introduces Git workflows, CI/CD pipelines, Docker containers and automated deployment strategies used to ship integrated systems.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can explain the DevOps culture and the stages of the DevOps lifecycle.",
    "By the end of this topic, you can use basic Git commands and a branching workflow with pull requests.",
    "By the end of this topic, you can describe containers and images and read a simple Dockerfile and Docker Compose file.",
    "By the end of this topic, you can outline a CI/CD pipeline that tests, builds and deploys an application automatically."
  ],
  slides: [
    {
      title: "DevOps and Deployment",
      bullets: [
        "From code on a laptop to a running system",
        "Git, CI/CD, containers and automation",
        "Deploying integrated systems reliably",
        "Topic 14 of System Integration and Architecture"
      ],
      notes: "Welcome to Topic 14. Building a system is only half the job; we also have to deliver it and keep it running. Today we learn the tools and habits that let teams release safely, even several times a day."
    },
    {
      title: "What Is DevOps?",
      bullets: [
        "A culture and set of practices joining Development and Operations",
        "Goals: faster delivery, fewer failures, quick recovery",
        "Core ideas: automation, collaboration, continuous feedback",
        "Lifecycle: plan, code, build, test, release, deploy, operate, monitor"
      ],
      notes: "Traditionally developers threw code over the wall to the operations team, and each blamed the other when it broke. DevOps removes the wall: one shared team owns the product from idea to production. The infinity-loop lifecycle reminds us that monitoring feeds back into planning."
    },
    {
      title: "Version Control with Git",
      bullets: [
        "Git tracks every change and lets teams work in parallel",
        "Core commands: clone, add, commit, push, pull, branch, merge",
        "GitHub, GitLab and Bitbucket host remote repositories",
        "Write small commits with clear messages"
      ],
      notes: "Git is the foundation of every modern pipeline because the pipeline starts when code is pushed. Each commit is a snapshot you can return to. Good commit messages help teammates and future you understand why a change was made.",
      example: "git clone https://github.com/team/enroll-api.git\ngit checkout -b feature/payment-webhook\ngit add .\ngit commit -m \"Add GCash payment webhook\"\ngit push origin feature/payment-webhook\n# then open a Pull Request"
    },
    {
      title: "Branching and Pull Requests",
      bullets: [
        "main branch always stays deployable",
        "Feature branches isolate work in progress",
        "Pull requests enable code review and automated checks",
        "Common models: GitHub Flow, Git Flow, trunk-based development"
      ],
      notes: "Never commit directly to main in a team. Create a branch, open a pull request, let teammates review and let the CI pipeline run tests. Only when everything is green do we merge. This protects the stable branch and spreads knowledge across the team."
    },
    {
      title: "Continuous Integration (CI)",
      bullets: [
        "Developers merge small changes to a shared branch often",
        "Each push triggers an automatic build and test run",
        "Fast feedback: broken code is found in minutes",
        "Tools: GitHub Actions, GitLab CI, Jenkins, CircleCI"
      ],
      notes: "Continuous integration means we integrate early and often instead of discovering conflicts at the end of the semester. The server builds the code and runs tests on every push. If the build is red, fixing it becomes the team's first priority."
    },
    {
      title: "Continuous Delivery and Deployment (CD)",
      bullets: [
        "Continuous Delivery: every passing build is ready to release with one approval click",
        "Continuous Deployment: every passing build is released automatically",
        "Pipeline stages: build, test, package, deploy to staging, deploy to production",
        "Use environment secrets, never hard-coded passwords"
      ],
      notes: "The difference between delivery and deployment is whether a human presses the final button. Banks and hospitals often choose delivery with approval, while web startups may deploy automatically many times a day. In both cases, the process is scripted and repeatable."
    },
    {
      title: "Sample CI Pipeline: GitHub Actions",
      bullets: [
        "Pipelines are defined as code in a YAML file in the repository",
        "Triggered by push or pull request events",
        "Steps: checkout, set up runtime, install, test",
        "A failing step stops the pipeline"
      ],
      notes: "Here is a minimal workflow stored at .github/workflows/ci.yml. On every push it checks out the code, installs Node.js, installs dependencies and runs the tests. Because the pipeline is code, it is versioned and reviewed just like the application.",
      example: "name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 20 }\n      - run: npm ci\n      - run: npm test"
    },
    {
      title: "Containers and Docker Concepts",
      bullets: [
        "A container packages an app with its libraries and runtime",
        "Image = read-only template; container = running instance",
        "Lightweight: share the host OS kernel, unlike virtual machines",
        "Solves the problem: it works on my machine but not on the server"
      ],
      notes: "A virtual machine includes a full guest operating system, while a container shares the host kernel and starts in seconds. An image is built once and run anywhere Docker is installed. Registries such as Docker Hub store and distribute images."
    },
    {
      title: "Writing a Dockerfile",
      bullets: [
        "Dockerfile lists the steps to build an image",
        "Start from a small base image",
        "Copy dependency files first to use the layer cache",
        "Run: docker build, docker run, docker ps, docker logs"
      ],
      notes: "Each instruction creates a layer. Copying package.json before the rest of the code means dependencies are only reinstalled when they change, which speeds up builds. Expose the port and define the start command at the end.",
      example: "FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD [\"node\", \"server.js\"]\n\n# docker build -t enroll-api .\n# docker run -p 3000:3000 enroll-api"
    },
    {
      title: "Multi-Container Apps and Automated Deployment",
      bullets: [
        "Docker Compose runs app, database and cache together from one file",
        "Deployment strategies: rolling, blue-green, canary",
        "Always have a rollback plan",
        "Infrastructure as Code: Terraform, Ansible; orchestration: Kubernetes"
      ],
      notes: "Real systems have several services, and Docker Compose describes them in a single YAML file. For production, rolling updates replace instances gradually, blue-green switches traffic between two identical environments, and canary releases to a small percentage of users first. Kubernetes orchestrates containers at scale.",
      example: "services:\n  api:\n    build: .\n    ports: [\"3000:3000\"]\n    depends_on: [db]\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: example"
    },
    {
      title: "Recap: DevOps and Deployment",
      bullets: [
        "DevOps = shared ownership plus automation across the lifecycle",
        "Git and pull requests keep collaboration safe",
        "CI tests every change; CD ships it repeatably",
        "Containers make environments consistent from laptop to production"
      ],
      notes: "To recap: version everything in Git, let a pipeline test and build every change, package with containers, and deploy with a strategy that allows quick rollback. Next we will study how to keep these deployed systems fast as the number of users grows."
    }
  ],
  lesson: [
    {
      heading: "The DevOps Idea",
      body: "DevOps is not a tool or a job title; it is a way of working in which development and operations share responsibility for delivering software. The goal is to shorten the time from an idea to a working feature in production while keeping quality and stability high.\n\nThe lifecycle is usually drawn as a loop: plan, code, build, test, release, deploy, operate and monitor. Monitoring data from production, such as errors and slow pages, flows back into planning. Automation is the backbone, because manual steps are slow, error-prone and hard to repeat."
    },
    {
      heading: "Git and Collaborative Workflows",
      body: "Git is a distributed version control system. Every developer has a full copy of the repository history, commits are snapshots identified by a hash, and branches are cheap pointers to commits. Remote hosting services such as GitHub and GitLab add pull requests, issue tracking and built-in pipelines.\n\nA typical team workflow is: create a branch from main, make small commits, push the branch, open a pull request, receive a code review while automated tests run, and merge when approved. Keeping main always deployable is the key rule. Secrets such as passwords and API keys must never be committed; use environment variables or a secrets manager and add sensitive files to .gitignore."
    },
    {
      heading: "Continuous Integration and Continuous Delivery",
      body: "Continuous integration means developers merge changes into a shared branch frequently, and a server automatically builds the project and runs the tests on every change. The benefit is rapid feedback: a bug introduced ten minutes ago is far easier to find than one introduced ten days ago.\n\nContinuous delivery extends the pipeline so that every build that passes the tests is packaged and ready for release, usually with a manual approval for production. Continuous deployment removes that approval and releases automatically. Pipelines are described as code, for example in a GitHub Actions YAML file, and typically include stages for linting, unit tests, building an image, integration tests in staging and finally deployment."
    },
    {
      heading: "Containers and Docker",
      body: "A container bundles an application with everything it needs to run: runtime, libraries and configuration. Unlike a virtual machine, a container shares the host operating system kernel, so it is small and starts in seconds. Docker is the most popular tool for building and running containers.\n\nThe main concepts are the Dockerfile (instructions to build), the image (the built, read-only template), the container (a running instance), the registry (where images are stored) and volumes (persistent storage outside the container). Docker Compose describes multi-container applications, for example an API, a PostgreSQL database and a Redis cache, so the whole stack starts with one command. Because the same image runs in development, testing and production, environment differences are largely eliminated."
    },
    {
      heading: "Automated Deployment Strategies",
      body: "Automated deployment means no one logs into a server to copy files by hand. The pipeline pushes a versioned image to a registry and tells the target environment to run it. Infrastructure as Code tools such as Terraform and Ansible describe servers and networks in files so environments can be recreated reliably.\n\nTo reduce risk, teams use rolling updates (replace instances gradually), blue-green deployment (switch traffic between an old and new environment) and canary releases (send a small share of users to the new version first). Every strategy needs health checks and a tested rollback plan. Orchestrators such as Kubernetes automate scheduling, scaling and self-healing of containers across many machines."
    },
    {
      heading: "Monitoring and Good Practices",
      body: "Deployment does not end the work. Logs, metrics and alerts show whether the new release is healthy, and tools such as Prometheus, Grafana and cloud monitoring services make this visible. A failed deployment should be detected within minutes and rolled back.\n\nGood practices include keeping builds fast, failing the pipeline on any test failure, versioning images with tags rather than using only latest, storing secrets in the CI platform's secret store, and writing a short runbook. For student projects, even a simple GitHub Actions workflow plus a Docker Compose file demonstrates professional habits that employers value."
    }
  ],
  glossary: [
    { term: "DevOps", definition: "A culture and set of practices that unite software development and IT operations to deliver software faster and more reliably." },
    { term: "Git", definition: "A distributed version control system that records changes to files and supports branching and merging." },
    { term: "Pull Request", definition: "A request to merge one branch into another that enables code review and automated checks before merging." },
    { term: "Continuous Integration (CI)", definition: "The practice of frequently merging code changes and automatically building and testing them on each change." },
    { term: "Continuous Delivery/Deployment (CD)", definition: "Automatically preparing every passing build for release (delivery) or releasing it to production automatically (deployment)." },
    { term: "Container", definition: "A lightweight, isolated runtime environment that packages an application with its dependencies and shares the host OS kernel." },
    { term: "Docker Image", definition: "A read-only template, built from a Dockerfile, used to create containers." },
    { term: "Blue-Green Deployment", definition: "A release strategy that keeps two identical environments and switches traffic from the old (blue) to the new (green) one." }
  ],
  quiz: [
    {
      q: "What is the main goal of DevOps?",
      choices: ["To replace developers with operators", "To deliver software faster and more reliably through collaboration and automation", "To eliminate testing", "To run all software on a single server"],
      answer: 1,
      explain: "DevOps unites development and operations and uses automation to speed up safe delivery."
    },
    {
      q: "Which Git command uploads your local commits to a remote repository?",
      choices: ["git pull", "git clone", "git push", "git branch"],
      answer: 2,
      explain: "git push sends local commits to the remote; git pull downloads changes, and clone copies a repository."
    },
    {
      q: "What does a CI server typically do when a developer pushes code?",
      choices: ["Automatically builds the code and runs tests", "Deletes older branches", "Emails the customer", "Rewrites the commit history"],
      answer: 0,
      explain: "Continuous integration triggers an automatic build and test run on every push."
    },
    {
      q: "What is the difference between Continuous Delivery and Continuous Deployment?",
      choices: ["There is no difference", "Delivery uses containers and deployment does not", "Deployment needs no tests", "Delivery needs a manual approval to release; deployment releases automatically"],
      answer: 3,
      explain: "In continuous delivery a human approves the production release; in continuous deployment every passing build is released automatically."
    },
    {
      q: "In Docker, what is an image?",
      choices: ["A screenshot of the application", "A running container", "A read-only template used to create containers", "A virtual machine disk"],
      answer: 2,
      explain: "An image is the built template; a container is a running instance of that image."
    },
    {
      q: "Why are containers usually lighter than virtual machines?",
      choices: ["They share the host operating system kernel", "They have no network access", "They run only on Linux laptops", "They do not store any files"],
      answer: 0,
      explain: "Containers share the host kernel instead of including a full guest OS, so they are smaller and start faster."
    },
    {
      q: "In which file format are GitHub Actions workflows written?",
      choices: ["XML", "YAML", "CSV", "Binary"],
      answer: 1,
      explain: "GitHub Actions workflows are YAML files stored in .github/workflows."
    },
    {
      q: "Which practice is correct for handling an API key in a pipeline?",
      choices: ["Commit it to the repository so everyone has it", "Paste it in the README", "Store it in the CI platform's secret store", "Hard-code it in the Dockerfile"],
      answer: 2,
      explain: "Secrets should be kept in a secret store or environment variables, never in source control."
    },
    {
      q: "A team releases a new version to 5 percent of users first, then gradually to everyone. This is called a...",
      choices: ["Big bang release", "Rollback", "Fork", "Canary release"],
      answer: 3,
      explain: "A canary release exposes a small subset of users to the new version to detect problems early."
    },
    {
      q: "What is the purpose of Docker Compose?",
      choices: ["To define and run multi-container applications from one file", "To compress images", "To manage Git branches", "To write unit tests"],
      answer: 0,
      explain: "Docker Compose uses a YAML file to start several related services, such as an API and a database, together."
    }
  ],
  activities: [
    {
      title: "Git Collaboration Workflow",
      type: "Group",
      minutes: 20,
      instructions: [
        "Form groups of three and create a shared repository on GitHub with a README and a .gitignore.",
        "Each member clones the repository and creates a feature branch named after their task (for example feature/login-page).",
        "Each member makes at least two commits with meaningful messages and pushes the branch.",
        "Open pull requests, review one another's work with at least one comment each, and merge them into main.",
        "Deliberately create a small merge conflict in the README, then resolve it and document how you did it."
      ],
      deliverable: "Link to the GitHub repository showing branches, commits, pull requests and review comments, plus a 5-sentence reflection on the conflict resolution.",
      rubric: [
        { criteria: "Branching and meaningful commit messages by every member", points: 8 },
        { criteria: "Pull requests with real review comments and successful merge", points: 10 },
        { criteria: "Merge conflict created, resolved and documented", points: 7 },
        { criteria: "Repository cleanliness (README, .gitignore, no secrets)", points: 5 }
      ]
    },
    {
      title: "Containerize an App and Add a CI Pipeline",
      type: "Individual",
      minutes: 30,
      instructions: [
        "Take a small web app (for example a Node.js or Flask Hello World API) and write a Dockerfile for it.",
        "Build the image and run the container, then confirm the app responds in your browser or with curl.",
        "Write a docker-compose.yml that also starts a database service.",
        "Add a GitHub Actions workflow (.github/workflows/ci.yml) that installs dependencies and runs at least one test on every push.",
        "Push to GitHub and capture a screenshot of a passing workflow run."
      ],
      deliverable: "Repository link containing the Dockerfile, docker-compose.yml and workflow file, plus screenshots of the running container and the passing pipeline.",
      rubric: [
        { criteria: "Working Dockerfile that builds and runs the app", points: 9 },
        { criteria: "Docker Compose file with at least two services", points: 6 },
        { criteria: "CI workflow that runs tests and passes on GitHub", points: 10 },
        { criteria: "Documentation and screenshots explaining the steps", points: 5 }
      ]
    }
  ],
  references: [
    "Humble, J., & Farley, D. (2010). Continuous delivery: Reliable software releases through build, test, and deployment automation. Addison-Wesley.",
    "Kim, G., Humble, J., Debois, P., & Willis, J. (2016). The DevOps handbook. IT Revolution Press.",
    "Chacon, S., & Straub, B. (2014). Pro Git (2nd ed.). Apress. https://git-scm.com/book",
    "Docker. (n.d.). Docker documentation. https://docs.docker.com/",
    "GitHub. (n.d.). GitHub Actions documentation. https://docs.github.com/en/actions"
  ]
});
