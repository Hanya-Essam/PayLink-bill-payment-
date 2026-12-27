# 1. Problem Summary

PayLink is a digital bill-payment and wallet platform operating in Egypt, designed to enable customers to pay essential utility bills, including electricity, water, mobile top-ups, and internet services, using funds stored in their digital wallets. Customers can access the service through a mobile application or PayLink agents operating through dedicated terminals. The system acts as an intermediary between customers and billers, facilitating payments while generating revenue through service fees and agent commissions.

The main problem PayLink addresses is the complexity and risk associated with processing financial transactions across multiple billers while maintaining accurate customer wallet balances and payment records. Since the platform manages customers' money, incorrect charges, duplicate payment requests, insufficient balance handling, and transactions that fail or receive delayed confirmations can result in financial losses and reduced customer trust. Furthermore, different billers use different communication protocols and payment processes, making integration and transaction management challenging. PayLink must also ensure that every financial movement is accurately recorded and that discrepancies between its internal records and biller settlement reports can be identified.

The proposed PayLink backend system addresses these challenges by providing centralized management of customer accounts, digital wallets, bill payments, and financial records. It ensures that funds are reserved before a payment is submitted, prevents duplicate charges through unique payment request identification, and manages transactions through defined states to handle successful, rejected, failed, and uncertain payments appropriately. It also supports different biller communication methods, including synchronous requests, asynchronous confirmations, and batch-based processing. In addition, the system maintains a financial ledger, tracks transaction activities, handles refunds when failures are confirmed, and performs reconciliation against biller settlement files to identify discrepancies. Appropriate verification, payment limits, and fraud checks further help protect customer accounts and transactions.

The overall business goal is to provide a reliable, accurate, and extensible payment platform that simplifies bill payments for customers while ensuring financial accountability for PayLink and its biller partners. The system should maintain customer confidence, reduce transaction errors and financial discrepancies, support the addition of new billers without affecting existing integrations, and remain capable of handling high transaction volumes, particularly during peak payment periods.


# 2. Stakeholders
The following stakeholder analysis identifies the individuals, organizations, and external parties that interact with PayLink or are affected by its business operations. It distinguishes between stakeholders explicitly identified in the official project brief and those inferred from the responsibilities and workflows described in it.


### ST-01: Customers
- Type: External
- Role and Responsibilities: Individuals who use PayLink to pay electricity, water, mobile, and internet bills through the mobile application or an agent. They manage their digital wallets and initiate bill-payment transactions.
- Interests and Expectations: Secure wallet management, accurate balances, convenient bill payments, transparent fees, correct transaction processing, timely confirmations, and refunds when payments fail.
### ST-02: PayLink Agents
- Type: External
- Role and Responsibilities: Agents operating small shops equipped with PayLink terminals. They perform bill payments on behalf of customers and receive commissions for successfully completed transactions.
- Interests and Expectations: Reliable payment processing, accurate commission calculations, timely commission credits, clear transaction results, and minimal transaction failures.
### ST-03: Biller Organizations
- Type: External
- Role and Responsibilities: Utility and service-provider companies that issue bills and receive payments through PayLink. They provide bill inquiries, process payment requests, confirm transactions, and supply settlement information. Examples include ElectroCo, AquaCo, TopUpNet, and NetCo.
- Interests and Expectations: Receiving accurate payments, reliable communication with PayLink, correct transaction information, consistent settlement records, and dependable integration with the platform.
### ST-04: PayLink Management
- Type: Internal
- Role and Responsibilities: Oversees PayLink's business operations and defines the business expectations for the backend system, including financial correctness, extensibility, and the ability to handle high transaction volumes.
- Interests and Expectations: Protecting company revenue and reputation, maintaining customer trust, reducing financial risks, supporting business growth, and ensuring operational reliability.
### ST-05: System Administrators (PayLink Admins)
- Type: Internal
- Role and Responsibilities: Manage billers and their services, and configure payment fees and limits.
- Interests and Expectations: Accurate system configuration, controlled administrative access, flexibility to update business rules without redeployment, and traceability of administrative activities.
### ST-06: Customer Support Employees
- Type: Internal
- Role and Responsibilities: Assist with payment-related issues by searching for transactions using their references, reviewing payment histories, and blocking or unblocking customer accounts when necessary. They also review reconciliation discrepancies.
- Interests and Expectations: Access to complete and accurate transaction histories, clear payment statuses, reliable investigation information, and the ability to resolve customer complaints efficiently.
### ST-07: SMS Service Provider
- Type: External
- Role and Responsibilities: Provides the external messaging service used to deliver SMS notifications to customers regarding successful and failed payments. Its availability affects notification delivery.
- Interests and Expectations: Reliable integration, successful message delivery, and appropriate handling of temporary service outages and failed notification attempts.
### ST-08: Regulatory Authorities (Inferred)
- Type: External
- Role and Responsibilities: External authorities responsible for overseeing applicable financial and payment-service activities. They may be concerned when customer funds are incorrectly handled or transaction records are inaccurate.
- Interests and Expectations: Financial accountability, accurate transaction records, traceability of money movements, and compliance with applicable regulatory obligations.
### ST-09: Finance and Reconciliation Personnel (Inferred)
- Type: Internal
- Role and Responsibilities: Personnel responsible for reviewing financial records, settlement differences, service-fee income, and agent commissions. Their responsibilities are implied by the financial reconciliation and reporting activities described in the brief.
- Interests and Expectations: Accurate financial records, transparent transaction histories, correct fee and commission calculations, and reliable identification of discrepancies between PayLink and biller records.

## 2.1 Main Stakeholder Groups
1. Primary Business Stakeholders
- Customers
- PayLink Agents
- Biller Organizations
2. Internal Operational Stakeholders
- PayLink Management
- System Administrators
- Customer Support Employees
- Finance and Reconciliation Personnel (Inferred)
3. External Oversight and Service Stakeholders
- SMS Service Provider
- Regulatory Authorities (Inferred)


## 2.2 Assumptions and Uncertainties
1. Regulatory Authorities: The brief mentions potential regulatory consequences but does not identify specific authorities or regulatory requirements.
2. Finance and Reconciliation Personnel: Their responsibilities are implied by financial reconciliation and reporting activities, but their organizational role is not explicitly defined.
3. PayLink Agents: The brief describes agents operating small shops but does not clarify whether they are independent partners or PayLink employees.
4. Notification Providers: The brief explicitly mentions an SMS provider, but does not clarify whether email and push notifications use external providers or internal services.
5. Management Access: The brief establishes management's business expectations but does not specify whether management directly accesses system reports or dashboards.



# 3. User Stories and Acceptance Criteria


## 3.1 Priority Assignment and FR Mapping

### Priority Mapping Rules

- **Must FR → Must User Story**
- **Should FR → Should User Story**
- **Could FR → Could User Story**
- When a story maps to multiple FRs, its priority is based on the core behavior represented by the story. Any dependency on a lower-priority FR is identified separately.

## 3.2 Detailed User Stories and Acceptance Criteria

## US-01 – Customer Registration

**User Story:**  
As a customer, I want to register an account, so that I can use PayLink services.

**Priority:** Must

**Related Functional Requirement(s):** FR-1

**Acceptance Criteria:**

**Scenario 1: Successful customer registration**
- **Given:** A person is not registered in PayLink.
- **When:** They submit the required registration information.
- **Then:** The system creates a customer account and assigns it the basic verification level.

**Scenario 2: Registration with missing information**
- **Given:** A person is submitting a registration request.
- **When:** Required registration information is missing.
- **Then:** The system must not create an incomplete account.
- **[Clarification Required]:** The brief does not specify the required registration fields or validation rules.

**Scenario 3: Registration using an existing account identifier**
- **Given:** An account already exists with the submitted unique identifier.
- **When:** Another registration request is submitted using that identifier.
- **Then:** The system must not create a duplicate account.
- **[Clarification Required]:** The brief does not define which identifier is unique or the exact duplicate-registration response.

---

## US-02 – Customer Verification Upgrade

**User Story:**  
As a customer, I want to upgrade my account to verified, so that I can benefit from higher payment limits.

**Priority:** Should

**Related Functional Requirement(s):** FR-2

**Acceptance Criteria:**

**Scenario 1: Successful verification upgrade**
- **Given:** A customer has a basic verification level.
- **When:** The customer's verification upgrade is successfully completed.
- **Then:** The system updates the account's verification level to verified.

**Scenario 2: Verified account daily limit**
- **Given:** A customer's account has the verified level.
- **When:** The system checks the customer's daily payment limit.
- **Then:** The applicable daily limit is 30,000 EGP.

**Scenario 3: Basic account daily limit**
- **Given:** A customer's account has the basic level.
- **When:** The system checks the customer's daily payment limit.
- **Then:** The applicable daily limit remains 5,000 EGP.

**Scenario 4: Unsuccessful verification**
- **Given:** A customer requests an upgrade.
- **When:** The verification process does not successfully complete.
- **Then:** The account must not be treated as verified.
- **[Clarification Required]:** The brief does not specify verification documents, approval procedures, rejection reasons, or who performs verification.

---

## US-03 – View Wallet Balance and Transaction History

**User Story:**  
As a customer, I want to view my wallet balance and transaction history, so that I can monitor my money and previous transactions.

**Priority:** Must

**Related Functional Requirement(s):** FR-3, FR-5

**Acceptance Criteria:**

**Scenario 1: View wallet balances**
- **Given:** A customer has a PayLink wallet.
- **When:** The customer requests their wallet information.
- **Then:** The system displays the available balance and held balance separately.

**Scenario 2: View transaction history**
- **Given:** A customer has previous wallet transactions.
- **When:** The customer requests their transaction history.
- **Then:** The system displays the customer's recorded transaction history.

**Scenario 3: Customer with no previous transactions**
- **Given:** A customer has no recorded transactions.
- **When:** The customer requests their transaction history.
- **Then:** The system returns an empty transaction history rather than displaying another customer's records.

**Scenario 4: Balance consistency**
- **Given:** A customer's wallet has recorded ledger entries.
- **When:** The wallet balance is retrieved.
- **Then:** The available and held balances are computed from the ledger entries and are not independently overwritten.

---

## US-04 – Wallet Top-Up

**User Story:**  
As a customer, I want to top up my wallet using a simulated card or agent cash, so that I can add funds and make payments.

**Priority:** Must

**Related Functional Requirement(s):** FR-4, FR-5

**Acceptance Criteria:**

**Scenario 1: Successful simulated-card top-up**
- **Given:** A customer has a PayLink wallet.
- **When:** A simulated-card top-up is successfully processed.
- **Then:** The system records the wallet credit and creates a corresponding ledger entry.

**Scenario 2: Successful agent-cash top-up**
- **Given:** A customer wants to add cash through an agent.
- **When:** The agent-cash top-up is successfully processed.
- **Then:** The system credits the customer's wallet and records the money movement in the ledger.

**Scenario 3: Failed top-up**
- **Given:** A customer initiates a top-up.
- **When:** The top-up does not successfully complete.
- **Then:** The system must not credit the wallet as though the top-up succeeded.

**Scenario 4: Balance calculation after top-up**
- **Given:** A top-up has successfully created a ledger entry.
- **When:** The customer views the wallet balance.
- **Then:** The wallet balance reflects the recorded ledger movement.

**[Clarification Required]:** The brief does not define simulated-card failure codes, top-up limits, cash-handling confirmation, or the exact authorization process for an agent-cash top-up.

---

## US-05 – Browse Billers and Services

**User Story:**  
As a customer, I want to browse available billers and services, so that I can select the service I need to pay for.

**Priority:** Must

**Related Functional Requirement(s):** FR-7

**Acceptance Criteria:**

**Scenario 1: View available billers**
- **Given:** The system contains configured billers.
- **When:** A customer requests the biller catalog.
- **Then:** The system displays the available billers and their services.

**Scenario 2: View required input fields**
- **Given:** A customer selects a biller or service.
- **When:** The customer views its details.
- **Then:** The system displays the input fields required for that service, such as a meter number or phone number where applicable.

**Scenario 3: Disabled biller or service**
- **Given:** A biller or service has been disabled by an administrator.
- **When:** A customer browses the available catalog.
- **Then:** The disabled biller or service is not presented as available for payment.

**[Clarification Required]:** The brief identifies active/disabled catalog configuration but does not specify whether disabled entries should be hidden entirely or displayed with an unavailable status.

---

## US-06 – Bill Inquiry

**User Story:**  
As a customer, I want to run a bill inquiry, so that I can know the amount due before making a payment.

**Priority:** Must

**Related Functional Requirement(s):** FR-8

**Acceptance Criteria:**

**Scenario 1: Successful bill inquiry**
- **Given:** A customer selects a supported biller and provides the required inquiry information.
- **When:** The customer submits the inquiry.
- **Then:** The system requests the bill information from the relevant biller and displays the returned amount due.

**Scenario 2: Invalid inquiry information**
- **Given:** A customer submits inquiry information that is rejected by the biller.
- **When:** The biller returns an error.
- **Then:** The system does not present the inquiry as successful.

**Scenario 3: Biller does not respond**
- **Given:** A customer submits an inquiry to a live biller.
- **When:** The inquiry does not receive a response.
- **Then:** The system must not display an unconfirmed bill amount as a successful inquiry result.

**Scenario 4: NetCo inquiry**
- **Given:** A customer selects NetCo.
- **When:** The customer attempts to run a live bill inquiry.
- **Then:** The system must account for the fact that NetCo does not support live inquiry.
- **[Clarification Required]:** The brief does not define the customer-facing flow for obtaining or paying a NetCo bill without a live inquiry.

---

## US-07 – View Payment Amount and Fees

**User Story:**  
As a customer, I want to see the bill amount, service fee, and total amount before paying, so that I understand the full cost of the transaction.

**Priority:** Must

**Related Functional Requirement(s):** FR-8, FR-16

**Acceptance Criteria:**

**Scenario 1: Display payment breakdown**
- **Given:** A customer has a successful bill inquiry.
- **When:** The system prepares the payment summary.
- **Then:** It displays the bill amount, applicable service fee, and total amount payable.

**Scenario 2: Electricity or water fee**
- **Given:** The customer is paying an electricity or water bill.
- **When:** The system calculates the service fee.
- **Then:** The fee is 2.50 EGP.

