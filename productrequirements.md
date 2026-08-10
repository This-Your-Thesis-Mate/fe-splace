# PRD — Splace Frontend Credit-Based Billing

## 1. Informasi Produk

**Product:** Splace Control Plane Frontend
**Repository:** `This-Your-Thesis-Mate/fe-splace`
**Backend:** `splace-control-plane`
**Framework:** Next.js 16
**Language:** TypeScript
**UI:** Tailwind CSS + Radix UI
**Business Model:** Credit-Based / Usage-Based Billing
**AI Model:** GPT-5 mini
**Tokenization:** `gpt-tokenizer`

Frontend berfungsi sebagai antarmuka pengguna untuk fitur Control Plane, terutama:

* Tenant management
* Feature management
* Credit wallet
* Top-up
* Payment
* Token usage
* Credit transaction
* Pricing
* Revenue monitoring untuk administrator

Frontend tidak menjalankan proses AI.

---

# 2. Existing Frontend Context

Repository saat ini menggunakan struktur Next.js App Router dengan route group:

```text
app/
├── (auth)/
├── (dashboard)/
│   └── dashboard/
│       ├── api-keys/
│       ├── features/
│       ├── settings/
│       ├── tenants/
│       └── page.tsx
│
└── (admin)/
    └── admin/
```

Struktur ini dipertahankan.

Fitur billing akan ditambahkan ke area `(dashboard)` dan `(admin)` sesuai role pengguna.

---

# 3. Product Goals

Frontend harus memungkinkan Tenant:

1. Melihat saldo credit.
2. Melakukan top-up.
3. Melihat status pembayaran.
4. Melihat riwayat credit.
5. Melihat penggunaan token.
6. Melihat pricing.
7. Mengetahui credit yang dikonsumsi.

Administrator harus dapat:

1. Melihat seluruh tenant.
2. Melihat saldo tenant.
3. Mengelola feature.
4. Mengelola token pricing.
5. Melihat transaksi.
6. Melihat revenue.
7. Melakukan credit adjustment.

---

# 4. User Roles

## 4.1 Tenant User

Akses:

```text
Dashboard
Credit Wallet
Top Up
Transactions
Usage
Pricing
API Keys
Features
Settings
```

Tenant hanya dapat melihat data miliknya.

---

## 4.2 Administrator

Akses:

```text
Admin Dashboard
Tenants
Features
Pricing
Payments
Transactions
Revenue
Credit Adjustment
```

Administrator dapat melihat data lintas tenant sesuai authorization backend.

---

# 5. Information Architecture

## Tenant

```text
Dashboard
│
├── Overview
│
├── Credits
│   ├── Wallet
│   ├── Top Up
│   ├── Transactions
│   └── Usage
│
├── Features
├── API Keys
└── Settings
```

## Administrator

```text
Admin
│
├── Overview
├── Tenants
├── Features
├── Pricing
├── Payments
├── Credit Transactions
└── Revenue
```

---

# 6. Dashboard

Dashboard Tenant harus menjadi pusat informasi penggunaan layanan.

## KPI Cards

Tampilkan:

```text
Current Credit
Total Top Up
Total Credit Used
Total Token Usage
```

Contoh:

```text
┌────────────────────┐
│ Current Balance    │
│ 12,450 Credits     │
└────────────────────┘

┌────────────────────┐
│ Total Used         │
│ 4,230 Credits      │
└────────────────────┘

┌────────────────────┐
│ Token Usage        │
│ 1.2M Tokens        │
└────────────────────┘

┌────────────────────┐
│ Total Top Up       │
│ Rp500.000          │
└────────────────────┘
```

---

# 7. Credit Wallet

Route:

```text
/dashboard/credits
```

Halaman menampilkan:

```text
Current Balance
Credit Purchased
Credit Used
Last Transaction
```

Balance berasal dari backend.

Frontend tidak boleh menghitung saldo berdasarkan transaction history.

