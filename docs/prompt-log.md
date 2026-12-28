# PayLink – AI Prompt Log

All prompts were run in **ChatGPT**. Full prompt text for each entry is given in the section "Full Prompts" below the table.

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