**Scenario 3: Mobile top-up fee**
- **Given:** The customer is making a mobile top-up.
- **When:** The system calculates the service fee.
- **Then:** The fee is 1.5% of the top-up amount, with a minimum fee of 1 EGP.

**Scenario 4: Internet fee**
- **Given:** The customer is paying an internet bill.
- **When:** The system calculates the service fee.
- **Then:** The fee is 2 EGP for amounts up to and including 200 EGP, and 4 EGP for amounts above 200 EGP.

**Scenario 5: Active promotion**
- **Given:** A promotion is active for the selected biller and the payment date falls within its configured period.
- **When:** The system calculates the service fee.
- **Then:** The service fee for that biller is 0 EGP during the promotion period.

**Scenario 6: Exact monetary calculation**
- **Given:** The system calculates the fee and total amount.
- **When:** It performs monetary calculations.
- **Then:** It uses exact decimal types rather than floating-point arithmetic.

---

## US-08 – Pay Bill Using Wallet

**User Story:**  
As a customer, I want to pay a bill using my wallet, so that I can complete bill payments through PayLink.

**Priority:** Must

**Related Functional Requirement(s):** FR-9, FR-11, FR-12, FR-18

**Acceptance Criteria:**

**Scenario 1: Successful wallet payment**
- **Given:** A customer has a valid bill inquiry, sufficient wallet funds, and passes the applicable checks.
- **When:** The customer confirms the payment.
- **Then:** The system initiates the payment and follows the defined payment lifecycle.

**Scenario 2: Insufficient wallet balance**
- **Given:** The customer's available balance is less than the total payment amount.
- **When:** The customer attempts to pay.
- **Then:** The payment is rejected and the wallet is not charged.

**Scenario 3: Successful biller confirmation**
- **Given:** The payment has been sent to the biller.
- **When:** The biller confirms that the payment was received.
- **Then:** The payment transitions to Completed.

**Scenario 4: Biller refusal**
- **Given:** The payment has been sent to the biller.
- **When:** The biller refuses the payment.
- **Then:** The payment transitions to Failed and the held funds are released according to the payment lifecycle.

**Scenario 5: Payment below the minimum**
- **Given:** The requested payment amount is below 5 EGP.
- **When:** The customer attempts to pay.
- **Then:** The payment is rejected.

**Scenario 6: Payment above the maximum**
- **Given:** The requested payment amount is above 10,000 EGP.
- **When:** The customer attempts to pay.
- **Then:** The payment is rejected with a clear reason.

**Scenario 7: Daily limit exceeded**
- **Given:** The payment would cause the customer to exceed their applicable daily limit.
- **When:** The customer attempts to pay.
- **Then:** The payment is rejected with a clear reason.

---

## US-09 – Prevent Duplicate Payments Using Idempotency Key

**User Story:**  
As a customer, I want repeated payment requests with the same idempotency key to return the original result, so that network retries do not charge me more than once.

**Priority:** Must

**Related Functional Requirement(s):** FR-10

**Acceptance Criteria:**

**Scenario 1: First request**
- **Given:** A customer submits a payment request with an idempotency key that has not been used for that request.
- **When:** The system processes the request.
- **Then:** The system processes it as the original payment request and records its result.

**Scenario 2: Repeated request with the same key**
- **Given:** A payment request has already been submitted using a particular idempotency key.
- **When:** The same request is submitted again using the same key.
- **Then:** The system returns the original result instead of creating another payment.

**Scenario 3: Duplicate request after successful payment**
- **Given:** A payment request has already completed successfully.
- **When:** The customer resubmits the same request with the same idempotency key.
- **Then:** The system does not create another charge or payment.

**Scenario 4: Duplicate request while original payment is unresolved**
- **Given:** The original request has an unresolved payment result.
- **When:** The same request is submitted again with the same idempotency key.
- **Then:** The system must not create a second payment.
- **[Clarification Required]:** The brief requires returning the original result but does not specify the exact response representation while the original request is still processing.

---

## US-10 – Reserve Funds Before Biller Processing

**User Story:**  
As a customer, I want the required payment amount to be held in my wallet before the biller is called, so that the system prevents spending the same funds on multiple transactions.

**Priority:** Must

**Related Functional Requirement(s):** FR-5, FR-11, FR-12

**Acceptance Criteria:**

**Scenario 1: Hold funds before biller request**
- **Given:** A customer has sufficient available funds and passes the required checks.
- **When:** The payment is initiated.
- **Then:** The system moves the required amount from available balance to held balance before calling the biller.

**Scenario 2: Insufficient funds**
- **Given:** The customer does not have enough available funds.
- **When:** The payment is initiated.
- **Then:** The payment is rejected and no funds are held.

**Scenario 3: Payment completes**
- **Given:** Funds have been held for a payment.
- **When:** The biller confirms the payment.
- **Then:** The hold is converted into the final payment outcome according to the ledger and payment lifecycle.

**Scenario 4: Payment fails**
- **Given:** Funds have been held for a payment.
- **When:** The biller refuses the payment.
- **Then:** The payment becomes Failed and the hold is released to the wallet.

**Scenario 5: Ledger recording**
- **Given:** Funds are moved between available and held balances.
- **When:** The hold is created or released.
- **Then:** The system records the money movement in the ledger.

---

## US-11 – Track Payment Status

**User Story:**  
As a customer, I want to track my payment status, so that I know whether my bill payment is completed, failed, or still processing.

**Priority:** Must

**Related Functional Requirement(s):** FR-11

**Acceptance Criteria:**

**Scenario 1: Payment completed**
- **Given:** A biller confirms a payment.
- **When:** The customer checks its status.
- **Then:** The system displays Completed.

**Scenario 2: Payment rejected**
- **Given:** A payment fails the fraud checks or has insufficient funds.
- **When:** The customer checks its status.
- **Then:** The system displays Rejected.

**Scenario 3: Payment failed by biller**
- **Given:** A biller refuses a payment.
- **When:** The customer checks its status.
- **Then:** The system displays Failed.

**Scenario 4: Payment times out**
- **Given:** A payment has been sent to a live biller.
- **When:** No response is received within the 10-second timeout.
- **Then:** The payment transitions to Unknown.

**Scenario 5: Unknown payment later confirmed**
- **Given:** A payment is in Unknown.
- **When:** A later callback, retry, or settlement result confirms payment.
- **Then:** The payment transitions to Completed.

**Scenario 6: Unknown payment later confirmed as unsuccessful**
- **Given:** A payment is in Unknown.
- **When:** The biller later refuses it or reconciliation establishes that it was not received.
- **Then:** The payment transitions to Failed.

**Scenario 7: Final states**
- **Given:** A payment is Completed, Rejected, or Refunded.
- **When:** Another lifecycle event is received.
- **Then:** The system does not perform an additional transition from that final state.

---

## US-12 – Handle Pending/Unknown Payments with Held Funds

**User Story:**  
As a customer, I want an unresolved payment to remain in an Unknown status with its funds held, so that my money is not returned before the biller's result is known.

**Priority:** Must

**Related Functional Requirement(s):** FR-11, FR-12, FR-13

**Acceptance Criteria:**

**Scenario 1: Live biller timeout**
- **Given:** A payment has been sent to a live biller and its funds are held.
- **When:** The biller does not respond within 10 seconds.
- **Then:** The payment becomes Unknown and the funds remain held.

**Scenario 2: Customer informed of processing**
- **Given:** A payment becomes Unknown because of a timeout.
- **When:** The system updates the payment status.
- **Then:** The customer is informed that the payment is still being processed.

**Scenario 3: Retry after one minute**
- **Given:** A payment is Unknown.
- **When:** One minute has elapsed after the timeout.
- **Then:** The system re-queries the biller according to the retry rules.

**Scenario 4: Subsequent retries**
- **Given:** The payment remains Unknown after the first retry.
- **When:** The scheduled five-minute and fifteen-minute retry points are reached.
- **Then:** The system performs the remaining permitted re-queries, up to three retries in total.

**Scenario 5: Retries exhausted**
- **Given:** The payment remains Unknown after the permitted retries.
- **When:** No conclusive biller response is available.
- **Then:** The payment waits for reconciliation and its funds are not automatically refunded.

**Scenario 6: Late confirmation**
- **Given:** A payment is Unknown.
- **When:** A later biller confirmation is received.
- **Then:** The payment transitions to Completed.

---

## US-13 – Release Held Funds for Confirmed Failed Payments

**User Story:**  
As a customer, I want held funds to be released when a payment is confirmed as failed, so that I regain access to my money.

**Priority:** Must

**Related Functional Requirement(s):** FR-11, FR-12

**Acceptance Criteria:**

**Scenario 1: Biller refuses payment**
- **Given:** A payment is in SentToBiller.
- **When:** The biller refuses the payment.
- **Then:** The payment transitions to Failed, the held funds are released, and the payment transitions to Refunded.

**Scenario 2: Unknown payment confirmed as unsuccessful**
- **Given:** A payment is in Unknown.
- **When:** A later biller response or reconciliation confirms that the biller did not receive the payment.
- **Then:** The payment transitions to Failed, the hold is released, and the payment transitions to Refunded.

**Scenario 3: Release reflected in wallet**
- **Given:** A payment has failed and its hold has been released.
- **When:** The customer views their wallet.
- **Then:** The released amount is reflected in the available balance and the ledger records the movement.

**Scenario 4: Unknown payment without confirmation**
- **Given:** A payment remains Unknown.
- **When:** No conclusive evidence establishes that the biller did not receive it.
- **Then:** The system does not automatically release the held funds.

---

## US-14 – Request Refund for Completed Payment

**User Story:**  
As a customer, I want to request a refund for a completed payment, so that support can review and approve the refund when appropriate.

**Priority:** Could

**Related Functional Requirement(s):** FR-27

**Acceptance Criteria:**

**Scenario 1: Customer requests a refund**
- **Given:** A customer has a Completed payment.
- **When:** The customer submits a refund request for that payment.
- **Then:** The system records the refund request for support review.

**Scenario 2: Support approves refund**
- **Given:** A refund request exists for a Completed payment.
- **When:** Support approves the request.
- **Then:** The system processes the refund according to the approved request.

**Scenario 3: Support does not approve refund**
- **Given:** A refund request exists.
- **When:** Support does not approve it.
- **Then:** The system must not process the refund as an approved refund.

**Scenario 4: Refund request for a non-completed payment**
- **Given:** A payment is not in Completed status.
- **When:** A customer requests a completed-payment refund for it.
- **Then:** The system must not treat the request as a refund of a completed payment.

**Scenario 5: Prevent duplicate refund processing**
- **Given:** A refund has already been processed for a payment.
- **When:** Another refund request is submitted for the same payment.
- **Then:** The system must not refund the same payment twice.

**[Clarification Required]:** FR-27 explicitly describes a customer requesting a refund for a completed payment, with support approval. The brief does not specify refund eligibility conditions, partial refunds, approval roles, approval evidence, or the exact ledger entries required for this refund type.

---

## US-15 – Send SMS and Push Notifications

**User Story:**  
As a customer, I want to receive SMS and push notifications about successful and failed payments, so that I stay informed about my transactions.

**Priority:** Must

**Related Functional Requirement(s):** FR-22

**Acceptance Criteria:**

**Scenario 1: Successful payment notification**
- **Given:** A customer's payment transitions to Completed.
- **When:** The system processes the completion event.
- **Then:** The system sends the customer an SMS and a push notification.

**Scenario 2: Failed payment notification**
- **Given:** A customer's payment transitions to Failed.
- **When:** The system processes the failure event.
- **Then:** The system sends the customer an SMS and a push notification.

**Scenario 3: Notification does not change payment outcome**
- **Given:** A payment has completed successfully.
- **When:** The notification provider is unavailable.
- **Then:** The payment remains Completed regardless of the notification delivery result.

**Scenario 4: Unknown payment**
- **Given:** A payment transitions to Unknown.
- **When:** The customer is informed that it is being processed.
- **Then:** The system communicates the processing status.
- **[Clarification Required]:** The brief requires informing the customer in this hard case but does not explicitly define the required notification channels for Unknown status.

**[Clarification Required]:** The story specifies SMS and push notifications. The brief explicitly requires SMS and push on completion and failure. It also lists email as a supported notification type, but does not define the exact email events or whether email is mandatory for this story.

---

## US-16 – Agent Bill Payment via Terminal

**User Story:**  
As a PayLink agent, I want to pay bills on behalf of customers through the agent terminal, so that customers can use PayLink services without using the mobile application themselves.

**Priority:** Should

**Related Functional Requirement(s):** FR-17

**Acceptance Criteria:**

**Scenario 1: Successful agent payment**
- **Given:** An agent is processing a payment on behalf of a customer.
- **When:** The payment is successfully processed through the agent terminal.
- **Then:** The payment is recorded as an agent-assisted transaction.

**Scenario 2: Agent payment follows payment lifecycle**
- **Given:** An agent initiates a customer payment.
- **When:** The payment is processed.
- **Then:** It follows the same defined payment lifecycle and wallet-funding rules as other bill payments.

**Scenario 3: Agent payment fails**
- **Given:** An agent initiates a payment.
- **When:** The biller refuses the payment.
- **Then:** The payment becomes Failed and the applicable held funds are released.

**Scenario 4: Commission eligibility**
- **Given:** An agent is involved in a payment.
- **When:** The payment reaches Completed.
- **Then:** The system can calculate and credit the agent commission according to the commission rule.

**[Clarification Required]:** The brief does not specify agent login, terminal authentication, agent-customer identity verification, or the exact information required to initiate a terminal payment.

---

## US-17 – Calculate Agent Commission for Successful Transactions

**User Story:**  
As a PayLink agent, I want to receive commission for completed transactions, so that I earn the applicable commission for payments made through my terminal.

**Priority:** Should

**Related Functional Requirement(s):** FR-17

**Acceptance Criteria:**

**Scenario 1: Commission calculation**
- **Given:** A payment was made through an agent terminal and has a service fee.
- **When:** The payment reaches Completed.
- **Then:** The system calculates the agent commission as 40% of the service fee.

**Scenario 2: Commission credited to agent wallet**
- **Given:** An agent-assisted payment has reached Completed.
- **When:** The commission is calculated.
- **Then:** The system credits the commission to the agent's wallet.

**Scenario 3: Payment fails**
- **Given:** An agent-assisted payment does not reach Completed.
- **When:** The payment becomes Failed.
- **Then:** The system does not credit the completion-based commission.