Backend merupakan source of truth.

---

# 8. Credit Balance Component

Komponen:

```text
CreditBalanceCard
```

Menampilkan:

```text
1,250 Credits
```

dan tombol:

```text
Top Up
```

Jika balance rendah:

```text
Low credit balance
Top up your credits to continue using Splace.
```

Frontend hanya memberikan indikator visual.

Keputusan apakah usage boleh dilakukan tetap berada di backend.

---

# 9. Top Up

Route:

```text
/dashboard/credits/top-up
```

Halaman menampilkan pilihan credit.

Contoh:

|   Payment | Credit |
| --------: | -----: |
|  Rp50.000 |    500 |
| Rp100.000 |  1.000 |
| Rp250.000 |  2.500 |
| Rp500.000 |  5.000 |

---

# 10. Top-Up Flow

```text
Select Amount
      │
      ▼
Review Order
      │
      ▼
Create TopUpOrder
      │
      ▼
Payment
      │
      ▼
Payment Status
      │
      ├── SUCCESS
      │
      ├── FAILED
      │
      └── PENDING
```

Frontend tidak langsung menambahkan credit setelah tombol pembayaran ditekan.

Credit hanya berubah setelah backend mengonfirmasi payment berhasil.

---

# 11. Top-Up Confirmation

Sebelum membuat order:

```text
Credit Amount
Payment Amount
Currency
```

ditampilkan.

Contoh:

```text
You're purchasing

1,000 Credits

Total
Rp100,000

[ Continue to Payment ]
```

---

# 12. Payment Status

Route:

```text
/dashboard/credits/top-up/[id]
```

Status UI:

### Pending

```text
Payment pending
We're waiting for payment confirmation.
```

### Success

```text
Payment successful
1,000 credits have been added to your wallet.
```

### Failed

```text
Payment failed
Your payment was not completed.
```

### Expired

```text
Payment expired
This payment session has expired.
```

---

# 13. Transaction History

Route:

```text
/dashboard/credits/transactions
```

Tabel:

| Date   | Type   | Amount | Balance | Reference |
| ------ | ------ | -----: | ------: | --------- |
| 10 Aug | Top Up | +1,000 |   1,000 | TOP-001   |
| 10 Aug | Usage  |     -4 |     996 | REQ-001   |
| 10 Aug | Usage  |     -2 |     994 | REQ-002   |

Type:

```text
TOP_UP
USAGE
REFUND
ADJUSTMENT
```

---

# 14. Transaction Detail

User dapat membuka transaksi.

Detail:

```text
Transaction ID
Type
Amount
Balance Before
Balance After
Reference
Description
Created At
```

Untuk usage:

```text
Feature
Model
Input Tokens
Output Tokens
Total Tokens
Credit Cost
```

---

# 15. Token Usage

Route:

```text
/dashboard/credits/usage
```

Halaman menampilkan penggunaan AI.

Tabel:

| Date   | Feature | Model      | Input | Output | Total | Credit |
| ------ | ------- | ---------- | ----: | -----: | ----: | -----: |
| Aug 10 | Chatbot | GPT-5 mini | 1,200 |    400 | 1,600 |      4 |
| Aug 10 | Quiz    | GPT-5 mini | 2,000 |    800 | 2,800 |      7 |

---

# 16. Usage Filters

User dapat melakukan filter:

```text
Date Range
Feature
Model
Transaction Type
```

Contoh:

```text
From: 01 Aug 2026
To: 10 Aug 2026

Feature:
[ All Features ]

Model:
[ GPT-5 mini ]
```

---

# 17. Usage Summary

Tampilkan:

```text
Total Input Tokens
Total Output Tokens
Total Tokens
Total Credit Used
```

Contoh:

```text
Input Tokens
125,400

Output Tokens
48,200

Total
173,600

Credit Used
425
```

---

# 18. Pricing Page

Route:

```text
/dashboard/pricing
```

