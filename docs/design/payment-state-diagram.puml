stateDiagram-v2
    direction LR

    Initiated : Initiated<br/>Checks run
    FundsHeld : FundsHeld<br/>Funds reserved
    SentToBiller : SentToBiller<br/>Awaiting result
    Unknown : Unknown<br/>Funds stay held
    Failed : Failed<br/>Biller refused
    Rejected : Rejected<br/>Not charged
    Completed : Completed<br/>Biller paid
    Refunded : Refunded<br/>Hold released

    [*] --> Initiated
    Initiated --> FundsHeld : checks pass
    Initiated --> Rejected : fails checks
    FundsHeld --> SentToBiller : call biller
    SentToBiller --> Completed : biller confirms
    SentToBiller --> Unknown : 10s timeout
    SentToBiller --> Failed : biller refuses
    Unknown --> Completed : late success
    Unknown --> Failed : confirmed not received
    Failed --> Refunded : release hold

    classDef progress fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    classDef final fill:#E1F5EE,stroke:#0F6E56,color:#085041

    class Initiated, FundsHeld, SentToBiller, Unknown, Failed progress
    class Rejected, Completed, Refunded final


*Legend:* purple = in progress, green = final state.