**Scenario 4: Payment remains Unknown**
- **Given:** An agent-assisted payment is in Unknown.
- **When:** The payment has not yet been confirmed as Completed.
- **Then:** The system does not credit the completion-based commission yet.

**Scenario 5: Commission ledger entry**
- **Given:** An agent commission is credited.
- **When:** The agent wallet balance changes.
- **Then:** The system records the money movement in the ledger.

---

## US-18 – Calculate Service Fees by Biller

**User Story:**  
As PayLink, I want to calculate service fees according to the selected biller and service, so that customers are charged the correct fee.

**Priority:** Must

**Related Functional Requirement(s):** FR-16

**Acceptance Criteria:**

**Scenario 1: Electricity fee**
- **Given:** A customer is paying an electricity bill.
- **When:** The service fee is calculated.
- **Then:** The fee is 2.50 EGP.

**Scenario 2: Water fee**
- **Given:** A customer is paying a water bill.
- **When:** The service fee is calculated.
- **Then:** The fee is 2.50 EGP.

**Scenario 3: Mobile top-up percentage fee**
- **Given:** A customer is making a mobile top-up.
- **When:** The service fee is calculated.
- **Then:** The fee is 1.5% of the top-up amount, subject to the 1 EGP minimum.

**Scenario 4: Internet fee at the threshold**
- **Given:** A customer is paying an internet bill of exactly 200 EGP.
- **When:** The service fee is calculated.
- **Then:** The fee is 2 EGP.

**Scenario 5: Internet fee above the threshold**
- **Given:** A customer is paying an internet bill above 200 EGP.
- **When:** The service fee is calculated.
- **Then:** The fee is 4 EGP.

**Scenario 6: Exact monetary arithmetic**
- **Given:** The system calculates a service fee.
- **When:** It performs the calculation.
- **Then:** It uses exact decimal types and does not use floating-point arithmetic for money.

---

## US-19 – Apply Promotional Fee Exemptions During Valid Period

**User Story:**  
As PayLink, I want to apply promotional fee exemptions for a selected biller during a configured period, so that customers receive the promotional fee.

**Priority:** Must

**Related Functional Requirement(s):** FR-16

**Acceptance Criteria:**

**Scenario 1: Promotion is active**
- **Given:** A promotion is configured for a selected biller and the current date is within its start and end dates.
- **When:** A customer makes an eligible payment to that biller.
- **Then:** The service fee is 0 EGP.

**Scenario 2: Promotion has not started**
- **Given:** A promotion has a configured future start date.
- **When:** A payment occurs before that start date.
- **Then:** The promotion is not applied.

**Scenario 3: Promotion has ended**
- **Given:** A promotion has passed its configured end date.
- **When:** A customer makes a payment to the selected biller.
- **Then:** The normal service fee is applied.

**Scenario 4: Different biller**
- **Given:** A promotion is configured for one chosen biller.
- **When:** A customer pays a different biller.
- **Then:** The promotion is not applied to that different biller.

**Scenario 5: Promotion configuration**
- **Given:** An administrator configures a promotion.
- **When:** The system saves the promotion configuration.
- **Then:** The selected biller and promotion start and end dates are used when evaluating eligibility.

**[Clarification Required]:** The brief does not specify whether the start and end dates are inclusive, or how overlapping promotions are handled.

---

## US-20 – Enforce Single-Payment and Daily Limits

**User Story:**  
As PayLink, I want to enforce single-payment and daily limits according to the customer's verification level, so that payments comply with the configured business rules.

**Priority:** Must

**Related Functional Requirement(s):** FR-18; FR-2 is related to the verified-level upgrade.

**Acceptance Criteria:**

**Scenario 1: Payment at the minimum amount**
- **Given:** A customer attempts to pay 5 EGP.
- **When:** The system checks the single-payment minimum.
- **Then:** The amount satisfies the minimum limit.

**Scenario 2: Payment below the minimum**
- **Given:** A customer attempts to pay less than 5 EGP.
- **When:** The system validates the payment amount.
- **Then:** The payment is rejected with a clear reason.

**Scenario 3: Payment at the maximum amount**
- **Given:** A customer attempts to pay 10,000 EGP.
- **When:** The system checks the single-payment maximum.
- **Then:** The amount satisfies the maximum limit.

**Scenario 4: Payment above the maximum**
- **Given:** A customer attempts to pay more than 10,000 EGP.
- **When:** The system validates the payment amount.
- **Then:** The payment is rejected with a clear reason.

**Scenario 5: Basic daily limit**
- **Given:** A customer has basic verification.
- **When:** The system checks the customer's daily payment total.
- **Then:** The applicable daily limit is 5,000 EGP.

**Scenario 6: Verified daily limit**
- **Given:** A customer has verified status.
- **When:** The system checks the customer's daily payment total.
- **Then:** The applicable daily limit is 30,000 EGP.

**Scenario 7: Daily limit exceeded**
- **Given:** A payment would cause the customer to exceed their applicable daily limit.
- **When:** The customer attempts the payment.
- **Then:** The system rejects the payment and provides a clear reason.

**Priority decision:** The central behavior—rejecting payments above single-payment or daily limits—is FR-18 (Must). The verified status that determines the higher daily limit is supported by FR-2 (Should). This story remains Must because the mandatory limit-enforcement behavior cannot be omitted; the verification-upgrade feature itself remains Should.

**[Clarification Required]:** The brief does not specify whether the daily total includes only Completed payments or also payments in other lifecycle states.

---

## US-21 – Detect Excessive Payment Velocity and Temporarily Block Accounts

**User Story:**  
As PayLink, I want to detect more than five payments within 60 seconds from one account and block that account for 10 minutes, so that suspicious payment activity is restricted.

**Priority:** Should

**Related Functional Requirement(s):** FR-19

**Acceptance Criteria:**

**Scenario 1: Five payments within 60 seconds**
- **Given:** An account makes five payments within a 60-second period.
- **When:** The system evaluates the account's payment velocity.
- **Then:** The account has not exceeded the stated threshold of more than five payments.

**Scenario 2: More than five payments within 60 seconds**
- **Given:** An account makes more than five payments within 60 seconds.
- **When:** The system evaluates the account's payment velocity.
- **Then:** The system blocks the account for 10 minutes.

**Scenario 3: Payment attempt during the block**
- **Given:** An account is blocked under the velocity rule.
- **When:** The account attempts another payment during the 10-minute block period.
- **Then:** The system prevents the blocked account from proceeding with the payment.

**Scenario 4: Block period expires**
- **Given:** An account has been blocked for 10 minutes under the velocity rule.
- **When:** The 10-minute period has elapsed.
- **Then:** The temporary velocity block has expired.

**[Clarification Required]:** The brief does not define whether the 60-second window is rolling or fixed, whether the triggering payment is included in the count, or whether the account is automatically unblocked at exactly 10 minutes.

---

## US-22 – Support Employee Block and Unblock Accounts

**User Story:**  
As an authorized support employee, I want to block and unblock customer accounts, so that account access can be controlled when necessary.

**Priority:** Should

**Related Functional Requirement(s):** FR-21

**Acceptance Criteria:**

**Scenario 1: Block an account**
- **Given:** An authorized support employee has selected a customer account.
- **When:** The employee performs the block action.
- **Then:** The system marks the account as blocked.

**Scenario 2: Unblock an account**
- **Given:** A customer account is blocked.
- **When:** An authorized support employee performs the unblock action.
- **Then:** The system removes the applicable account block.

**Scenario 3: Payment attempt from a blocked account**
- **Given:** A customer account is blocked.
- **When:** The customer attempts to initiate a payment.
- **Then:** The system prevents the blocked account from proceeding.

**Scenario 4: Record administrative action**
- **Given:** An authorized support employee blocks or unblocks an account.
- **When:** The action is performed.
- **Then:** The system records the action in the audit log.

**[Clarification Required]:** FR-21 identifies a support employee as the actor. Any additional administrator permission is not included unless the project team explicitly confirms it.

---

## US-23 – Support Search by Reference and View Payment History

**User Story:**  
As a support employee, I want to search for a payment by its reference and view its full history, so that I can investigate customer payment issues.

**Priority:** Must

**Related Functional Requirement(s):** FR-20

**Acceptance Criteria:**

**Scenario 1: Find an existing payment**
- **Given:** A payment exists with a known reference.
- **When:** A support employee searches using that reference.
- **Then:** The system returns the matching payment.

**Scenario 2: View full payment history**
- **Given:** A support employee has found a payment.
- **When:** The employee opens its history.
- **Then:** The system displays the available recorded history for that payment.

**Scenario 3: Search using an unknown reference**
- **Given:** No payment exists with the submitted reference.
- **When:** A support employee searches for that reference.
- **Then:** The system indicates that no matching payment was found.

**Scenario 4: Payment with multiple lifecycle events**
- **Given:** A payment has passed through multiple lifecycle states.
- **When:** A support employee views its history.
- **Then:** The recorded history allows the employee to inspect the payment's lifecycle progression.

**[Clarification Required]:** The brief does not specify the exact fields displayed in the full history or whether support employees can search using identifiers other than the payment reference.

---

## US-24 – Create Ledger Entry for Every Wallet Balance Movement

**User Story:**  
As PayLink, I want every wallet balance movement to create a ledger entry, so that wallet balances can be calculated accurately and financial activity can be traced.

**Priority:** Must

**Related Functional Requirement(s):** FR-5

**Acceptance Criteria:**

**Scenario 1: Record a wallet credit**
- **Given:** Money is successfully added to a customer's wallet.
- **When:** The wallet balance increases.
- **Then:** The system creates a ledger entry for the credit.

**Scenario 2: Record a payment hold**
- **Given:** A customer has sufficient funds for a payment.
- **When:** The system moves funds from available balance to held balance.
- **Then:** The system records the movement in the ledger.

**Scenario 3: Record a hold release**
- **Given:** A payment has failed and its held funds are released.
- **When:** The funds return to the available balance.
- **Then:** The system records the release in the ledger.

**Scenario 4: Record a completed payment**
- **Given:** A biller confirms a payment.
- **When:** The held amount becomes a final charge.
- **Then:** The system records the corresponding financial movement in the ledger.

**Scenario 5: Calculate balance from ledger**
- **Given:** A wallet has recorded ledger entries.
- **When:** The system calculates its balance.
- **Then:** The balance is derived from the ledger entries rather than directly overwritten.

**Scenario 6: Concurrent wallet operations**
- **Given:** Two payments are attempted simultaneously from the same wallet and the available balance can cover only one.
- **When:** The system processes both requests.
- **Then:** Only one payment succeeds, the other is Rejected, and the wallet balance never becomes negative.

---

## US-25 – Audit Record for Every Financial Movement and Admin Action

**User Story:**  
As PayLink, I want every money movement and administrative action to be written to an audit log, so that important system activities can be traced.

**Priority:** Must

**Related Functional Requirement(s):** FR-25

**Acceptance Criteria:**

**Scenario 1: Audit a wallet money movement**
- **Given:** A financial movement occurs in a wallet.
- **When:** The system processes the movement.
- **Then:** The system writes an audit record for that movement.

**Scenario 2: Audit an administrative action**
- **Given:** An administrator performs an administrative action.
- **When:** The system processes the action.
- **Then:** The system writes an audit record for the action.

**Scenario 3: Audit a fee or limit configuration change**
- **Given:** An administrator changes a fee or limit value.
- **When:** The change is saved.
- **Then:** The system records the administrative action in the audit log.

**Scenario 4: Audit an account block or unblock**
- **Given:** An authorized employee blocks or unblocks an account.
- **When:** The account status changes.
- **Then:** The system records the administrative action.

**[Clarification Required]:** The brief requires an audit log for every money movement and admin action but does not specify the audit record schema, retention period, access permissions, or whether failed administrative attempts must also be logged.

---

## US-26 – Support Different Biller Protocols and Response Methods

**User Story:**  
As PayLink, I want to support different biller protocols and response methods, so that the system can integrate with different service providers without changing the overall payment process.

**Priority:** Must

**Related Functional Requirement(s):** FR-15

**Related Non-Functional Requirement(s):** NFR-04

**Acceptance Criteria:**

**Scenario 1: ElectroCo REST/JSON integration**
- **Given:** A customer requests an electricity bill inquiry or payment.
- **When:** PayLink communicates with ElectroCo.
- **Then:** The system uses the specified REST/JSON integration and supports ElectroCo's meter-number inquiry and immediate payment confirmation behavior.

**Scenario 2: AquaCo SOAP-style XML integration**
- **Given:** A customer requests a water bill inquiry or payment.
- **When:** PayLink communicates with AquaCo.
- **Then:** The system uses SOAP-style XML over HTTP and handles AquaCo's different field names and error codes.

**Scenario 3: AquaCo rejects an excessive payment**
- **Given:** A payment request to AquaCo exceeds the bill amount.
- **When:** AquaCo rejects the request.
- **Then:** The system handles the biller refusal as a failed payment according to the payment lifecycle.

**Scenario 4: TopUpNet asynchronous integration**
- **Given:** A customer initiates a mobile top-up.
- **When:** PayLink sends the request to TopUpNet.
- **Then:** The system handles the initial accepted response and waits for the later callback containing the final success or failure result.

**Scenario 5: Different biller response formats**
- **Given:** The system receives responses from the supported billers.
- **When:** It processes the responses.
- **Then:** It handles the biller-specific formats without requiring the customer-facing payment flow to use the biller's protocol details.

**Scenario 6: Add a new biller**
- **Given:** A new biller must be integrated.
- **When:** The new biller integration and configuration are added.
- **Then:** Existing modules remain unchanged, as required by the brief's extensibility case.

**[Clarification Required]:** FR-15 makes ElectroCo, AquaCo, and TopUpNet mandatory and NetCo batch integration optional. This story's title covers different biller protocols and response methods; it does not make NetCo mandatory.

---

## US-27 – Handle Asynchronous Confirmations and Ignore Duplicate Callbacks

**User Story:**  
As PayLink, I want to handle asynchronous biller confirmations and ignore duplicate callbacks, so that a payment is completed only once.

**Priority:** Must

**Related Functional Requirement(s):** FR-14, FR-11

**Acceptance Criteria:**

**Scenario 1: Receive successful callback**
- **Given:** A TopUpNet payment has been accepted initially and is awaiting its final result.
- **When:** TopUpNet sends a success callback.
- **Then:** The system processes the callback and transitions the payment to Completed.