Menampilkan pricing token.

Contoh:

```text
GPT-5 mini

Input
X Credits / 1K tokens

Output
Y Credits / 1K tokens
```

Pricing berasal dari backend.

Frontend tidak boleh memiliki hardcoded pricing sebagai source of truth.

---

# 19. Pricing Explanation

Tambahkan informasi:

```text
Your AI usage is billed based on token consumption.

Input tokens and output tokens may have
different rates.
```

Contoh kalkulasi:

```text
1,200 Input Tokens
+
400 Output Tokens
=
1,600 Total Tokens
```

Kemudian tampilkan estimated credit berdasarkan pricing backend.

---

# 20. Feature Page

Existing route:

```text
/dashboard/features
```

Tetap digunakan.

Feature menampilkan:

```text
Feature Name
Description
Status
```

Tambahkan informasi:

```text
Usage based
```

Tidak perlu menampilkan subscription plan.

---

# 21. Feature Detail

Feature detail dapat menampilkan:

```text
Feature
Status
Supported Model
Current Token Pricing
```

Contoh:

```text
AI Chatbot

Status:
Available

Model:
GPT-5 mini

Billing:
Based on token usage
```

---

# 22. API Key Page

Existing:

```text
/dashboard/api-keys
```

Tetap dipertahankan.

Tambahkan informasi penggunaan apabila backend mendukung:

```text
Key Name
Created At
Last Used
Status
```

Jangan menampilkan secret API key setelah pembuatan jika backend menerapkan one-time secret display.

---

# 23. Admin Dashboard

Route:

```text
/admin
```

Dashboard administrator menampilkan:

```text
Total Tenants
Active Tenants
Total Revenue
Total Credits Sold
Total Credits Used
Total Token Usage
```

---

# 24. Revenue Dashboard

Route:

```text
/admin/revenue
```

KPI:

```text
Total Revenue
Revenue Today
Revenue This Month
Successful Payments
```

Chart:

```text
Revenue over time
```

Revenue dihitung berdasarkan successful payment dari backend.

Frontend tidak menghitung revenue dari credit usage.

---

# 25. Revenue Table

Tampilkan:

| Date   | Tenant   | Order   |    Amount | Status |
| ------ | -------- | ------- | --------: | ------ |
| Aug 10 | Tenant A | TOP-001 | Rp100.000 | Paid   |
| Aug 10 | Tenant B | TOP-002 | Rp250.000 | Paid   |

Filter:

```text
Date Range
Tenant
Payment Status
Payment Method
```

---

# 26. Admin Tenant Billing

Existing:

```text
/admin/tenants
```

Tambahkan informasi:

```text
Tenant
Status
Credit Balance
Total Top Up
Total Usage
Revenue
```

Contoh:

| Tenant   | Status | Balance | Usage |
| -------- | ------ | ------: | ----: |
| School A | Active |   4,200 | 1,800 |
| School B | Active |   8,100 |   900 |

---

# 27. Admin Tenant Detail

Route:

```text
/admin/tenants/[id]
```

Tab:

```text
Overview
Credit
Transactions
Usage
Payments
```

Credit:

```text
Current Balance
Total Purchased
Total Used
```

Transactions:

```text
Top Up
Usage
Refund
Adjustment
```

---

# 28. Credit Adjustment

Admin dapat melakukan adjustment melalui:

```text
/admin/tenants/[id]/credit
```

Form:

```text
Adjustment Type
[ Add Credit ]
[ Deduct Credit ]

Amount
[ 500 ]

Reason
[ Service compensation ]

[ Confirm Adjustment ]
```

Reason wajib diisi.

Frontend tidak boleh langsung mengubah balance.

Frontend hanya memanggil API adjustment backend.

---

# 29. Feature Management

Existing admin feature management dipertahankan.

Tambahkan:

```text
Feature Code
Feature Name
Status
```

Feature tidak memiliki subscription price.

---

