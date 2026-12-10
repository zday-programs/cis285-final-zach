
# AI Usage Log - CIS 285 Final Project

## Project Information
- Project: Spliit - Close/Reopen Group Feature
- Repository: cis285-final-zach
- Branch: feature/zach-final
- AI Tools: ChatGPT and GitHub Copilot

## 1. Architecture Analysis

**AI Tool:** ChatGPT

**Prompt Summary:** Help examine the existing Spliit architecture and create a PlantUML component diagram showing Next.js, React, tRPC, shared logic, Prisma, and PostgreSQL.

**Result:** Created `design/final/architecture.puml` showing the application's main components and connections.

## 2. Database Analysis

**AI Tool:** ChatGPT

**Prompt Summary:** Analyze the existing Prisma schema and create a PlantUML class diagram containing all eight database models, three enums, and their relationships.

**Result:** Created `design/final/data-model.puml` documenting the existing database structure.

## 3. Feature Planning

**AI Tool:** ChatGPT

**Prompt Summary:** Help write a feature plan for Close/Reopen Group functionality, including requirements, database changes, API procedures, UI changes, and affected files.

**Result:** Created `docs/final/feature-plan.md` with the required planning sections.

## 4. Sequence Diagram

**AI Tool:** ChatGPT

**Prompt Summary:** Create a PlantUML sequence diagram showing how a user closes or reopens a group using React, tRPC, Zod, Prisma, and PostgreSQL.

**Result:** Created `design/final/sequence.puml` documenting the planned feature behavior.

## 5. Feature Plan Review

**AI Tool:** GitHub Copilot

**Prompt Summary:** Review the feature plan against the actual Spliit source code and identify incorrect file references, missing server-side expense protections, migration concerns, and diagram errors.

**Result:** Identified improvements involving recurring expenses, transaction safety, UI placement, and automated testing.

## 6. Plan Revisions

**AI Tool:** GitHub Copilot

**Prompt Summary:** Update the feature plan and diagrams using the review findings without changing application code, the Prisma schema, existing migrations, or the development container.

**Result:** Updated the feature plan, corrected data-model relationships, and expanded the sequence diagram to include close/reopen operations and rejected expense modifications.


## 7. Feature Implementation

**AI Tool:** GitHub Copilot

**Prompt Summary:** Implement the Close/Reopen Group feature based on the completed feature plan. Add the database migration, tRPC procedures, server-side expense restrictions, UI controls, automated tests, and demo seed script.

**Result:** Copilot added the isClosed database field, close/reopen procedures, expense modification protections, a Closed banner, and buttons for managing group status.

## 8. Automated Testing

**AI Tool:** GitHub Copilot

**Prompt Summary:** Run the existing and new Jest tests, check TypeScript errors, and fix problems introduced during implementation.

**Result:** Copilot reported 42 passing test suites and 518 passing tests. The TypeScript check also passed.

## 9. Database Troubleshooting

**AI Tool:** ChatGPT

**Prompt Summary:** Diagnose Prisma error P1010 when running the demo seed script.

**Result:** Identified an environment-loading issue. Updated the seed:demo command to preload dotenv, allowing the demonstration group to be created successfully.

## 10. Manual Feature Testing

**AI Tool:** ChatGPT

**Prompt Summary:** Guide manual testing of the Close/Reopen Group feature in the browser.

**Result:** Verified that closing a group displays a Closed banner and disables expense creation and saving changes. Reopening removes the banner and restores the Create Expense button while preserving existing expenses.
