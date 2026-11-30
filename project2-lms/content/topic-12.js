window.TOPICS = window.TOPICS || [];
window.TOPICS.push({
  id: 12,
  title: "Security in System Integration",
  focus: "Authentication, authorization, API security, encryption, secure integration",
  summary: "Learn how to secure systems that exchange data: verifying identity, controlling access, protecting APIs, and encrypting data in transit and at rest. Includes OAuth 2.0, JWT, TLS and practical secure integration practices aligned with the Philippine Data Privacy Act.",
  duration: "45 min",
  objectives: [
    "By the end of this topic, you can distinguish authentication from authorization and describe common mechanisms for each.",
    "By the end of this topic, you can explain how OAuth 2.0 and JSON Web Tokens secure API access.",
    "By the end of this topic, you can apply API security measures such as input validation, rate limiting and least privilege.",
    "By the end of this topic, you can describe encryption in transit and at rest and basic key management."
  ],
  slides: [
    {
      title: "Security in System Integration",
      bullets: [
        "Protecting data and access as systems connect",
        "Topic 12 - System Integration and Architecture",
        "Focus: authentication, authorization, API security, encryption"
      ],
      notes: "Welcome to Topic 12. Every integration point is a potential attack surface. When systems exchange data, we must be sure who is calling, what they are allowed to do, and that data cannot be read or altered in transit."
    },
    {
      title: "Why Integration Security Matters",
      bullets: [
        "Integrations expand the attack surface",
        "APIs expose business logic and data directly",
        "A weak link compromises every connected system",
        "Regulations: Philippine Data Privacy Act (RA 10173), GDPR, PCI DSS",
        "Security is designed in, not added later"
      ],
      notes: "Breaches often occur through a poorly protected API or a forgotten integration account. In the Philippines, the Data Privacy Act requires organizations to protect personal information with organizational, physical and technical safeguards."
    },
    {
      title: "Core Concepts: CIA Triad and AAA",
      bullets: [
        "Confidentiality: only authorized parties can read data",
        "Integrity: data is not altered without detection",
        "Availability: systems remain usable when needed",
        "Authentication: who are you?",
        "Authorization: what may you do? Accounting: what did you do?"
      ],
      notes: "The CIA triad describes security goals. AAA describes the access control process: authenticate the identity, authorize the action, and keep an audit record. Keep these terms straight because they are tested often."
    },
    {
      title: "Authentication Methods",
      bullets: [
        "Passwords with salted, slow hashing (bcrypt, Argon2)",
        "Multi-factor authentication (something you know, have, are)",
        "API keys: simple identifiers for applications",
        "Tokens: OAuth 2.0 access tokens, JWT",
        "Mutual TLS: both client and server present certificates"
      ],
      notes: "Humans typically use passwords plus MFA, such as an OTP from an authenticator app. Machines calling machines use API keys, tokens or client certificates. API keys alone are weak because they are static and easily leaked, so prefer short-lived tokens for sensitive operations."
    },
    {
      title: "Authorization Models",
      bullets: [
        "RBAC: permissions assigned to roles (registrar, cashier, student)",
        "ABAC: decisions based on attributes (department, time, location)",
        "Principle of least privilege",
        "Scopes limit what an access token can do",
        "Enforce authorization on the server for every request"
      ],
      notes: "Role-based access control is the most common approach. A cashier role can post payments but not change grades. Never rely on the client or the user interface to enforce permissions; always check on the server.",
      example: "Roles:\n  student   -> read own grades\n  teacher   -> read/write grades of own class\n  registrar -> read all grades, edit enrollment\nScope example: grades:read  enrollment:write"
    },
    {
      title: "OAuth 2.0 and OpenID Connect",
      bullets: [
        "OAuth 2.0 delegates access without sharing the password",
        "Roles: resource owner, client, authorization server, resource server",
        "Authorization Code flow with PKCE for web and mobile apps",
        "Client Credentials flow for service-to-service calls",
        "OpenID Connect adds an identity layer (ID token) for login"
      ],
      notes: "OAuth 2.0 is an authorization framework. When you click Sign in with Google, the app gets a token rather than your password. OpenID Connect builds on OAuth to provide authentication, telling the app who the user is.",
      example: "1. App redirects user to authorization server\n2. User logs in and consents to scopes\n3. Server returns an authorization code\n4. App exchanges code (plus PKCE verifier) for tokens\n5. App calls API with Authorization: Bearer <access_token>"
    },
    {
      title: "JSON Web Tokens (JWT)",
      bullets: [
        "Compact token: header.payload.signature (Base64URL parts)",
        "Signed so the server can verify integrity (HS256, RS256)",
        "Payload carries claims: sub, iss, aud, exp, scope",
        "Payload is encoded, not encrypted: do not put secrets in it",
        "Keep lifetimes short; validate signature, exp, iss and aud"
      ],
      notes: "A JWT lets a resource server verify a caller without a database lookup. Anyone can read the payload, so it must not contain passwords. Always validate the signature and expiry, and reject tokens using the none algorithm.",
      example: "Header:  { \"alg\": \"RS256\", \"typ\": \"JWT\" }\nPayload: { \"sub\": \"2024-0001\", \"iss\": \"https://sso.school.edu.ph\",\n           \"aud\": \"grades-api\", \"scope\": \"grades:read\",\n           \"exp\": 1790000000 }\nSignature: RSASHA256(base64url(header) + \".\" + base64url(payload), privateKey)"
    },
    {
      title: "API Security Best Practices",
      bullets: [
        "Always use HTTPS; reject plain HTTP",
        "Validate and sanitize all input; use parameterized queries",
        "Rate limiting and throttling to stop abuse and brute force",
        "Return minimal data and generic error messages",
        "Log and monitor; follow OWASP API Security Top 10"
      ],
      notes: "The OWASP API Security Top 10 lists common flaws such as broken object level authorization, where a user changes an ID in the URL and sees someone else's record. Defend with server-side ownership checks, input validation, rate limits and careful logging that never records secrets.",
      example: "GET /api/grades/2024-0002   (token belongs to 2024-0001)\n-> 403 Forbidden  (ownership check failed)\n\nHTTP 429 Too Many Requests\nRetry-After: 60"
    },
    {
      title: "Encryption in Transit and at Rest",
      bullets: [
        "In transit: TLS 1.2 or 1.3 protects network traffic",
        "At rest: AES-256 for disks, databases and backups",
        "Symmetric (AES) is fast; asymmetric (RSA, ECC) exchanges keys and signs",
        "Hashing (SHA-256) verifies integrity; it is not encryption",
        "Manage keys in a KMS or HSM; rotate regularly"
      ],
      notes: "TLS gives confidentiality, integrity and server authentication for connections. Encryption at rest protects stolen disks or backups. The hardest part is key management: never store keys beside the data they protect, and never hard-code them.",
      example: "openssl s_client -connect api.school.edu.ph:443 -tls1_3\n\nDatabase column: ENCRYPT(national_id, key_from_KMS)"
    },
    {
      title: "Secure Integration Practices",
      bullets: [
        "Zero trust: verify every request, trust no network by default",
        "Store secrets in a vault, not in code or config files",
        "Use dedicated service accounts with minimal permissions",
        "Sign and verify webhooks (HMAC) and validate message schemas",
        "Audit trails, patching and regular security testing"
      ],
      notes: "Zero trust means being inside the network does not grant access. Webhooks from payment providers should be verified with a shared-secret signature so attackers cannot forge payment confirmations. Keep a complete audit trail for accountability and incident response.",
      example: "signature = HMAC_SHA256(webhookSecret, rawRequestBody)\nAccept only if signature == header X-Signature and timestamp is recent"
    },
    {
      title: "Case Study: Payment Webhook Attack",
      bullets: [
        "Attacker discovers the shop's public webhook URL",
        "Sends forged paid notifications without a signature check",
        "Orders are shipped without real payment",
        "Fix: verify HMAC signature, check timestamp, confirm with provider API",
        "Add idempotency keys and alerting on anomalies"
      ],
      notes: "This is a realistic scenario for online stores that integrate with payment gateways such as PayMongo or GCash. Never trust an inbound call just because it reaches your endpoint. Verify authenticity and, for high-value actions, confirm by calling the provider back."
    },
    {
      title: "Summary and Recap",
      bullets: [
        "Authenticate identity, then authorize each action by least privilege",
        "OAuth 2.0 and JWT enable delegated, token-based access",
        "Harden APIs: HTTPS, validation, rate limits, ownership checks",
        "Encrypt in transit and at rest and manage keys carefully",
        "Adopt zero trust, secrets management, audit and monitoring"
      ],
      notes: "To recap, secure integration layers several controls: strong identity, fine-grained authorization, hardened APIs, encryption and ongoing monitoring. No single control is enough, so think in defense in depth."
    }
  ],
  lesson: [
    {
      heading: "Security Foundations for Integration",
      body: "When systems are connected, the security of the whole is only as strong as the weakest interface. The CIA triad of confidentiality, integrity and availability defines what we protect. The AAA model of authentication, authorization and accounting defines how access is controlled: first verify who the caller is, then decide what that caller may do, and finally record what happened.\n\nLaws and standards shape requirements. The Philippine Data Privacy Act of 2012 requires protection of personal information through organizational, physical and technical measures, and payment systems must follow standards such as PCI DSS."
    },
    {
      heading: "Authentication and Authorization",
      body: "Authentication proves identity. Users typically supply a password plus a second factor, while applications authenticate with API keys, tokens or client certificates. Passwords must be stored as salted hashes using slow algorithms such as bcrypt or Argon2, never as plain text.\n\nAuthorization determines what an authenticated party can do. Role-based access control assigns permissions to roles, and attribute-based control evaluates context such as department or time. In either model the principle of least privilege applies: grant only the access needed, and enforce it on the server for every request."
    },
    {
      heading: "OAuth 2.0, OpenID Connect and JWT",
      body: "OAuth 2.0 lets a user grant an application limited access to resources without sharing a password. The authorization server issues access tokens limited by scopes. The Authorization Code flow with PKCE is recommended for web and mobile apps, and the Client Credentials flow suits service-to-service calls. OpenID Connect adds an ID token so applications can learn who logged in.\n\nA JSON Web Token is a compact, signed token made of a header, a payload of claims and a signature. A resource server verifies the signature and checks claims such as expiry, issuer and audience. Because the payload is only encoded, not encrypted, it must never contain secrets, and token lifetimes should be short."
    },
    {
      heading: "Securing APIs",
      body: "APIs must be served over HTTPS and should validate every input against an expected schema. Use parameterized queries to prevent injection, and apply rate limiting to slow brute-force and denial-of-service attempts. Broken object-level authorization, where a caller changes an identifier to read another user's data, is among the most common API flaws, so check ownership on every request.\n\nReturn only the data a caller needs, avoid leaking internals in error messages, and log security events without recording secrets. The OWASP API Security Top 10 is a practical checklist for reviewing designs and code."
    },
    {
      heading: "Encryption and Key Management",
      body: "Encryption in transit uses TLS so that data moving between systems cannot be read or modified by eavesdroppers; mutual TLS also authenticates the client. Encryption at rest, commonly AES-256, protects disks, databases and backups if storage is stolen. Symmetric algorithms are fast for bulk data, while asymmetric algorithms such as RSA and elliptic-curve cryptography support key exchange and digital signatures. Hashing produces a fixed fingerprint for integrity checks and is not reversible encryption.\n\nThe strength of encryption depends on key management. Keep keys in a key management service or hardware security module, separate from the data, restrict who can use them, and rotate them regularly. Secrets such as database passwords belong in a secrets vault rather than in source code."
    },
    {
      heading: "Zero Trust and Secure Integration Practices",
      body: "Traditional security trusted anything inside the corporate network. Zero trust assumes the network may already be compromised and verifies every request based on identity, device and context. For integrations this means dedicated service accounts with minimal permissions, short-lived credentials, signed webhooks, schema validation of messages, and strong monitoring.\n\nSecurity is a continuous process: patch dependencies, scan for vulnerabilities, run penetration tests, keep audit logs, and rehearse incident response so that when a credential leaks the team can rotate it quickly."
    }
  ],
  glossary: [
    { term: "Authentication", definition: "The process of verifying the identity of a user or system." },
    { term: "Authorization", definition: "The process of deciding what an authenticated identity is allowed to access or do." },
    { term: "OAuth 2.0", definition: "An authorization framework that lets an application obtain limited access to resources on behalf of a user using tokens instead of passwords." },
    { term: "JWT", definition: "JSON Web Token: a compact, signed token containing claims, made of a header, payload and signature." },
    { term: "TLS", definition: "Transport Layer Security: a protocol that encrypts and authenticates network connections, used by HTTPS." },
    { term: "RBAC", definition: "Role-Based Access Control: granting permissions to roles and assigning users to roles." },
    { term: "Least Privilege", definition: "The principle of giving each user or service only the minimum permissions needed to perform its task." },
    { term: "Zero Trust", definition: "A security model that trusts no request by default and verifies identity and context for every access." }
  ],
  quiz: [
    {
      q: "Which statement correctly distinguishes authentication from authorization?",
      choices: ["Authentication decides permissions; authorization verifies identity","They mean the same thing","Authentication is only for passwords; authorization is only for tokens","Authentication verifies identity; authorization decides permissions"],
      answer: 3,
      explain: "Authentication answers who you are, while authorization answers what you are allowed to do."
    },
    {
      q: "Which protocol provides encryption in transit for web APIs?",
      choices: ["FTP","TLS","SMTP","ICMP"],
      answer: 1,
      explain: "TLS, used by HTTPS, encrypts and authenticates data moving over the network."
    },
    {
      q: "What are the three parts of a JWT?",
      choices: ["Username, password, salt","Key, value, hash","Header, payload, signature","Request, response, status"],
      answer: 2,
      explain: "A JWT is header.payload.signature, each Base64URL-encoded."
    },
    {
      q: "Why should you not put a password inside a JWT payload?",
      choices: ["JWTs cannot store text","The payload is only encoded, so anyone holding the token can read it","The payload is always encrypted twice","It makes the token too fast"],
      answer: 1,
      explain: "A standard JWT payload is Base64URL-encoded, not encrypted, so its contents are readable by anyone who has the token."
    },
    {
      q: "Which OAuth 2.0 flow is most appropriate for a backend service calling another service with no user involved?",
      choices: ["Authorization Code","Implicit","Password reset","Client Credentials"],
      answer: 3,
      explain: "Client Credentials is designed for machine-to-machine access where the client acts on its own behalf."
    },
    {
      q: "A user changes the ID in /api/records/101 to 102 and sees another person's record. What flaw is this?",
      choices: ["Broken object-level authorization","Weak TLS version","Slow database","Missing CSS"],
      answer: 0,
      explain: "The API failed to verify that the caller owns or may access the requested object."
    },
    {
      q: "Which practice best follows the principle of least privilege?",
      choices: ["Give every integration account admin rights","Share one account among all apps","Grant only the permissions the integration needs","Disable all logging"],
      answer: 2,
      explain: "Least privilege limits damage if an account or token is compromised by granting only necessary access."
    },
    {
      q: "Which is the correct way to store user passwords?",
      choices: ["Plain text","Reversible encryption with a shared key in code","Base64 encoding","Salted hash using bcrypt or Argon2"],
      answer: 3,
      explain: "Passwords should be stored using salted, slow, one-way hashes such as bcrypt or Argon2."
    },
    {
      q: "What is the purpose of verifying an HMAC signature on an incoming webhook?",
      choices: ["To compress the payload","To speed up the response","To confirm the message came from the expected sender and was not altered","To encrypt the response body"],
      answer: 2,
      explain: "An HMAC computed with a shared secret proves authenticity and integrity of the webhook request."
    },
    {
      q: "Which statement about hashing and encryption is correct?",
      choices: ["Hashing is a one-way function used for integrity checks, while encryption is reversible with a key","Hashing is reversible with the right key","Encryption is one-way","They are identical"],
      answer: 0,
      explain: "Hashes cannot be reversed and are used for integrity or password storage; encryption can be reversed by someone holding the key."
    }
  ],
  activities: [
    {
      title: "Decode and Evaluate a JWT",
      type: "Individual",
      minutes: 20,
      instructions: [
        "Use a sample JWT provided by your instructor (or generate one with a library or jwt.io using a test secret only).",
        "Split the token into its three parts and Base64URL-decode the header and payload manually or with a short script.",
        "List each claim (sub, iss, aud, exp, scope) and explain its purpose.",
        "Modify the payload (for example, change the scope) without re-signing and show that signature verification fails.",
        "Write five rules a resource server must follow when validating a JWT."
      ],
      deliverable: "A short report with the decoded header and payload, the failed verification screenshot, and the five validation rules.",
      rubric: [
        { criteria: "Correct decoding and explanation of claims", points: 10 },
        { criteria: "Demonstrated tampering detection", points: 10 },
        { criteria: "Quality and completeness of validation rules", points: 10 }
      ]
    },
    {
      title: "Threat Model a School Integration",
      type: "Group",
      minutes: 25,
      instructions: [
        "In groups of 3 to 4, consider a student portal that integrates with a payment gateway, an LMS and a cloud email service.",
        "Draw a data flow diagram showing each system, data flow and trust boundary.",
        "For each flow identify at least one threat (spoofing, tampering, information disclosure, denial of service, elevation of privilege).",
        "Propose a control for each threat using authentication, authorization, API security or encryption.",
        "Prioritize the top three risks and present your reasoning."
      ],
      deliverable: "A data flow diagram and a threat table listing flow, threat, control and priority.",
      rubric: [
        { criteria: "Accurate diagram with trust boundaries", points: 10 },
        { criteria: "Relevant threats mapped to appropriate controls", points: 10 },
        { criteria: "Prioritization and clarity of presentation", points: 10 }
      ]
    }
  ],
  references: [
    "OWASP Foundation. (2023). OWASP API Security Top 10 (2023 ed.). https://owasp.org/API-Security/",
    "Hardt, D. (Ed.). (2012). The OAuth 2.0 authorization framework (RFC 6749). IETF. https://www.rfc-editor.org/rfc/rfc6749",
    "Jones, M., Bradley, J., & Sakimura, N. (2015). JSON Web Token (JWT) (RFC 7519). IETF. https://www.rfc-editor.org/rfc/rfc7519",
    "Stallings, W. (2017). Cryptography and network security: Principles and practice (7th ed.). Pearson.",
    "Republic of the Philippines. (2012). Data Privacy Act of 2012 (Republic Act No. 10173). https://privacy.gov.ph/data-privacy-act/"
  ]
});