# 30. Token Pricing Management

Route:

```text
/admin/pricing
```

Admin dapat melihat:

```text
Model
Input Rate
Output Rate
Credit Conversion
Effective From
Status
```

Contoh:

```text
GPT-5 mini

Input:
X / 1K tokens

Output:
Y / 1K tokens

Effective:
10 Aug 2026
```

---

# 31. Create Pricing

Admin dapat membuat pricing baru.

Form:

```text
Model
Input Rate
Output Rate
Credit Conversion
Effective From
```

Validation:

```text
Rate >= 0
Effective date valid
Model required
```

Pricing lama tidak boleh diedit untuk mengubah histori transaksi.

---

# 32. Pricing Versioning

Jika pricing berubah:

```text
OLD PRICING
     ↓
Inactive

NEW PRICING
     ↓
Active
```

Frontend menyediakan:

```text
Current Pricing
Pricing History
```

---

# 33. Payment Management

Route:

```text
/admin/payments
```

Tabel:

| Order   | Tenant   | Amount | Method | Status | Date   |
| ------- | -------- | -----: | ------ | ------ | ------ |
| TOP-001 | Tenant A | Rp100K | VA     | Paid   | Aug 10 |

Filter:

```text
Status
Tenant
Date
Payment Method
```

---

# 34. API Integration Layer

Frontend harus memiliki service layer untuk backend.

Contoh:

```text
lib/
└── api/
    ├── tenant.ts
    ├── feature.ts
    ├── credit.ts
    ├── top-up.ts
    ├── payment.ts
    ├── usage.ts
    ├── pricing.ts
    └── revenue.ts
```

Jangan melakukan request API langsung di setiap component.

---

# 35. API Contract

Frontend mengikuti API backend.

## Balance

```http
GET /api/credits/balance
```

Response:

```json
{
  "balance": 1000
}
```

---

## Transactions

```http
GET /api/credits/transactions
```

---

## Top Up

```http
POST /api/credits/top-ups
```

Request:

```json
{
  "creditAmount": 1000
}
```

---

## Payment

```http
POST /api/payments
```

---

## Usage

```http
GET /api/credits/usage
```

---

## Pricing

```http
GET /api/pricing
```

---

# 36. API Error Handling

Frontend harus menangani:

```text
400
401
403
404
409
422
429
500
```

Business errors:

```text
INSUFFICIENT_CREDIT
PAYMENT_FAILED
PAYMENT_EXPIRED
DUPLICATE_TRANSACTION
INVALID_PRICING
FEATURE_UNAVAILABLE
```

---

# 37. Insufficient Credit UX

Ketika backend mengembalikan:

```text
INSUFFICIENT_CREDIT
```

Frontend menampilkan:

```text
Not enough credits

You have 10 credits,
but this request requires 20 credits.

[ Top Up Credits ]
```

Jangan hanya menampilkan error generic.

---

# 38. Loading State

Semua halaman yang mengambil data backend harus memiliki:

```text
Skeleton
Loading indicator
Disabled action
```

Contoh:

```text
Loading balance...
```

---

# 39. Empty State

Jika belum ada transaksi:

```text
No transactions yet.

Your credit transactions will appear here.
```

Jika belum ada usage:

```text
No usage data yet.

Your AI token usage will appear here.
```

Jika belum pernah top-up:

```text
You haven't purchased any credits yet.

[ Top Up Credits ]
```

---

# 40. Error State

Jika API gagal:

```text
Something went wrong.

We couldn't load your credit information.

[ Try Again ]
```

Jangan menampilkan raw backend stack trace.

---

# 41. Toast Notification

Gunakan existing notification system.

Success:

```text
Credits added successfully.
```

Error:

```text
Payment could not be completed.
```

Adjustment:

```text
Credit adjustment completed.
```

---

# 42. Confirmation Dialog

Gunakan confirmation dialog untuk operasi sensitif:

