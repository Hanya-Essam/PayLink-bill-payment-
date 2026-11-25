# PayLink – Domain Class Diagram

mermaid
classDiagram
    class Admin {
        id
        name
        email
    }

    class SupportEmployee {
        id
        name
        email
    }

    class Customer {
        id
        name
        email
        isVerified
        isBlocked
    }

    class Agent {
        id
        name
        shopName
    }

    class Wallet {
        id
        currency
    }

    class Payment {
        id
        billAmount
        feeAmount
        totalAmount
        commissionAmount
        status
        createdAt
        billReference
        idempotencyKey
    }

    class Biller {
        id
        name
        isActive
    }

    class Service {
        id
        name
        isActive
        requiredFields
    }

    class LedgerEntry {
        id
        amount
        type
        createdAt
    }

    class FeeRule {
        id
        name
        type
        value
        minFee
        isActive
    }

    class Notification {
        id
        type
        channel
        message
        status
        attemptCount
        createdAt
    }

    class PaymentStatus {
        <<enumeration>>
        Initiated
        FundsHeld
        SentToBiller
        Completed
        Failed
        Unknown
        Rejected
        Refunded
    }

    %% Customer relationships
    Customer "0..1" -- "1" Wallet : owns
    Customer "1" -- "0..*" Payment : makes

    %% Agent relationships
    Agent "0..1" -- "1" Wallet : owns
    Agent "0..1" -- "0..*" Payment : processes

    %% Wallet and payment relationships
    Wallet "1" -- "0..*" Payment : used for
    Wallet "1" -- "0..*" LedgerEntry : has
    Payment "0..1" -- "0..*" LedgerEntry : causes

    %% Biller and service relationships
    Biller "1" -- "1..*" Service : provides
    Service "1" -- "0..*" Payment : used in

    %% Fee rules
    Service "1" -- "0..*" FeeRule : has

    %% Notifications
    Payment "1" -- "0..*" Notification : generates

    %% Admin responsibilities
    Admin "1" -- "0..*" Biller : manages
    Admin "1" -- "0..*" Service : manages

    %% Support employee responsibilities
    SupportEmployee ..> Customer : blocks / unblocks
    SupportEmployee ..> Payment : searches / approves refund

    Payment --> PaymentStatus