**Scenario 2: Receive failed callback**
- **Given:** A TopUpNet payment is awaiting its final result.
- **When:** TopUpNet sends a failed callback.
- **Then:** The system processes the callback and transitions the payment to Failed.

**Scenario 3: Duplicate success callback**
- **Given:** TopUpNet has already sent a success callback for a payment.
- **When:** TopUpNet sends the same success callback again.
- **Then:** The system ignores the duplicate callback, does not complete the payment twice, and logs the duplicate.

**Scenario 4: Duplicate callback does not create another financial movement**
- **Given:** A callback has already caused the payment to be completed.
- **When:** A duplicate callback is received.
- **Then:** The system does not create another charge or commission credit as a result of the duplicate.

**Scenario 5: Callback for an Unknown payment**
- **Given:** A payment is in Unknown.
- **When:** A valid later callback confirms success or failure.
- **Then:** The system applies the corresponding permitted transition from Unknown.

**[Clarification Required]:** The brief does not define callback authentication, callback payload fields, or the exact method for identifying duplicate callbacks.

---

## US-28 – Reconcile PayLink Payment Records Against Biller Settlement Files

**User Story:**  
As PayLink, I want to reconcile payment records against biller settlement files and report discrepancies, so that differences between PayLink and biller records can be investigated.

**Priority:** Should

**Related Functional Requirement(s):** FR-26

**Acceptance Criteria:**

**Scenario 1: Process a settlement file**
- **Given:** A biller provides its settlement file.
- **When:** The reconciliation process runs.
- **Then:** The system compares the settlement information with PayLink's payment records.

**Scenario 2: Matching payment records**
- **Given:** A payment appears consistently in PayLink's records and the biller's settlement file.
- **When:** The system compares the records.
- **Then:** The payment is treated as a matching record.

**Scenario 3: Payment discrepancy**
- **Given:** A payment's status in the settlement file differs from PayLink's recorded status.
- **When:** The reconciliation process identifies the difference.
- **Then:** The system flags the discrepancy in the reconciliation report.

**Scenario 4: Settlement file identifies a PayLink-failed payment as paid**
- **Given:** PayLink records a payment as Failed but the settlement file lists it as received.
- **When:** Reconciliation compares the two records.
- **Then:** The difference is flagged in the report for support review.

**Scenario 5: NetCo batch settlement**
- **Given:** NetCo provides its result file the morning after PayLink uploads the daily payment file.
- **When:** PayLink processes the result file.
- **Then:** The system uses the received results in its reconciliation process.

**[Clarification Required]:** The brief does not specify the exact reconciliation matching keys, file schema, report columns, or automatic resolution procedure for discrepancies.

---

## US-29 – Admin Add, Edit, and Disable Billers and Services

**User Story:**  
As a PayLink administrator, I want to add, edit, and disable billers and services, so that the available biller catalog can be managed.

**Priority:** Must

**Related Functional Requirement(s):** FR-6

**Acceptance Criteria:**

**Scenario 1: Add a biller**
- **Given:** An administrator has access to biller management.
- **When:** The administrator adds a biller with the required configuration.
- **Then:** The system stores the biller in the catalog.

**Scenario 2: Edit a biller**
- **Given:** A biller already exists in the catalog.
- **When:** An administrator edits its configuration.
- **Then:** The system saves the updated configuration.

**Scenario 3: Disable a biller**
- **Given:** A biller is active.
- **When:** An administrator disables it.
- **Then:** The system marks the biller as disabled.

**Scenario 4: Add or edit a service**
- **Given:** An administrator manages a biller's services.
- **When:** The administrator adds or edits a service.
- **Then:** The system stores the updated service configuration.

**Scenario 5: Disable a service**
- **Given:** A service is active.
- **When:** An administrator disables it.
- **Then:** The system marks the service as disabled.

**Scenario 6: Catalog reflects configuration**
- **Given:** A biller or service has been configured as active or disabled.
- **When:** A customer browses the biller catalog.
- **Then:** The catalog reflects the biller's or service's availability status.

**[Clarification Required]:** The brief does not specify the complete set of mandatory configuration fields or the behavior of payments already in progress when a biller is disabled.

---

## US-30 – Admin Update Fees and Payment Limits Without Redeploying

**User Story:**  
As a PayLink administrator, I want to update fee and limit values without redeploying the system, so that business rules can be configured without changing application code.

**Priority:** Should

**Related Functional Requirement(s):** FR-24; FR-16 and FR-18 define the fee and limit rules being configured.

**Acceptance Criteria:**

**Scenario 1: Update a fee value**
- **Given:** An administrator has access to fee configuration.
- **When:** The administrator changes a fee value and saves it.
- **Then:** The system stores the updated configuration without requiring redeployment.

**Scenario 2: Update a payment limit**
- **Given:** An administrator has access to payment-limit configuration.
- **When:** The administrator changes a payment limit and saves it.
- **Then:** The system stores the updated configuration without requiring redeployment.

**Scenario 3: Apply configured fee values**
- **Given:** A fee configuration has been updated successfully.
- **When:** The system calculates a fee using the updated configuration.
- **Then:** It uses the configured value.

**Scenario 4: Apply configured limit values**
- **Given:** A payment limit has been updated successfully.
- **When:** The system checks a customer's payment against that limit.
- **Then:** It uses the configured limit.

**Scenario 5: Preserve fixed monetary precision**
- **Given:** An administrator updates a fee or limit.
- **When:** The system stores and uses the value.
- **Then:** Monetary values are handled using exact decimal types.

**[Clarification Required]:** The brief does not specify configuration validation rules, approval workflows, effective dates, or whether changes apply to payments already in progress.

---

## US-31 – Management View of Daily Payment, Fee, Commission, and Failure Totals

**User Story:**  
As a PayLink manager, I want to view daily payment totals, fees earned, commissions paid, and failures per biller, so that I can monitor the platform's daily business performance.

**Priority:** Could

**Related Functional Requirement(s):** FR-28

**Acceptance Criteria:**

**Scenario 1: View daily payment totals**
- **Given:** Payment records exist for a reporting day.
- **When:** A manager requests the daily totals.
- **Then:** The system displays the daily payment totals.

**Scenario 2: View daily fees earned**
- **Given:** Service fees have been earned from payment transactions.
- **When:** A manager requests the daily totals.
- **Then:** The system displays the fees earned for the reporting day.

**Scenario 3: View daily commissions paid**
- **Given:** Agent commissions have been credited for completed transactions.
- **When:** A manager requests the daily totals.
- **Then:** The system displays the commissions paid for the reporting day.

**Scenario 4: View failures per biller**
- **Given:** Failed payments exist for one or more billers.
- **When:** A manager requests the daily totals.
- **Then:** The system displays payment failures grouped by biller.

**Scenario 5: No activity for a biller**
- **Given:** A biller has no recorded payments for the reporting day.
- **When:** The manager views the daily report.
- **Then:** The system must not incorrectly report transactions for that biller.

**[Clarification Required]:** The brief does not specify the dashboard layout, report export format, date/time-zone rules, or which management roles are authorized to access the totals.

---

## US-32 – Retry Failed SMS and Email Notifications

**User Story:**  
As PayLink, I want failed SMS and email notifications to be retried up to three times and then marked undelivered, so that temporary notification failures can be handled.

**Priority:** Should

**Related Functional Requirement(s):** FR-23

**Acceptance Criteria:**

**Scenario 1: Successful initial notification**
- **Given:** A notification must be sent to a customer.
- **When:** The notification provider successfully delivers it.
- **Then:** The notification is treated as delivered and no retry is required.

**Scenario 2: Initial notification failure**
- **Given:** An SMS or email notification must be sent.
- **When:** The provider reports that delivery failed.
- **Then:** The system retries the notification.

**Scenario 3: Retry succeeds**
- **Given:** A notification has previously failed.
- **When:** A subsequent retry succeeds.
- **Then:** The notification is treated as delivered and no further retries are required.

**Scenario 4: All three retries fail**
- **Given:** An SMS or email notification has failed.
- **When:** All three permitted retries fail.
- **Then:** The system marks the notification as undelivered.

**Scenario 5: Notification failure does not reverse payment**
- **Given:** A payment has successfully completed.
- **When:** its SMS or email notification fails after the permitted retries.
- **Then:** The payment remains Completed and the notification is marked undelivered.

**[Clarification Required]:** The brief specifies three retries but does not define the delay between retries, retry scheduling, or whether the initial attempt is counted as one of the three attempts. The brief also does not define whether push notifications follow the same retry policy.


# 4. Priority Mapping and Cross-Story Consistency Review

## 1. User Story to Functional Requirement Mapping

The following mapping shows the Functional Requirements (FRs) associated with each User Story and the priority assigned according to the official PayLink Student Brief.

**US-01 – Customer Registration**
- Related FR: FR-1
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-02 – Customer Verification Upgrade**
- Related FR: FR-2
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-03 – View Wallet Balance and Transaction History**
- Related FRs: FR-3, FR-5
- Official FR Priorities: Must, Must
- Assigned User Story Priority: Must

**US-04 – Wallet Top-Up**
- Related FRs: FR-4, FR-5
- Official FR Priorities: Must, Must
- Assigned User Story Priority: Must

**US-05 – Browse Billers and Services**
- Related FR: FR-7
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-06 – Bill Inquiry**
- Related FR: FR-8
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-07 – View Payment Amount and Fees**
- Related FRs: FR-8, FR-16
- Official FR Priorities: Must, Must
- Assigned User Story Priority: Must

**US-08 – Pay Bill Using Wallet**
- Related FRs: FR-9, FR-11, FR-12, FR-18
- Official FR Priorities: Must, Must, Must, Must
- Assigned User Story Priority: Must

**US-09 – Prevent Duplicate Payments Using Idempotency Key**
- Related FR: FR-10
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-10 – Reserve Funds Before Biller Processing**
- Related FRs: FR-5, FR-11, FR-12
- Official FR Priorities: Must, Must, Must
- Assigned User Story Priority: Must

**US-11 – Track Payment Status**
- Related FR: FR-11
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-12 – Handle Pending/Unknown Payments with Held Funds**
- Related FRs: FR-11, FR-12, FR-13
- Official FR Priorities: Must, Must, Must
- Assigned User Story Priority: Must

**US-13 – Release Held Funds for Confirmed Failed Payments**
- Related FRs: FR-11, FR-12
- Official FR Priorities: Must, Must
- Assigned User Story Priority: Must

**US-14 – Request Refund for Completed Payment**
- Related FR: FR-27
- Official FR Priority: Could
- Assigned User Story Priority: Could

**US-15 – Send SMS and Push Notifications**
- Related FR: FR-22
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-16 – Agent Bill Payment via Terminal**
- Related FR: FR-17
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-17 – Calculate Agent Commission for Successful Transactions**
- Related FR: FR-17
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-18 – Calculate Service Fees by Biller**
- Related FR: FR-16
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-19 – Apply Promotional Fee Exemptions During Valid Period**
- Related FR: FR-16
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-20 – Enforce Single-Payment and Daily Limits**
- Related FR: FR-18
- Related FR: FR-2 (verification level dependency)
- Official FR Priorities: FR-18 is Must; FR-2 is Should
- Assigned User Story Priority: Must

**US-21 – Detect Excessive Payment Velocity and Temporarily Block Accounts**
- Related FR: FR-19
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-22 – Admin/Support Employee Block and Unblock Accounts**
- Related FR: FR-21
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-23 – Support Search by Reference and View Payment History**
- Related FR: FR-20
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-24 – Create Ledger Entry for Every Wallet Balance Movement**
- Related FR: FR-5
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-25 – Audit Record for Every Financial Movement and Admin Action**
- Related FR: FR-25
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-26 – Support Different Biller Protocols and Response Methods**
- Related FR: FR-15
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-27 – Handle Asynchronous Confirmations and Ignore Duplicate Callbacks**
- Related FRs: FR-14, FR-11
- Official FR Priorities: Must, Must
- Assigned User Story Priority: Must

**US-28 – Reconcile PayLink Payment Records Against Biller Settlement Files**
- Related FR: FR-26
- Official FR Priority: Should
- Assigned User Story Priority: Should

**US-29 – Admin Add, Edit, and Disable Billers and Services**
- Related FR: FR-6
- Official FR Priority: Must
- Assigned User Story Priority: Must

**US-30 – Admin Update Fees and Payment Limits Without Redeploying**
- Related FR: FR-24
- Related FRs: FR-16, FR-18 (business rules being configured)
- Official FR Priorities: FR-24 is Should; FR-16 and FR-18 are Must
- Assigned User Story Priority: Should

**US-31 – Management View of Daily Payment, Fee, Commission, and Failure Totals**
- Related FR: FR-28
- Official FR Priority: Could
- Assigned User Story Priority: Could

**US-32 – Retry Failed SMS and Email Notifications**
- Related FR: FR-23
- Official FR Priority: Should
- Assigned User Story Priority: Should

---

## 2. Uncertain Mappings and Priority Decisions

The following User Stories have identifiable Functional Requirement mappings, but some details of their scope require further clarification.

**US-01 – Customer Registration**
- FR-1 does not define the mandatory registration fields or duplicate-registration behavior.
- Priority Decision: Must, based on FR-1.
- Additional details require clarification.

**US-04 – Wallet Top-Up**
- FR-4 supports simulated-card and agent-cash top-ups.
- However, it does not define their detailed processing rules.
- Priority Decision: Must, based on FR-4.

**US-05 – Browse Billers and Services**
- FR-7 covers the available billers and their required input fields.
- FR-6 covers biller and service administration.
- Priority Decision: Must, based on FR-7.
- The display behavior for disabled billers and services requires clarification.

**US-06 – Bill Inquiry**
- FR-8 requires bill inquiry.
- However, NetCo does not support live inquiry.
- Priority Decision: Must, based on FR-8.
- NetCo's customer-facing inquiry and payment flow requires clarification.

**US-08 – Pay Bill Using Wallet**
- This story combines payment initiation, payment lifecycle, wallet holds, and limit enforcement.
- All mapped Functional Requirements are Must.
- Priority Decision: Must.

**US-14 – Request Refund for Completed Payment**
- The story describes a customer requesting a refund for a completed payment, subject to support approval.
- This maps to FR-27, which has a Could priority.
- Priority Decision: Could.

