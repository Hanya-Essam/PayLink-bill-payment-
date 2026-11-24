# PayLink – ER Diagram
```mermaid 
---
config:
  theme: base
---


erDiagram

    %% ===== People =====
    CUSTOMER {
        uid id PK
        varchar name
        varchar phone UK
        varchar email UK
        varchar verification_level "BASIC or VERIFIED"
        boolean is_blocked
        timestamp created_at
    }
     
    AGENT {
        uid id PK
        varchar name
        varchar phone UK
        varchar shop_name
        boolean is_blocked
        timestamp created_at
    }
    ADMIN {
        uid id PK
        varchar name
        varchar email UK
        varchar role "ADMIN or SUPPORT"
        timestamp created_at
    }

    %% ===== Money =====
    WALLET {
        uid id PK
        uid customer_id FK, UK "null for agent wallets"
        uid agent_id FK, UK "null for customer wallets"
        varchar currency "EGP"
        timestamp created_at
    }
    LEDGER_ENTRY {
        uid id PK
        uid wallet_id FK
        uid payment_id FK "null for top-ups"
        varchar type "TOP_UP, HOLD, RELEASE, CHARGE, FEE, COMMISSION, REFUND"
        numeric(14,2) amount
        timestamp created_at
    }

    %% ===== Billers and fees =====
    BILLER {
        uid id PK
        varchar name UK
        varchar protocol "REST, SOAP, CALLBACK, BATCH"
        boolean is_active
    }
    SERVICE {
        uid id PK
        uid biller_id FK
        varchar name
        jsonb required_fields
        numeric(14,2) min_amount
        numeric(14,2) max_amount
        boolean is_active
    }
    FEE_RULE {
        uid id PK
        uid service_id FK
        varchar fee_type "FIXED, PERCENTAGE, TIERED"
        numeric(14,2) fixed_amount
        numeric(5,4) percentage
        numeric(14,2) min_fee
        numeric(14,2) tier_threshold
        numeric(14,2) low_tier_fee
        numeric(14,2) high_tier_fee
        boolean is_active
    }
    PROMOTION {
        uid id PK
        uid biller_id FK
        date start_date
        date end_date
    }
    SYSTEM_SETTING {
        varchar key PK "e.g. BASIC_DAILY_LIMIT"
        varchar value
        timestamp updated_at
    }

    %% ===== Payments =====
    PAYMENT {
        uid id PK
        varchar reference UK
        varchar idempotency_key UK
        uid customer_id FK
        uid agent_id FK "null if paid in the app"
        uid service_id FK
        varchar account_number "meter or phone number"
        numeric(14,2) bill_amount
        numeric(14,2) fee_amount
        numeric(14,2) total_amount
        numeric(14,2) commission_amount
        varchar status "8 life-cycle states"
        timestamp created_at
        timestamp updated_at
    }
    PAYMENT_STATUS_HISTORY {
        uid id PK
        uid payment_id FK
        varchar from_status
        varchar to_status
        varchar reason
        timestamp changed_at
    }
    NOTIFICATION {
        uid id PK
        uid payment_id FK 
        varchar channel "SMS, EMAIL, PUSH"
        varchar status "PENDING, SENT, UNDELIVERED"
        int attempts
        timestamp created_at
    }

    %% ===== Control =====
    AUDIT_LOG {
        uid id PK
        uid admin_id FK "null if done by the system"
        varchar action
        varchar reason
        jsonb details
        timestamp created_at
    }
    SETTLEMENT_FILE {
        uid id PK
        uid biller_id FK
        date settlement_date
        timestamp received_at
    }
    RECONCILIATION_ITEM {
        uid id PK
        uid settlement_file_id FK
        uid payment_id FK "null if missing in PayLink"
        varchar difference_type
        boolean reviewed
    }

    %% ===== Relationships =====
    CUSTOMER |o--|| WALLET : owns
    AGENT |o--|| WALLET : owns
    WALLET ||--o{ LEDGER_ENTRY : records
    PAYMENT |o--o{ LEDGER_ENTRY : causes

    BILLER ||--|{ SERVICE : provides
    SERVICE ||--o{ FEE_RULE : "priced by"
    BILLER ||--o{ PROMOTION : has

    CUSTOMER ||--o{ PAYMENT : makes
    AGENT |o--o{ PAYMENT : "pays on behalf"
    SERVICE ||--o{ PAYMENT : "paid through"
    PAYMENT ||--|{ PAYMENT_STATUS_HISTORY : has
    PAYMENT ||--o{ NOTIFICATION : triggers

    ADMIN |o--o{ AUDIT_LOG : performs
    BILLER ||--o{ SETTLEMENT_FILE : sends
    SETTLEMENT_FILE ||--o{ RECONCILIATION_ITEM : reveals
    PAYMENT |o--o{ RECONCILIATION_ITEM : concerns
```
