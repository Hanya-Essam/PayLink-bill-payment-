sequenceDiagram
    autonumber
    actor Customer
    participant API as Payment API
    participant PP as Payment Processing
    participant Fees as Fees & Commissions
    participant Fraud as Fraud Checks
    participant Wallet as Wallet & Ledger
    participant Adapter as Biller Adapter
    participant Biller
    participant Notif as Notifications

    Customer->>API: Pay bill (service, account number, amount, idempotencyKey)
    API->>PP: processPayment(request)
    PP->>PP: Check idempotencyKey

    alt Duplicate request
        PP-->>API: Original result
        API-->>Customer: Original result
    else New request
        PP->>PP: Create payment [Initiated]

        PP->>Fees: Calculate fee
        Fees-->>PP: Fee and total

        PP->>Fraud: Check limits, velocity and blocked account
        Fraud-->>PP: Result

        break Fraud check fails
            PP->>PP: Status = Rejected
            PP-->>API: Rejected (reason)
            API-->>Customer: Payment rejected (reason)
        end

        PP->>Wallet: Hold total
        Note right of Wallet: One atomic step:<br/>check balance + hold + HOLD ledger entry
        Wallet-->>PP: Held / Insufficient funds

        break Insufficient funds
            PP->>PP: Status = Rejected
            PP-->>API: Rejected (insufficient funds)
            API-->>Customer: Payment rejected (insufficient funds)
        end

        PP->>PP: Status = FundsHeld
        PP->>Adapter: Send payment (reference)
        PP->>PP: Status = SentToBiller
        Adapter->>Biller: Pay bill (biller's own format)

        alt Biller confirms
            Biller-->>Adapter: Paid
            Adapter-->>PP: Confirmed
            PP->>Wallet: Capture hold (CHARGE ledger entry)
            PP->>Fees: Record fee income and agent commission
            PP->>PP: Status = Completed
            PP-->>API: Completed
            API-->>Customer: Payment completed
            PP-)Notif: Payment completed event
            Notif-)Customer: SMS + push
        else Biller refuses
            Biller-->>Adapter: Refused (error code)
            Adapter-->>PP: Refused
            PP->>PP: Status = Failed
            PP->>Wallet: Release hold (RELEASE ledger entry)
            PP->>PP: Status = Refunded
            PP-->>API: Failed (reason)
            API-->>Customer: Payment failed, money returned
            PP-)Notif: Payment failed event
            Notif-)Customer: SMS + push
        else No answer within 10 seconds
            Adapter-->>PP: Timeout
            PP->>PP: Status = Unknown
            Note over PP,Wallet: Funds stay held (never released automatically).<br/>Re-queried after 1, 5 and 15 minutes, then reconciliation.
            PP-->>API: Processing
            API-->>Customer: Payment is being processed
        end
    end