**US-15 – Send SMS and Push Notifications**
- FR-22 requires SMS and push notifications for successful and failed payments.
- Email is mentioned in the Notifications module, but it is not part of the explicit FR-22 notification requirement.
- Priority Decision: Must, based on FR-22.
- The exact email notification scope requires clarification.

**US-16 – Agent Bill Payment via Terminal**
- FR-17 supports agent payments and commission.
- Agent terminal authentication details are not specified.
- Priority Decision: Should.

**US-20 – Enforce Single-Payment and Daily Limits**
- FR-18 is Must, while FR-2 is Should.
- The core payment-limit enforcement behavior is mandatory.
- Priority Decision: Must.
- The verification upgrade feature remains Should.

**US-22 – Admin/Support Employee Block and Unblock Accounts**
- FR-21 explicitly identifies a support employee.
- The previous User Story also includes administrators.
- Priority Decision: Should, based on FR-21.
- Administrator permissions require clarification.

**US-26 – Support Different Biller Protocols and Response Methods**
- FR-15 requires integration with three billers.
- NetCo is optional.
- Priority Decision: Must.
- NetCo is not treated as a mandatory integration.

**US-30 – Admin Update Fees and Payment Limits Without Redeploying**
- FR-24 is Should.
- FR-16 and FR-18 specify the business rules that the configuration supports.
- The central behavior of this story is runtime configuration without redeployment.
- Priority Decision: Should, based on FR-24.

**US-31 – Management View of Daily Payment, Fee, Commission, and Failure Totals**
- This story maps to FR-28.
- FR-28 has a Could priority.
- Priority Decision: Could.

**US-32 – Retry Failed SMS and Email Notifications**
- FR-23 specifies three retries.
- However, it does not define retry timing or whether the initial attempt counts as one of the three attempts.
- Priority Decision: Should, based on FR-23.

**Priority Review Required:** No User Story has been assigned this label because all 32 stories have at least one identifiable corresponding Functional Requirement. However, some details remain unclear and are listed in the Clarifications Required section.

---

## 3. Clarifications Required

The following questions should be discussed with the project team or instructor before treating the acceptance criteria as final.

**1. Customer Registration**
- Which customer fields are mandatory?
- Which identifier must be unique?
- What validation rules should be applied?

**2. Customer Verification**
- What information is required to verify a customer?
- Who is responsible for approving or rejecting verification upgrades?

**3. Wallet Top-Ups**
- What exactly constitutes a successful or failed simulated-card top-up?
- How is an agent-cash top-up confirmed?

**4. Biller Catalog**
- Should disabled billers and services be hidden completely or displayed as unavailable?

**5. NetCo Integration**
- Since NetCo does not support live inquiry, how does a customer obtain the amount due?
- How does the customer initiate an internet payment?

**6. Daily Payment Limits**
- Are payments in Initiated, FundsHeld, SentToBiller, or Unknown included in the daily limit calculation?
- Or are only completed payments counted?

**7. Promotional Fees**
- Are the promotion start and end dates inclusive?
- How should overlapping promotions be handled?

**8. Refunds**
- Under which conditions can a completed payment be refunded?
- Are partial refunds supported?
- Which roles can approve refunds?
- What audit records are required for a refund?

**9. Notifications**
- Are email notifications required for the same events as SMS and push notifications?
- Does push notification delivery follow the same three-retry rule?

**10. Agent Access**
- How are agents authenticated?
- What information must agents provide to initiate a payment?

**11. Payment Velocity Rule**
- Is the 60-second period a rolling time window?
- Does the payment that triggers the restriction count toward the threshold?
- Is the account automatically unblocked after 10 minutes?

**12. Account Blocking**
- Can administrators block and unblock accounts?
- Or is this permission limited to support employees?

**13. Support Payment History**
- Which fields and events must appear in the full payment history?

**14. Audit Log**
- Which fields must be included in audit records?
- What is the required retention period?
- Which roles can access audit records?

**15. Biller Callbacks**
- How are TopUpNet callbacks authenticated?
- Which fields are used to identify duplicate callbacks?

**16. Reconciliation**
- What are the settlement file formats?
- Which fields are used to match payment records?
- What information must appear in the reconciliation report?
- How are discrepancies resolved?

**17. Configuration Management**
- Do fee and limit changes become effective immediately?
- Do changes require approval?
- Do changes affect payments that are already in progress?

**18. Management Reporting**
- Which roles can access daily business totals?
- What date and time-zone rules should be used?
- Is report export required?

**19. Notification Retry Policy**
- What is the delay between retries?
- Does "three retries" mean three additional attempts after the initial attempt?

---

## 4. Duplicate, Conflicting, and Overlapping Acceptance Criteria

Overlapping requirements are present by design because several User Stories describe different parts of the same payment workflow.

The following overlaps should be handled consistently during implementation and testing.

**1. US-03 and US-24 – Wallet Balances and Ledger Entries**
- US-03 focuses on displaying wallet balances and transaction history.
- US-24 ensures that every wallet movement creates a ledger entry.
- Consistency: US-03 must display balances derived from the ledger entries created under US-24.

**2. US-06 and US-07 – Bill Inquiry and Payment Breakdown**
- US-06 obtains the bill amount from the biller.
- US-07 calculates and displays the service fee and total amount.
- Consistency: US-07 must use the bill amount returned by the inquiry process.

**3. US-08, US-10, US-11, US-12, and US-13 – Payment Processing and Lifecycle**
- US-08 initiates the payment.
- US-10 reserves the required wallet funds.
- US-11 allows customers to track payment status.
- US-12 handles Unknown payments and keeps their funds held.
- US-13 releases held funds after a confirmed failure.
- Consistency: All five stories must follow the same payment lifecycle and state-transition rules.

**4. US-09 and US-27 – Duplicate Requests and Duplicate Callbacks**
- US-09 prevents duplicate payment requests using an idempotency key.
- US-27 prevents duplicate asynchronous callback processing.
- Consistency: Neither repeated requests nor repeated callbacks should create duplicate financial transactions.

**5. US-10, US-13, and US-24 – Holds, Releases, and Ledger Entries**
- US-10 handles holding funds.
- US-13 handles releasing funds after confirmed failure.
- US-24 ensures that every wallet movement is recorded.
- Consistency: Every hold and release must create the corresponding ledger record. Unknown payments must retain their holds until the outcome is known.

**6. US-15 and US-32 – Notifications and Retry Behavior**
- US-15 covers sending customer notifications.
- US-32 covers retrying failed SMS and email notifications.
- Consistency: A notification failure must not reverse or change the payment outcome.

**7. US-16 and US-17 – Agent Payments and Commission**
- US-16 covers agent-assisted bill payments.
- US-17 calculates and credits agent commissions.
- Consistency: Commission is credited only when the associated payment reaches Completed.

**8. US-18, US-19, and US-07 – Fees and Promotional Exemptions**
- US-18 calculates standard service fees.
- US-19 applies promotional fee exemptions.
- US-07 displays the resulting fee and total payment amount.
- Consistency: The payment summary must display the fee after applying any eligible promotion.

**9. US-20 and US-21 – Payment Restrictions**
- US-20 enforces single-payment and daily limits.
- US-21 detects excessive payment activity and applies a temporary block.
- Consistency: Both restrictions must be checked without treating the velocity rule as a replacement for the amount and daily limits.

**10. US-22 and US-25 – Administrative Actions and Audit Logging**
- US-22 handles account blocking and unblocking.
- US-25 records administrative actions.
- Consistency: Every successful administrative block or unblock action must be recorded in the audit log.

**11. US-26 and US-28 – Biller Integration and Reconciliation**
- US-26 handles communication with different billers and their protocols.
- US-28 compares PayLink payment records with biller settlement information.
- Consistency: Reconciliation must use the available biller results and settlement records to identify discrepancies.

**12. US-29 and US-30 – Biller and Business-Rule Configuration**
- US-29 manages billers and services.
- US-30 manages fee and payment-limit configuration.
- Consistency: Both stories support administration of system configuration, but they cover different configuration responsibilities.

**13. US-28 and US-12 – Reconciliation and Unknown Payments**
- US-12 handles payments whose outcomes are still unknown.
- US-28 uses reconciliation results to identify differences between PayLink and biller records.
- Consistency: Reconciliation may establish the final outcome of an Unknown payment. Funds must not be refunded automatically without confirmation that the biller did not receive the payment.



## Priority Summary

22 Must, 8 Should, and 2 Could User Stories (32 total).

## Priority Decisions That Need Explanation
- US-15 — Must: FR-22 is Must because customers must receive SMS and push notifications on completion and failure. The retry behavior in FR-23 is Should, but that does not lower the priority of the core notification story.
- US-20 — Must: FR-18 is Must and covers single-payment and daily payment limits. FR-2, which upgrades customers to verified status and raises their limits, is Should. Since US-20 includes the essential limit enforcement, its priority remains Must.
- US-30 — Should: FR-24 is Should. Although fee and limit rules themselves are part of Must requirements, the specific ability for an admin to change those values without redeployment is Should.
- US-14 — Could: FR-27 explicitly marks customer requests for refunds of completed payments, subject to support approval, as Could. This is distinct from releasing held funds after a failed payment, which is covered by Must requirements.
- US-16 and US-17 — Should: Both map to FR-17, which marks agent payments and agent commission as Should.
- US-28 — Should: FR-26 marks the daily reconciliation report as Should. Reconciliation is also discussed in the project brief's scenarios, but the explicit FR priority is Should.
- US-31 — Could: FR-28 explicitly marks the management daily totals view as Could.





# 5. Non-Functional Requirements

The following non-functional requirements define measurable quality attributes and constraints for the PayLink backend system.

### NFR-01: Correctness
- The system must prevent duplicate charges for the same payment request.
- The system must never allow a customer wallet balance to become negative, including when concurrent payment requests are processed.

### NFR-02: Performance
- The system must sustain at least 100 payment requests per second for one minute when tested against mock billers.

### NFR-03: Resilience
- An outage affecting one biller must not prevent payment processing for other available billers.

### NFR-04: Modifiability
- Adding a new biller must require changes only to the Biller Integration module and configuration; existing modules must remain unchanged.

### NFR-05: Auditability
- 100% of money movements must have an audit record containing who performed the action, when it occurred, and why it occurred.

### NFR-06: Testability
- Domain logic must achieve at least 70% line coverage, measured in the continuous integration (CI) pipeline.

# 6. Open Clarification Questions

## 1. Customer Registration and Verification

**Q-01: What information is required for customer registration?**

- **Related Requirement(s):** FR-1, US-01
- **Ambiguity:** The brief states that customers can register and receive a basic verification level, but it does not identify the mandatory registration fields or their validation rules. US-01 also introduces duplicate-registration handling without defining the unique account identifier.
- **Question:** What information must a customer provide during registration, which fields must be unique, and what validation rules should apply when information is missing, invalid, or already registered?
- **Impact:** The registration API, customer data model, validation logic, and registration test cases depend on these details.

**Q-02: How is a customer upgraded to verified status?**

- **Related Requirement(s):** FR-2, US-02
- **Ambiguity:** The brief defines basic and verified levels and their daily limits, but does not describe the verification process. US-02 refers to successful and unsuccessful verification without specifying the responsible party or process.
- **Question:** What documents or information are required for verification, who reviews and approves the request, and how should rejected or incomplete verification requests be handled?
- **Impact:** This determines the verification workflow, account status management, permissions, and tests for limit eligibility.

## 2. Wallet and Top-Up Operations

**Q-03: What is the expected simulated-card top-up process?**

- **Related Requirement(s):** FR-4, FR-5, US-04
- **Ambiguity:** The brief permits simulated-card top-ups but does not define the simulation contract, successful and failed responses, or how a top-up request is identified.
- **Question:** What behavior should the simulated-card provider implement, what responses can it return, and how should PayLink identify and handle repeated top-up requests?
- **Impact:** The top-up integration, duplicate prevention, wallet-credit logic, and failure tests depend on the expected provider behavior.

**Q-04: How should agent-cash top-ups be authorized and confirmed?**

- **Related Requirement(s):** FR-4, US-04, US-16
- **Ambiguity:** Agent cash is an accepted top-up method, but the brief does not specify how an agent is authenticated, how cash receipt is confirmed, or which agent permissions apply.
- **Question:** What steps must an agent complete to authorize a cash top-up, and what evidence or confirmation is required before the customer's wallet is credited?
- **Impact:** This affects agent permissions, financial correctness, fraud prevention, and the conditions for creating ledger entries.

**Q-05: What are the top-up amount limits and failure rules?**

- **Related Requirement(s):** FR-4, US-04
- **Ambiguity:** The brief defines minimum and maximum amounts for a single payment, but does not explicitly state whether those limits also apply to wallet top-ups. It also does not define top-up-specific failure statuses or customer-facing failure information.
- **Question:** Are wallet top-ups subject to separate minimum, maximum, or daily limits, and what status and response should be recorded when a top-up fails?
- **Impact:** The validation rules, wallet transaction model, and top-up acceptance tests depend on the answer.

**Q-06: What information must be stored for ledger entries?**

- **Related Requirement(s):** FR-5, US-03, US-10, US-13, US-24
- **Ambiguity:** The brief explicitly requires every balance change to create a ledger entry and requires balances to be computed from ledger entries. However, it does not define the required ledger entry structure or the distinction between different financial movements.
- **Question:** Which fields must every ledger entry contain, and how should credits, payment holds, hold releases, completed charges, top-ups, refunds, and agent commissions be represented?
- **Impact:** The database schema, balance calculations, financial traceability, and ledger-related tests depend on a consistent definition.

## 3. Biller Catalog and Bill Inquiry

**Q-07: How should disabled billers and services appear in the customer catalog?**

- **Related Requirement(s):** FR-6, FR-7, US-05, US-29
- **Ambiguity:** The brief requires billers and services to support active and disabled states. It does not specify whether disabled entries should disappear from the customer catalog or remain visible with an unavailable status.
- **Question:** Should disabled billers and services be hidden from customers entirely, or displayed as unavailable?
- **Impact:** This determines catalog filtering, customer-facing behavior, and catalog acceptance tests.

**Q-08: What is the customer payment flow for NetCo without live inquiry?**

