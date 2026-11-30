window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 13,
  title: "Testing Integrated Systems",
  focus: "Unit, integration, system and API testing; Postman/testing tools",
  summary: "Integrated systems fail at the seams between components, so testing must go beyond a single function. This topic covers the testing pyramid, unit, integration, system and API testing, and hands-on tools such as pytest, Jest and Postman.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can distinguish unit, integration, system and acceptance testing and say when each is used.",
    "By the end of this topic, you can write a simple automated unit test and explain the role of mocks and stubs.",
    "By the end of this topic, you can design and run API tests in Postman, including status code, schema and response-time assertions.",
    "By the end of this topic, you can build a basic test plan with test cases for an integrated system such as an online enrollment platform."
  ],
  slides: [
    {
      title: "Testing Integrated Systems",
      bullets: [
        "Why integrated systems need more than unit tests",
        "Unit, integration, system and API testing",
        "Tools: pytest, Jest, Postman",
        "Topic 13 of System Integration and Architecture"
      ],
      notes: "Welcome to Topic 13. Today we look at how to prove that separate components actually work together. Think of a GCash payment: the app, the bank API and the notification service must all agree, and a bug in any seam costs real money."
    },
    {
      title: "Why Test Integrated Systems?",
      bullets: [
        "Most defects hide at interfaces: data formats, timeouts, authentication",
        "Each component can pass its own tests and still fail together",
        "Late bugs cost far more to fix than early bugs",
        "Testing gives evidence, not opinion, that the system meets requirements"
      ],
      notes: "A school enrollment system may have a perfect student module and a perfect payment module, yet fail when the payment module sends a date in a different format. Integration defects are about assumptions that do not match. Testing exposes those assumptions early, when they are cheap to fix."
    },
    {
      title: "The Testing Pyramid",
      bullets: [
        "Base: many fast unit tests",
        "Middle: fewer integration and API tests",
        "Top: few slow end-to-end (UI) tests",
        "Lower layers are cheaper, faster and more stable"
      ],
      notes: "The pyramid guides how we spend testing effort. We want lots of quick unit tests, a moderate number of integration and API tests, and only a few full end-to-end tests because those are slow and brittle. An upside-down pyramid, mostly manual UI testing, is a common anti-pattern.",
      example: "        /  E2E  \\      few, slow\n       /----------\\\n      / Integration \\   some\n     /--------------\\\n    /   Unit tests   \\  many, fast"
    },
    {
      title: "Unit Testing",
      bullets: [
        "Tests one function or class in isolation",
        "Fast, automated, run on every commit",
        "Use mocks and stubs to replace databases and external services",
        "Follow Arrange - Act - Assert"
      ],
      notes: "A unit test checks the smallest piece of logic, such as computing a tuition discount. We isolate it from the database and network using stubs or mocks so failures point to one place. Frameworks include pytest and unittest for Python, Jest and Mocha for JavaScript, and JUnit for Java.",
      example: "# test_fees.py (pytest)\nfrom fees import total_fee\n\ndef test_scholar_gets_20_percent_off():\n    assert total_fee(10000, scholar=True) == 8000\n\ndef test_regular_student_pays_full():\n    assert total_fee(10000, scholar=False) == 10000"
    },
    {
      title: "Integration Testing",
      bullets: [
        "Verifies that modules or services work together",
        "Approaches: big bang, top-down, bottom-up, sandwich",
        "Often uses a real test database or a test container",
        "Contract testing checks that provider and consumer agree on the interface"
      ],
      notes: "Integration tests exercise the connections: service to database, service to service, service to message queue. Incremental approaches are safer than big bang because defects are easier to locate. Contract tests, such as Pact, confirm that what the provider returns is what the consumer expects."
    },
    {
      title: "API Testing",
      bullets: [
        "Tests the service layer directly, without a user interface",
        "Check status codes, response body, headers, schema and speed",
        "Test happy paths, invalid input, missing auth and error cases",
        "Tools: Postman, Newman, REST Client, curl, REST Assured"
      ],
      notes: "API testing is the sweet spot for integrated systems because APIs are the seams. We send requests and assert on what comes back. Always test negative cases too: a wrong token should return 401, and a missing field should return 400, not a server crash.",
      example: "GET /api/students/2024-0001\nAuthorization: Bearer <token>\n\n200 OK\n{ \"id\": \"2024-0001\", \"name\": \"Ana Reyes\", \"program\": \"BSIT\" }"
    },
    {
      title: "Testing with Postman",
      bullets: [
        "Organize requests into Collections and Environments",
        "Write pm.test assertions in the Scripts tab (Post-response; called 'Tests' in older Postman versions)",
        "Use variables such as {{baseUrl}} to switch dev, staging, production",
        "Run collections automatically with the Collection Runner or Newman in CI"
      ],
      notes: "Postman lets you save requests, add assertions, and rerun everything with one click. Environments hold variables so the same collection can target different servers. Newman is the command-line runner that lets you put the same tests inside a CI pipeline.",
      example: "pm.test(\"Status is 200\", function () {\n  pm.response.to.have.status(200);\n});\npm.test(\"Fast enough\", function () {\n  pm.expect(pm.response.responseTime).to.be.below(500);\n});\nconst data = pm.response.json();\npm.test(\"Has program\", () => pm.expect(data.program).to.eql(\"BSIT\"));"
    },
    {
      title: "System and Acceptance Testing",
      bullets: [
        "System testing: the whole integrated system against requirements",
        "Includes functional, performance, security and usability checks",
        "User Acceptance Testing (UAT): real users confirm it meets their needs",
        "Regression testing: re-run tests after changes to catch new breakage"
      ],
      notes: "System testing treats the complete product as a black box in a production-like environment. UAT is the final gate: for a hospital system, nurses and records staff try real scenarios. Regression tests protect existing behavior whenever we change something."
    },
    {
      title: "Test Data, Doubles and Environments",
      bullets: [
        "Stub: returns canned answers; Mock: also verifies calls were made",
        "Use anonymized or synthetic data, never real student or patient records",
        "Keep dev, test, staging and production separate",
        "Sandbox APIs (for example payment gateways) avoid real transactions"
      ],
      notes: "Test doubles let us simulate a slow or unavailable partner service. Under the Philippine Data Privacy Act, real personal data should not be copied into test environments. Many providers offer sandbox credentials for safe testing."
    },
    {
      title: "Writing Good Test Cases",
      bullets: [
        "Each case: ID, objective, preconditions, steps, expected result",
        "Cover valid, invalid, boundary and error conditions",
        "Trace each test case back to a requirement",
        "Track defects with severity and priority"
      ],
      notes: "A test case should be repeatable by someone who did not write it. Boundary testing matters: if the passing grade is 75, test 74, 75 and 76. Traceability shows that every requirement has at least one test.",
      example: "TC-07 | Enroll with unpaid balance\nPre: student has 5,000 PHP balance\nSteps: POST /api/enroll\nExpected: 402 and message \"Settle balance first\""
    },
    {
      title: "Recap: Testing Integrated Systems",
      bullets: [
        "Follow the pyramid: many unit, some integration/API, few E2E",
        "Integration and API tests target the seams between components",
        "Postman assertions plus Newman give repeatable API checks",
        "System, UAT and regression testing confirm quality before release"
      ],
      notes: "To summarize: test at multiple levels, put most effort in fast automated tests, and focus on interfaces where integrated systems break. Next topic we will see how to run these tests automatically in a CI/CD pipeline."
    }
  ],
  lesson: [
    {
      heading: "Why Integration Makes Testing Harder",
      body: "A standalone program is tested against its own logic. An integrated system is tested against its logic and against every other system it talks to. Differences in data formats, character encodings, time zones, authentication schemes and response times produce defects that no single team can see by looking at its own code.\n\nConsider a barangay e-services portal that calls a national ID verification API and an SMS gateway. Each part may be correct, yet the portal fails when the ID API is slow and the portal's timeout is too short. Testing integrated systems therefore focuses on interfaces, failure handling and end-to-end flows."
    },
    {
      heading: "Levels of Testing",
      body: "Unit testing checks the smallest pieces of logic in isolation and is written mostly by developers. Integration testing checks that modules and services cooperate: a service writing to a database, or one service calling another. System testing evaluates the entire product against the requirements in an environment resembling production, and acceptance testing lets the client or end users decide whether the system is fit for purpose.\n\nThe testing pyramid suggests the right balance: many fast unit tests, a moderate number of integration and API tests, and a small number of end-to-end tests. Following this balance gives quick feedback and keeps the test suite maintainable."
    },
    {
      heading: "Unit Testing and Test Doubles",
      body: "A good unit test is fast, independent and deterministic, and follows the Arrange-Act-Assert pattern: set up the data, call the code, then check the result. Frameworks such as pytest, Jest and JUnit automate this.\n\nWhen the code under test depends on a database, a payment gateway or the clock, we replace the dependency with a test double. A stub returns fixed values, a fake is a simplified working implementation such as an in-memory database, and a mock records how it was called so the test can verify the interaction. Overusing mocks can hide real integration problems, which is why integration tests are still needed."
    },
    {
      heading: "Integration and API Testing",
      body: "Integration strategies include big bang (combine everything at once), top-down, bottom-up and sandwich testing. Incremental strategies are preferred because a failure can be traced to the most recently added component. For services owned by different teams, contract testing records the expected request and response and verifies both sides against it.\n\nAPI testing sends HTTP requests directly to endpoints and checks the status code, headers, body, schema and response time. Good API tests include negative cases such as invalid input, expired tokens and missing resources. Postman is a popular tool: requests are saved in collections, variables are held in environments, assertions are written in JavaScript with pm.test in the Scripts tab (Post-response; called 'Tests' in older Postman versions), and Newman runs the same collection from the command line or a CI server."
    },
    {
      heading: "System, Acceptance and Regression Testing",
      body: "System testing covers functional behavior and non-functional qualities: performance under load, security, usability and recovery from failure. It is best done in a staging environment that mirrors production. User Acceptance Testing involves the people who will actually use the system, such as registrar staff for an enrollment system, running realistic scenarios and signing off.\n\nRegression testing re-runs earlier tests after every change to make sure that new code has not broken old features. Automating regression tests and running them in a CI pipeline is one of the most valuable practices in modern software engineering."
    },
    {
      heading: "Planning and Reporting Tests",
      body: "A test plan states scope, approach, environments, schedule, entry and exit criteria, and responsibilities. Individual test cases list an ID, objective, preconditions, steps, test data and expected result, and are traced to requirements so that nothing is left untested.\n\nWhen a test fails, log a defect with clear steps to reproduce, actual versus expected result, environment and severity. Metrics such as pass rate, defect density and code coverage help the team decide whether the system is ready to release, but coverage alone does not prove quality; meaningful assertions matter more than a high percentage."
    }
  ],
  glossary: [
    { term: "Unit Test", definition: "An automated test that checks one small piece of code, such as a function, in isolation from other components." },
    { term: "Integration Test", definition: "A test that verifies that two or more modules or services work correctly together across their interfaces." },
    { term: "System Test", definition: "A test of the complete, integrated product against its requirements in a production-like environment." },
    { term: "Regression Testing", definition: "Re-running existing tests after a change to confirm that previously working features still work." },
    { term: "Mock", definition: "A test double that stands in for a real dependency and records calls so a test can verify the interaction." },
    { term: "Stub", definition: "A test double that returns predefined answers to calls made during a test." },
    { term: "Contract Testing", definition: "Verifying that an API provider and its consumers both follow an agreed request and response format." },
    { term: "UAT (User Acceptance Testing)", definition: "Final testing performed by real users or clients to confirm the system meets business needs before release." }
  ],
  quiz: [
    {
      q: "Which type of test checks a single function in isolation?",
      choices: ["System test", "Unit test", "Acceptance test", "Load test"],
      answer: 1,
      explain: "Unit tests focus on the smallest testable piece of code, isolated from other components."
    },
    {
      q: "According to the testing pyramid, which kind of test should you have the most of?",
      choices: ["End-to-end UI tests", "Manual tests", "Unit tests", "Acceptance tests"],
      answer: 2,
      explain: "Unit tests are fast and cheap, so they form the wide base of the pyramid."
    },
    {
      q: "A test verifies that the enrollment service correctly saves a record in the database. This is mainly a(n)...",
      choices: ["Integration test", "Unit test with no dependencies", "Usability test", "Penetration test"],
      answer: 0,
      explain: "It exercises the interaction between two components, the service and the database."
    },
    {
      q: "Which HTTP status code should an API return when a request has no valid authentication token?",
      choices: ["200", "404", "500", "401"],
      answer: 3,
      explain: "401 Unauthorized indicates missing or invalid authentication credentials."
    },
    {
      q: "In Postman, where do you write assertions such as pm.test(...) that run after a response is received?",
      choices: ["Scripts tab (Post-response; called 'Tests' in older Postman versions)", "Params tab", "Headers tab", "Body tab"],
      answer: 0,
      explain: "The Scripts tab (Post-response section; called 'Tests' in older Postman versions) runs after the response and holds the pm.test assertions."
    },
    {
      q: "What is the main purpose of regression testing?",
      choices: ["To test the system under heavy load", "To confirm that new changes did not break existing functionality", "To collect user feedback on design", "To check the code style"],
      answer: 1,
      explain: "Regression tests are re-run after changes to catch unintended side effects."
    },
    {
      q: "Which test double returns fixed answers without verifying how it was called?",
      choices: ["Mock", "Spy", "Stub", "Profiler"],
      answer: 2,
      explain: "A stub supplies canned responses; a mock additionally verifies interactions."
    },
    {
      q: "Why is real patient or student data discouraged in test environments?",
      choices: ["It makes tests run slower than synthetic data", "It exposes personal data and may violate privacy laws such as the Data Privacy Act", "Databases cannot store real data in test mode", "Test tools reject real names"],
      answer: 1,
      explain: "Test environments are usually less protected, so using real personal data creates privacy and legal risk."
    },
    {
      q: "Which tool lets you run a Postman collection from the command line in a CI pipeline?",
      choices: ["Selenium", "Newman", "Docker Compose", "Webpack"],
      answer: 1,
      explain: "Newman is Postman's command-line collection runner designed for automation and CI."
    },
    {
      q: "Which test is performed by actual end users to decide whether a system is acceptable for release?",
      choices: ["Unit test", "Static analysis", "User Acceptance Testing", "Smoke test by developers"],
      answer: 2,
      explain: "UAT is done by clients or end users to confirm the system meets their needs."
    }
  ],
  activities: [
    {
      title: "Write and Run Unit Tests",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Choose a small function, for example computing a tuition fee with a scholarship discount or validating a student ID format.",
        "Install pytest (Python) or Jest (JavaScript) and write the function in its own file.",
        "Write at least five tests: two normal cases, two boundary cases and one invalid-input case.",
        "Run the tests, fix any failures, and note the pass count.",
        "Add one test that uses a stub or mock to replace a database or API call."
      ],
      deliverable: "Source file, test file and a screenshot of the passing test run, plus a short note (3-5 sentences) explaining what each test checks.",
      rubric: [
        { criteria: "Variety of test cases (normal, boundary, invalid)", points: 10 },
        { criteria: "Correct use of assertions and the Arrange-Act-Assert structure", points: 8 },
        { criteria: "Use of a stub or mock and explanation", points: 7 },
        { criteria: "Clear, working submission with evidence of passing tests", points: 5 }
      ]
    },
    {
      title: "API Test Suite in Postman",
      type: "Group",
      minutes: 25,
      instructions: [
        "Pick a public API (for example JSONPlaceholder or any API from your project) and create a Postman collection with a baseUrl environment variable.",
        "Create at least four requests: GET list, GET single item, POST create, and one negative case such as a non-existent id.",
        "In the Scripts tab (Post-response; called 'Tests' in older Postman versions) of each request add assertions for status code, a field in the JSON body and response time.",
        "Run the whole collection with the Collection Runner and record the results.",
        "Export the collection as JSON and write a one-page test summary listing what passed, what failed and why."
      ],
      deliverable: "Exported Postman collection (JSON), a screenshot of the Collection Runner results and a one-page test summary.",
      rubric: [
        { criteria: "Collection design: environment variables and organized requests", points: 8 },
        { criteria: "Quality of assertions (status, body, response time) including a negative case", points: 10 },
        { criteria: "Test run evidence and analysis of results", points: 7 },
        { criteria: "Teamwork and clarity of the test summary", points: 5 }
      ]
    }
  ],
  references: [
    "Myers, G. J., Sandler, C., & Badgett, T. (2011). The art of software testing (3rd ed.). Wiley.",
    "Cohn, M. (2009). Succeeding with agile: Software development using Scrum. Addison-Wesley.",
    "Vocke, H. (2018, February 26). The practical test pyramid. martinfowler.com. https://martinfowler.com/articles/practical-test-pyramid.html",
    "Postman. (n.d.). Tests and scripts. Postman Learning Center. https://learning.postman.com/docs/"
  ]
});
