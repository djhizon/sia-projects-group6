window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 15,
  title: "Performance and Scalability",
  focus: "Load balancing, caching, bottlenecks, horizontal vs vertical scaling",
  summary: "A system that works for ten users may collapse under ten thousand. This topic explains how to measure performance, find bottlenecks and scale with load balancing, caching and horizontal or vertical scaling, using examples such as enrollment rush and e-wallet peak hours.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can define performance metrics such as latency, throughput and error rate, and distinguish performance from scalability.",
    "By the end of this topic, you can compare vertical and horizontal scaling and choose between them for a given scenario.",
    "By the end of this topic, you can explain how load balancers and caches such as Redis reduce load and improve response time.",
    "By the end of this topic, you can identify likely bottlenecks in an architecture and propose fixes supported by load test results."
  ],
  slides: [
    {
      title: "Performance and Scalability",
      bullets: [
        "Keeping systems fast as demand grows",
        "Load balancing, caching, bottlenecks",
        "Vertical vs horizontal scaling",
        "Topic 15 of System Integration and Architecture"
      ],
      notes: "Welcome to Topic 15. Every Filipino student has seen an enrollment website crash on the first day, or an app slow down on payday. Today we learn why that happens and how architects prevent it."
    },
    {
      title: "Performance vs Scalability",
      bullets: [
        "Performance: how fast the system responds for a given load",
        "Scalability: ability to keep performance as load grows by adding resources",
        "Key metrics: latency, throughput, error rate, resource utilization",
        "Watch percentiles (p95, p99), not only averages"
      ],
      notes: "A system can be fast for one user yet unscalable, and a scalable system can be slow per request. Latency is the time for one request, throughput is requests per second. Averages hide pain: if p99 is 8 seconds, one in a hundred users is suffering."
    },
    {
      title: "Finding Bottlenecks",
      bullets: [
        "A bottleneck is the slowest component that limits the whole system",
        "Common culprits: database queries, network calls, CPU, memory, disk I/O, locks",
        "Measure first, then optimize: profile, monitor, load test",
        "Fix the biggest bottleneck, then measure again"
      ],
      notes: "Never guess. Use monitoring and profiling to see where time is actually spent. In integrated systems the bottleneck is often a slow external API or a database query without an index. After fixing one bottleneck, the next one appears, so it is an iterative process.",
      example: "-- Slow: full table scan\nSELECT * FROM students WHERE student_no = '2024-0001';\n\n-- Fix: add an index\nCREATE INDEX idx_students_no ON students(student_no);"
    },
    {
      title: "Load Testing",
      bullets: [
        "Load test: expected traffic; stress test: beyond limits; spike test: sudden surge",
        "Tools: JMeter, k6, Locust, Apache Bench",
        "Define goals, for example p95 under 500 ms at 1,000 users",
        "Test in a production-like environment"
      ],
      notes: "Load testing gives evidence for capacity planning. A spike test simulates the first hour of enrollment. Always state a target so the result is pass or fail, not just a pretty graph.",
      example: "// k6 script\nimport http from \"k6/http\";\nexport const options = { vus: 200, duration: \"1m\" };\nexport default function () {\n  http.get(\"https://staging.example.edu/api/courses\");\n}"
    },
    {
      title: "Vertical Scaling (Scale Up)",
      bullets: [
        "Add more CPU, RAM or faster disks to one server",
        "Simple: no code or architecture changes",
        "Limits: hardware ceiling, cost, single point of failure",
        "Often requires downtime to resize"
      ],
      notes: "Vertical scaling is the quickest fix: upgrade the server. It works well early on or for databases that are hard to distribute. But every machine has a maximum size, bigger machines are disproportionately expensive, and if that one machine fails, everything fails."
    },
    {
      title: "Horizontal Scaling (Scale Out)",
      bullets: [
        "Add more servers and spread the load across them",
        "Nearly unlimited growth and better fault tolerance",
        "Requires stateless services and a load balancer",
        "Adds complexity: data consistency, deployment, monitoring"
      ],
      notes: "Horizontal scaling is how large systems grow. If one server handles 500 users, five servers can handle about 2,500. The catch is that servers must not keep user sessions in local memory; store sessions in a shared store such as Redis so any server can handle any request."
    },
    {
      title: "Load Balancing",
      bullets: [
        "Distributes incoming requests across multiple servers",
        "Algorithms: round robin, least connections, IP hash, weighted",
        "Health checks remove failed servers automatically",
        "Tools: Nginx, HAProxy, AWS ELB, cloud load balancers"
      ],
      notes: "The load balancer is the front door. It sends each request to a healthy server and can also terminate HTTPS. Without health checks, it would keep sending users to a dead server. The balancer itself must be redundant so it does not become the single point of failure.",
      example: "upstream app_servers {\n    least_conn;\n    server 10.0.0.11:3000;\n    server 10.0.0.12:3000;\n    server 10.0.0.13:3000 backup;\n}\nserver {\n    listen 80;\n    location / { proxy_pass http://app_servers; }\n}"
    },
    {
      title: "Caching",
      bullets: [
        "Store frequently used data closer and in faster memory",
        "Layers: browser, CDN, application cache (Redis, Memcached), database cache",
        "Cache-aside pattern: check cache, on miss read DB and store",
        "Hardest part: invalidation and choosing a TTL"
      ],
      notes: "Caching trades freshness for speed. A course catalog changes rarely, so it is perfect to cache for minutes, while a bank balance must be fresh. Set a time-to-live so stale data expires, and invalidate the cache when the data changes.",
      example: "def get_course(course_id):\n    key = \"course:\" + str(course_id)\n    data = redis.get(key)\n    if data:\n        return json.loads(data)          # cache hit\n    data = db.query_course(course_id)    # cache miss\n    redis.setex(key, 300, json.dumps(data))  # TTL 5 min\n    return data"
    },
    {
      title: "Other Scaling Techniques",
      bullets: [
        "Database: indexing, read replicas, sharding, connection pooling",
        "Asynchronous processing with message queues for slow tasks",
        "CDN for static files such as images and scripts",
        "Autoscaling in the cloud based on CPU or request count"
      ],
      notes: "Slow work such as sending emails or generating PDF grade reports should be pushed onto a queue and handled by background workers, so the user gets an instant response. Read replicas spread read traffic, while sharding splits data across databases. Autoscaling adds servers during the enrollment rush and removes them afterward to save cost."
    },
    {
      title: "Designing for Scale: Trade-offs",
      bullets: [
        "CAP theorem: under a network partition choose consistency or availability",
        "Stateless services scale more easily than stateful ones",
        "Plan for failure: timeouts, retries with backoff, circuit breakers",
        "Balance cost, complexity and real demand"
      ],
      notes: "Scaling is always a trade-off. Do not build for a million users if you have a thousand, but design so you can grow. Resilience patterns such as circuit breakers stop one slow dependency from dragging down the whole system."
    },
    {
      title: "Recap: Performance and Scalability",
      bullets: [
        "Measure with latency, throughput and percentiles; find bottlenecks first",
        "Scale up is simple but limited; scale out is flexible but complex",
        "Load balancers spread traffic; caches reduce repeated work",
        "Load test to prove the design meets its targets"
      ],
      notes: "To summarize: measure, locate the bottleneck, apply the cheapest effective fix, and measure again. Combine load balancing, caching and horizontal scaling for resilient growth. In the next topic you will apply these ideas when defending your own integration project."
    }
  ],
  lesson: [
    {
      heading: "Understanding Performance",
      body: "Performance describes how quickly and efficiently a system responds. The most common measures are latency (time to complete one request), throughput (requests handled per second), error rate and resource utilization such as CPU and memory. Averages can be misleading, so engineers watch percentiles: the p95 latency is the value under which 95 percent of requests complete.\n\nScalability is different: it is the ability to maintain acceptable performance as the load increases by adding resources. A well-designed system should show roughly linear growth in capacity when servers are added."
    },
    {
      heading: "Bottlenecks and Load Testing",
      body: "A bottleneck is the component that limits overall capacity, like a single cashier in a long line. In integrated systems bottlenecks often appear at the database (missing indexes, N+1 queries), at slow external APIs, in network bandwidth, or in synchronized code that forces requests to wait.\n\nThe rule is to measure before optimizing. Application performance monitoring, profilers and logs show where time is spent. Load tests with tools such as JMeter, k6 or Locust simulate many virtual users and verify that targets are met. Test types include load tests at expected traffic, stress tests that push beyond limits to find breaking points, and spike tests that simulate sudden surges like the first day of enrollment."
    },
    {
      heading: "Vertical and Horizontal Scaling",
      body: "Vertical scaling means giving a single server more power: more CPU cores, more RAM, faster storage. It is simple because the application does not change, but it has a hard ceiling, costs rise steeply, and the single server remains a single point of failure.\n\nHorizontal scaling means adding more servers behind a load balancer. It supports far greater growth and improves availability, because if one node fails others continue. The price is complexity: the application should be stateless, sessions must live in a shared store, deployments must update many nodes, and data consistency becomes harder. Most large systems combine both: strong database servers scaled up, and application tiers scaled out."
    },
    {
      heading: "Load Balancing",
      body: "A load balancer receives client requests and forwards them to one of several backend servers. Round robin cycles through servers in order, least connections picks the least busy server, IP hash sends the same client to the same server, and weighted algorithms favor more powerful servers. Layer 4 balancers route by IP and port, while layer 7 balancers can route by URL path or header.\n\nHealth checks regularly probe each server and remove failed ones from rotation. To avoid the balancer itself becoming a single point of failure, it is deployed as a redundant pair or provided as a managed cloud service. Sticky sessions are possible but discouraged; storing session data in Redis is more flexible."
    },
    {
      heading: "Caching Strategies",
      body: "Caching stores copies of expensive-to-compute or frequently requested data in faster storage. Caches exist at many layers: the browser cache, a content delivery network (CDN) near the user, an application-level cache such as Redis or Memcached, and database query caches. In the cache-aside pattern the application checks the cache first, and on a miss loads from the database and stores the result with a time-to-live.\n\nThe difficulty is invalidation: cached data may become stale after an update. Strategies include short TTLs, explicit deletion when data changes, and write-through caching. Cache data that is read often and changes rarely, such as course catalogs or LGU service lists, and avoid caching highly sensitive or rapidly changing data without care."
    },
    {
      heading: "Scalable Architecture Patterns",
      body: "Beyond load balancing and caching, scalable architectures use message queues to decouple slow tasks from user requests, database read replicas to spread read load, sharding to partition large datasets, and autoscaling to add or remove servers according to demand. Static content is offloaded to a CDN.\n\nResilience patterns protect the whole system: timeouts, retries with exponential backoff, circuit breakers and rate limiting prevent one failing or slow dependency from cascading. Architects must balance cost, complexity and real needs; a university portal with 5,000 students needs different design from a national e-wallet with millions of users."
    }
  ],
  glossary: [
    { term: "Latency", definition: "The time taken to complete a single request, from sending it to receiving the response." },
    { term: "Throughput", definition: "The number of requests or transactions a system can process per unit of time." },
    { term: "Bottleneck", definition: "The component in a system that limits overall performance or capacity." },
    { term: "Vertical Scaling", definition: "Increasing capacity by adding more resources, such as CPU or RAM, to a single server." },
    { term: "Horizontal Scaling", definition: "Increasing capacity by adding more servers or instances and distributing the load among them." },
    { term: "Load Balancer", definition: "A component that distributes incoming requests across multiple backend servers and removes unhealthy ones." },
    { term: "Cache", definition: "A fast storage layer holding copies of frequently used data to reduce repeated computation or database access." },
    { term: "TTL (Time To Live)", definition: "The duration for which a cached item is considered valid before it expires." }
  ],
  quiz: [
    {
      q: "What does latency measure?",
      choices: ["Time to complete one request", "Number of users registered", "Disk capacity", "Number of servers"],
      answer: 0,
      explain: "Latency is the delay between sending a request and receiving its response."
    },
    {
      q: "Which statement best describes vertical scaling?",
      choices: ["Adding more servers behind a load balancer", "Adding more CPU or RAM to an existing server", "Splitting a database into shards", "Using a CDN"],
      answer: 1,
      explain: "Vertical scaling (scale up) upgrades the resources of a single machine."
    },
    {
      q: "A major disadvantage of relying only on vertical scaling is...",
      choices: ["It requires a load balancer", "It cannot use RAM", "It has a hardware limit and a single point of failure", "It makes the code stateless"],
      answer: 2,
      explain: "A single machine can only grow so large and its failure takes the whole system down."
    },
    {
      q: "Which load balancing algorithm sends each new request to the server with the fewest active connections?",
      choices: ["Round robin", "IP hash", "Random", "Least connections"],
      answer: 3,
      explain: "Least connections chooses the backend currently handling the fewest active connections."
    },
    {
      q: "Why do health checks matter in a load balancer?",
      choices: ["They detect failed servers so traffic is not sent to them", "They encrypt traffic", "They increase cache size", "They compress images"],
      answer: 0,
      explain: "Health checks remove unresponsive servers from rotation, preventing errors for users."
    },
    {
      q: "In the cache-aside pattern, what happens on a cache miss?",
      choices: ["The request fails", "The app reads from the database and stores the result in the cache", "The cache is deleted completely", "The server restarts"],
      answer: 1,
      explain: "On a miss, the application fetches from the data source, then writes the value to the cache for future requests."
    },
    {
      q: "Which data is the best candidate for caching for several minutes?",
      choices: ["A live bank account balance", "A one-time password", "A course catalog that rarely changes", "A payment confirmation status"],
      answer: 2,
      explain: "Rarely changing, frequently read data is ideal to cache; sensitive or rapidly changing data is not."
    },
    {
      q: "Why should services be stateless to scale horizontally?",
      choices: ["So that they use less disk", "So they cannot be monitored", "Because stateless code never has bugs", "So any server can handle any request without relying on local memory"],
      answer: 3,
      explain: "If state is stored in a shared store, any instance can serve any request, so instances can be added or removed freely."
    },
    {
      q: "What should you do BEFORE optimizing a slow system?",
      choices: ["Measure and identify the actual bottleneck", "Buy a bigger server", "Rewrite everything in another language", "Add a cache everywhere"],
      answer: 0,
      explain: "Measuring prevents wasted effort; you optimize the real bottleneck, not a guess."
    },
    {
      q: "A test that simulates a sudden surge such as the first hour of enrollment is a...",
      choices: ["Unit test", "Spike test", "Usability test", "Smoke test"],
      answer: 1,
      explain: "A spike test applies a sudden large increase in traffic to see how the system copes."
    }
  ],
  activities: [
    {
      title: "Bottleneck Hunt on an Enrollment System",
      type: "Group",
      minutes: 25,
      instructions: [
        "Read the scenario: on enrollment day, 8,000 students use one web server and one database; pages take 12 seconds and the database CPU is at 100 percent.",
        "Draw the current architecture diagram and mark where requests flow.",
        "List at least five possible bottlenecks and the evidence you would collect to confirm each (metrics, logs, query plans).",
        "Propose a redesign using at least a load balancer, a cache and one other technique, and say whether each change is vertical or horizontal scaling.",
        "Estimate expected improvement and define a load test target, for example p95 under 1 second at 8,000 users."
      ],
      deliverable: "One-page report with the before and after architecture diagrams, the bottleneck table and the load test target.",
      rubric: [
        { criteria: "Accurate bottleneck analysis with evidence to collect", points: 9 },
        { criteria: "Sound redesign using load balancing, caching and scaling choices", points: 10 },
        { criteria: "Clear diagrams and measurable load test target", points: 7 },
        { criteria: "Justification of trade-offs and cost", points: 4 }
      ]
    },
    {
      title: "Load Balance and Cache a Simple App",
      type: "Individual",
      minutes: 30,
      instructions: [
        "Run two copies of a simple web app on different ports (for example 3001 and 3002) that each show their port number.",
        "Configure Nginx (or a similar tool) as a load balancer in front of them and confirm requests alternate between servers.",
        "Stop one server and verify the system keeps responding; note what happens.",
        "Add Redis or an in-memory cache to one slow endpoint (simulate delay with sleep) with a 60-second TTL.",
        "Use Apache Bench or k6 to compare response times before and after caching, and record the numbers in a table."
      ],
      deliverable: "Configuration files, screenshots of alternating responses and failover, and a table comparing latency before and after caching with a 3-5 sentence conclusion.",
      rubric: [
        { criteria: "Working load balancer distributing requests to two servers", points: 9 },
        { criteria: "Failover demonstration and explanation", points: 5 },
        { criteria: "Caching implemented with TTL and measured improvement", points: 10 },
        { criteria: "Quality of results table and conclusion", points: 6 }
      ]
    }
  ],
  references: [
    "Kleppmann, M. (2017). Designing data-intensive applications. O'Reilly Media.",
    "Abbott, M. L., & Fisher, M. T. (2015). The art of scalability (2nd ed.). Addison-Wesley.",
    "Beyer, B., Jones, C., Petoff, J., & Murphy, N. R. (Eds.). (2016). Site reliability engineering: How Google runs production systems. O'Reilly Media.",
    "Nygard, M. T. (2018). Release it! Design and deploy production-ready software (2nd ed.). Pragmatic Bookshelf."
  ]
});
