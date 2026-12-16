# VNEXT Internship CRM

An enterprise B2B sales management solution built on **Microsoft Power Platform** and **Dataverse**. It governs the end-to-end commercial lifecycle—from lead capture and qualification through opportunity pipeline management, product line pricing, manager approvals, and sales activity tracking.

---

## Architecture & Scope

- **Core Platform:** Microsoft Dataverse, Power Apps (Model-driven App & PCF), Power Automate, Power BI, Copilot Studio
- **Extensibility:** C# Dataverse Plugins & Custom APIs, JavaScript Form/Command Handlers
- **Tooling & DevOps:** Power Platform CLI (`pac`), Visual Studio Code, Git & GitHub

---

## Environment & Solution Standards

| Setting | Value |
| **Solution Name** | `VNEXTInternshipCRM` |
| **Solution Type** | Unmanaged (Source Control) |
| **Publisher Prefix** | `vn_` |
| **Environment Type** | Developer (Asia Pacific) |
| **Base Currency** | USD (`$`) |
| **Time Standard** | UTC |
| **Baseline Tag** | `v0.1.0` |

### Numeric & Currency Precision

| Data Type | Precision |
| **Unit Prices** | 4 decimal places |
| **Quantities** | 3 decimal places |
| **Discounts** | 2 decimal places |
| **Calculated Monetary Totals** | 2 decimal places |

## Dataverse Data Model

### Custom Tables (`vn_`)

| Display Name | Schema Name | Purpose |
| **Lead** | `vn_lead` | Captures initial prospects, qualification status, and disqualification reasons |
| **Opportunity** | `vn_opportunity` | Tracks qualified B2B deals across pipeline stages (`Qualify` → `Close`) |
| **Product** | `vn_product` | Maintains the B2B product catalog and standard pricing |
| **Opportunity Line** | `vn_opportunityline` | Stores line-item quantities, unit prices, discounts, and extended amounts |
| **Approval Request** | `vn_approvalrequest` | Records manager discount/deal approval requests and audit decisions |

### Native Tables & Alternate Keys

- **Native Tables:** `Account`, `Contact`, `Task`, `Phone Call`
- **Alternate Keys:**
  - `vn_opportunity`: `vn_originatinglead` _(enforces 1:1 deal-per-qualified-lead integrity)_
  - `vn_product`: `vn_sku`
  - `task`: `vn_automationkey` _(prevents duplicate automated follow-up tasks)_

## Repository Structure

```text
├── docs/
│   ├── M0-project-foundation.md
│   ├── M1-dataverse-data-model.md
│   ├── data-dictionary.md
│   ├── relationship-cascade-matrix.md
│   └── diagrams/
│       ├── high-level-architecture.png
│       └── entity-relationship-diagram.png
├── solutions/
│   └── VNEXTInternshipCRM/        # Unpacked Dataverse solution (.cdsproj)
└── README.md
```
