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

## Server-Side Engineering & Custom APIs

The CRM uses synchronous C# Dataverse plug-ins and Custom APIs
to enforce business rules, protect sensitive operations, and
maintain transactional consistency across related records.

### Custom API Families

| ID    | API Family                  | Supported Operations                                            |
| ----- | --------------------------- | --------------------------------------------------------------- |
| EXT10 | Lead Qualification          | Qualify Lead and create linked customer and Opportunity records |
| EXT11 | Opportunity Transition      | Advance, Won, Lost                                              |
| EXT12 | Opportunity Line Management | Add, Remove, and recalculate pricing                            |
| EXT13 | Approval Management         | Submit, RecordDecision, Cancel (M5 integration)                 |

### Business Logic & Data Protection

- Atomic Lead qualification and duplicate Opportunity prevention.
- Controlled Opportunity stage transitions and BPF synchronization.
- Server-side pricing, discount validation, and total calculations.
- Protection of closed Opportunities and completed native activities.
- Approval invalidation following Opportunity Line changes.
- Prevention of unauthorized direct record modifications.

### Transaction Management & Security

- **Synchronous Plug-ins:** Enforce business rules within Dataverse transactions.
- **Optimistic Concurrency:** RowVersion validation and command sequence coordination.
- **Authorization:** Role, ownership, and business unit validation.
- **Internal Process Writer:** Scoped execution identity for authorized protected writes.
- **Exception Handling:** Transaction rollback, readable errors, and correlation IDs.
- **Pre-images:** Access to previous record values for validation.

### Client Integration

Supported JavaScript form and command handlers provide input dialogs,
invoke Custom APIs, display validation errors, and refresh records
with server-authoritative values.

### Testing & Verification

Testing covers successful and rejected UI/API operations, role-based
authorization, cross-BU restrictions, native activity protection,
concurrency conflicts, and transaction rollback.

Detailed test results and implementation evidence are maintained
in the project documentation.

### Server-Side Controls

- Role, ownership, and business unit authorization.
- Transactional execution and rollback.
- RowVersion-based optimistic concurrency.
- Protected record and native activity validation.
- Server-side pricing and total calculations.
- Scoped internal process writer.
- Business Process Flow synchronization.

### Build and Run Instructions

Prerequisites

- Node.js 22 LTS and npm
- Power Platform CLI (pac)
- Power Apps CLI (pa)
- Visual Studio or .NET SDK
- Access to the target Dataverse environment

1. PCF — Deal Health Panel
   Navigate to the PCF project
   Restore dependencies:
   npm ci
   Run the local PCF test harness:
   npm start
   Build the component:
   npm run build
   Deploy to Dataverse:
   pac auth list
   pac pcf push --publisher-prefix vn

2. Code App — SalesRepWorkbench
   Navigate to the Code App project
   Restore dependencies:
   npm ci
   Start the local development server:
   npm run dev
   Build the application:
   npm run build

3. C# Dataverse Plug-ins
   Navigate to the plug-in project
   Restore dependencies:
   dotnet restore
   Build the assembly:
   dotnet build --configuration Release
   Clean build files:
   dotnet clean

4. Power Platform Solution Synchronization
   From the repository root, authenticate and synchronize the solution:
   pac auth create --environment "<Environment URL>"
   pac auth list
   pac solution sync

## Sales and Manager Assistants

Both assistants sign in with your Microsoft work account and use authorized Dynamics 365 data.

| Assistant                      | Audience       | What it does                                                                                                                                    |
| ------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Representative Sales Assistant | Sales reps     | Finds and summarizes accessible opportunities, prepares CRM-grounded follow-up drafts, and creates follow-up tasks after explicit confirmation. |
| Manager Assistant              | Sales managers | Reviews the team pipeline within the manager’s authorized CRM scope and highlights recorded opportunity risks and next steps.                   |

### Try it

- **Summarize an opportunity.** Ask “Summarize lead test.” The Sales Assistant finds the opportunity by name and summarizes the CRM details it can retrieve. It flags missing information.
- **Draft a follow-up.** Ask “Draft a follow-up for lead test.” The Sales Assistant uses the available CRM notes and status, checks the contact’s preferences, and presents any permitted draft for review. No message is sent.
- **Create a task.** Ask for a follow-up task on an opportunity. Review the opportunity, subject, owner, and due date. The task is created only after you confirm.
- **Review the team pipeline.** Ask the Manager Assistant “Summarize my team’s open pipeline.” The response should reflect the signed-in manager’s authorized CRM scope.

Important Notes

- Generated build outputs and dependencies are excluded from source control.
- Run npm ci before building Node.js-based projects after cloning.
- Verify the active Dataverse environment before deploying any component.
- Synchronizing the Power Platform solution does not automatically synchronize the original development source projects.

## Repository Structure

├── docs/
│ ├── M0-project-foundation.md
│ ├── M1-dataverse-data-model.md
│ ├── data-dictionary.md
│ ├── relationship-cascade-matrix.md
│ └── diagrams/
│ ├── high-level-architecture.png
│ └── entity-relationship-diagram.png
│ └── images/
├── solutions/
│ └── VNEXTInternshipCRM/ # Unpacked Dataverse solution (.cdsproj)
└── README.me