- **Related Requirement(s):** FR-7, FR-8, FR-15, US-05, US-06, US-26
- **Ambiguity:** NetCo does not support live inquiry. It receives a daily CSV payment file and returns a result file the next morning. The brief also states that NetCo batch integration is optional. The customer-facing process for providing bill information and initiating a payment is not defined.
- **Question:** If NetCo is included, how does the customer obtain and submit the amount due and required account information, and how is the payment represented while awaiting the next-day result?
- **Impact:** This affects the inquiry flow, payment initiation, asynchronous processing, and whether NetCo-specific acceptance tests are required.

**Q-09: How long is a successful bill inquiry valid for payment?**

- **Related Requirement(s):** FR-8, FR-9, US-06, US-07, US-08
- **Ambiguity:** The brief requires the customer to perform an inquiry and see the amount, fee, and total before paying. It does not define how long the inquiry result remains valid or whether the biller must be queried again before payment.
- **Question:** Does a successful inquiry remain valid indefinitely, expire after a defined period, or require revalidation when the customer confirms payment?
- **Impact:** This determines whether the system can safely use a previously retrieved bill amount and how to test changes in bill amounts between inquiry and payment.

**Q-10: What information must be configured for each biller and service?**

- **Related Requirement(s):** FR-6, FR-7, FR-15, US-05, US-26, US-29
- **Ambiguity:** The brief mentions required input fields, minimum and maximum amounts, active/disabled status, and separate biller protocols. It does not provide a complete configuration schema or identify all mandatory configuration fields.
- **Question:** What exact configuration fields must be stored for a biller and each of its services, including input field definitions, amount limits, protocol settings, and inquiry/payment capabilities?
- **Impact:** This affects the catalog data model, administrator operations, validation, and the ability to add billers without changing unrelated modules.

## 4. Fees, Promotions, and Payment Limits

**Q-11: How should promotion start and end dates be interpreted?**

- **Related Requirement(s):** FR-16, US-07, US-18, US-19
- **Ambiguity:** The brief specifies that a promotion applies to one chosen biller during configurable start and end dates. It does not state whether the boundary dates are inclusive or how overlapping promotions should be handled.
- **Question:** Are the promotion start and end dates inclusive, and what should happen if more than one promotion is configured for the same biller with overlapping periods?
- **Impact:** This affects fee calculation, promotion eligibility, configuration validation, and boundary-date tests.

**Q-12: Which payment amounts count toward the daily payment limit?**

- **Related Requirement(s):** FR-18, US-08, US-20
- **Ambiguity:** The brief defines daily limits of 5,000 EGP for basic accounts and 30,000 EGP for verified accounts. It does not specify which payment lifecycle states contribute to the daily total or whether the service fee is included.
- **Question:** Should the daily limit count only Completed payments, or also payments in Initiated, FundsHeld, SentToBiller, or Unknown states, and is the counted amount the bill amount or the total including service fees?
- **Impact:** This affects limit calculations, concurrent payment processing, and whether customers can exceed their intended daily allowance.

**Q-13: When does the daily payment limit reset?**

- **Related Requirement(s):** FR-18, US-20
- **Ambiguity:** The brief defines a daily limit but does not define the start and end of the daily accounting period or the applicable time zone.
- **Question:** At what time does the daily payment limit reset, and which time zone should PayLink use when calculating the customer's daily total?
- **Impact:** This determines consistent limit enforcement and test results around day boundaries.

**Q-14: How should AquaCo's bill-amount restriction interact with PayLink's service fee?**

- **Related Requirement(s):** FR-8, FR-9, FR-16, US-07, US-08, US-26
- **Ambiguity:** AquaCo rejects payments above the bill amount, while PayLink adds a service fee to the customer's total. The brief does not explicitly distinguish the amount sent to AquaCo from the total amount held in the customer's wallet.
- **Question:** When paying AquaCo, should the biller receive only the bill amount while PayLink collects the service fee separately, and which amount should be checked against AquaCo's bill-amount restriction?
- **Impact:** This is necessary to prevent incorrect biller requests, incorrect wallet deductions, and financial discrepancies.

## 5. Payment Lifecycle, Unknown Payments, and Idempotency

**Q-15: How should TopUpNet's initial accepted response affect the payment state?**

- **Related Requirement(s):** FR-11, FR-13, FR-14, US-11, US-12, US-27
- **Ambiguity:** TopUpNet initially responds with "accepted" and sends the final result minutes later through a callback. The lifecycle defines SentToBiller, Completed, Failed, and Unknown, but does not explicitly state how the initial accepted response should be represented or how its asynchronous waiting period relates to the 10-second live-biller timeout.
- **Question:** After TopUpNet returns "accepted", should the payment remain in SentToBiller until the callback arrives, or transition to Unknown after a defined timeout, and how should the 10-second timeout apply to this asynchronous biller?
- **Impact:** This determines the correct state transitions, timeout handling, held-fund behavior, and callback processing.

**Q-16: How should the three Unknown-payment retries be timed?**

- **Related Requirement(s):** FR-13, US-12
- **Ambiguity:** The brief specifies re-query attempts after 1, 5, and 15 minutes, but does not explicitly state whether these times are measured from the original timeout or from the preceding retry.
- **Question:** Are the retry times of 1, 5, and 15 minutes measured from the moment the payment first becomes Unknown, or is each interval measured from the previous retry?
- **Impact:** This affects retry scheduling, biller request volume, and automated timing tests.

**Q-17: What happens after all Unknown-payment retries are exhausted?**

- **Related Requirement(s):** FR-13, FR-26, US-11, US-12, US-28
- **Ambiguity:** The brief says that after three retries an Unknown payment waits for reconciliation. It does not define when reconciliation must resolve the payment, how often the payment is checked afterward, or what happens if no settlement information becomes available.
- **Question:** After the three retries, when and how should an Unknown payment be checked again, and what process determines its final status if reconciliation does not provide a conclusive result?
- **Impact:** This affects the duration of held funds, operational support procedures, and the handling of unresolved financial transactions.

**Q-18: What evidence is sufficient to release funds from an Unknown payment?**

- **Related Requirement(s):** FR-11, FR-12, FR-13, US-12, US-13
- **Ambiguity:** The brief explicitly states that an Unknown payment must never be refunded automatically and that funds are returned only when the system is sure the biller did not receive the payment. It does not define the evidence or reconciliation result required to establish that certainty.
- **Question:** What exact biller response or reconciliation evidence is sufficient to conclude that an Unknown payment was not received and safely transition it to Failed?
- **Impact:** This is essential to prevent both double charges and the incorrect release of money for payments that the biller actually received.

**Q-19: How should late biller responses be handled after a payment becomes Failed or Refunded?**

- **Related Requirement(s):** FR-11, FR-13, FR-14, US-11, US-12, US-13, US-27
- **Ambiguity:** The brief defines Completed, Rejected, and Refunded as final states, and permits Unknown to transition to Completed or Failed. It does not explain how the system should handle a late success callback or biller confirmation after a payment has already been marked Failed or Refunded.
- **Question:** If a late biller success response arrives after the payment has transitioned to Failed or Refunded, should the response be rejected, flagged for manual investigation, or handled through another defined process?
- **Impact:** This affects state-transition integrity, financial correctness, callback handling, and reconciliation.

**Q-20: What is the exact meaning of the Refunded state for failed payments?**

- **Related Requirement(s):** FR-5, FR-11, FR-12, US-10, US-11, US-13, US-24
- **Ambiguity:** The lifecycle specifies a transition from Failed to Refunded when the hold is released. However, the brief also describes releasing held funds after failure, while the Key Terms section describes a refund as returning held or charged money. The exact point at which a failed payment changes from Failed to Refunded is not fully explained.
- **Question:** Does every confirmed Failed payment transition to Refunded immediately after its hold is released, and what distinction should the system make between releasing a hold and refunding an amount that was already charged?
- **Impact:** This determines payment-state consistency, ledger entries, customer transaction history, and refund-related tests.

**Q-21: What is the scope and lifetime of an idempotency key?**

- **Related Requirement(s):** FR-10, US-09
- **Ambiguity:** The brief requires a repeated request with the same idempotency key to return the original result. It does not define the key's uniqueness scope, retention period, or the behavior when the same key is reused with different payment details.
- **Question:** Is an idempotency key unique per customer, per endpoint, or across the entire system, how long must it be retained, and what response should be returned if the same key is reused with a different request payload?
- **Impact:** This affects duplicate prevention, data storage, API behavior, and the reliability of concurrent and repeated requests.

## 6. Refunds

**Q-22: How should refunds of Completed payments fit into the payment lifecycle?**

- **Related Requirement(s):** FR-11, FR-27, US-11, US-14
- **Ambiguity:** FR-27 allows a customer to request a refund for a Completed payment, subject to support approval. However, the lifecycle states that Completed is final and does not define a transition from Completed to a refunded state. The lifecycle's Failed-to-Refunded transition describes releasing held funds after failure, which is a different scenario. The brief also refers to a design sequence for refunding a failed payment.
- **Question:** Should a support-approved refund of a Completed payment create a separate refund transaction linked to the original payment, or should it change the original payment's state, and how should this differ from releasing held funds after a failed payment?
- **Impact:** This affects the state model, refund workflow, ledger design, transaction history, and consistency between the requirements and design diagrams.

**Q-23: What are the eligibility and processing rules for Completed-payment refunds?**

- **Related Requirement(s):** FR-27, US-14
- **Ambiguity:** The brief says that customers can request a refund for a Completed payment and that support approves it. It does not define eligibility conditions, whether partial refunds are allowed, how many requests can be submitted, or how an approved refund is calculated and recorded.
- **Question:** What conditions make a Completed payment eligible for a refund, are partial refunds allowed, who is authorized to approve or reject a request, and what financial movements must occur after approval?
- **Impact:** This determines refund validation, approval permissions, ledger operations, and duplicate-refund prevention.

## 7. Agents, Commission, and Velocity Rules

**Q-24: What permissions and identity checks apply to agents?**

- **Related Requirement(s):** FR-17, FR-21, US-04, US-16, US-17, US-22
- **Ambiguity:** The brief states that agents can pay on behalf of customers through terminals and earn commission. It does not define agent authentication, the information an agent must collect from a customer, or the distinction between agent permissions and administrator/support permissions.
- **Question:** What actions can an authenticated agent perform, how must the customer be identified during an assisted payment, and which account and wallet operations are restricted to agents versus administrators or support employees?
- **Impact:** This affects authorization, security, assisted-payment processing, and role-based access tests.

**Q-25: How should commission rounding and promotion-related commission be handled?**

- **Related Requirement(s):** FR-16, FR-17, US-17, US-18, US-19
- **Ambiguity:** The brief defines agent commission as 40% of the service fee, credited to the agent's wallet when payment completes. It does not explicitly define commission rounding or describe the interaction between a zero-fee promotion and commission calculation.
- **Question:** How should commission amounts be rounded to the supported currency precision, and should an agent receive zero commission when a promotion reduces the service fee to zero?
- **Impact:** This affects financial calculations, agent wallet credits, and consistency between fee and commission records.

**Q-26: How should the velocity rule calculate payment attempts and account blocking?**

- **Related Requirement(s):** FR-19, US-21
- **Ambiguity:** The brief specifies that more than five payments in 60 seconds from one account causes a 10-minute block. It does not define whether the 60-second window is rolling or fixed, which payment states count, or whether the triggering attempt is included in the count.
- **Question:** Should the velocity check use a rolling 60-second window, which payment attempts or lifecycle states count toward the threshold, and does the 10-minute block begin immediately after the sixth qualifying payment attempt?
- **Impact:** This affects fraud-check implementation, account-block timing, and boundary-condition tests.

**Q-27: How should manual account blocks interact with automatic velocity blocks?**

- **Related Requirement(s):** FR-19, FR-21, US-21, US-22
- **Ambiguity:** The brief defines a temporary 10-minute velocity block and separately allows support employees to block and unblock accounts. It does not specify whether these blocks are independent or whether a manual unblock can override an active velocity block.
- **Question:** If an account has both a manual block and a velocity-based block, how should the system manage their durations and permissions, and can a support employee remove an active automatic block?
- **Impact:** This determines account status logic, authorization behavior, and prevention of unintended access while a restriction remains active.

**Q-28: Which roles are authorized to block and unblock accounts?**

- **Related Requirement(s):** FR-21, FR-25, US-22, US-25
- **Ambiguity:** FR-21 specifically identifies a support employee as the actor who can block and unblock accounts. US-22 includes both administrators and support employees, but the brief does not explicitly grant administrators this permission.
- **Question:** Should account blocking and unblocking be available only to support employees, or should administrators also have this permission?
- **Impact:** This affects role-based authorization, audit records, and account-management tests.

## 8. Notifications

**Q-29: Which events require email notifications, and how should Unknown payments be communicated?**

- **Related Requirement(s):** FR-22, FR-23, US-12, US-15, US-32
- **Ambiguity:** FR-22 explicitly requires SMS and push notifications on completion and failure. The Notifications module also lists email, while the business rules specify retry behavior for SMS and email. The brief's Unknown-payment hard case requires informing the customer that processing is ongoing, but does not specify the communication channel.
- **Question:** Which payment events must generate email notifications, and which channels should be used to inform customers when a payment becomes Unknown?
- **Impact:** This determines notification event handling, channel configuration, and the expected notification acceptance tests.

**Q-30: How should notification retries be scheduled and counted?**

- **Related Requirement(s):** FR-23, US-15, US-32
- **Ambiguity:** The brief specifies three retries for failed SMS or email notifications, but does not define the interval between retries or whether the initial delivery attempt is included in the count. It also does not explicitly state whether push notifications follow the same retry policy.
- **Question:** Does the three-retry limit mean three additional attempts after the initial attempt, what delay should separate retries, and should push notifications use the same retry policy?
- **Impact:** This affects retry scheduling, notification status tracking, and the exact number of attempts expected in tests.

## 9. Support, Audit, and Administration

**Q-31: What information must support employees see in payment history?**

- **Related Requirement(s):** FR-20, US-23
- **Ambiguity:** The brief requires support employees to search by payment reference and view the full payment history, but does not define the fields included in that history or whether additional search methods are supported.
- **Question:** Which payment, customer, biller, lifecycle, ledger, and reconciliation details must be visible in the full payment history, and is searching by reference the only supported search method?
- **Impact:** This affects the support interface, search API, access permissions, and investigation test cases.

**Q-32: What are the audit log fields and retention rules?**

