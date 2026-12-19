# VNEXT Internship CRM

An enterprise B2B sales management solution built on **Microsoft Power Platform** and **Dataverse**. It governs the end-to-end commercial lifecycle—from lead capture and qualification through opportunity pipeline management, product line pricing, manager approvals, and sales activity tracking.

## Architecture & Scope

- **Core Platform:** Microsoft Dataverse, Power Apps (Model-driven App & PCF), Power Automate, Power BI, Copilot Studio
- **Extensibility:** C# Dataverse Plugins & Custom APIs, JavaScript Form/Command Handlers
- **Tooling & DevOps:** Power Platform CLI (`pac`), Visual Studio Code, Git & GitHub

## Environment & Solution Standards

| Setting              | Value                      |
| -------------------- | -------------------------- |
| **Solution Name**    | `VNEXTInternshipCRM`       |
| **Solution Type**    | Unmanaged (Source Control) |
| **Publisher Prefix** | `vn_`                      |
| **Environment Type** | Developer (Asia Pacific)   |
| **Base Currency**    | USD (`$`)                  |
| **Time Standard**    | UTC                        |
| **Baseline Tag**     | `v0.1.0`                   |

### Numeric & Currency Precision

| Data Type                      | Precision        |
| ------------------------------ | ---------------- |
| **Unit Prices**                | 4 decimal places |
| **Quantities**                 | 3 decimal places |
| **Discounts**                  | 2 decimal places |
| **Calculated Monetary Totals** | 2 decimal places |

## Dataverse Data Model

### Custom Tables (`vn_`)

| Display Name         | Schema Name          | Purpose                                                                        |
| -------------------- | -------------------- | ------------------------------------------------------------------------------ |
| **Lead**             | `vn_lead`            | Captures initial prospects, qualification status, and disqualification reasons |
| **Opportunity**      | `vn_opportunity`     | Tracks qualified B2B deals across pipeline stages (`Qualify` → `Close`)        |
| **Product**          | `vn_product`         | Maintains the B2B product catalog and standard pricing                         |
| **Opportunity Line** | `vn_opportunityline` | Stores line-item quantities, unit prices, discounts, and extended amounts      |
| **Approval Request** | `vn_approvalrequest` | Records manager discount/deal approval requests and audit decisions            |

### Native Tables & Alternate Keys

- **Native Tables:** `Account`, `Contact`, `Task`, `Phone Call`
- **Alternate Keys:**
  - `vn_opportunity`: `vn_originatinglead` _(enforces 1:1 deal-per-qualified-lead integrity)_
  - `vn_product`: `vn_sku`
  - `task`: `vn_automationkey` _(prevents duplicate automated follow-up tasks)_

### Getting Started & PAC CLI Workflow

**Prerequisites**

- Authorized Microsoft Power Platform organizational account with access to the target Dataverse environment
- Power Platform CLI (pac)
- Git & Visual Studio Code

1. Authenticate & Verify Environment
   (PowerShell)
   pac auth create --environment https://org1c44ddcb.crm12.dynamics.com
   pac auth list
   pac org who

2. Publish & Sync Solution Changes
   Run inside the directory containing the .cdsproj file to pull latest Dataverse customizations into source control:
   (PowerShell)
   pac solution publish
   pac solution sync --packagetype Unmanaged
   (Optional) Export a standalone unmanaged .zip backup:
   pac solution export --name VNEXTInternshipCRM --path ./VNEXTInternshipCRM.zip --managed false

3. Review & Commit to GitHub
   git status
   git add .
   git commit -m "feat(dataverse): update CRM schema and solution components"
   git push

## Development Conventions

- Custom Dataverse components use the vn publisher prefix.
- Solution changes are synchronized and reviewed before committing.
- Only synthetic data is used for development and testing.
- Credentials and secrets must not be committed to source control.
- Commit messages describe the implemented changes.

## Model-Driven Application & Security

- **Application:** Sales App (`vn_SalesApp`)
- **Navigation:** Sales, Customers, Work, Catalog, Governance, and Dashboards.
- **UI Components:** 13 system views, 4 native charts, and 2 standard dashboards, supporting ownership-based access and business unit isolation.
- **Dashboards:** Rep Workspace and Manager Overview.
- **Business Process Flow:** Qualify → Develop → Propose → Close.
- **Business Units:** Sales A and Sales B.
- **Security Roles:** Sales Representative, Sales Manager, and Sales Administrator.
- **Access Control:** Ownership-based access, business unit isolation, and shared customer read access.
- **UI Restrictions:** Read-only Opportunity Lines and Approval Requests, with direct Opportunity creation disabled.
- **Data Protection:** Read-only approval requests and opportunity lines, role-based record access, and restricted direct Opportunity creation through the UI.

## Documentation Index

- **M0:** Project Foundation & High-Level Architecture
- **M1:** Dataverse Data Model & Entity Relationship Diagram
- **M2:** Model-Driven CRM & Business Roles
- **Governance:** Data Dictionary, Relationship & Cascade Matrix, and Security Verification

Detailed configurations, component inventories, screenshots, and
verification evidence are maintained in the project documentation.

### Business Roles

| Role                 | Record Access Scope              |
| -------------------- | -------------------------------- |
| Sales Representative | Own sales records                |
| Sales Manager        | Authorized business unit records |
| Sales Administrator  | Organization-wide sales records  |

Native customer records support organization-wide read access,
while write privileges remain restricted by role and ownership.

### Application Preview

![Sales CRM Dashboard](docs/images/manager-overview.png)
![Sales CRM Dashboard](docs/images/rep-overview.png)

## Server-Side Business Logic & Custom APIs

Business operations are enforced through synchronous C# Dataverse
plug-ins and Custom APIs to ensure data integrity, authorization,
transaction consistency, and controlled lifecycle transitions.

| API                              | Purpose                                             |
| -------------------------------- | --------------------------------------------------- |
| EXT10 - vn_QualifyLead           | Lead qualification and Opportunity creation         |
| EXT11 - vn_TransitionOpportunity | Opportunity stage transitions and closure           |
| EXT12 - vn_EditOpportunityLine   | Controlled line operations and pricing calculations |
| EXT13 - vn_RecordDecision        | Approval decision processing through M5 integration |

### Server-Side Controls

- Role, ownership, and business unit authorization.
- Optimistic concurrency through RowVersion validation.
- Transactional execution and automatic rollback on failure.
- Protection against unauthorized direct record modifications.
- Server-side pricing calculations and lifecycle validation.
- Protection of completed and cancelled native activities.
- Scoped internal process writer for protected operations.
- Supported JavaScript form and command handlers.

## Repository Structure

├── docs/
│ ├── M0-project-foundation.md
│ ├── M1-dataverse-data-model.md
│ ├── data-dictionary.md
│ ├── relationship-cascade-matrix.md
│ └── diagrams/
│ ├── high-level-architecture.png
│ └── entity-relationship-diagram.png
├── solutions/
│ └── VNEXTInternshipCRM/ # Unpacked Dataverse solution (.cdsproj)
└── README.me