```text
Top Up
Credit Adjustment
Refund
Pricing Update
```

Contoh:

```text
Add 500 credits?

This action will increase the tenant's credit balance.

[ Cancel ] [ Confirm ]
```

---

# 43. Pagination

Transaction, usage, payment, tenant, dan revenue table harus mendukung pagination.

Frontend tidak boleh mengambil seluruh data jika backend menyediakan pagination.

Parameter:

```text
page
limit
sort
order
```

---

# 44. Filtering

Gunakan query parameter.

Contoh:

```text
/dashboard/credits/transactions
?type=USAGE
&page=1
&limit=20
```

Filter state harus dapat dipertahankan ketika user berpindah halaman.

---

# 45. Date Handling

Tanggal dari backend harus ditampilkan menggunakan format yang mudah dibaca:

```text
10 Aug 2026, 21:30
```

Timezone mengikuti timezone aplikasi/user yang telah ditentukan.

Jangan mengubah timestamp secara manual menggunakan string manipulation.

---

# 46. Currency

Untuk monetary value:

```text
IDR
```

Format:

```text
Rp100.000
Rp250.000
Rp500.000
```

Gunakan formatter terpusat.

---

# 47. Credit Formatter

Credit ditampilkan:

```text
1,000 Credits
```

atau:

```text
1.000 Credits
```

sesuai locale aplikasi.

Gunakan utility:

```text
formatCredit()
```

---

# 48. Token Formatter

Token:

```text
1,250
12.5K
1.2M
```

dapat digunakan untuk summary.

Detail transaction tetap menampilkan angka penuh.

Contoh:

```text
1,250,432 tokens
```

---

# 49. Frontend State

Pisahkan:

```text
Server State
UI State
Form State
Authentication State
```

Server state:

```text
Credit
Transactions
Usage
Pricing
Payments
```

Form state:

```text
Top Up
Adjustment
Pricing
```

UI state:

```text
Dialog
Filter
Pagination
Toast
```

---

# 50. Security

Frontend tidak boleh dipercaya sebagai security boundary.

Frontend:

```text
Hide admin menu
```

tidak cukup.

Backend tetap harus melakukan:

```text
Authentication
Authorization
Tenant isolation
Role validation
```

Frontend hanya mencerminkan authorization backend.

---

# 51. Route Protection

Tenant route:

```text
/dashboard/*
```

Admin route:

```text
/admin/*
```

Unauthenticated user:

```text
→ /login
```

Tenant mencoba admin:

```text
→ /403
```

atau redirect sesuai mekanisme authentication existing.

---

# 52. Responsive Design

Semua billing page harus responsive:

```text
Desktop
Tablet
Mobile
```

Transaction table pada mobile dapat menggunakan:

```text
Card
```

atau horizontal scrolling.

---

# 53. Accessibility

Gunakan semantic HTML dan Radix UI.

Requirements:

* Keyboard navigation.
* Visible focus state.
* Accessible labels.
* Dialog focus management.
* Table headers.
* Error messages associated with inputs.
* Color tidak menjadi satu-satunya indikator status.

---

# 54. Component Structure

Recommended:

```text
components/
├── billing/
│   ├── CreditBalanceCard.tsx
│   ├── CreditSummary.tsx
│   ├── TopUpForm.tsx
│   ├── TopUpSummary.tsx
│   ├── PaymentStatus.tsx
│   ├── CreditTransactionTable.tsx
│   ├── CreditTransactionDetail.tsx
│   ├── UsageTable.tsx
│   ├── UsageSummary.tsx
│   ├── PricingTable.tsx
│   └── CreditAdjustmentDialog.tsx
│
└── admin/
    ├── RevenueSummary.tsx
    ├── RevenueChart.tsx
    ├── PaymentTable.tsx
    └── TenantBillingSummary.tsx
```

---

# 55. Page Structure

Tenant:

