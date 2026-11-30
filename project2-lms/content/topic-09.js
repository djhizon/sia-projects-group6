window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 9,
  title: "Database Integration",
  focus: "Database connectivity, ETL, synchronization, APIs and databases",
  summary: "Learn how applications connect to databases, how data is moved between systems using ETL and ELT pipelines, and how synchronization and APIs keep distributed data consistent. Examples range from school enrollment systems to GCash-style payment ledgers.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can explain how applications connect to databases using drivers, connection strings and connection pools.",
    "By the end of this topic, you can describe the Extract-Transform-Load (ETL) process and contrast it with ELT.",
    "By the end of this topic, you can compare data synchronization strategies such as batch, CDC, replication and event-based sync.",
    "By the end of this topic, you can design a simple API layer that exposes database data safely to other systems."
  ],
  slides: [
    {
      title: "Database Integration",
      bullets: [
        "Connecting applications, databases and data pipelines",
        "Topic 9 - System Integration and Architecture",
        "Focus: connectivity, ETL, synchronization, APIs"
      ],
      notes: "Welcome to Database Integration. Almost every enterprise system stores data in a database, and integration usually means getting that data to the right place at the right time. Today we look at how systems connect to databases, move data, keep copies in sync, and expose data through APIs."
    },
    {
      title: "Why Database Integration?",
      bullets: [
        "Data is scattered across many systems (enrollment, finance, library, LMS)",
        "Business needs a single, trustworthy view of data",
        "Reporting and analytics need data from several sources",
        "Legacy and modern databases must coexist",
        "Goal: right data, right place, right time, right quality"
      ],
      notes: "A university may have separate systems for enrollment, cashier, library and the LMS. Each has its own database. Integration lets the registrar see a student's enrollment status and payment status together without retyping data.",
      example: "Enrollment DB (MySQL) + Cashier DB (SQL Server) + LMS DB (PostgreSQL) -> one student dashboard"
    },
    {
      title: "Database Connectivity Basics",
      bullets: [
        "Client application talks to the DBMS through a driver",
        "Standards: ODBC, JDBC, ADO.NET, native drivers",
        "Connection string holds host, port, database, credentials",
        "Connections are expensive: open, use, close",
        "Credentials belong in secrets or environment variables, never in code"
      ],
      notes: "A driver translates application calls into the database's wire protocol. ODBC and JDBC are vendor-neutral standards, so the same code can target different databases by changing the driver. Never hard-code passwords; read them from environment variables or a secrets manager.",
      example: "postgresql://lms_app:${DB_PASSWORD}@db.school.edu.ph:5432/enrollment?sslmode=require\n\njdbc:mysql://10.0.0.5:3306/registrar?useSSL=true"
    },
    {
      title: "Connection Pooling",
      bullets: [
        "A pool keeps a set of open connections ready for reuse",
        "Reduces latency of opening new connections per request",
        "Protects the database from too many concurrent connections",
        "Tune pool size, timeout and idle limits",
        "Always release connections back to the pool"
      ],
      notes: "Opening a connection involves network handshakes, authentication and memory allocation on the server. A pool amortizes that cost. If the pool is too big, the database is overloaded; too small, requests queue up. Leaked connections are a classic cause of production outages during enrollment week.",
      example: "pool = { min: 5, max: 20, idleTimeoutMs: 30000, acquireTimeoutMs: 5000 }"
    },
    {
      title: "Integration Styles for Data",
      bullets: [
        "Shared database: multiple apps use one schema (tight coupling)",
        "Database per application with file transfer (batch)",
        "ETL / ELT pipelines to a warehouse",
        "Replication and Change Data Capture (CDC)",
        "API layer in front of the database"
      ],
      notes: "Shared databases are simple but create tight coupling: a schema change breaks every consumer. Most modern designs keep each database private to its owning service and share data via pipelines, replication or APIs.",
      example: "Avoid: Billing app reads Enrollment tables directly.\nPrefer: Billing app calls GET /api/students/2024-0001/enrollment"
    },
    {
      title: "ETL: Extract, Transform, Load",
      bullets: [
        "Extract: pull data from source systems (DB, files, APIs)",
        "Transform: clean, validate, map, deduplicate, aggregate",
        "Load: write to the target (warehouse, data mart, other DB)",
        "Typically scheduled in batches (nightly, hourly)",
        "Tools: SSIS, Talend, Apache NiFi, Airflow, Pentaho"
      ],
      notes: "ETL moves data from operational systems into a target store for reporting. The transform step is where most of the value and effort lies: fixing date formats, standardizing names, removing duplicates, and applying business rules.",
      example: "1. Extract students modified since last run\n2. Transform: trim names, UPPER(program_code), convert dates to ISO-8601\n3. Reject rows with null student_id into error table\n4. Load into dw.dim_student (upsert)\n5. Log row counts and timing"
    },
    {
      title: "ETL vs ELT",
      bullets: [
        "ETL transforms data before loading, in a separate engine",
        "ELT loads raw data first, then transforms inside the target",
        "ELT suits cloud warehouses (BigQuery, Snowflake, Redshift)",
        "ETL suits strict cleansing and privacy rules before storage",
        "Data lake keeps raw data; warehouse keeps modeled data"
      ],
      notes: "With cheap cloud storage and powerful warehouses, many teams load raw data first and transform with SQL later. ETL is still preferred when sensitive fields must be masked before they ever reach the target.",
      example: "ELT step in SQL:\nCREATE TABLE mart.daily_enrollment AS\nSELECT term, program, COUNT(*) AS enrolled\nFROM raw.enrollments GROUP BY term, program;"
    },
    {
      title: "Data Synchronization Strategies",
      bullets: [
        "Full refresh: copy everything (simple, heavy)",
        "Incremental: only rows changed since last run (timestamp or version)",
        "Replication: primary to replica(s), synchronous or asynchronous",
        "Change Data Capture: read the transaction log (Debezium)",
        "Event-driven: publish change events to a broker (Kafka)"
      ],
      notes: "Choose a strategy based on freshness needs and load. Nightly batches are fine for reports. Real-time dashboards or payment balances need CDC or events. Asynchronous replication is fast but may lag, so replicas can serve slightly stale reads.",
      example: "SELECT * FROM students\nWHERE updated_at > :last_sync_time\nORDER BY updated_at;"
    },
    {
      title: "Consistency and Conflicts",
      bullets: [
        "Strong consistency vs eventual consistency",
        "Conflicts arise when two systems update the same record",
        "Resolution: last-write-wins, source-of-truth rule, merge, manual review",
        "Idempotent loads: re-running must not create duplicates",
        "Define a system of record for each data entity"
      ],
      notes: "If the registrar and the student portal both edit a mobile number, which one wins? Decide up front: name one system of record per entity. Make loads idempotent using upserts and unique keys so retries are safe.",
      example: "INSERT INTO dim_student (student_id, name)\nVALUES (:id, :name)\nON CONFLICT (student_id) DO UPDATE SET name = EXCLUDED.name;"
    },
    {
      title: "APIs and Databases",
      bullets: [
        "API layer hides schema and enforces business rules",
        "REST/JSON, GraphQL or gRPC over the database",
        "Use parameterized queries to prevent SQL injection",
        "Paginate, filter and rate-limit large result sets",
        "ORMs (Hibernate, Sequelize, SQLAlchemy) map tables to objects"
      ],
      notes: "Instead of letting other teams query your tables, expose a stable API. This lets you change the schema without breaking consumers and gives a single place for validation, auditing and security.",
      example: "GET /api/v1/students/2024-0001\n200 OK\n{ \"studentId\": \"2024-0001\", \"program\": \"BSIT\", \"status\": \"ENROLLED\" }\n\nSQL: SELECT * FROM students WHERE student_id = ?"
    },
    {
      title: "Case Study: E-Wallet Ledger Sync",
      bullets: [
        "Payments app records transactions in an OLTP database",
        "CDC streams changes to Kafka for fraud detection",
        "Nightly ETL feeds the finance data warehouse",
        "Read replicas serve balance inquiries",
        "Reconciliation jobs compare source and target totals"
      ],
      notes: "Consider a GCash-style service. The transactional database must be strongly consistent. Fraud systems need near real-time events, so they consume a change stream. Finance reporting is happy with nightly batches. Each consumer uses the integration style that matches its freshness need.",
      example: "Reconciliation check:\nSELECT SUM(amount) FROM oltp.transactions WHERE tx_date = '2026-11-29';\nSELECT SUM(amount) FROM dw.fact_transactions WHERE tx_date = '2026-11-29';"
    },
    {
      title: "Summary and Recap",
      bullets: [
        "Connect with drivers, connection strings and pools; protect credentials",
        "ETL/ELT move and reshape data between systems",
        "Pick sync strategy by freshness need: batch, CDC, events",
        "Name a system of record and make loads idempotent",
        "Expose data through APIs rather than shared tables"
      ],
      notes: "To recap: database integration is about connectivity, movement, consistency and controlled access. Always ask how fresh the data must be, who owns it, and how failures will be detected and recovered."
    }
  ],
  lesson: [
    {
      heading: "Connecting Applications to Databases",
      body: "An application reaches a database through a driver that implements a client protocol. Standards such as ODBC and JDBC define a common API so the same application code can work with different database products by swapping the driver. The connection string tells the driver where the server is, which database to open, and how to authenticate, and often includes options such as encryption (TLS) and timeouts.\n\nBecause opening a connection is costly, production systems use connection pools. The pool keeps a number of open connections and lends them to requests. Developers must always return connections to the pool, set sensible limits, and keep credentials out of source code by using environment variables or a secrets manager."
    },
    {
      heading: "Integration Patterns for Data",
      body: "The simplest pattern is the shared database, where several applications read and write the same tables. It is easy to start but creates tight coupling, because any schema change can break other applications. More mature architectures keep each database private to the system that owns it and move data through file transfer, ETL pipelines, replication, events or APIs.\n\nThe right pattern depends on how fresh the data must be, how much data moves, and how much coupling the organization can tolerate. A monthly report can use a batch file; a payment balance check needs a direct, consistent query or API call."
    },
    {
      heading: "ETL and ELT",
      body: "ETL stands for Extract, Transform, Load. Data is extracted from sources such as databases, spreadsheets and web services, transformed to fix quality problems and apply business rules, and loaded into a target such as a data warehouse. Typical transformations include cleansing, type conversion, code mapping, deduplication, and aggregation.\n\nELT reverses the last two steps: raw data is loaded into a powerful target first and transformed there using SQL. This approach is common with cloud warehouses. Whichever approach is used, good pipelines log row counts, handle errors by routing bad records to a reject table, and can be re-run safely without creating duplicates."
    },
    {
      heading: "Keeping Data in Sync",
      body: "Synchronization keeps copies of data aligned. A full refresh copies everything and is easy but expensive. Incremental loads copy only rows that changed, usually detected through a timestamp or version column. Replication copies changes from a primary database to replicas, either synchronously, which is safer but slower, or asynchronously, which is faster but can lag.\n\nChange Data Capture reads the database transaction log and publishes every insert, update and delete as an event, giving near real-time propagation without adding load to application queries. Whatever the method, organizations must decide which system is the system of record and how conflicts will be resolved."
    },
    {
      heading: "Exposing Databases Through APIs",
      body: "Letting other systems query tables directly exposes internal design and makes security harder. An API layer provides a stable contract, validates input, enforces authorization, and records an audit trail. REST with JSON is the most common style, while GraphQL lets clients choose fields and gRPC offers efficient binary calls between services.\n\nAPIs that touch databases must use parameterized queries or an ORM to prevent SQL injection, paginate large results, and apply rate limits. Sensitive columns such as national ID numbers should be masked or omitted unless the caller is authorized."
    }
  ],
  glossary: [
    { term: "ETL", definition: "Extract, Transform, Load: a process that pulls data from sources, cleans and reshapes it, then loads it into a target system." },
    { term: "ELT", definition: "A variation where raw data is loaded into the target first and transformed there, typically with SQL in a cloud warehouse." },
    { term: "Connection String", definition: "A formatted string containing the server address, database name, credentials and options needed to open a database connection." },
    { term: "Connection Pool", definition: "A cache of open database connections that are reused to avoid the cost of creating a new connection for every request." },
    { term: "Change Data Capture (CDC)", definition: "A technique that reads the database transaction log to detect and publish row-level changes." },
    { term: "Data Warehouse", definition: "A central repository of integrated, historical data modeled for reporting and analytics." },
    { term: "Replication", definition: "Copying data from a primary database to one or more replicas to improve availability and read performance." },
    { term: "Idempotent Load", definition: "A load process that produces the same result no matter how many times it is run with the same input." }
  ],
  quiz: [
    {
      q: "What does the 'T' in ETL stand for?",
      choices: ["Transfer","Transaction","Transmit","Transform"],
      answer: 3,
      explain: "ETL means Extract, Transform, Load. Transform is where data is cleaned, mapped and reshaped."
    },
    {
      q: "Which of the following is a standard, vendor-neutral database connectivity API for Java?",
      choices: ["ODBC","REST","JDBC","SOAP"],
      answer: 2,
      explain: "JDBC is the Java standard for database connectivity. ODBC is the equivalent language-neutral standard, but the Java-specific one is JDBC."
    },
    {
      q: "Why are connection pools used in production applications?",
      choices: ["To reuse open connections and reduce connection overhead","To encrypt all data","To replace the need for a database","To convert SQL to JSON"],
      answer: 0,
      explain: "Opening connections is expensive. A pool reuses them, lowering latency and protecting the database from too many connections."
    },
    {
      q: "Where should database passwords be stored for an application?",
      choices: ["Hard-coded in source files","In a public Git repository","In the HTML of the login page","In environment variables or a secrets manager"],
      answer: 3,
      explain: "Credentials should be kept out of code, using environment variables or a secrets manager."
    },
    {
      q: "Which approach loads raw data first and transforms it inside the target system?",
      choices: ["ETL","ELT","ODBC","OLTP"],
      answer: 1,
      explain: "ELT loads first and transforms later in the target, which suits powerful cloud warehouses."
    },
    {
      q: "Which synchronization method reads the database transaction log to publish row changes?",
      choices: ["Full refresh","Manual export","Change Data Capture","Screen scraping"],
      answer: 2,
      explain: "CDC tails the transaction log and emits insert, update and delete events with low impact on the source."
    },
    {
      q: "What is the main drawback of the shared database integration style?",
      choices: ["It is too slow to set up","It creates tight coupling between applications","It cannot store text","It requires an API gateway"],
      answer: 1,
      explain: "When many apps share tables, a schema change can break all of them, so coupling is tight."
    },
    {
      q: "What is the best defense against SQL injection in an API that queries a database?",
      choices: ["Longer passwords","Bigger connection pools","Using GET instead of POST","Parameterized queries"],
      answer: 3,
      explain: "Parameterized queries keep user input separate from SQL code, so input cannot alter the query structure."
    },
    {
      q: "A nightly job is re-run after a failure and creates duplicate rows. Which property was missing?",
      choices: ["Idempotency","Encryption","Replication lag","Pagination"],
      answer: 0,
      explain: "An idempotent load, for example using upserts with unique keys, gives the same result when repeated."
    },
    {
      q: "A finance report only needs yesterday's numbers, while a fraud system needs changes within seconds. Which pairing is most suitable?",
      choices: ["Real-time CDC for finance, nightly ETL for fraud","Nightly ETL for both","Nightly ETL for finance, CDC or events for fraud","Full refresh every second for both"],
      answer: 2,
      explain: "Match the strategy to freshness need: batch ETL is enough for daily reports, while fraud detection needs near real-time change streams."
    }
  ],
  activities: [
    {
      title: "Build a Mini ETL Pipeline",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Download or create a CSV file of at least 20 student records with intentionally messy data (extra spaces, mixed-case program codes, inconsistent date formats, a few duplicates).",
        "Write a script (Python, JavaScript or SQL) that extracts the rows from the CSV.",
        "Transform the data: trim whitespace, uppercase the program code, convert dates to YYYY-MM-DD, and remove duplicates by student_id.",
        "Load the cleaned rows into SQLite or another database table using an upsert so the script can be re-run safely.",
        "Write the rejected rows to a separate reject file and print counts of extracted, loaded and rejected rows."
      ],
      deliverable: "Source CSV, the script, and a one-page screenshot or log showing row counts and a re-run that creates no duplicates.",
      rubric: [
        { criteria: "Extract and transform steps correctly implemented", points: 10 },
        { criteria: "Idempotent load and reject handling", points: 10 },
        { criteria: "Logging, clarity and documentation of the pipeline", points: 10 }
      ]
    },
    {
      title: "Design a Data Integration Plan for a Hospital",
      type: "Group",
      minutes: 25,
      instructions: [
        "Form groups of 3 to 4. Scenario: a provincial hospital has separate Patient Registration, Laboratory, Pharmacy and Billing databases.",
        "List the data entities (patient, lab result, prescription, invoice) and name a system of record for each.",
        "For each data flow between systems, choose an integration style (API, batch ETL, CDC, replication) and justify it by freshness need.",
        "Identify two conflict or data quality risks and describe how you would handle them.",
        "Draw an architecture diagram and present it to the class in 3 minutes."
      ],
      deliverable: "One diagram plus a table listing each data flow, chosen style, justification and risk mitigation.",
      rubric: [
        { criteria: "Correct system-of-record assignment and data flows", points: 10 },
        { criteria: "Appropriate and justified choice of integration style", points: 10 },
        { criteria: "Risk handling, diagram quality and presentation", points: 10 }
      ]
    }
  ],
  references: [
    "Kleppmann, M. (2017). Designing data-intensive applications. O'Reilly Media.",
    "Kimball, R., & Ross, M. (2013). The data warehouse toolkit: The definitive guide to dimensional modeling (3rd ed.). Wiley.",
    "Elmasri, R., & Navathe, S. B. (2016). Fundamentals of database systems (7th ed.). Pearson.",
    "Hohpe, G., & Woolf, B. (2003). Enterprise integration patterns: Designing, building, and deploying messaging solutions. Addison-Wesley."
  ]
});
