# PayLink – AI Prompt Log

Phase 1 prompts (P1–P9) were run in **ChatGPT**; their full text is in "Full Prompts" below the table. Phase 2 prompts by Hanya (P10–P20) were run in **Claude** (claude.ai); how they were written and checked is explained in "Phase 2: how we worked with AI".

## Prompt Log

| Date | Author | Stage | Tool and model | Prompt | Summary of answer | Verdict (accepted, fixed, rejected) and why |
|------|--------|-------|----------------|--------|-------------------|---------------------------------------------|
| 2026-11-22 | Habiba | Requirements | ChatGPT | P1 – Write the Problem Summary | Wrote a 2–4 paragraph Problem Summary covering what PayLink is, the existing problem, affected parties, the main business challenges and how the backend addresses them, with page references to the brief. | **Accepted:** Content matched the Student Brief and the requested format. Used as the Problem Summary in `/docs/requirements.md`. |
| 2026-11-22 | Habiba | Requirements | ChatGPT | P2 – Identify all project stakeholders | Produced a stakeholder table (ID, role, type, responsibilities, interests) covering internal and external stakeholders, with implied ones marked as inferred, plus a group overview and open assumptions. | **Accepted:** Stakeholders were grounded in the brief, and inferred ones were labelled. Used in `/docs/requirements.md` and as input for the user stories. |
| 2026-11-23 | Habiba | Requirements | ChatGPT | P3 – Create at least 25 User Stories | Produced a table of user stories (US-xx) covering wallet, payments, fees, limits, idempotency, refunds, agents, ledger and settlement, plus a Coverage Check section. | **Fixed:** The first draft was reviewed and refined into the final set of 32 stories (US-01 to US-32) used by all later prompts. Duplicates were avoided and unclear points were flagged for confirmation. |
| 2026-11-23 | Habiba | Requirements | ChatGPT | P4 – Write Given/When/Then acceptance criteria | Wrote Given/When/Then scenarios for every story, including success, failure and boundary cases, with unclear details marked [Clarification Required] and a final validation section. | **Accepted:** Criteria were testable and kept to the brief. Details the brief did not define were not guessed, and they fed the clarification questions in P6. |
| 2026-11-24 | Habiba | Requirements | ChatGPT | P5 – Assign Must/Should/Could priorities (US-01 to US-32) | Assigned a priority to all 32 stories, linked each to its Functional Requirement IDs, explained unclear mappings and gave a Must/Should/Could count summary. | **Accepted:** Priorities followed the official FR priorities in the brief. Story content and criteria were left unchanged, as the prompt required. |
| 2026-11-24 | Habiba | Requirements | ChatGPT | P6 – Identify ambiguities and open clarification questions | Listed numbered clarification questions (Q-01 onwards), each with related FR/US IDs, the ambiguity, a specific question and its impact, covering areas such as limits, refunds, callbacks and agents. | **Accepted:** Questions pointed to real gaps rather than rules already defined in the brief, and they were left unanswered for the team to decide. They became the input for P7. |
| 2026-11-25 | Habiba | Requirements | ChatGPT | P7 – Document decisions that resolve ambiguities | Documented decisions (D-01 onwards) linked to each question, with rationale, a status of Confirmed, Team Assumption or Pending Decision, and the affected stories. | **Accepted:** Unconfirmed items were kept as Pending Decision or Team Assumption instead of being presented as agreed, and no decision contradicted the brief. |
| 2026-11-24 | Hussien | Design | ChatGPT | P8 – Review the `Payment` class attributes in the domain class diagram | The AI treated `billReference` as a reference to another entity and suggested a separate `Bill` class with an association. | **Fixed:** In our design `billReference` is only an attribute of `Payment` (the reference returned by the biller during bill inquiry). The prompt was rewritten to forbid a `Bill` class. |
| 2026-11-25 | Hussien | Design | ChatGPT | P9 – Design the domain class structure for services and billers | The AI suggested an abstract `Service` class with `ElectricityService` and `WaterService` subclasses. | **Fixed:** Too complicated for our design. `Service` stays a regular class, and billers are linked to it by association. |
| 2026-12-06 | Hanya | Implementation | Claude (claude.ai) | P10 – Build the Biller Integration module: one interface, one adapter per biller, mock billers, tests first | A `BillerAdapter` interface (`inquire`, `pay`), ElectroCo/AquaCo/TopUpNet adapters, a factory, a mock server on ports 4001–4003, tests for hard cases 2, 3 and 6. | **Fixed:** the mock server used `require()` and crashed ("require is not defined"); imports without `.js` failed (TS2307). Later we also moved the per-biller field names out of the shared service into each adapter (found by the hard case 8 test, P15). |
| 2026-12-07 | Hanya | Implementation (TDD) | Claude (claude.ai) | P11 – Payment life cycle with the State pattern, test first | Red tests for every allowed and forbidden move, one class per status, then a refactor of the use cases. | **Fixed:** the refactor instructions joined lines with "/"; typed literally, 2 tests failed. `moveTo()` throws on a forbidden move, which would crash on a duplicate callback (hard case 6), so we check `canMoveTo()` first. |
| 2026-12-07 | Hanya | Implementation (TDD) | Claude (claude.ai) | P12 – Unknown payments must really be re-queried at the biller (Command pattern) | `RequeryPaymentCommand`, `CommandInvoker`, query routes in the mock billers, retry service using the command. | **Fixed:** the AquaCo query test timed out at 5 s (AquaCo is slow on purpose), so we raised it to 15 s; an old mock server still running on port 4001 made tests fail until we stopped it. |
| 2026-12-07 | Hanya | Testing | Claude (claude.ai) | P13 – Write tests for the modules Hussein wrote (wallets, fees, catalog, auth, customers, notifications, payments) | Unit tests for each of the teammates' modules. | **Fixed:** the tests found 2 security bugs in the existing code: `GET /customers` returned the password hash, and refresh tokens were compared with bcrypt, which only reads 72 bytes, so old tokens kept working. Both fixed (commit `a2aa51d`). Two of the AI's own tests were wrong (a `beforeEach` that returned the mock, an invalid EventEmitter test) and were fixed or removed. |
| 2026-12-07 | Hanya | Implementation (TDD) | Claude (claude.ai) | P14 – Fraud checks as a separate module (Chain of Responsibility), test first | Four rules (amount range, blocked account, daily limit, velocity) chained in `FraudService`; payments call it. | **Fixed:** the AI copied an old bug: a support block (no end time) was treated as expired and lifted at the next payment. Found while adding the unblock endpoint (FR-21) and testing in the running app; fixed so that no end time means "blocked by support". |
| 2026-12-07 | Hanya | Implementation (TDD) | Claude (claude.ai) | P15 – Hard case 8: a new biller must need no change to existing code | A red test with a fake biller (GasCo), then a biller registry. | **Rejected (the AI's earlier claim):** the factory comment said "a new biller = one new class + one line". The red test proved 4 files had to change. We replaced the claim with a registry so the test passes. |
| 2026-12-07 | Hanya | Architecture | Claude (claude.ai) | P16 – Move Notifications and Reconciliation to asynchronous events (RabbitMQ), with ADRs | An `EventBus` (RabbitMQ and in-memory), a publisher in Payments, subscribers in Notifications and a new Reconciliation module, ADRs 0001–0003. | **Accepted with a known limit:** checked with tests and the running stack. If RabbitMQ is down when a payment finishes, the event is only logged (no outbox); written down as an accepted risk in ADR 0002. |
| 2026-12-07 | Hanya | Change request | Claude (claude.ai) | P17 – ElectroCo API v2: new paths, new field names, signed requests, change only the integration | Rewrote `electroco.adapter.ts` (v2 paths, HMAC-SHA256 signature), updated the mock and 3 tests. | **Fixed:** lint failed (`no-invalid-fetch-options`) because a body was sent on a GET request; we split the request by method. |
| 2026-12-10 | Hanya | DevOps | Claude (claude.ai) | P18 – Pipeline: coverage, Docker images, deploy on push to main with health check and rollback | Coverage thresholds, a health endpoint, deploy and rollback scripts for a self-hosted runner, a deployment comparison. | **Fixed:** in production mode the app created no tables (it relied on `synchronize`), so the first deploy would fail. Solved properly in P19 with migrations. |
| 2026-12-11 | Hanya | Database and testing | Claude (claude.ai) | P19 – Database migrations, and integration tests on a real database | An initial migration for all 14 tables, `synchronize` off, 12 integration tests (real app, real PostgreSQL, mock billers). | **Fixed:** the integration tests found 2 bugs that the AI-written unit tests had missed because they used mocks: an amount like `"100.50"` was refused by the payment request check, and the failure SMS did not say why (hard case 3). Both fixed. |
| 2026-12-17 | Hanya | Implementation | Claude (claude.ai) | P20 – Fraud limits must be configuration, not code (brief 2.6) | Limits read from `.env` (`FRAUD_*`) with the brief's values as defaults, validated at start-up, with tests. | **Fixed:** the AI's fraud rules in P14 had the limits as constants in the code; found when checking every requirement of the brief against the repository. |

## Phase 2: how we worked with AI

Nobody in the team had written a backend before, so in Phase 2 Hanya talked to Claude in plain,
informal requests rather than long structured prompts, and could not judge the code only by
reading it. We therefore judged every answer by evidence, not by trust:

1. **Tests first** where we could (TDD for payment states, the re-query command, fraud and hard case 8).
2. **Run it:** the app was started and every new endpoint was tried in Swagger.
3. **The pipeline:** every push runs build, lint, 322 unit tests with coverage, 12 integration tests on a real
   database and the Docker build. Nothing was kept unless it was green.
4. **Check against the brief:** at the end we went through the brief line by line and listed the evidence for
   each requirement. This found the missing migrations, integration tests and configurable limits (P19, P20).

The entries P10–P20 record the real request, what came back and what we changed. The section
"Prompts That Were Wrong and Then Fixed" gives five of them with the informal prompt we actually used
and the structured prompt we would use now.

---

## Full Prompts

### P1 – Requirements: Problem Summary (Habiba)

Act as a Senior Business Analyst and Software Requirements Engineer.

I am working on a university Software Development project called PayLink. I am responsible for Member 1 – Requirements Lead.

I have attached the official PayLink Year Work Project – Student Brief.

**Your Task: Write the Problem Summary**

Read the attached PDF carefully, understand the project, and write a professional Problem Summary in your own words.

Your summary must:

1. Explain what PayLink is and its main purpose.
2. Describe the existing problem that the system aims to solve.
3. Identify the main users and parties affected by this problem.
4. Explain the main business challenges, especially:
   - Secure wallet and financial transaction management.
   - Preventing duplicate payments and incorrect charges.
   - Handling failed, delayed, and uncertain payments.
   - Integrating with multiple billers using different protocols.
   - Maintaining accurate financial records.
5. Describe how the proposed PayLink backend system addresses these challenges.
6. Explain the overall business goal of the system.

**Writing Requirements**

- Write in clear, professional, natural English.
- Use your own wording. Do not copy sentences directly from the PDF.
- Use a formal Business Analysis documentation style.
- Be concise but sufficiently detailed.
- Focus on the problem and its proposed solution, not technical implementation details.
- Do not introduce features, assumptions, or business rules that are not supported by the official brief.
- Avoid unnecessary repetition and generic statements.

**Output Format**

Provide only the following section: *1. Problem Summary*

Write the final summary in approximately 2–4 well-structured paragraphs. The result should be suitable for direct inclusion in /docs/requirements.md.

After writing it, briefly explain which parts of the official project brief support the summary, with page references.

Do not proceed to stakeholders or user stories. Only complete this task.

---

### P2 – Requirements: Stakeholders (Habiba)

Act as a Senior Business Analyst and Requirements Engineer.

I am working on a university Software Development project called PayLink, and I am responsible for Member 1 – Requirements Lead.

I have attached the official PayLink Year Work Project – Student Brief.

**Your Task: Identify All Project Stakeholders**

Carefully read the entire attached PDF, especially the business description, payment workflow, system modules, functional requirements, and project deliverables.

Identify all stakeholders involved in or affected by the PayLink system.

**Requirements**

1. Identify all stakeholders explicitly mentioned or clearly implied by the official project brief.
2. Consider both direct and indirect stakeholders.
3. Include internal and external stakeholders.
4. For each stakeholder, explain:
   - Stakeholder name or role.
   - Type (Internal or External).
   - Their role in the PayLink system.
   - Their main interests, needs, or expectations.
   - How they interact with or are affected by the system.
5. Do not confuse stakeholders with system modules, technical components, or design patterns.
6. Do not invent stakeholders without justification from the project brief.
7. If a stakeholder is implied rather than explicitly mentioned, clearly label them as inferred.
8. Avoid duplicate stakeholders and overly broad categories.

**Output Format**

Start with: *2. Stakeholders*

Present the results in a well-organized table with these columns:

`| ID | Stakeholder | Type | Role and Responsibilities | Interests and Expectations |`

After the table, provide:

- A short explanation of the main stakeholder groups.
- Any assumptions or uncertainties that require clarification.

**Important Instructions**

- Use professional Business Analysis terminology.
- Write in clear, natural, professional English.
- Base your analysis primarily on the attached PDF.
- Do not copy sentences directly from the document.
- Make the stakeholder list comprehensive but relevant.
- The result must be suitable for inclusion in /docs/requirements.md.

Do not proceed to user stories or other requirements. Only complete the stakeholder identification task.

---

### P3 – Requirements: User Stories (Habiba)

I am responsible for the Requirements part of the PayLink Year Work Project, specifically creating at least 25 User Stories.

Read and analyze the attached PayLink Year Work Project - Student Brief carefully before writing anything.

**Your task**

Create at least 25 clear, specific, and meaningful User Stories for the PayLink system.

**Instructions**

1. Base the User Stories on the requirements, business rules, workflows, and system behavior described in the Student Brief.
2. Use the standard User Story format: *As a [type of user], I want [a goal], so that [a benefit].*
3. Cover the different functional areas of PayLink, including where applicable:
   - Customer accounts and authentication.
   - Wallet and balance management.
   - Bill inquiry and payment.
   - Payment fees and commissions.
   - Payment limits and fraud prevention.
   - Duplicate payment prevention and idempotency.
   - Payment status tracking.
   - Failed payments and refunds.
   - Notifications.
   - Agent operations.
   - Ledger and financial records.
   - Settlement and reconciliation.
   - Biller integrations and different response types.
4. Make sure the stories represent different user goals. Do not create duplicate stories just to reach the required number.
5. Include relevant stakeholders as the actors, such as customers, agents, administrators, finance staff, and system operators, only when supported or reasonably implied by the brief.
6. Do not invent features, business rules, or capabilities that are not mentioned in or reasonably implied by the Student Brief.
7. If a story requires an assumption because the brief is unclear, mark it clearly as **Assumption – Needs Confirmation**.
8. Give every User Story a unique ID (US-01, US-02, etc.).
9. Keep each story understandable, concise, and focused on one user goal.

**Output format**

Create a table with these columns:

| ID | User Role | User Story |
|----|-----------|------------|
| US-01 | Customer | As a customer, I want ... so that ... |

After the table, add a short section called **Coverage Check** explaining which PayLink functional areas are covered and identifying any areas that need clarification.

**Important restrictions**

- Do not write Acceptance Criteria yet.
- Do not assign Must / Should / Could priorities yet.
- Do not write the Problem Summary or Stakeholders section again.
- Do not write code or technical implementation details.
- Do not exceed the scope of the Student Brief.
- Aim for around 25–30 strong User Stories.

The goal is to produce a first draft that I can review, understand, and refine before using it in my requirements document.

---

### P4 – Requirements: Acceptance Criteria (Habiba)

Act as a Senior Business Analyst and Software Requirements Engineer.

I am working on Phase 1 of the PayLink Year Work Project. My responsibility is to write clear and testable Acceptance Criteria for every User Story.

I will provide you with:

1. The official PayLink Student Brief.
2. My Stakeholder Analysis.
3. My list of at least 25 User Stories.

**Your Task:**

Write Given / When / Then Acceptance Criteria for every User Story I provide, without skipping or combining any stories.

**Instructions**

1. Follow the official Student Brief as the primary source of truth.
2. Preserve the original User Story ID, title, description, and priority.
3. For each User Story, write clear Acceptance Criteria using this exact structure:
   - **Given:** The initial context or preconditions.
   - **When:** The action or event that triggers the behavior.
   - **Then:** The expected and observable system outcome.
4. Each criterion must be specific, unambiguous, independently testable, and verifiable.
5. Write multiple Given / When / Then scenarios when a story has multiple important cases, including:
   - Successful scenarios.
   - Failure or rejection scenarios.
   - Boundary cases.
   - Relevant exceptional cases mentioned in the Student Brief.
6. Include relevant business rules, validations, payment states, wallet behavior, fees, limits, idempotency, notifications, and audit logging whenever they apply to the story.
7. Do not invent requirements, business rules, numeric values, or system behavior that are not supported by the Student Brief.
8. If a detail is unclear or missing, mark it as **[Clarification Required]** and suggest a question instead of making an assumption.
9. Avoid vague statements such as "the system works correctly" or "the user receives proper feedback." Describe the exact expected result.
10. Ensure that the acceptance criteria are consistent with the story's Must / Should / Could priority.

**Required Output Format**

For every User Story, use this format:

```
US-XX – [User Story Title]

User Story:
As a [user role], I want [goal], so that [benefit].

Priority: Must / Should / Could

Acceptance Criteria:

Scenario 1: [Scenario Name]
  Given: ...
  When: ...
  Then: ...

Scenario 2: [Scenario Name]
  Given: ...
  When: ...
  Then: ...
```

**Final Validation**

After writing all acceptance criteria:

- Confirm that every provided User Story has acceptance criteria.
- Confirm that no User Story was skipped.
- Check that each criterion is testable and follows Given / When / Then.
- Identify duplicated or conflicting criteria.
- List any unresolved ambiguities separately under **Clarifications Required**.
- Do not rewrite or change my User Stories unless there is a clear inconsistency; report suggested changes separately.

**Important:** Do not start generating the criteria until you have reviewed all the provided materials. Prioritize accuracy and completeness over making assumptions.

---

### P5 – Requirements: Priority Assignment (Habiba)

Review all 32 existing User Stories (US-01 to US-32) in my PayLink project and assign a Must / Should / Could priority to every story.

Follow these instructions carefully:

1. Use the official PayLink Student Brief as the only source of truth for priority assignment.
2. Review the Functional Requirements (FR-1 to FR-28) and their official priorities.
3. Assign priorities based on the importance and priority of the related Functional Requirements:
   - **Must:** Essential requirements that are necessary for the core system functionality or explicitly marked Must in the brief.
   - **Should:** Important requirements that are desirable but not essential for the initial release, and are marked Should in the brief.
   - **Could:** Optional requirements that can be implemented if time and resources allow, and are marked Could in the brief.
4. Preserve all existing User Story IDs, titles, descriptions, and Given / When / Then acceptance criteria.
5. Do not create new User Stories, remove existing ones, or rewrite their content.
6. If a User Story maps to multiple Functional Requirements with different priorities, carefully evaluate the scope of the story. Do not assign a lower priority if it includes an essential Must requirement. Explain any priority decision that needs clarification.
7. Add a Priority: Must / Should / Could field to every User Story.
8. Add the related Functional Requirement IDs beside each User Story.
9. Do not invent priorities or requirements that are not supported by the official brief.
10. If a mapping or priority is ambiguous, mark it as **[Clarification Required]** and explain why instead of making an unsupported assumption.

**Expected Output:**

- All 32 User Stories, each with its assigned priority.
- Related Functional Requirement IDs for every story.
- A short explanation for any priority that requires clarification.
- A final priority summary showing the number of Must, Should, and Could stories.

Do not add unnecessary completion checklists or generic conclusions. Focus on accurately assigning and documenting the priorities.

---

### P6 – Requirements: Ambiguities and Clarification Questions (Habiba)

Review the PayLink project requirements and identify all ambiguities, missing details, unclear business rules, and unresolved decisions.

**Instructions**

1. Use the official PayLink Student Brief as the primary and only source of truth for identifying what is explicitly specified.
2. Review all available project requirements, including:
   - Functional Requirements (FR-1 to FR-28).
   - Non-Functional Requirements.
   - All 32 User Stories (US-01 to US-32).
   - Their Given / When / Then acceptance criteria.
   - Related business rules and payment lifecycle definitions.
3. Identify every point that is unclear, incomplete, open to multiple interpretations, or not sufficiently defined.
4. Focus on ambiguities that could affect system behavior, implementation, testing, security, financial correctness, or user experience.
5. Do not invent requirements, business rules, or decisions that are not stated in the official brief.
6. Do not treat an explicitly defined requirement as an ambiguity.
7. Check for inconsistencies between the Student Brief, Functional Requirements, User Stories, and Acceptance Criteria.
8. Include questions about missing details even if they appear in only one User Story or requirement.
9. Avoid duplicate questions. If multiple stories share the same ambiguity, combine them into one clear question and reference all related IDs.
10. Do not resolve ambiguities yourself. Present them as questions that the project team or stakeholder must discuss and answer.

**Areas to Review Carefully**

Pay special attention to:

- Customer registration and identity verification.
- Wallet top-ups and payment methods.
- Wallet balance, held funds, and ledger entries.
- Bill inquiry and required customer information.
- Payment fees, promotions, and fee calculation.
- Single-payment limits and daily transaction limits.
- Payment lifecycle and allowed state transitions.
- Unknown payments, retries, timeouts, and reconciliation.
- Duplicate payment requests and idempotency keys.
- TopUpNet asynchronous callbacks and duplicate callbacks.
- Refund requests and refund approval.
- Agent permissions, assisted payments, and commission.
- Velocity rules and account blocking.
- Customer notifications and notification retry behavior.
- Support employee permissions and payment history.
- Audit logging and administrative actions.
- Biller integration protocols and optional NetCo batch processing.
- Configuration changes and reporting.

**Expected Output**

Create a section titled **Open Clarification Questions**.

For every ambiguity, use this format:

```
Q-01: [Short question title]
- Related Requirement(s): FR IDs and/or US IDs.
- Ambiguity: Explain exactly what is unclear or missing.
- Question: Write one specific question that the stakeholder or team needs to answer.
- Impact: Briefly explain why this decision matters to implementation or testing.
```

Number questions sequentially (Q-01, Q-02, etc.).

**Final Validation**

Before finishing:

- Verify that every question is supported by an actual ambiguity in the supplied project documents.
- Ensure that no question asks about something already clearly defined in the Student Brief.
- Ensure that all important ambiguities are covered.
- Remove repetitive or unnecessary questions.
- Keep unresolved questions separate from decisions already made.

Do not rewrite the User Stories or Acceptance Criteria.
Do not assign new priorities.
Do not invent answers or assumptions.
Do not add generic completion checklists or unnecessary conclusions.

The final output must be a clear, professional, submission-ready list of clarification questions suitable for inclusion in requirements.md.

---

### P7 – Requirements: Decisions Made to Resolve Ambiguities (Habiba)

Review the existing Open Clarification Questions in my PayLink project and document the decisions made to resolve them.

**1. Sources of Truth**

Use the following sources:

- The official PayLink Student Brief as the source of defined project requirements and business rules.
- The existing Functional Requirements (FR-1 to FR-28).
- The 32 existing User Stories (US-01 to US-32) and their acceptance criteria.
- The team's confirmed answers and decisions provided in the project documents or conversation.

**2. Instructions**

1. Review every clarification question and identify whether a decision has actually been made.
2. Document only decisions that are explicitly confirmed by the team or stakeholders.
3. Do not invent answers, assumptions, or business rules.
4. Do not treat an unanswered question as a confirmed decision.
5. If a question remains unresolved, mark it as **[Pending Decision]**.
6. If the team has made an assumption rather than receiving stakeholder confirmation, clearly label it **[Team Assumption]**.
7. If a decision is already explicitly defined in the official Student Brief, reference the relevant requirement instead of presenting it as a newly made team decision.
8. Ensure decisions do not contradict the official Student Brief or existing Functional Requirements.
9. If a decision requires updating a User Story or Acceptance Criterion, identify the affected US ID and explain the required change. Do not modify the original story without authorization.
10. Preserve all existing User Story IDs, titles, priorities, and requirement mappings.

**3. Required Output Format**

Create a section titled **Decisions Made to Resolve Ambiguities**.

Document each item using this format:

```
D-01: [Decision Title]
- Related Question: Q-01
- Related Requirements: Relevant FR and US IDs.
- Decision: Clearly state the agreed resolution.
- Rationale: Explain why this decision was selected.
- Decision Status: Confirmed / Team Assumption / Pending Decision.
- Impact: Mention any affected User Stories, Acceptance Criteria, business rules, or system behavior.
```

Number decisions sequentially (D-01, D-02, etc.).

**4. Handling Unresolved Questions**

For every question without a confirmed answer:

- Keep it in the document.
- Mark it as **[Pending Decision]**.
- Explain what information is still needed.
- Do not provide a guessed resolution.

**5. Final Consistency Review**

Verify that:

- Every documented decision is traceable to a clarification question or an explicitly defined requirement.
- No decision contradicts the Student Brief.
- Confirmed decisions are clearly distinguished from team assumptions.
- Pending questions are not presented as resolved.
- All affected User Stories and Acceptance Criteria are identified.
- No unsupported business rules have been introduced.

Do not create new User Stories.
Do not rewrite the Problem Summary or Stakeholder Analysis.
Do not assign or change priorities.
Do not invent stakeholder approvals.

The result must be a professional, traceable, submission-ready section suitable for inclusion in requirements.md.

---

## Prompts That Were Wrong and Then Fixed

### Example 1 – `billReference` attribute (P8, Hussien)

**Initial Prompt:**

Review the `Payment` class in my PayLink domain class diagram and explain whether its attributes are appropriate.

**First AI Answer (Incorrect):**

The AI interpreted `billReference` as a reference to another entity and suggested representing it as an association with a separate `Bill` class.

**What Was Wrong:**

In my design, `billReference` is simply an attribute of `Payment`. It stores the reference returned by the biller for the specific bill being paid. I did not want to introduce another `Bill` class.

**Improved Prompt:**

Keep `billReference` as an attribute inside the `Payment` class. It represents the bill's reference number returned by the biller during the bill inquiry process. Do not create a separate `Bill` class or an association for this attribute. Keep the existing association between `Payment` and `Service`.

**Final Result:**

The `Payment` class retained `billReference` as an attribute, and its association with `Service` remained unchanged.

**Verdict:** Fixed

---

### Example 2 – `Service` class structure (P9, Hussien)

**Initial Prompt:**

Help me design the PayLink domain class diagram. We have different types of services, such as electricity and water, provided by different billers. Suggest the appropriate class structure and relationships.

**First AI Answer (Incorrect):**

The AI suggested making `Service` an abstract class, with `ElectricityService` and `WaterService` inheriting from it.

**What Was Wrong:**

This was more complicated than the design I wanted. I decided to represent `Service` as one regular class containing common attributes such as `id`, `name`, `isActive`, and `requiredFields`.

**Improved Prompt:**

Revise the design by keeping `Service` as a regular, non-abstract class. Do not create separate subclasses for electricity and water. Different billers can provide different services through their associations with the `Service` class. Keep the rest of the design unchanged.

**Final Result:**

The `Service` class remained a regular class, associated with `Biller` and `Payment`.

**Verdict:** Fixed.

---

### Example 3 – Fraud rules copied an old bug (P14, Hanya)

**Initial Prompt (informal, as used):**

What is the fraud module? Take me step by step through it, then build it with tests first.

**First AI Answer (Incorrect):**

The fraud chain kept the original blocked-account logic: if `blockedUntil` was empty, the block was treated as over and the customer was unblocked at the next payment.

**What Was Wrong:**

Support blocks have no end time, so a customer blocked by support was silently unblocked. We found it while adding the support unblock endpoint (FR-21) and trying it in the running app.

**Improved Prompt:**

Build the fraud checks as a Chain of Responsibility with one rule per class (amount 5–10,000 EGP, blocked account, daily limit, velocity). A block with no end time is a support block and must stay until support lifts it. Write failing tests first for each rule, including a support block, then the code.

**Final Result:**

`blocked-account.rule.ts` treats an empty `blockedUntil` as "blocked by support", with a test for it.

**Verdict:** Fixed

---

### Example 4 – "A new biller is one line" was false (P15, Hanya)

**Initial Prompt (informal, as used):**

Do hard case 8 now.

**First AI Answer (Incorrect):**

The earlier factory carried the comment "A new biller = one new adapter class + one line here. Nothing else changes."

**What Was Wrong:**

When we wrote the test first with a fake biller, it failed: four existing files had to change, including the shared service.

**Improved Prompt:**

Write a failing test that adds a new biller using only a new adapter class and its registration. Then change the design so the test passes without editing Payments or the shared service. Do not claim it works until the test is green.

**Final Result:**

A biller registry; each adapter declares its own account field. `hard-case-8.spec.ts` passes.

**Verdict:** Rejected (the claim) and fixed (the design)

---

### Example 5 – Tests for a teammate's code found security bugs (P13, Hanya)

**Initial Prompt (informal, as used):**

Do tests for Hussein's part.

**First AI Answer:**

Tests for wallets, fees, catalog, auth, customers, notifications and payments.

**What Was Wrong:**

Two tests failed against the existing code, and they were right: `GET /customers` returned the password hash, and refresh tokens were checked with bcrypt, which only reads the first 72 bytes, so old refresh tokens kept working after a new one was issued.

**Improved Prompt:**

Write tests for the existing modules that check behaviour from the brief, including security: no password data in any response, and a refresh token stops working once replaced. If a test fails, show me whether the test or the code is wrong before changing anything.

**Final Result:**

Responses are mapped to a DTO without the password; refresh tokens are hashed with SHA-256 and compared in constant time (commit `a2aa51d`).

**Verdict:** Fixed

---

### Example 6 – Unit tests passed, but real requests failed (P19, Hanya)

**Initial Prompt (informal, as used):**

Now you have discovered that you didn't make a thing. How to make sure that you did everything, and to guarantee this?

**First AI Answer (Incorrect):**

Earlier answers had only unit tests with mocked repositories and called the work done.

**What Was Wrong:**

Unit tests skip request validation and the database. When we added integration tests (real app, real PostgreSQL), two bugs appeared: an amount like `"100.50"` was refused, and the failure SMS gave no reason, although hard case 3 asks for one.

**Improved Prompt:**

Go through the brief line by line and point to the file, test or commit that proves each requirement, or mark it as missing. For the API, add integration tests that call the real endpoints against a real database, including hard cases 1, 3 and 4.

**Final Result:**

A requirements checklist, database migrations and 12 integration tests in the pipeline; both bugs fixed.

**Verdict:** Fixed

---

### Example 7 – Business rules written as constants (P20, Hanya)

**Initial Prompt (informal, as used):**

Fraud module, TDD #3.

**First AI Answer (Incorrect):**

The rules had the limits written in the code (`const MAXIMUM_MINOR = 1_000_000n`, `BLOCK_MS = 10 * 60_000`).

**What Was Wrong:**

The brief (2.6) says business rules must be in configuration, not code. Changing a limit would need a new build.

**Improved Prompt:**

Read every fraud limit from configuration with the brief's values as defaults, validate them at start-up, and add a test that changes a limit and checks that the rule follows.

**Final Result:**

`src/fraud/fraud-limits.ts` reads `FRAUD_*` settings from `.env`; two new tests.

**Verdict:** Fixed