```text
app/(dashboard)/dashboard/
├── credits/
│   ├── page.tsx
│   ├── top-up/
│   │   └── page.tsx
│   ├── transactions/
│   │   └── page.tsx
│   └── usage/
│       └── page.tsx
│
└── pricing/
    └── page.tsx
```

Admin:

```text
app/(admin)/admin/
├── revenue/
│   └── page.tsx
├── payments/
│   └── page.tsx
├── pricing/
│   └── page.tsx
└── tenants/
    └── [id]/
        ├── page.tsx
        ├── credit/
        │   └── page.tsx
        ├── transactions/
        │   └── page.tsx
        └── usage/
            └── page.tsx
```

---

# 56. Dashboard Navigation

Tenant sidebar:

```text
Dashboard

Workspace
├── Features
├── API Keys
└── Settings

Billing
├── Credits
├── Top Up
├── Transactions
├── Usage
└── Pricing
```

Admin sidebar:

```text
Overview

Management
├── Tenants
├── Features
└── Pricing

Billing
├── Payments
├── Transactions
└── Revenue
```

---

# 57. Do Not Implement

Frontend **tidak perlu**:

```text
Subscription page
Plan comparison
Monthly subscription
Annual subscription
Upgrade plan
Downgrade plan
Feature locking by plan
```

Karena business model:

```text
Credit + Usage
```

bukan subscription.

---

# 58. Frontend-to-Backend Responsibility

| Responsibility      | Frontend | Backend  |
| ------------------- | -------- | -------- |
| Display balance     | ✓        | ✓ Source |
| Calculate balance   | ✗        | ✓        |
| Create top-up       | ✓        | ✓        |
| Process payment     | UI       | ✓        |
| Confirm payment     | ✗        | ✓        |
| Count tokens        | ✗        | ✓        |
| Calculate billing   | ✗        | ✓        |
| Deduct credit       | ✗        | ✓        |
| Transaction ledger  | Display  | ✓        |
| Pricing source      | Display  | ✓        |
| Revenue calculation | Display  | ✓        |
| Authorization       | UI       | ✓        |
| Tenant isolation    | UI       | ✓        |

**Prinsip penting:** frontend hanya menampilkan dan mengirimkan command. Semua keputusan bisnis berada di `splace-control-plane`.

---

# 59. Implementation Phase

## Phase 1 — Frontend Billing Foundation

Implementasi:

* Billing navigation.
* Credit types.
* API client.
* Credit balance.
* Loading/error/empty states.

Output:

```text
/dashboard/credits
```

---

## Phase 2 — Top Up

Implementasi:

* Credit packages.
* Top-up form.
* Order confirmation.
* Payment status.
* Success/failure page.

Output:

```text
/dashboard/credits/top-up
```

---

## Phase 3 — Transaction

Implementasi:

* Transaction table.
* Transaction detail.
* Filter.
* Pagination.

Output:

```text
/dashboard/credits/transactions
```

---

## Phase 4 — Token Usage

Implementasi:

* Usage summary.
* Usage table.
* Token statistics.
* Feature filter.
* Model filter.
* Date range.

Output:

```text
/dashboard/credits/usage
```

---

## Phase 5 — Pricing

Implementasi:

* Pricing page.
* Current model pricing.
* Pricing history.

Output:

```text
/dashboard/pricing
```

---

## Phase 6 — Admin Billing

Implementasi:

```text
Revenue
Payments
Tenant Billing
Credit Adjustment
Pricing Management
```

---

## Phase 7 — UX Hardening

Implementasi:

* Responsive UI.
* Accessibility.
* Loading states.
* Error states.
* Empty states.
* Confirmation dialogs.
* Toast notifications.

---

# 60. Acceptance Criteria

## Dashboard

* [ ] Credit balance tampil.
* [ ] Total usage tampil.
* [ ] Total token usage tampil.
* [ ] Total top-up tampil.
* [ ] Data berasal dari backend.

## Top Up

