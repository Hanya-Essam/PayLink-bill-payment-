sequenceDiagram
    autonumber
    actor Customer
    participant Biller
    participant Adapter as Biller Adapter
    participant PP as Payment Processing
    participant Wallet as Wallet & Ledger
    participant Audit as Audit Log
    participant Notif as Notifications

    Note over Biller,PP: The failure can be reported by:<br/>- a TopUpNet callback with result "failed"<br/>- a re-query of an Unknown payment (after 1, 5 or 15 minutes)<br/>- the daily reconciliation showing the biller never received it

    Biller->>Adapter: Payment result = failed (reference)
    Adapter->>PP: Payment failed (reference)
    PP->>PP: Find payment by reference

    break Payment is already Failed or Refunded (duplicate report)
        PP->>PP: Ignore and log the duplicate
    end

    PP->>PP: Status = Failed
    PP->>Wallet: Release hold (RELEASE ledger entry)
    Wallet-->>PP: Funds back in available balance
    PP->>Audit: Record money movement (who = system, why = biller refused)
    PP->>PP: Status = Refunded

    PP-)Notif: Payment failed event
    Notif-)Customer: SMS + push: payment failed, money returned