- **Related Requirement(s):** FR-25, NFR-Auditability, US-25
- **Ambiguity:** The brief requires every money movement and administrative action to be recorded. The auditability target further requires 100% of money movements to have an audit record containing who, when, and why. It does not define the complete record structure, retention period, or access permissions.
- **Question:** What fields must an audit record contain beyond who, when, and why, how long must records be retained, who can access them, and must unsuccessful administrative attempts also be recorded?
- **Impact:** This affects audit schema design, security, traceability, and verification of the 100% auditability target.

**Q-33: What validation and approval rules apply to administrative configuration changes?**

- **Related Requirement(s):** FR-6, FR-24, FR-25, US-29, US-30
- **Ambiguity:** The brief permits administrators to manage billers and services and edit fee and limit values without redeployment. It does not specify configuration validation rules, approval requirements, or the effective time of a saved change.
- **Question:** Which validation rules and approval permissions apply to configuration changes, when do saved changes become effective, and should they affect payments that have already been initiated or are still processing?
- **Impact:** This affects configuration management, payment consistency, authorization, and auditability.

## 10. Reconciliation and Reporting

**Q-34: What is the required settlement file format and matching logic?**

- **Related Requirement(s):** FR-26, US-28
- **Ambiguity:** The brief requires a daily reconciliation report based on a settlement file and identifies the file as the biller's daily list of received payments. It does not define the file schema, matching identifiers, or how missing and duplicate records should be treated.
- **Question:** What file format and fields should each settlement file contain, which identifiers should be used to match payments, and how should missing, duplicated, or otherwise unmatched records be classified?
- **Impact:** This affects file parsing, reconciliation accuracy, discrepancy detection, and automated tests.

**Q-35: What happens after reconciliation identifies a discrepancy?**

- **Related Requirement(s):** FR-11, FR-20, FR-26, US-23, US-28
- **Ambiguity:** The brief says discrepancies must be flagged in a reconciliation report for support to review. It does not specify whether the system should only report discrepancies or whether support can resolve them through an administrative workflow.
- **Question:** After a discrepancy is flagged, should the system only make it available for support investigation, or must it also provide actions to resolve the discrepancy and update the payment record?
- **Impact:** This determines whether reconciliation is a reporting-only process or includes payment-resolution functionality.

**Q-36: How should daily management totals be calculated and accessed?**

- **Related Requirement(s):** FR-28, US-31
- **Ambiguity:** FR-28 identifies the daily metrics to display, but does not define how each metric is calculated, which payment states contribute to the totals, the reporting time zone, or the management roles allowed to access them.
- **Question:** What exact calculation rules and date boundaries should apply to payment totals, fees earned, commissions paid, and failures per biller, and which management roles are authorized to view these figures?
- **Impact:** This affects reporting accuracy, data aggregation, access control, and report acceptance tests.

## 11. Non-Functional Requirements

**Q-37: How should the 100-payments-per-second performance target be measured?**

- **Related Requirement(s):** NFR-Performance
- **Ambiguity:** The brief specifies 100 payments per second sustained for one minute against mock billers, but does not define the exact measurement boundary or the expected response-time and failure-rate criteria during that test.
- **Question:** Should the 100-payments-per-second target measure incoming payment requests or successfully processed payments, and what response-time and error-rate thresholds should the performance test enforce?
- **Impact:** This is necessary to design a repeatable load test and determine objectively whether the performance target has been met.

**Q-38: What behavior is expected when one biller becomes unavailable?**

- **Related Requirement(s):** NFR-Resilience, FR-13, FR-15
- **Ambiguity:** The brief requires a biller outage not to stop payments to other billers. It does not define the expected behavior for requests targeting the unavailable biller or the recovery behavior when that biller becomes available again.
- **Question:** During a biller outage, should requests to that biller be rejected immediately, queued, or handled through the existing timeout and Unknown-payment rules, and what recovery behavior is expected when the biller returns?
- **Impact:** This affects integration error handling, service availability, payment-state consistency, and resilience tests.

**Q-39: What is the exact scope of the 70% domain-logic coverage target?**

- **Related Requirement(s):** NFR-Testability
- **Ambiguity:** The brief requires at least 70% line coverage on domain logic measured in CI, but does not define which packages or classes are included in the domain-logic coverage calculation.
- **Question:** Which application modules and code packages count as domain logic for the 70% coverage target, and which generated, infrastructure, or integration code should be excluded?
- **Impact:** This ensures the CI coverage result is measured consistently and that the team can demonstrate compliance with the stated target.

**Q-40: How will the biller-isolation modifiability requirement be verified?**

- **Related Requirement(s):** NFR-Modifiability, FR-15
- **Ambiguity:** The brief requires adding a biller to affect only the Biller Integration module and configuration. It does not define the exact scope of permitted changes or how this condition will be assessed.
- **Question:** When adding a new biller, which files or modules may be changed, and what evidence or test should demonstrate that existing modules remain unchanged?
- **Impact:** This provides a measurable way to verify the required architecture and avoid inconsistent interpretations of the modifiability target.



# 7. Decisions Made to Resolve Ambiguities

**Decision status note:** The items below remain marked Pending Decision wherever the project team has not supplied a confirmed answer. Do not treat an assumption or an unanswered clarification question as an agreed team decision. Update a decision to Confirmed only after the team explicitly agrees on it.

## 1. Customer Registration and Verification

**D-01: Customer Registration Information**

- **Related Question:** Q-01
- **Related Requirements:** FR-1, US-01
- **Decision:** [Pending Decision] The Student Brief confirms that a customer can register with a basic verification level. The required registration fields, uniqueness rules, and validation behavior remain unspecified.
- **Rationale:** The brief defines the registration capability but not its detailed data requirements.
- **Decision Status:** Pending Decision
- **Impact:** US-01 may require additional acceptance criteria covering mandatory fields, duplicate accounts, and invalid registration data. No change should be made until the team decides these details.

**D-02: Customer Verification Process**

- **Related Question:** Q-02
- **Related Requirements:** FR-2, US-02
- **Decision:** [Pending Decision] The brief confirms that customers can be upgraded to verified status and that verification raises their limits. The verification method, required documents, reviewer, and rejection process are not defined.
- **Rationale:** FR-2 defines the outcome, not the verification workflow.
- **Decision Status:** Pending Decision
- **Impact:** US-02 needs clarification of the verification process and its possible outcomes.

## 2. Wallet and Top-Up Operations

**D-03: Simulated-Card Top-Up Process**

- **Related Question:** Q-03
- **Related Requirements:** FR-4, FR-5, US-04
- **Decision:** [Pending Decision] The brief confirms simulated-card top-ups but does not define the simulation provider's interface, response types, or duplicate-request behavior.
- **Rationale:** The top-up method is explicitly required, but its technical contract is not provided.
- **Decision Status:** Pending Decision
- **Impact:** US-04 needs clarification of successful, failed, and repeated top-up request handling.

**D-04: Agent-Cash Top-Up Authorization**

- **Related Question:** Q-04
- **Related Requirements:** FR-4, FR-5, FR-17, US-04, US-16
- **Decision:** [Pending Decision] The brief confirms agent cash as a wallet top-up method and separately confirms that agents can pay bills on behalf of customers. It does not define the authorization or confirmation process for cash top-ups.
- **Rationale:** The existence of agent cash top-ups does not establish the exact agent workflow.
- **Decision Status:** Pending Decision
- **Impact:** US-04 and US-16 may need additional acceptance criteria for agent authentication, cash confirmation, and wallet crediting.

**D-05: Wallet Top-Up Limits and Failure Handling**

- **Related Question:** Q-05
- **Related Requirements:** FR-4, FR-18, US-04
- **Decision:** [Pending Decision] The brief defines payment limits, including a minimum single payment of 5 EGP and a maximum of 10,000 EGP. It does not explicitly state whether these limits apply to wallet top-ups or define top-up-specific failure statuses.
- **Rationale:** Payment limits must not automatically be interpreted as top-up limits.
- **Decision Status:** Pending Decision
- **Impact:** US-04 requires clarification of top-up validation and failure behavior.

**D-06: Ledger Entry Structure**

- **Related Question:** Q-06
- **Related Requirements:** FR-5, US-03, US-10, US-13, US-24
- **Decision:** [Pending Decision] The brief already confirms that every balance change creates a ledger entry and that wallet balances are computed from the ledger. The required ledger fields and detailed representation of each financial movement remain unspecified.
- **Rationale:** The accounting principle is defined, but the complete ledger schema is not.
- **Decision Status:** Pending Decision
- **Impact:** US-24 may need additional acceptance criteria specifying the information recorded for each movement. US-03 and payment-related stories depend on consistent ledger records.

## 3. Biller Catalog and Bill Inquiry

**D-07: Visibility of Disabled Billers and Services**

- **Related Question:** Q-07
- **Related Requirements:** FR-6, FR-7, US-05, US-29
- **Decision:** [Pending Decision] The brief confirms that billers and services can be active or disabled. It does not specify whether disabled entries should be hidden from customers or displayed as unavailable.
- **Rationale:** The existence of a disabled status does not define its customer-facing presentation.
- **Decision Status:** Pending Decision
- **Impact:** US-05 and US-29 may need additional acceptance criteria for catalog visibility.

**D-08: NetCo Customer Payment Flow**

- **Related Question:** Q-08
- **Related Requirements:** FR-7, FR-8, FR-15, US-05, US-06, US-26
- **Decision:** [Pending Decision] The brief confirms that NetCo uses daily CSV batch processing, has no live inquiry, and returns its result file the next morning. It also explicitly states that NetCo batch integration is optional. The customer-facing payment process remains undefined if NetCo is implemented.
- **Rationale:** The batch integration behavior is defined, but the customer interaction is not.
- **Decision Status:** Pending Decision
- **Impact:** US-05, US-06, and US-26 may require NetCo-specific acceptance criteria if the team chooses to implement the optional integration.

**D-09: Bill Inquiry Validity**

- **Related Question:** Q-09
- **Related Requirements:** FR-8, FR-9, US-06, US-07, US-08
- **Decision:** [Pending Decision] The brief confirms that customers must see the bill amount, fee, and total before paying. It does not define how long an inquiry result remains valid or whether it must be refreshed before payment.
- **Rationale:** The inquiry capability is defined, but its validity period is not.
- **Decision Status:** Pending Decision
- **Impact:** US-06, US-07, and US-08 may need additional acceptance criteria for expired or refreshed inquiry results.

**D-10: Biller and Service Configuration Fields**

- **Related Question:** Q-10
- **Related Requirements:** FR-6, FR-7, FR-15, US-05, US-26, US-29
- **Decision:** [Pending Decision] The brief identifies required customer input fields, minimum and maximum amounts, active/disabled status, and different biller protocols. It does not define the complete configuration schema for each biller and service.
- **Rationale:** The required capabilities are known, but the complete configuration structure is not.
- **Decision Status:** Pending Decision
- **Impact:** US-29 and US-26 may need more precise acceptance criteria for adding and editing biller configurations.

## 4. Fees, Promotions, and Payment Limits

**D-11: Promotion Date Boundaries and Overlapping Promotions**

- **Related Question:** Q-11
- **Related Requirements:** FR-16, US-07, US-18, US-19
- **Decision:** [Pending Decision] The brief confirms that a promotion waives the fee for one chosen biller during configurable start and end dates. It does not specify whether boundary dates are inclusive or how overlapping promotions are handled.
- **Rationale:** The promotion period is defined, but its boundary and conflict rules are not.
- **Decision Status:** Pending Decision
- **Impact:** US-19 may need additional acceptance criteria for promotion boundaries and overlapping configurations.

**D-12: Daily Limit Calculation**

- **Related Question:** Q-12
- **Related Requirements:** FR-18, US-08, US-20
- **Decision:** [Pending Decision] The brief confirms daily limits of 5,000 EGP for basic customers and 30,000 EGP for verified customers. It does not specify which payment states count toward the daily total or whether service fees are included.
- **Rationale:** The limit values are explicit, but the calculation basis is not.
- **Decision Status:** Pending Decision
- **Impact:** US-20 may need additional acceptance criteria defining which transactions contribute to the daily total and which amount is counted.

**D-13: Daily Limit Reset Time**

- **Related Question:** Q-13
- **Related Requirements:** FR-18, US-20
- **Decision:** [Pending Decision] The daily payment limits are explicitly defined, but the daily accounting period and reset time zone are not.
- **Rationale:** A daily limit requires a defined accounting boundary for consistent enforcement.
- **Decision Status:** Pending Decision
- **Impact:** US-20 needs clarification for calculations around the daily reset boundary.

**D-14: AquaCo Payment Amount and Service Fee**

- **Related Question:** Q-14
- **Related Requirements:** FR-8, FR-9, FR-16, US-07, US-08, US-26
- **Decision:** [Pending Decision] The brief confirms that AquaCo rejects payments above the bill amount and that PayLink calculates service fees. It does not explicitly define how the bill amount and service fee are separated in the request sent to AquaCo.
- **Rationale:** Both rules are specified, but their interaction is not fully explained.
- **Decision Status:** Pending Decision
- **Impact:** US-07, US-08, and US-26 may need clarification of the biller request amount and wallet deduction.

## 5. Payment Lifecycle, Unknown Payments, and Idempotency

**D-15: TopUpNet Initial Accepted Response**

- **Related Question:** Q-15
- **Related Requirements:** FR-11, FR-13, FR-14, US-11, US-12, US-27
- **Decision:** [Pending Decision] The brief confirms that TopUpNet initially accepts a request and sends a later callback containing the final result. The exact lifecycle state during this waiting period and the relationship between asynchronous processing and the 10-second timeout remain unspecified.
- **Rationale:** The asynchronous interaction is defined, but its precise state and timeout handling are not.
- **Decision Status:** Pending Decision
- **Impact:** US-11, US-12, and US-27 may need clarification of the initial accepted response and the transition to Unknown.

**D-16: Unknown-Payment Retry Timing**

- **Related Question:** Q-16
- **Related Requirements:** FR-13, US-12
- **Decision:** [Pending Decision] The brief explicitly specifies re-query attempts after 1, 5, and 15 minutes. It does not clarify whether these intervals are measured from the initial transition to Unknown or from the preceding retry.
- **Rationale:** The retry intervals are already defined and should not be changed; only their timing reference needs clarification.
- **Decision Status:** Pending Decision
- **Impact:** US-12 may need a more precise timing criterion for retry scheduling and testing.

