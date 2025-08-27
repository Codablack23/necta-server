# Transaction and Wallet System Documentation

## Overview

This system manages user wallets, transactions, and payments related to services/invoices with a clear audit trail for funds flow, including escrow and charges.

---

## Key Concepts

- **Wallet**: Represents a balance container scoped to a user or system entity.
- **Transaction**: Represents a credit or debit event on a wallet.
- **Invoice**: Connects users, vendors, and services. Acts as the central join for transactions related to service payments.
- **Escrow and Charges**: Handled via duplicated transactions across user, system, and vendor wallets for clarity and traceability.

---

## Transaction Flow Examples

### User Funds Wallet

| Transaction ID | Wallet Type   | Type   | Purpose | Related Invoice/Service |
|----------------|--------------|--------|---------|------------------------|
| 1              | User Wallet  | CREDIT | FUNDING | null                   |

### User Pays for Service

| Transaction ID | Wallet Type       | Type   | Purpose | Related Invoice/Service |
|----------------|-------------------|--------|---------|------------------------|
| 2              | User Wallet       | DEBIT  | PAYMENT | Invoice #123           |
| 3              | System/Admin Wallet| CREDIT | ESCROW  | Invoice #123           |

### Service Completes and Payout to Vendor

| Transaction ID | Wallet Type       | Type   | Purpose        | Related Invoice/Service |
|----------------|-------------------|--------|----------------|------------------------|
| 4              | System/Admin Wallet| DEBIT  | ESCROW_RELEASE | Invoice #123           |
| 5              | Vendor Wallet     | CREDIT | PAYMENT        | Invoice #123           |

---

## Data Relationships

- The **Invoice entity** serves as a join table connecting:
  - **User** (payer)
  - **Vendor** (service provider)
  - **Transactions** related to payments, escrow, refunds, and charges.

- Each **Transaction references the Invoice** it belongs to, ensuring traceability.

---

## Transaction Entity Fields

- `id` (UUID): Unique identifier.
- `wallet` (WalletEntity): The wallet affected by this transaction.
- `type` (enum): `DEBIT` or `CREDIT`.
- `purpose` (enum): Examples include `FUNDING`, `PAYMENT`, `ESCROW`, `ESCROW_RELEASE`, `REFUND`.
- `amount` (integer): Stored in the smallest currency unit (e.g., kobo, cents), integer type for precision.
- `currency` (string): ISO currency code.
- `invoiceId` (UUID, nullable): Links to invoice for service-related transactions.
- `isEscrow` (boolean): Marks escrow-related transactions.
- `created_at`, `updated_at`, `deleted_at`: Timestamps for audit.
- Other metadata fields as needed (e.g., `source`, `description`).

---

## Wallet Entity (Summary)

- `id` (UUID)
- `userId` (UUID, nullable): Null for system wallets.
- `balance` (computed): Sum of transactions.
- `currency` (string)
- Other fields such as `type` (e.g., user, system, vendor), `status`.

---

## Business Rules

- Users **must fund their wallets before making payments**.
- **No direct wallet-to-wallet transfers**; all transfers are service/escrow related.
- Transactions are **duplicated per wallet** for debits and credits, ensuring a clear ledger.
- Admin sees system wallet transactions (escrow, charges), users see user wallet transactions.
- Invoice linkage provides clarity and traceability for payments and payouts.
