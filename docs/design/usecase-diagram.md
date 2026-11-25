flowchart LR

    %% ===== Primary actors =====
    Customer["Customer"]
    Agent["PayLink Agent"]
    Support["Support Employee"]
    Admin["System Administrator"]

    %% ===== Secondary actors =====
    Biller["Biller Organization"]
    Notif["Notification Provider"]

    subgraph PayLink["PayLink System"]
        direction TB
        UC1(["Register"])
        UC2(["Log In"])
        UC3(["Upgrade to Verified"])
        UC4(["View Wallet and History"])
        UC5(["Top Up Wallet"])
        UC6(["Browse Billers and Services"])
        UC7(["Inquire Bill"])
        UC8(["Pay Bill"])
        UC9(["Track Payment Status"])
        UC10(["Request Refund"])
        UC11(["Check Limits and Fraud Rules"])
        UC12(["Search Payment History"])
        UC13(["Block or Unblock Account"])
        UC14(["Approve Refund"])
        UC15(["Review Reconciliation Report"])
        UC16(["Manage Billers and Services"])
        UC17(["Configure Fees and Limits"])
        UC18(["View Daily Reports"])
    end

    Customer --- UC1
    Customer --- UC2
    Customer --- UC3
    Customer --- UC4
    Customer --- UC5
    Customer --- UC6
    Customer --- UC7
    Customer --- UC8
    Customer --- UC9
    Customer --- UC10

    Agent --- UC2
    Agent --- UC5
    Agent --- UC8

    Support --- UC2
    Support --- UC12
    Support --- UC13
    Support --- UC14
    Support --- UC15

    Admin --- UC2
    Admin --- UC16
    Admin --- UC17
    Admin --- UC18

    UC7 --- Biller
    UC8 --- Biller
    UC15 --- Biller
    UC8 --- Notif

    UC8 -. "«include»" .-> UC11