**D-17: Handling Unknown Payments After Retry Exhaustion**

- **Related Question:** Q-17
- **Related Requirements:** FR-11, FR-13, FR-26, US-11, US-12, US-28
- **Decision:** [Pending Decision] The brief confirms three retries and then waiting for reconciliation. It does not define how frequently the payment is checked afterward or how it is resolved if reconciliation remains inconclusive.
- **Rationale:** The initial retry policy is explicit, but the post-retry resolution process is not.
- **Decision Status:** Pending Decision
- **Impact:** US-12 and US-28 may need additional criteria for unresolved payments and later reconciliation results.

**D-18: Evidence Required to Release Unknown-Payment Funds**

- **Related Question:** Q-18
- **Related Requirements:** FR-11, FR-12, FR-13, US-12, US-13
- **Decision:** [Pending Decision] The brief explicitly states that an Unknown payment must not be automatically refunded and that funds should only be returned when it is certain that the biller did not receive the payment. The exact evidence required to establish this certainty is not defined.
- **Rationale:** The safety rule is explicit; the evidence standard is not.
- **Decision Status:** Pending Decision
- **Impact:** US-12 and US-13 need clarification of the evidence required before releasing held funds.

**D-19: Late Biller Responses After Failure or Refund**

- **Related Question:** Q-19
- **Related Requirements:** FR-11, FR-13, FR-14, US-11, US-12, US-13, US-27
- **Decision:** [Pending Decision] The brief defines the permitted lifecycle transitions and states that Completed, Rejected, and Refunded are final. It does not specify the operational handling of a late success response received after a payment has reached Failed or Refunded.
- **Rationale:** The final-state rule must be preserved, but the handling of conflicting late information needs clarification.
- **Decision Status:** Pending Decision
- **Impact:** US-12, US-13, and US-27 may need an acceptance criterion for late responses without introducing an unauthorized state transition.

**D-20: Meaning of Refunded After a Failed Payment**

- **Related Question:** Q-20
- **Related Requirements:** FR-5, FR-11, FR-12, US-10, US-11, US-13, US-24
- **Decision:** [Pending Decision] The brief defines the transition from Failed to Refunded when the hold is released. It also requires funds to be held before the biller is called and released if payment fails. The distinction between releasing a hold and refunding an amount already charged remains unclear.
- **Rationale:** The Failed-to-Refunded lifecycle transition is already defined and must be preserved. The unresolved issue is the financial meaning and recording of that transition.
- **Decision Status:** Pending Decision
- **Impact:** US-11, US-13, and US-24 may need clarification of the corresponding ledger movement and customer transaction history.

**D-21: Idempotency Key Scope and Lifetime**

- **Related Question:** Q-21
- **Related Requirements:** FR-10, US-09
- **Decision:** [Pending Decision] The brief confirms that a repeated request with the same idempotency key returns the original result. It does not define key scope, retention duration, or behavior when a key is reused with different request data.
- **Rationale:** Duplicate request behavior is explicit, but key management details are not.
- **Decision Status:** Pending Decision
- **Impact:** US-09 may need additional acceptance criteria for key reuse, retention, and conflicting payloads.

## 6. Refunds

**D-22: Lifecycle Representation of Completed-Payment Refunds**

- **Related Question:** Q-22
- **Related Requirements:** FR-11, FR-27, US-11, US-14
- **Decision:** [Pending Decision] The brief confirms that customers can request a refund for a Completed payment and that support approves the request. It also defines Completed as a final payment state. It does not specify whether an approved refund changes the original payment state or creates a separate refund transaction.
- **Rationale:** The refund capability is explicit, but its relationship to the payment lifecycle is not.
- **Decision Status:** Pending Decision
- **Impact:** US-14 may need clarification of the refund transaction and its relationship to the original payment. The original story must not be changed without authorization.

**D-23: Completed-Payment Refund Eligibility and Processing**

- **Related Question:** Q-23
- **Related Requirements:** FR-27, US-14
- **Decision:** [Pending Decision] The brief confirms that support approves customer refund requests for Completed payments. It does not define eligibility conditions, partial refunds, repeated requests, or the financial operations after approval.
- **Rationale:** The approval requirement is explicit, but the detailed refund policy is not.
- **Decision Status:** Pending Decision
- **Impact:** US-14 may need additional acceptance criteria for eligibility, approval, rejection, and refund processing.

## 7. Agents, Commission, and Velocity Rules

**D-24: Agent Permissions and Customer Identification**

- **Related Question:** Q-24
- **Related Requirements:** FR-4, FR-17, FR-21, US-04, US-16, US-17, US-22
- **Decision:** [Pending Decision] The brief confirms that agents can pay on behalf of customers and earn commission. It does not define agent authentication, customer identification during assisted payments, or the full set of agent permissions.
- **Rationale:** Agent payment capability is explicit, but the authorization model is not.
- **Decision Status:** Pending Decision
- **Impact:** US-16 and US-04 may need additional acceptance criteria for agent identity, customer identification, and permitted operations.

**D-25: Commission Rounding and Promotional Fees**

- **Related Question:** Q-25
- **Related Requirements:** FR-16, FR-17, US-17, US-18, US-19
- **Decision:** [Pending Decision] The brief explicitly defines agent commission as 40% of the service fee and states that it is credited to the agent wallet when payment completes. It also defines fee exemptions during promotions. It does not define commission rounding or explicitly state the commission outcome when the service fee is zero.
- **Rationale:** The commission percentage and credit timing are confirmed, but the calculation edge cases are not.
- **Decision Status:** Pending Decision
- **Impact:** US-17, US-18, and US-19 may need additional acceptance criteria for rounding and promotional transactions.

**D-26: Velocity Rule Calculation**

- **Related Question:** Q-26
- **Related Requirements:** FR-19, US-21
- **Decision:** [Pending Decision] The brief confirms that more than five payments in 60 seconds from one account causes a 10-minute block. It does not define whether the window is rolling or fixed, which payment states count, or the exact timing of the block relative to the triggering request.
- **Rationale:** The threshold and block duration are explicit; the calculation details are not.
- **Decision Status:** Pending Decision
- **Impact:** US-21 may need additional acceptance criteria for the counting window, qualifying attempts, and block start time.

**D-27: Interaction Between Manual and Automatic Account Blocks**

- **Related Question:** Q-27
- **Related Requirements:** FR-19, FR-21, US-21, US-22
- **Decision:** [Pending Decision] The brief defines a 10-minute velocity-based block and separately allows support employees to block and unblock accounts. It does not specify how these restrictions interact.
- **Rationale:** The two blocking capabilities are defined independently, but their combined behavior is not.
- **Decision Status:** Pending Decision
- **Impact:** US-21 and US-22 may need additional acceptance criteria for overlapping blocks and manual unblock operations.

**D-28: Authorization for Account Blocking**

- **Related Question:** Q-28
- **Related Requirements:** FR-21, FR-25, US-22, US-25
- **Decision:** [Pending Decision] FR-21 explicitly grants support employees the ability to block and unblock accounts. US-22 also includes administrators, but the brief does not explicitly grant administrators this permission.
- **Rationale:** The confirmed role in FR-21 must be preserved; the additional administrator permission needs team confirmation.
- **Decision Status:** Pending Decision
- **Impact:** US-22 may need correction or clarification if administrator permissions are not confirmed. No role should be added based only on an assumption.

## 8. Notifications

**D-29: Notification Channels and Unknown-Payment Messages**

- **Related Question:** Q-29
- **Related Requirements:** FR-22, FR-23, US-12, US-15, US-32
- **Decision:** [Pending Decision] The brief explicitly requires SMS and push notifications on payment completion and failure. The Notifications module also identifies email, while the Unknown-payment scenario requires informing the customer that processing is ongoing. The exact channels and events for email and Unknown notifications are not fully specified.
- **Rationale:** Completion and failure channels are confirmed, but additional notification events and channel rules remain unclear.
- **Decision Status:** Pending Decision
- **Impact:** US-12, US-15, and US-32 may need additional acceptance criteria for Unknown-payment communication and email notification events.

**D-30: Notification Retry Scheduling**

- **Related Question:** Q-30
- **Related Requirements:** FR-22, FR-23, US-15, US-32
- **Decision:** [Pending Decision] The brief confirms that failed notifications are retried three times and then marked undelivered. It does not define retry intervals, whether the initial attempt is included in the count, or whether push notifications use the same retry policy.
- **Rationale:** The retry count and final undelivered status are explicit; scheduling and channel coverage are not.
- **Decision Status:** Pending Decision
- **Impact:** US-32 may need additional acceptance criteria for retry timing and attempt counting. US-15 may need clarification of push notification retry behavior.

## 9. Support, Audit, and Administration

**D-31: Support Payment History Details**

- **Related Question:** Q-31
- **Related Requirements:** FR-20, US-23
- **Decision:** [Pending Decision] The brief confirms that support employees can search by payment reference and view the full payment history. It does not define every field included in that history or whether other search methods are required.
- **Rationale:** The search method and history capability are explicit, but the full information set is not.
- **Decision Status:** Pending Decision
- **Impact:** US-23 may need additional acceptance criteria specifying the displayed history fields and any additional search capabilities.

**D-32: Audit Record Fields and Retention**

- **Related Question:** Q-32
- **Related Requirements:** FR-25, NFR-Auditability, US-25
- **Decision:** [Pending Decision] The brief explicitly requires every money movement and administrative action to be recorded. Its Auditability target specifically requires 100% of money movements to have an audit record containing who, when, and why. The complete record schema, retention period, access permissions, and treatment of unsuccessful administrative attempts remain unspecified.
- **Rationale:** The required audit coverage and minimum information are confirmed; further audit policies are not.
- **Decision Status:** Pending Decision
- **Impact:** US-25 may need additional acceptance criteria for retention, access control, and unsuccessful administrative attempts. The existing who/when/why requirement must remain.

**D-33: Configuration Change Validation and Approval**

- **Related Question:** Q-33
- **Related Requirements:** FR-6, FR-24, FR-25, US-29, US-30
- **Decision:** [Pending Decision] The brief confirms that administrators can add, edit, and disable billers and services, and can update fee and limit values without redeployment. It does not define detailed validation, approval workflows, or effective-time rules.
- **Rationale:** The administrative capabilities are specified, but the governance and application timing are not.
- **Decision Status:** Pending Decision
- **Impact:** US-29 and US-30 may need additional acceptance criteria for validation, approval, and configuration effective dates.

## 10. Reconciliation and Reporting

**D-34: Settlement File Format and Matching Logic**

- **Related Question:** Q-34
- **Related Requirements:** FR-26, US-28
- **Decision:** [Pending Decision] The brief confirms that the system produces a daily reconciliation report from a settlement file. It does not define the complete file schema, matching identifiers, or classification of missing, duplicated, and unmatched records.
- **Rationale:** The reconciliation capability is explicit, but its detailed input and matching rules are not.
- **Decision Status:** Pending Decision
- **Impact:** US-28 may need additional acceptance criteria for file validation, record matching, and discrepancy classification.

**D-35: Reconciliation Discrepancy Resolution**

- **Related Question:** Q-35
- **Related Requirements:** FR-20, FR-26, US-23, US-28
- **Decision:** [Pending Decision] The brief confirms that the daily reconciliation report identifies discrepancies for investigation. It does not define an automated or manual workflow for resolving those discrepancies or updating payment records.
- **Rationale:** Reporting discrepancies is specified; resolving them is not.
- **Decision Status:** Pending Decision
- **Impact:** US-28 may need clarification of whether its scope ends at reporting or includes resolution actions. US-23 may be affected if support must investigate discrepancies through payment history.

**D-36: Management Daily Totals Calculation and Access**

- **Related Question:** Q-36
- **Related Requirements:** FR-28, US-31
- **Decision:** [Pending Decision] The brief confirms that an administrator can view daily payment totals, fees earned, commissions paid, and failures per biller. It does not define the calculation rules, date boundaries, or whether additional management roles can access the report.
- **Rationale:** The report metrics are explicitly identified, but their detailed calculation and authorization rules are not.
- **Decision Status:** Pending Decision
- **Impact:** US-31 may need additional acceptance criteria for metric definitions, reporting dates, and authorized roles.

## 11. Non-Functional Requirements

**D-37: Performance Measurement**

- **Related Question:** Q-37
- **Related Requirements:** NFR-Performance
- **Decision:** [Pending Decision] The brief explicitly sets a target of 100 payments per second sustained for one minute against mock billers. It does not define whether this means incoming requests or successfully processed payments, nor does it specify additional latency or error-rate thresholds.
- **Rationale:** The throughput target and test duration are confirmed; the measurement criteria need clarification.
- **Decision Status:** Pending Decision
- **Impact:** The performance test plan needs a precise measurement definition before results can be evaluated consistently.

**D-38: Biller Outage Behavior**

- **Related Question:** Q-38
- **Related Requirements:** NFR-Resilience, FR-13, FR-15
- **Decision:** [Pending Decision] The brief explicitly requires that an outage affecting one biller must not stop payments to other billers. It does not define the expected response for requests targeting the unavailable biller or the recovery process.
- **Rationale:** Isolation between billers is confirmed, but the unavailable biller's request handling is not.
- **Decision Status:** Pending Decision
- **Impact:** The Biller Integration module and related payment acceptance tests need clarification of outage and recovery behavior.

**D-39: Domain Logic Coverage Scope**

- **Related Question:** Q-39
- **Related Requirements:** NFR-Testability
- **Decision:** [Pending Decision] The brief explicitly requires at least 70% line coverage on domain logic, measured in CI. It does not identify the exact packages or classes included in the domain-logic coverage calculation.
- **Rationale:** The coverage target and measurement environment are confirmed; the scope of the measured code is not.
- **Decision Status:** Pending Decision
- **Impact:** The team must define the coverage scope consistently in its CI configuration and test report.

**D-40: Verification of Biller Isolation and Modifiability**

- **Related Question:** Q-40
- **Related Requirements:** NFR-Modifiability, FR-15
- **Decision:** [Pending Decision] The brief explicitly requires that adding a biller should touch only the Biller Integration module and configuration. It does not define the exact evidence or verification procedure for demonstrating this.
- **Rationale:** The architectural constraint is confirmed; its verification method is not.
- **Decision Status:** Pending Decision
- **Impact:** The architecture change demonstration and related report need a defined way to show which files or modules changed.
