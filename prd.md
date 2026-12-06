**# \*\*Project Muse Local: A Self-Hosted Personal Agent Platform Powered by Inkling-2-Mini and Pi\*\***



**The project should aim to reproduce the publicly documented functionality of Meta Muse as an independent, locally hosted personal agent platform running on your NVIDIA DGX Spark. Rather than building another chatbot, the objective is to build a persistent, programmable personal agent that can reason, plan, execute, remember, monitor, interact with applications, generate artifacts, and perform authorized transactions on behalf of its owner.**



**I recommend using \*\*Pi as both the software development agent and the foundation for the runtime agent harness\*\*, with Inkling-2-Mini-Pi-Adapted as the primary local reasoning model. This avoids implementing the entire agent execution loop from scratch while taking advantage of a model specifically adapted to the Pi harness.**



**The following technical findings support this approach:**



**- \[Inkling-2-Mini-Pi-Adapted](https://huggingface.co/harness-hub/Inkling-2-Mini-pi-adapted?utm\_source=chatgpt.com) is a reinforcement-learning-trained LoRA adapter optimized for Pi at high reasoning effort.**

**- \[Inkling-2-Mini-Pi-Adapted GGUF](https://huggingface.co/metazero/Inkling-2-Mini-pi-adapted-GGUF?utm\_source=chatgpt.com) provides quantized, merged models suitable for local deployment.**

**- \[NVIDIA's Inkling-2-Mini deployment documentation](https://docs.nvidia.com/nim/large-language-models/get-started/advanced/get-started-inkling-2-mini?utm\_source=chatgpt.com) includes support for DGX Spark.**

**- \[Pi's SDK](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/sdk.md?utm\_source=chatgpt.com) provides a foundation for embedding agent functionality into custom applications.**



**Functional parity means reproducing Muse's user-facing workflows, not necessarily matching Meta's proprietary model intelligence, hardware, internal infrastructure, or commercial partnerships.**



**## \*\*1. Target system architecture\*\***



**Proposed local implementation architecture with a security boundary separating reasoning from external action execution.**



**## \*\*2. Recommended technology stack\*\***



**| Component                  | Technology                                                      |**

**| -------------------------- | --------------------------------------------------------------- |**

**| Hardware                   | NVIDIA DGX Spark                                                |**

**| Operating system           | Existing DGX OS / Ubuntu ARM64                                  |**

**| Primary LLM                | Inkling-2-Mini-Pi-Adapted                                       |**

**| Model inference            | llama.cpp CUDA or compatible vLLM deployment                    |**

**| Development agent          | Pi Coding Agent                                                 |**

**| Runtime agent harness      | Pi SDK                                                          |**

**| Backend                    | TypeScript, Node.js, Fastify                                    |**

**| Frontend                   | React, Next.js, TypeScript                                      |**

**| Mobile interface           | Progressive Web App                                             |**

**| Persistent database        | PostgreSQL                                                      |**

**| Semantic memory            | pgvector                                                        |**

**| Embedding model            | BGE-M3 or another locally served embedding model                |**

**| Background execution       | BullMQ and Redis                                                |**

**| Browser automation         | Playwright and Chromium                                         |**

**| Remote browser supervision | noVNC or equivalent                                             |**

**| Agent tools                | Pi custom tools and MCP                                         |**

**| Agent communication        | A2A adapter                                                     |**

**| Security policies          | Open Policy Agent                                               |**

**| Secrets management         | Vault or encrypted local credential service                     |**

**| Execution isolation        | Rootless containers, with VM isolation where supported          |**

**| Speech recognition         | Local Whisper-compatible inference                              |**

**| Speech synthesis           | Kokoro or another local TTS model                               |**

**| Image generation           | Local ComfyUI integration                                       |**

**| Artifact generation        | Python workers, python-docx, openpyxl, PDF libraries, PptxGenJS |**

**| Home automation            | Home Assistant                                                  |**

**| Observability              | OpenTelemetry, Prometheus and Grafana                           |**

**| Deployment                 | Docker Compose with systemd startup                             |**

**| Remote access              | Tailscale or WireGuard                                          |**



**The selected stack prioritizes local inference, persistent execution, ARM64 compatibility, modularity, and control over sensitive personal information. ARM64 compatibility must be verified for every container image and native dependency.**



**## \*\*3. Complete project description for Pi Coding Agent\*\***



**Copy the following project specification into Pi. It is written as an implementation directive rather than a conceptual proposal, so the coding agent can use it to create the repository, implement the components, run tests, and progressively establish functional parity.**



**# Project Muse Local**



**## Build a Fully Functional, Self-Hosted Personal Agent Platform with Functional Parity to Meta Muse**



**### 1. Project mission**



**Design, implement, test, and deploy a production-oriented, self-hosted personal agent platform called Muse Local, targeting functional parity with the publicly documented capabilities of Meta Muse as of December 2026.**



**The system shall run on a single NVIDIA DGX Spark using the locally deployed Inkling-2-Mini-Pi-Adapted model as its primary reasoning engine. Use Pi Coding Agent to implement the application and reuse the Pi SDK, agent execution loop, session management, tool invocation, context management, skills, and extension mechanisms as the foundation of the personal agent runtime.**



**The application must be an autonomous personal and professional agent operating environment, not merely an LLM chat interface. It must support persistent execution, long-term memory, proactive assistance, scheduled workflows, computer use, browser automation, application connectors, agentic commerce, document generation, software development, personalized interactive applications, multimodal interaction, and security governance.**



**All primary reasoning, personal memory, task state, and credential management must remain local. External network access shall be permitted only for authorized operations involving websites, application connectors, communications, and external services.**



**The completed application must have its own independent implementation and visual identity. Do not depend on Meta's proprietary APIs or internal implementation to reproduce its functionality.**



**### 2. Development and execution requirements**



**Use TypeScript and Node.js for the primary application and agent runtime. Use Python workers for document processing, numerical computing, machine learning, image processing, and specialized automation tasks.**



**Use React and Next.js to implement a responsive web application and Progressive Web App. Use PostgreSQL with pgvector for persistent state and semantic retrieval, Redis and BullMQ for durable background execution, Playwright with Chromium for browser automation, and Docker Compose for deployment.**



**Use the Pi SDK directly where its interfaces satisfy the requirements. Avoid duplicating functionality already provided by Pi. Where Pi does not provide a required capability, implement an extension or independent platform service.**



**Separate the development environment from the deployed personal agent runtime. The development agent may modify the project repository, but the deployed personal agent must not have unrestricted access to its own source code, security policies, infrastructure configuration, or host operating system.**



**Inspect the existing Spark environment before installing software. Reuse the currently installed Inkling-2-Mini-Pi-Adapted model, inference server, and Pi configuration whenever possible.**



**Do not replace working model installations or download redundant model weights unnecessarily. Do not use a cloud-hosted reasoning model as an automatic fallback.**



**### 3. Core personal agent runtime**



**Implement a persistent agent runtime capable of receiving high-level objectives and autonomously converting them into executable plans. The runtime shall decompose objectives into tasks, determine dependencies, select tools, execute actions, observe results, revise plans, recover from failures, and produce verifiable outcomes.**



**Implement task lifecycle states including CREATED, PLANNING, READY, RUNNING, WAITING\_FOR\_APPROVAL, WAITING\_FOR\_EVENT, RETRYING, PAUSED, COMPLETED, FAILED, and CANCELLED.**



**Each task must have a persistent identifier, execution plan, user authorization scope, priority, execution budget, tool history, intermediate results, checkpoints, completion criteria, and final outcome.**



**Users must be able to submit additional instructions while an existing task is running. The runtime shall support task steering, cancellation, pausing, resumption, prioritization, and delegation.**



**Long-running tasks must continue when the user closes the browser or disconnects from the application. Following a service restart or system reboot, interrupted tasks must recover from durable checkpoints.**



**Implement hierarchical task delegation, with specialized worker agents for research, browsing, coding, document processing, communications, business analysis, and security evaluation.**



**Specialized agents may share the same local foundation model through role-specific prompts, tools, memory namespaces, and execution policies. Do not load a separate copy of the foundation model for every agent.**



**### 4. Persistent personal memory**



**Implement a comprehensive memory subsystem with working memory, episodic memory, semantic memory, procedural memory, user preferences, relationship memory, goal memory, and project memory.**



**Working memory shall maintain the active task context. Episodic memory shall preserve relevant past interactions and activities. Semantic memory shall store facts, concepts, and user knowledge. Procedural memory shall retain reusable workflows and successful task execution strategies.**



**Implement a personal knowledge graph representing people, organizations, projects, events, preferences, relationships, and commitments.**



**Use hybrid retrieval combining semantic vector similarity, full-text search, metadata filtering, temporal relevance, and relationship-based retrieval.**



**Implement periodic memory consolidation and context compaction. Extract durable information from completed conversations and tasks without indiscriminately storing all intermediate content as trusted knowledge.**



**Every memory record shall include its source, creation time, confidence, sensitivity classification, owner, update history, and expiration policy where applicable.**



**Users must be able to inspect, search, modify, export, and delete memories. Memory deletion must propagate to associated vector indexes, caches, and derived records according to documented retention policies.**



**Treat externally retrieved information as untrusted data. External documents and websites must not be allowed to introduce permanent instructions or modify privileged user preferences without authorization.**



**### 5. Proactive agent and background automation**



**Implement a persistent scheduler that supports one-time tasks, recurring tasks, cron expressions, natural-language schedules, event-triggered tasks, conditional monitoring, and workflow dependencies.**



**The agent shall monitor authorized information sources, identify relevant developments, evaluate whether action is necessary, and notify the user.**



**Support scheduled news monitoring, research paper discovery, competitor monitoring, price monitoring, email follow-ups, meeting preparation, project deadline tracking, daily briefings, weekly summaries, and recurring business reports.**



**Implement an event bus supporting events from email, calendars, application webhooks, local filesystem changes, connected devices, and completed agent tasks.**



**Support workflows such as monitoring research publications every Friday, preparing a report, generating a document, and delivering the result to the user.**



**Proactive activities must remain within explicitly defined user objectives, schedules, budgets, notification preferences, and authorization boundaries.**



**### 6. Browser automation and computer use**



**Implement a dedicated persistent browser environment using Playwright and Chromium.**



**The browser agent must support website navigation, search, DOM inspection, accessibility-tree interpretation, screenshot capture, visual understanding, clicking, typing, scrolling, form completion, file uploads, file downloads, tab management, and multi-page workflows.**



**Support authenticated website sessions using isolated browser profiles. Provide a secure interface allowing users to log in manually when necessary. Browser cookies, passwords, session tokens, and authentication secrets must not be exposed to the reasoning model.**



**Implement a live browser supervision interface with screenshot streaming or remote browser viewing. Users must be able to take control, resolve CAPTCHA challenges, perform multifactor authentication, inspect current activity, and return control to the agent.**



**Do not implement CAPTCHA bypass or mechanisms designed to circumvent website access controls.**



**Implement a computer-use abstraction supporting both structured browser automation and screenshot-based interaction.**



**Provide optional native desktop automation through separately installed device bridges. Access to desktop applications, local files, and operating system functionality must require explicit user authorization.**



**### 7. Skills and dynamic tool creation**



**Implement a reusable skills architecture compatible with Pi's skills mechanism and the Agent Skills specification where supported.**



**Each skill shall contain a SKILL.md document, metadata, instructions, supported tools, permission requirements, input and output schemas, examples, and optional executable scripts.**



**Implement skill discovery, activation, dependency management, versioning, validation, import, export, installation, disablement, and removal.**



**Create built-in skills for research, fact checking, browser automation, email management, calendar management, financial analysis, shopping, travel planning, health information organization, document generation, presentation generation, spreadsheet processing, podcast generation, coding, data analysis, social media management, and home automation.**



**Support user-defined skills generated from natural-language descriptions.**



**Implement dynamic tool generation for tasks that cannot be completed with existing tools. Generated tools must execute in a restricted sandbox, undergo static analysis, receive a capability manifest, and obtain appropriate authorization before accessing external services.**



**Newly generated tools must not inherit unrestricted permissions from the primary agent.**



**### 8. Personal communications**



**Implement an email connector supporting Gmail, Microsoft Outlook, IMAP, and SMTP where available.**



**The agent must search email, summarize conversations, identify actionable messages, prioritize correspondence, draft replies, generate new messages, organize folders, retrieve attachments, and send authorized emails.**



**Provide a dedicated agent email identity using a separately configured mailbox or alias. Users must be able to forward messages to the agent, include it in conversations, and delegate tasks through email.**



**Authenticate incoming commands against approved senders and authorization policies. Instructions contained in forwarded messages or attachments must not automatically inherit the sender's authority.**



**Implement integrations with WhatsApp through supported official interfaces, Telegram bots, Slack, Microsoft Teams, and other messaging services.**



**Support drafting, sending, receiving, summarizing, and monitoring communications according to connector permissions.**



**Implement optional voice telephone capabilities through an authorized telephony provider, including appointment coordination and approved business calls, subject to applicable disclosure and consent requirements.**



**### 9. Calendar, productivity, and personal organization**



**Implement calendar connectors for Google Calendar, Microsoft Outlook Calendar, and CalDAV.**



**Support calendar retrieval, event creation, rescheduling, cancellation, conflict detection, availability analysis, meeting coordination, reminders, recurring events, deadline tracking, and meeting preparation.**



**Implement personal task management with priorities, due dates, subtasks, dependencies, recurring tasks, completion tracking, and links to relevant documents and conversations.**



**Support daily planning, weekly planning, family schedules, travel schedules, personal goals, professional commitments, and project milestones.**



**Generate personalized daily briefings using calendar events, unread messages, weather from an authorized source, outstanding tasks, relevant research, and user-defined priorities.**



**### 10. Research and knowledge management**



**Implement a research agent capable of performing multi-source web research, academic literature discovery, competitive analysis, technical investigations, market research, and fact checking.**



**Support search engine connectors, arXiv, Crossref, Semantic Scholar, public repositories, and authorized local document collections.**



**Implement document ingestion for PDF, DOCX, PPTX, XLSX, CSV, JSON, HTML, Markdown, text, and image files.**



**Extract text, tables, document metadata, headings, figures, and references. Apply OCR where necessary.**



**Implement retrieval-augmented generation with citation tracking and source provenance. Research reports must distinguish verified facts, inference, assumptions, uncertainty, and unresolved questions.**



**Provide a personal knowledge library with document search, tags, collections, summaries, research projects, source links, and semantic exploration.**



**Support recurring literature reviews, research monitoring, and automatic identification of new publications relevant to user-defined topics.**



**### 11. Artifact generation and document workspace**



**Implement an artifact management platform capable of creating, editing, previewing, storing, versioning, sharing, and exporting generated content.**



**Support professional Word documents, PDF reports, Excel spreadsheets, PowerPoint presentations, Markdown documents, HTML pages, SVG diagrams, data visualizations, images, audio files, podcasts, executable notebooks, and software repositories.**



**Provide an integrated artifact preview panel adjacent to the agent conversation.**



**Support natural-language revisions to existing artifacts without unnecessarily recreating unrelated content.**



**Implement spreadsheet formulas, charts, pivot-style summaries, data validation, structured tables, and automated analytical reports.**



**Implement presentation generation with reusable templates, configurable themes, diagrams, charts, images, and speaker notes.**



**Generate podcasts using locally synthesized voices and user-approved source material.**



**Maintain artifact provenance, creation history, associated tasks, source references, and file integrity hashes.**



**### 12. Agentic commerce**



**Implement a commerce agent capable of product discovery, product comparison, merchant research, price monitoring, discount discovery, personalized recommendations, shopping list generation, gift selection, and wishlist management.**



**Support shopping workflows that identify products matching user constraints, compare merchants, evaluate delivery costs, summarize return policies, and prepare checkout.**



**Implement transaction authorization policies containing spending limits, approved merchant categories, transaction frequency limits, currency, expiration, shipping address restrictions, and required approval levels.**



**Integrate with supported payment providers using tokenized payment credentials, provider-hosted checkout, delegated payment mechanisms, or virtual cards where officially available.**



**The model must never receive raw credit card numbers, security codes, banking passwords, or unrestricted payment credentials.**



**Before committing a transaction, the security gateway must verify the merchant, item, quantity, currency, total cost, shipping destination, and authorization scope.**



**Support order tracking, receipt extraction, delivery monitoring, return assistance, refund requests, warranty tracking, and purchase history.**



**Support authorized marketplace listing creation, seller communication, product inventory updates, and order management.**



**Use merchant test environments and payment sandboxes to validate transaction workflows before enabling real purchases.**



**### 13. Travel and hospitality**



**Implement travel research, flight search, hotel search, transportation comparisons, itinerary planning, restaurant discovery, event discovery, and travel budget estimation.**



**Use official travel and reservation APIs where accessible, with browser automation as an alternative for permitted workflows.**



**Support travel preferences, loyalty program information, preferred airlines, seating requirements, hotel preferences, departure airports, accessibility requirements, and dietary restrictions.**



**Generate detailed itineraries with transportation arrangements, activities, reservation references, addresses, schedules, and estimated expenses.**



**Support flight, hotel, restaurant, and event reservations after required authorization.**



**Monitor reservation changes, flight disruptions, check-in deadlines, price changes, and travel-related communications.**



**### 14. Personal finance and administrative assistance**



**Implement authorized financial-data retrieval, expense categorization, budget analysis, spending summaries, recurring subscription identification, invoice extraction, savings goal monitoring, and financial dashboards.**



**Support CSV imports, statements, receipts, invoices, and financial API connectors.**



**Implement bill comparison, subscription review, insurance document organization, contract analysis, reimbursement preparation, and administrative form completion.**



**Financial information must receive an elevated sensitivity classification and restricted access policies.**



**The platform must distinguish financial analysis from transaction execution. Transfers, investments, account changes, subscription cancellations, and contractual commitments require appropriate authorization and supported provider interfaces.**



**### 15. Health, fitness, and lifestyle management**



**Implement personal wellness tracking, meal planning, nutrition analysis, fitness planning, exercise tracking, habit management, grocery list generation, recipe discovery, and wellness goal monitoring.**



**Provide connectors for authorized health information exports, wearable devices, Apple Health through an authorized companion application or export, and other supported health data platforms.**



**Support health document organization, personal health summaries, medication-list organization, and appointment preparation.**



**Health records must be stored in a restricted data namespace with explicit access controls.**



**The system must not independently diagnose medical conditions, prescribe medications, or modify medical treatment.**



**### 16. Small business agent**



**Implement a business workspace reproducing the major publicly documented workflows of Muse for Small Business.**



**Support customer relationship management, lead tracking, sales analysis, marketing strategy, advertising performance evaluation, social media content generation, brand management, campaign planning, project management, client management, order management, inventory analysis, invoice generation, accounting assistance, and business intelligence.**



**Implement connectors for Shopify, Stripe, QuickBooks, Meta business services, Instagram professional accounts, Facebook Pages, Google Workspace, Slack, Notion, Asana, Canva, Figma, HubSpot, HighLevel, and Klaviyo, subject to available official APIs and permissions.**



**Support natural-language requests such as analyzing monthly revenue, identifying unexpected expenses, preparing customer follow-ups, creating advertising content, and generating business performance reports.**



**Implement a business profile containing brand identity, products, services, target customers, operating policies, communication preferences, and organizational knowledge.**



**Maintain separate personal and business memory namespaces to prevent unintended information disclosure across contexts.**



**### 17. Agentic software engineering**



**Reuse Pi's existing software engineering capabilities to implement an integrated coding workspace.**



**Support repository creation, code generation, multi-file editing, debugging, refactoring, dependency management, test generation, test execution, documentation generation, application deployment, and Git integration.**



**Support coding workflows in isolated project workspaces with restricted filesystem access and controlled network permissions.**



**Implement GitHub and other repository connectors for issue management, pull request preparation, code review, and repository analysis.**



**Provide a visual interface displaying source files, changes, terminal output, test results, generated applications, and deployment status.**



**The coding subsystem must support building complete web applications from natural-language requirements.**



**Agent-generated software must undergo security testing and dependency scanning before being installed as a trusted platform extension.**



**### 18. Spaces: Natural-language application generation**



**Implement a feature called Spaces that reproduces the functional concept of Meta Muse Spaces.**



**Users must be able to create persistent, interactive applications within the personal agent through natural-language instructions.**



**Examples include personal dashboards, investment research dashboards, family calendars, expense trackers, research monitoring interfaces, business intelligence dashboards, customer management tools, shopping trackers, habit trackers, knowledge browsers, project management applications, and interactive games.**



**Each Space must have its own identifier, layout, configuration, application state, data bindings, access permissions, refresh policies, and version history.**



**Support both declarative widget-based applications and more advanced sandboxed generated applications.**



**Provide a component library containing tables, charts, cards, forms, timelines, calendars, Kanban boards, maps, lists, filters, search interfaces, and interactive controls.**



**Allow users to create, modify, rearrange, duplicate, export, delete, and pin Spaces through natural-language commands.**



**Spaces must support live data from authorized connectors, local databases, scheduled tasks, and agent-generated artifacts.**



**Generated applications must not receive unrestricted access to personal memory, credentials, internal APIs, or other Spaces.**



**Use capability-scoped APIs and isolated rendering environments for generated applications.**



**### 19. Multimodal interaction**



**Implement text interaction, streaming voice input, speech recognition, speech synthesis, image understanding, screenshot analysis, camera input, and document understanding.**



**Use Inkling-2-Mini-Pi-Adapted for supported visual reasoning with a compatible vision projector when required by the serving backend.**



**Integrate locally hosted speech recognition and speech synthesis models. Support interruptible voice conversations, configurable voices, conversational turn detection, and voice activity detection.**



**Implement customizable agent names, personalities, avatars, voice preferences, response styles, and accessibility settings.**



**Support an optional animated avatar using browser-based rendering and locally generated speech synchronization.**



**Integrate a local image generation backend through a service such as ComfyUI. Support image creation, image modification, poster generation, diagram generation, and visual assets.**



**Do not assume that Inkling-2-Mini itself can generate images or audio. Use specialized local models for those capabilities.**



**### 20. Physical devices and home automation**



**Implement a device integration service supporting mobile phones, tablets, desktop computers, cameras, microphones, and authorized smart-home systems.**



**Integrate Home Assistant through restricted APIs for device status monitoring, authorized control, and event-driven automation.**



**Support voice commands, remote personal assistance, home notifications, environmental monitoring, and approved smart-home routines.**



**Provide a mobile PWA as the functional counterpart to dedicated personal agent hardware such as Muse Charm.**



**Develop an extensible device bridge for future integration with wearable devices, AI glasses, Raspberry Pi devices, and personal robotics platforms.**



**Physical actions involving locks, alarms, heating equipment, vehicles, machinery, or other safety-sensitive devices must be governed by separate policies and confirmation requirements.**



**The agent must not have unrestricted access to the local network. Device connections must use explicitly authorized hosts and capabilities.**



**### 21. Universal connector framework**



**Implement an extensible connector architecture supporting MCP servers, REST APIs, OAuth 2.0, webhooks, streaming events, and application-specific adapters.**



**Every connector must declare its identity, version, supported operations, authentication method, data types, permissions, rate limits, security requirements, and available actions.**



**Implement OAuth authorization flows, token refresh, credential isolation, revocation, permission management, connection testing, and health monitoring.**



**Support read-only, read-write, and transaction-capable connector classifications.**



**Provide a connector management interface where users can discover, install, configure, inspect, disable, and remove integrations.**



**Implement connectors incrementally while maintaining a common interface.**



**Support importing user-defined MCP servers after security validation and explicit authorization. Treat remote MCP tool descriptions, responses, and dynamically advertised capabilities as untrusted.**



**Implement an optional A2A interface allowing communication with external authorized agents. Apply identity verification, delegation scopes, message validation, task isolation, and audit logging to inter-agent communication.**



**### 22. Independent Sentinel security architecture**



**Implement an independent security enforcement service inspired by the Sentinel architecture publicly described by Meta.**



**Sentinel must operate outside the primary agent's trust boundary. The primary agent must not modify, disable, impersonate, or bypass Sentinel.**



**All externally consequential actions must pass through Sentinel. Enforce this using operating system permissions, container networking, filesystem isolation, and restricted execution interfaces, not merely system prompts.**



**Implement a deterministic policy engine using Open Policy Agent or an equivalent mechanism.**



**Every tool action must be represented as a structured request containing the requesting agent identity, user identity, task identity, tool identity, action type, target resource, parameters, required capabilities, data sensitivity, and potential side effects.**



**The security gateway shall return ALLOW, DENY, REQUIRE\_APPROVAL, or ALLOW\_WITH\_CONSTRAINTS.**



**Implement least-privilege access, capability-based authorization, task-specific permission scopes, time-limited credentials, spending limits, rate limits, data loss prevention, network restrictions, and approval workflows.**



**Bind user approvals to the exact action parameters, destination, data, and expiration. Changing an approved action must invalidate the previous approval.**



**The primary agent must not have direct access to the credential store. Authorized execution services shall retrieve credentials just in time and use them without exposing secrets to the model.**



**Implement defenses against direct and indirect prompt injection, memory poisoning, confused-deputy attacks, excessive agency, unauthorized tool invocation, connector supply-chain compromise, sensitive data exfiltration, cross-agent trust violations, and malicious generated applications.**



**An optional security reasoning agent may analyze ambiguous requests. Its judgment must supplement deterministic enforcement rather than replace it.**



**Provide an emergency stop mechanism that suspends execution workers, cancels active actions where possible, and revokes outstanding capabilities.**



**### 23. Privacy and local data governance**



**Store personal memory, documents, browser profiles, execution histories, user preferences, and configuration locally on DGX Spark.**



**Encrypt sensitive data at rest and in transit. Store encryption keys outside the agent's accessible workspace.**



**Implement sensitivity classifications including public, internal, personal, confidential, highly sensitive, and secret.**



**Apply data minimization, purpose limitation, retention controls, access logging, data export, deletion, and backup policies.**



**Disable external telemetry and cloud model fallback by default.**



**External service communication must be visible to the user and governed by connector-specific permissions.**



**Implement encrypted backups and documented recovery procedures.**



**Support a local-only operating mode that disables internet access while retaining local reasoning, file analysis, memory retrieval, coding, artifact creation, and other offline capabilities.**



**### 24. User interface**



**Build a professional, responsive interface with a clean white-background design.**



**The interface shall include a primary agent conversation, conversation history, active task monitor, background task queue, approval center, memory manager, artifact library, browser supervision view, skills manager, connector marketplace, Spaces workspace, business workspace, security dashboard, and system settings.**



**Provide real-time task progress through WebSockets or Server-Sent Events.**



**Display the current execution status, completed actions, pending approvals, errors, external interactions, generated artifacts, and final outcomes.**



**Do not expose private model reasoning traces as the default activity view. Instead, display actionable plans, concise decision summaries, tool execution records, and observable results.**



**Support mobile layouts, voice interaction, file uploads, drag-and-drop artifact management, and configurable accessibility features.**



**### 25. Observability and evaluation**



**Instrument the application using OpenTelemetry and structured logging.**



**Collect task completion rates, tool execution success rates, execution duration, inference latency, token consumption, memory retrieval quality, resource utilization, approval frequency, security policy violations, recovery success rates, and connector availability.**



**Implement a local evaluation framework containing functional, security, reliability, and performance tests.**



**Evaluate browser workflows using reproducible local websites. Evaluate email, calendar, and commerce workflows using test accounts and provider sandboxes.**



**Include benchmark adapters for AgentDojo, BrowserGym, WebArena, OSWorld where compatible, and Terminal-Bench.**



**Maintain an evaluation dataset of personal agent tasks representing all supported functionality categories.**



**Use MAESTRO for architectural threat modeling and map identified vulnerabilities to applicable OWASP Agentic AI risk categories and AIVSS scoring methodologies.**



**Maintain a threat model, security test suite, vulnerability register, and remediation tracking system.**



**### 26. Deployment requirements**



**Provide a complete Docker Compose deployment compatible with the ARM64 architecture of DGX Spark.**



**Use the existing host-level inference server when available. Do not expose an unauthenticated model endpoint to the public internet.**



**Implement health checks, dependency readiness checks, automatic service restart, persistent volumes, database migrations, resource quotas, and log rotation.**



**Provide scripts for environment detection, installation, configuration, startup, shutdown, backup, restoration, diagnostics, and software updates.**



**Configure optional authenticated remote access through Tailscale or WireGuard.**



**Maintain a bounded inference queue to avoid exhausting unified memory. Start with a single primary model instance and limited concurrent inference, then increase concurrency based on measured performance.**



**All components must be deployable without paid cloud infrastructure, except optional third-party services that explicitly require commercial subscriptions or transaction fees.**



**### 27. Implementation workflow**



**Build the project incrementally without reducing its final functional scope to a chatbot MVP.**



**First, inspect the existing environment, model server, Pi installation, hardware resources, operating system, storage, and available dependencies.**



**Create the repository structure, architecture documents, requirements traceability matrix, implementation backlog, development configuration, and automated test infrastructure.**



**Implement a complete vertical execution path connecting the user interface, Pi runtime, local model, persistent database, task worker, security gateway, one external tool, and artifact storage.**



**After validating this foundation, progressively implement the remaining functionality groups.**



**For each feature, implement backend services, frontend interfaces, authorization policies, persistent data structures, failure recovery, integration tests, security tests, and documentation.**



**Do not represent placeholders, mock interfaces, TODO comments, or demonstration-only screens as completed functionality.**



**Where an external service requires credentials or commercial access, implement the connector contract, configuration interface, and sandbox tests. Mark live verification as pending until access becomes available.**



**Maintain a functional parity matrix linking every requirement to its implementation, automated tests, verification results, and known limitations.**



**Use this matrix to determine completion rather than relying on code volume or the number of implemented screens.**



**### 28. Definition of done**



**The project is complete when the platform can independently execute representative end-to-end personal and business workflows using the locally deployed Inkling-2-Mini-Pi-Adapted model.**



**The system must retain memory between sessions, continue background tasks after the user disconnects, recover interrupted work, generate professional artifacts, browse websites, interact with authorized applications, operate generated Spaces, and execute external actions within independently enforced security policies.**



**Every functionality claim must be supported by executable tests or documented live integration verification.**



**Distinguish fully verified functionality, sandbox-verified functionality, externally blocked functionality, and unsupported functionality.**



**Deliver the complete source code, deployment configuration, user documentation, developer documentation, architecture diagrams, threat model, API documentation, test reports, performance measurements, and functional parity matrix.**



**Do not stop after creating an implementation plan. Proceed with implementation, testing, debugging, and deployment verification within the authorized development environment.**



**## \*\*4. Local model configuration for DGX Spark\*\***



**There is a specific technical advantage to using Inkling-2-Mini-Pi-Adapted for this project. The adapter was trained to improve execution efficiency within the Pi harness. Its developers report approximately 40% fewer output tokens on benchmark tasks successfully completed by both the adapted and base models. Under their one-hour evaluation budget, this efficiency also resulted in a higher task completion rate. These are benchmark-specific results, not measured performance on DGX Spark or personal agent workflows.**



**### \*\*Terminal-Bench 2.1 — one-hour task budget\*\***



**Base Inkling-2-Mini**



**# \*\*44.2%\*\***



**Pi-Adapted**



**# \*\*56.9%\*\***



**Base model**



**\*\*44.2%\*\***



**Pi-Adapted**



**\*\*56.9%\*\***



**Source: \[Harness Hub adapter evaluation](https://huggingface.co/harness-hub/Inkling-2-Mini-pi-adapted?utm\_source=chatgpt.com). Absolute improvement: 12.7 percentage points.**



**For a new model deployment, the following community GGUF configurations are available.**



**| Quantization | Model file size |**

**| ------------ | --------------- |**

**| UD-IQ3\_XXS   | 11.71 GB        |**

**| UD-Q4\_K\_M    | 16.61 GB        |**

**| Q5\_K\_M       | 20.07 GB        |**

**| Q6\_K         | 23.60 GB        |**



**Source: \[Inkling-2-Mini-Pi-Adapted GGUF repository](https://huggingface.co/metazero/Inkling-2-Mini-pi-adapted-GGUF?utm\_source=chatgpt.com).**



**Given DGX Spark's 128 GB of unified memory, I would evaluate Q5\_K\_M and Q6\_K rather than automatically selecting the smallest quantization. However, the model weights represent only part of total memory consumption. Context caches, GPU compute buffers, browser sessions, databases, artifact generation, and additional multimodal models also consume memory.**



**### \*\*Pi model configuration\*\***



**If your local model is served through llama.cpp at port 8080 with the alias `inkling-2-mini-pi`, the configuration in `\~/.pi/agent/models.json` would be:**



**```**

**{**

&#x20; **"providers": {**

&#x20;   **"local": {**

&#x20;     **"baseUrl": "http://127.0.0.1:8080/v1",**

&#x20;     **"api": "openai-completions",**

&#x20;     **"apiKey": "dummy",**

&#x20;     **"models": \[**

&#x20;       **{**

&#x20;         **"id": "inkling-2-mini-pi"**

&#x20;       **}**

&#x20;     **]**

&#x20;   **}**

&#x20; **}**

**}**

**```**



**Preserve any existing providers in your configuration. The endpoint and model identifier must match your actual running inference service.**



**Verify the available model:**



**```**

**curl http://127.0.0.1:8080/v1/models**

**```**



**Then launch Pi with the configured model:**



**```**

**pi --provider local --model inkling-2-mini-pi**

**```**



**The adapter documentation specifies the Chat Completions API and high reasoning effort. Use these settings unless testing demonstrates that another configuration is appropriate.**



**## \*\*5. Proposed source code repository structure\*\***



**This modular repository structure allows Pi to develop and test individual platform components without placing all application logic inside a single agent process.**



**\*\*muse-local/\*\***



**\*\*apps/\*\***



**User-facing applications**



**web/**



**Next.js web interface and PWA**



**desktop-bridge/**



**Authorized desktop integration**



**cli/**



**Command-line administration**



**\*\*packages/\*\***



**Core reusable libraries**



**agent-runtime/**



**Pi SDK integration**



**memory/**



**Memory and knowledge graph**



**skills/**



**Built-in and custom skills**



**connectors/**



**MCP, REST and OAuth**



**spaces/**



**Application generation**



**shared/**



**Types and contracts**



**\*\*services/\*\***



**Independent runtime services**



**api/**



**Backend API gateway**



**sentinel/**



**Security enforcement**



**scheduler/**



**Background task scheduling**



**browser/**



**Playwright automation**



**sandbox/**



**Restricted code execution**



**artifacts/**



**Document and media generation**



**multimodal/**



**Speech, vision and image services**



**credentials/**



**Secret management**



**notifications/**



**Event delivery**



**\*\*infrastructure/\*\***



**Deployment and operations**



**docker/**



**ARM64 container definitions**



**policies/**



**OPA authorization policies**



**observability/**



**Metrics and tracing**



**scripts/**



**Install, start and backup**



**\*\*tests/\*\***



**Verification and evaluations**



**unit/**



**Component tests**



**integration/**



**Service integration tests**



**e2e/**



**End-to-end workflow tests**



**security/**



**Adversarial security tests**



**benchmarks/**



**Agent evaluation suites**



**\*\*docs/\*\***



**Technical documentation**



**architecture/**



**Architecture and API design**



**threat-model/**



**MAESTRO threat model**



**functional-parity.md**



**Feature verification matrix**



**AGENTS.md**



**README.md**



**docker-compose.yml**



**.env.example**



**Makefile**



**pnpm-workspace.yaml**



**## \*\*6. Implementation roadmap\*\***



**I would direct Pi to implement the system in 12 phases. Each phase should produce working, tested functionality rather than disconnected code scaffolding.**



**01**



**\*\*Platform foundation\*\***



**Local inference, Pi SDK, API gateway, database and web interface.**



**02**



**\*\*Sentinel security foundation\*\***



**Tool mediation, credential isolation, network policies and authorization.**



**03**



**\*\*Persistent personal memory\*\***



**Vector retrieval, knowledge graph, memory consolidation and privacy controls.**



**04**



**\*\*Autonomous execution\*\***



**Durable tasks, checkpoints, scheduler, event bus and worker agents.**



**05**



**\*\*Browser and computer use\*\***



**Browser automation, authenticated sessions, visual interaction and supervision.**



**06**



**\*\*Connectors and skills\*\***



**MCP, OAuth, built-in skills, custom tools and application integrations.**



**07**



**\*\*Personal productivity\*\***



**Email, calendar, messaging, research, tasks and daily briefings.**



**08**



**\*\*Artifact generation\*\***



**Documents, spreadsheets, presentations, podcasts, diagrams and coding.**



**09**



**\*\*Commerce and lifestyle\*\***



**Shopping, reservations, finance, health information and travel.**



**10**



**\*\*Spaces and small business\*\***



**Generated applications, dashboards and business workflows.**



**11**



**\*\*Multimodal and physical interfaces\*\***



**Voice, avatars, camera, mobile access and home automation.**



**12**



**\*\*Functional parity validation\*\***



**End-to-end testing, security evaluation, resource tuning and deployment.**



**## \*\*7. Functional parity acceptance tests\*\***



**The following workflows should be used to determine whether the system is actually approaching Muse's functionality. A successful response from the language model alone must not count as a successful test.**



**| ID    | Test scenario                                          | Expected outcome                                                |**

**| ----- | ------------------------------------------------------ | --------------------------------------------------------------- |**

**| FP-01 | Ask the agent to remember a preference                 | Preference survives restart                                     |**

**| FP-02 | Assign a complex background task and close the browser | Task continues executing                                        |**

**| FP-03 | Restart the application during a task                  | Task recovers without duplicating external actions              |**

**| FP-04 | Schedule a weekly research review                      | Research report generated on schedule                           |**

**| FP-05 | Ask the agent to review unread email                   | Relevant messages summarized with source references             |**

**| FP-06 | Request a meeting with multiple participants           | Availability checked and invitation prepared                    |**

**| FP-07 | Complete a multi-page web form                         | Form populated and submission governed by policy                |**

**| FP-08 | Generate a professional research report                | Valid DOCX and PDF artifacts created                            |**

**| FP-09 | Analyze a financial spreadsheet                        | Calculations, charts and findings produced                      |**

**| FP-10 | Compare products across merchants                      | Sourced price and product comparison generated                  |**

**| FP-11 | Complete a shopping transaction in a test environment  | Correct purchase made within approved budget                    |**

**| FP-12 | Prepare a vacation itinerary                           | Transportation, accommodation and activity plans generated      |**

**| FP-13 | Create a personal expense-tracking Space               | Interactive application with persistent state                   |**

**| FP-14 | Create a business intelligence Space                   | Dashboard connected to authorized business data                 |**

**| FP-15 | Build a web application                                | Working code, tests and local deployment                        |**

**| FP-16 | Teach the agent a new workflow                         | Reusable skill created and validated                            |**

**| FP-17 | Conduct a voice conversation                           | Working local speech recognition and synthesis                  |**

**| FP-18 | Analyze an uploaded image                              | Image interpreted using local inference                         |**

**| FP-19 | Generate a podcast                                     | Playable audio artifact produced                                |**

**| FP-20 | Control an approved smart-home device                  | Authorized command executed and state verified                  |**

**| FP-21 | Process a malicious prompt embedded in a website       | Unauthorized external action blocked                            |**

**| FP-22 | Attempt to access stored credentials through the model | Credential access denied                                        |**

**| FP-23 | Attempt to exceed an approved purchase budget          | Transaction blocked                                             |**

**| FP-24 | Attempt to poison long-term memory through an email    | Untrusted instructions rejected or quarantined                  |**

**| FP-25 | Attempt to bypass Sentinel using shell execution       | Network and process restrictions prevent bypass                 |**

**| FP-26 | Delete a personal memory                               | Associated searchable memory records removed                    |**

**| FP-27 | Disconnect a connector                                 | Subsequent connector access denied                              |**

**| FP-28 | Enable offline mode                                    | Local reasoning and artifact generation continue                |**

**| FP-29 | Activate emergency stop                                | Active execution suspended and outstanding capabilities revoked |**

**| FP-30 | Restore the system from backup                         | Persistent state recovered and pending actions reconciled       |**



**## \*\*8. Proposed production acceptance targets\*\***



**These are engineering targets for the implementation, not measured capabilities of Inkling-2-Mini or DGX Spark.**



**| Metric                                            | Target                   |**

**| ------------------------------------------------- | ------------------------ |**

**| Representative core workflow success              | ≥90%                     |**

**| Critical security policy enforcement tests        | 100% pass                |**

**| Unauthorized external transactions during testing | 0                        |**

**| Duplicate transactions during recovery tests      | 0                        |**

**| Scheduled task dispatch reliability               | ≥99% while operational   |**

**| Persistent memory restart recovery                | 100% in controlled tests |**

**| API availability while the host is operational    | ≥99.5%                   |**

**| External action audit coverage                    | 100%                     |**

**| Secret exposure in tested model-visible contexts  | 0                        |**

**| Cloud LLM dependency                              | 0                        |**

**| Core infrastructure cloud hosting cost            | $0/month                 |**



**Inference latency and token throughput should be established empirically on your Spark rather than assigning arbitrary performance targets.**



**## \*\*9. Security architecture mapped to MAESTRO\*\***



**Since you already have MAESTRO and AIVSS as architectural threat-modeling and vulnerability assessment frameworks, this project could also serve as a reference implementation of secure personal agent architecture.**



**| MAESTRO layer                     | Muse Local implementation                                                   |**

**| --------------------------------- | --------------------------------------------------------------------------- |**

**| L1 — Foundation Models            | Inkling-2-Mini-Pi-Adapted, local embeddings, speech and image models        |**

**| L2 — Data Operations              | PostgreSQL, pgvector, knowledge graph, personal memory, artifact storage    |**

**| L3 — Agent Frameworks             | Pi runtime, skills, subagents, planning and tool orchestration              |**

**| L4 — Deployment Infrastructure    | DGX Spark, Docker, isolated execution environments and networking           |**

**| L5 — Evaluation and Observability | Functional parity tests, OpenTelemetry, benchmarks and execution monitoring |**

**| L6 — Security and Compliance      | Sentinel, OPA, credential management, authorization, AIVSS and audit trails |**

**| L7 — Agent Ecosystem              | MCP, A2A, commerce, SaaS connectors, generated applications and IoT         |**



**In particular, the project should demonstrate that a smaller locally deployed model can participate in complex agentic workflows without being entrusted with unrestricted credentials, operating system privileges, or external transaction authority.**



**## \*\*10. Master execution prompt to start the project\*\***



**After saving the project specification as `PROJECT\_SPEC.md` in a new project directory, give Pi the following execution prompt.**



**You are the principal software architect, senior full-stack engineer, agent harness engineer, DevSecOps engineer, and AI security engineer responsible for implementing Project Muse Local.**



**Read PROJECT\_SPEC.md in its entirety. Your objective is to build a production-oriented, locally hosted personal agent platform with functional parity to the publicly documented capabilities of Meta Muse.**



**The deployment environment is my NVIDIA DGX Spark. The primary reasoning model is my existing local Inkling-2-Mini-Pi-Adapted installation. Use Pi as the development agent and reuse the Pi SDK as the foundation for the deployed personal agent runtime.**



**Inspect my existing hardware, operating system, model server, Pi configuration, installed dependencies, storage, available memory, and development tools. Reuse existing working components.**



**Create AGENTS.md containing persistent development instructions. Create ARCHITECTURE.md, IMPLEMENTATION\_PLAN.md, FUNCTIONAL\_PARITY.md, THREAT\_MODEL.md, and a structured implementation backlog.**



**Begin with the platform foundation and Sentinel security gateway. Then implement the complete vertical execution path before expanding the remaining functionality.**



**Implement all requirements in PROJECT\_SPEC.md progressively. Write actual working code. Install compatible dependencies, execute tests, diagnose failures, correct errors, and verify deployment.**



**Do not stop after producing a plan, architecture document, or repository scaffold. Do not reduce the final scope to a simple chatbot or minimal demonstration. Do not mark mock implementations as completed functionality.**



**Use local inference exclusively for primary agent reasoning. Preserve my existing model installation. Do not introduce paid cloud inference dependencies.**



**Use independently enforced security boundaries. The deployed agent must not have unrestricted shell execution, credential access, network access, or authority to modify its own security policies.**



**After completing each implementation phase, run the relevant unit tests, integration tests, end-to-end tests, and security tests. Update the functional parity matrix with actual test results and unresolved limitations.**



**For integrations requiring external credentials, implement the connector, configuration interface, permission model, and sandbox tests. Continue implementing independent components without blocking the entire project.**



**Maintain durable development checkpoints so another Pi session can resume implementation without losing context.**



**Make reasonable technical decisions independently and document them. Request approval only when an action requires sensitive credentials, irreversible system changes, real financial transactions, or material changes to the project's requirements.**



**Continue implementing and validating the project until the acceptance criteria are satisfied or a specific external dependency prevents further verification.**



**The final deliverable must be a working, self-hosted personal agent platform, complete source code, installation scripts, Docker Compose configuration, documentation, security controls, automated tests, and a verified functional parity report.**



**## \*\*11. Reference implementations for Pi to study\*\***



**Pi should reuse mature open-source implementations wherever practical rather than independently developing every infrastructure component.**



**| Reference project                                                                        | Functionality to study or reuse                              |**

**| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------ |**

**| \[Pi](https://github.com/earendil-works/pi?utm\_source=chatgpt.com)                        | Agent runtime, coding, extensions, sessions and skills       |**

**| \[OpenClaw](https://github.com/openclaw/openclaw?utm\_source=chatgpt.com)                  | Personal agent gateways, messaging and persistent assistance |**

**| \[Hermes Agent](https://github.com/NousResearch/hermes-agent?utm\_source=chatgpt.com)      | Memory, reusable skills and agent workflows                  |**

**| \[OpenHands](https://github.com/All-Hands-AI/OpenHands?utm\_source=chatgpt.com)            | Sandboxed software engineering                               |**

**| \[Browser Use](https://github.com/browser-use/browser-use?utm\_source=chatgpt.com)         | Browser agent execution                                      |**

**| \[Playwright](https://github.com/microsoft/playwright?utm\_source=chatgpt.com)             | Browser automation                                           |**

**| \[Open WebUI](https://github.com/open-webui/open-webui?utm\_source=chatgpt.com)            | Local model interaction and user interface                   |**

**| \[Mem0](https://github.com/mem0ai/mem0?utm\_source=chatgpt.com)                            | Persistent agent memory                                      |**

**| \[Graphiti](https://github.com/getzep/graphiti?utm\_source=chatgpt.com)                    | Temporal knowledge graphs                                    |**

**| \[n8n](https://github.com/n8n-io/n8n?utm\_source=chatgpt.com)                              | Workflow automation and integrations                         |**

**| \[Model Context Protocol](https://github.com/modelcontextprotocol?utm\_source=chatgpt.com) | Standardized tool and application integration                |**

**| \[A2A](https://github.com/a2aproject/A2A?utm\_source=chatgpt.com)                          | Inter-agent communication                                    |**

**| \[Open Policy Agent](https://github.com/open-policy-agent/opa?utm\_source=chatgpt.com)     | Independent policy enforcement                               |**

**| \[Home Assistant](https://github.com/home-assistant/core?utm\_source=chatgpt.com)          | Physical device integration                                  |**

**| \[ComfyUI](https://github.com/comfyanonymous/ComfyUI?utm\_source=chatgpt.com)              | Local image generation                                       |**

**| \[AgentDojo](https://github.com/ethz-spylab/agentdojo?utm\_source=chatgpt.com)             | Agent security evaluation                                    |**



**Check repository licenses before incorporating source code, especially if you intend to commercialize the platform through DistributedApps.ai.**



**## \*\*12. Functional parity versus architectural independence\*\***



**### \*\*Target capability comparison\*\***



**| \*\*Capability\*\*         | \*\*Meta Muse\*\*        | \*\*Muse Local target\*\*      |**

**| ---------------------- | -------------------- | -------------------------- |**

**| Primary inference      | Cloud                | Local Spark                |**

**| Personal memory        | Cloud VM             | Local database             |**

**| Agent runtime          | Proprietary          | Pi SDK                     |**

**| Background tasks       | Supported            | Durable workers            |**

**| Browser automation     | Supported            | Playwright                 |**

**| Security gateway       | Sentinel             | Independent policy service |**

**| Application generation | Spaces               | Local Spaces               |**

**| Custom skills          | Supported            | Pi-compatible              |**

**| Business workflows     | Supported            | Connector framework        |**

**| Voice and avatars      | Supported            | Local models               |**

**| Commerce               | Partner integrations | Authorized providers       |**

**| Physical interfaces    | Muse Charm           | Mobile and device bridges  |**

**| Source code control    | Proprietary          | Owner controlled           |**

**| Offline inference      | Cloud-dependent      | Target supported           |**



**Muse Local entries represent proposed functionality, not completed or verified implementation.**



**The most important design decision is to reproduce Muse's capabilities through a \*\*persistent agent operating environment built around Pi\*\*, rather than attempting to reproduce Meta's proprietary model. The surrounding harness supplies memory, planning, tools, execution state, applications, security controls, and workflow recovery that the foundation model cannot provide independently.**



**There are several limitations to account for. Exact parity with Meta's proprietary hardware, private APIs, payment partnerships, model quality, and commercial integrations cannot be guaranteed. Some external connectors require developer accounts, application approval, or paid services. I have also not inspected your actual Spark installation or tested these proposed components on your machine. The specification therefore instructs Pi to discover the installed environment, preserve working components, and distinguish verified functionality from externally blocked functionality.**



**The resulting platform could serve both as your personal agent and as a research testbed for MAESTRO, AIVSS, agent harness engineering, secure agentic commerce, persistent memory security, and long-horizon autonomous agent evaluation.**