* [ ] User dapat memilih jumlah credit.
* [ ] Harga ditampilkan.
* [ ] User dapat membuat order.
* [ ] Payment status tampil.
* [ ] Success state tampil.
* [ ] Failed state tampil.
* [ ] Credit tidak bertambah sebelum backend mengonfirmasi payment.

## Transactions

* [ ] History dapat dilihat.
* [ ] Pagination tersedia.
* [ ] Filter tersedia.
* [ ] Detail transaksi tersedia.
* [ ] Balance before/after ditampilkan.

## Usage

* [ ] Input token ditampilkan.
* [ ] Output token ditampilkan.
* [ ] Total token ditampilkan.
* [ ] Model ditampilkan.
* [ ] Credit cost ditampilkan.
* [ ] Filter tersedia.

## Pricing

* [ ] Current pricing tampil.
* [ ] Model tampil.
* [ ] Input rate tampil.
* [ ] Output rate tampil.
* [ ] Pricing history dapat dilihat.

## Admin

* [ ] Revenue dashboard tersedia.
* [ ] Payment list tersedia.
* [ ] Tenant billing tersedia.
* [ ] Credit adjustment tersedia.
* [ ] Pricing management tersedia.

---

# 61. Definition of Done

Frontend dianggap selesai apabila:

1. Billing navigation tersedia.
2. Tenant dapat melihat balance.
3. Tenant dapat melakukan top-up.
4. Payment status dapat dilihat.
5. Transaction history tersedia.
6. Token usage tersedia.
7. Pricing tersedia.
8. Admin dapat melihat revenue.
9. Admin dapat melihat payment.
10. Admin dapat melihat billing Tenant.
11. Admin dapat melakukan credit adjustment.
12. Admin dapat mengelola pricing.
13. Semua data billing berasal dari backend.
14. Frontend tidak melakukan credit calculation sebagai source of truth.
15. Frontend tidak melakukan token counting.
16. Frontend tidak menyimpan secret payment credential.
17. Tenant isolation diterapkan oleh backend.
18. Loading, error, dan empty state tersedia.
19. Responsive layout tersedia.
20. Existing dashboard functionality tetap berjalan.

---

# 62. Final Frontend Architecture

```text
                         SPLACE FRONTEND
                              │
             ┌────────────────┴────────────────┐
             │                                 │
             ▼                                 ▼
        TENANT AREA                       ADMIN AREA
             │                                 │
             ▼                                 ▼
        Dashboard                          Overview
             │                                 │
       ┌─────┴──────┐                   ┌──────┼──────┐
       │            │                   │      │      │
       ▼            ▼                   ▼      ▼      ▼
    Credits       Usage              Tenants Payments Revenue
       │            │                   │
       ├── Wallet   │                   └── Billing
       ├── Top Up   │
       ├── History  │
       └── Pricing  │
                    │
                    ▼
             CONTROL PLANE API
                    │
                    ▼
             Credit / Billing
                    │
       ┌────────────┼────────────┐
       ▼            ▼            ▼
     Wallet       Usage       Payment
       │            │            │
       ▼            ▼            ▼
   Credit TX    TokenUsage   TopUpOrder
```

# 63. Core Principle

Frontend `fe-splace` berperan sebagai **Control Plane UI**.

Frontend:

```text
Display
Input
Navigation
Filtering
Visualization
Command
```

Backend `splace-control-plane`:

```text
Business Rules
Token Counting
Pricing
Credit Calculation
Wallet
Payment
Transaction
Authorization
Tenant Isolation
```

Dengan demikian kedua repository memiliki boundary yang jelas:

```text
fe-splace
      │
      │ HTTP API
      ▼
splace-control-plane
      │
      ├── Tenant
      ├── Feature
      ├── Credit
      ├── Token Usage
      ├── Pricing
      ├── Top Up
      └── Payment
```

Frontend tidak boleh menjadi sumber kebenaran untuk saldo, harga, token, maupun billing.
