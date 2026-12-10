# Feature Plan: Close and Reopen a Group

## 1. Existing System

Spliit uses Next.js and React in `src/app/` and `src/components/`, tRPC procedures in `src/trpc/routers/`, shared functions in `src/lib/`, and Prisma with PostgreSQL. The current architecture and data model are shown in `design/final/architecture.puml` and `design/final/data-model.puml`.

The relevant data includes `Group`, `Participant`, `Expense`, `ExpensePaidFor`, `Category`, `ExpenseDocument`, `RecurringExpenseLink`, and `Activity`. A group owns participants, expenses, and activities. An expense is linked to a paying participant, one or more `ExpensePaidFor` share rows, an optional category and documents, and an optional recurring-expense link.

Expense creation flows through [create-expense-form.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/expenses/create-expense-form.tsx) and [expense-form.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/expenses/expense-form.tsx), then [create.procedure.ts](/workspaces/cis285-final-zach/src/trpc/routers/groups/expenses/create.procedure.ts). The procedure validates with Zod and calls `createExpense()` in [api.ts](/workspaces/cis285-final-zach/src/lib/api.ts). Update and delete use the corresponding procedures and `updateExpense()` or `deleteExpense()` in the same shared module.

## 2. Proposed Files and Migration

Changes are limited to design and documentation for this planning stage:

- `prisma/schema.prisma`: add `isClosed Boolean @default(false)` to `Group`. This makes existing groups open.
- `src/lib/api.ts`: add close/reopen helpers and a single server-side closed-group guard used by expense create, update, delete, and recurring-expense creation.
- `src/trpc/routers/groups/index.ts`: register `close` and `reopen`.
- New `close.procedure.ts` and `reopen.procedure.ts`: validate an object containing a non-empty `groupId`, call shared helpers, and map failures to tRPC errors.
- Existing expense procedures: remain the public entry points for create, update, and delete.
- [layout.client.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/layout.client.tsx): show the closed banner across group tabs.
- [edit-group.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/edit/edit-group.tsx): render close/reopen beside the existing group settings actions.
- [group-form.tsx](/workspaces/cis285-final-zach/src/components/group-form.tsx): optionally provide a reusable status/action section.
- `messages/en-US.json`: add localized close, reopen, closed-status, and rejection text.

The implementation migration will be named `YYYYMMDDHHMMSS_add_group_closed_status` and contain:

```sql
ALTER TABLE "Group"
ADD COLUMN "isClosed" BOOLEAN NOT NULL DEFAULT false;
```

The migration should be generated with Prisma rather than hand-added after schema changes. Existing rows receive `false`; no backfill or data conversion is required. No activity enum values are needed unless activity logging is separately approved.

## 3. Requirements

**FR-01 — Close:** an open group can be closed from Settings. The close mutation sets `isClosed` to `true`.

**FR-02 — Reopen:** a closed group can be reopened from Settings. The reopen mutation sets `isClosed` to `false`.

**FR-03 — Expense protection:** closed groups reject expense create, update, and delete requests. The server also prevents automatic recurring-expense creation. Group settings, participant changes, and normal reads remain available while closed.

**FR-04 — Status:** every group view displays a clearly visible “Closed” banner. The expenses UI hides or disables create/edit/delete actions as a user-facing guard.

**NFR-01 — Compatibility:** open groups retain their current behavior. Existing tests remain green, and the default database value preserves open groups after migration.

## 4. Server and Transaction Design

Both status operations use Zod input validation and a conditional Prisma update. The update may reject an already-closed or already-open group with a stable tRPC error:

- `close`: `UPDATE Group SET isClosed=true WHERE id=:groupId AND isClosed=false`
- `reopen`: `UPDATE Group SET isClosed=false WHERE id=:groupId AND isClosed=true`

Each mutation verifies the affected-row count and distinguishes “group not found” from “already in the requested state.” `updateMany` or an equivalent transaction prevents duplicate or stale operations from creating inconsistent activity or state.

Every expense mutation performs validation in the shared server module, not only in React:

1. Validate Zod input and required IDs.
2. Load the group and expense using both `groupId` and `expenseId` where applicable.
3. Reject the operation with `FORBIDDEN` and “This group is closed” if `isClosed` is true.
4. Validate all paid-by and paid-for participants belong to the group.
5. Perform the activity log and expense write transactionally.

Create and update must also check the closed status immediately before the expense write; delete must verify the expense belongs to the requested group before deleting it. Direct tRPC calls and stale clients must receive the same rejection.

Recurring expenses need explicit protection because [api.ts](/workspaces/cis285-final-zach/src/lib/api.ts:547) currently creates successor expenses outside the normal `createExpense()` procedure. Its recurring query must exclude links whose group is closed. Before each successor write, it must re-read or lock the group and verify `isClosed=false`, preferably in the same Prisma interactive transaction as the expense and recurring-link updates. This prevents a group from being closed after the recurrence job has read due links but before successor expenses are written.

Transaction safety requires:

- Atomic close/reopen transitions.
- An atomic check and expense modification for create, update, and delete.
- An atomic recurring successor creation plus recurring-link advance.
- No expense or activity write after a failed closed-group check.
- Serialization or a conditional update sufficient to prevent close/change races.

## 5. UI Behavior

The Settings card in [group-form.tsx](/workspaces/cis285-final-zach/src/components/group-form.tsx) will show **Close Group** for open groups and **Reopen Group** for closed groups. Changing group name, information, currency, or participants remains permitted while closed.

[layout.client.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/layout.client.tsx) will show a persistent “Closed” banner. [page.client.tsx](/workspaces/cis285-final-zach/src/app/groups/[groupId]/expenses/page.client.tsx) will disable the create button and hide or disable receipt creation. Edit and delete actions will also be unavailable. These are UX guards only; server validation remains required.

## 6. Testing Strategy

Add focused Jest/Prisma tests around existing helpers and procedures:

- A migration test verifies existing rows default to `false` and a closed/reopened group persists the correct value.
- Close/reopen tests cover open, closed, missing, and repeated-state requests.
- Create/update/delete tests prove all three mutations are rejected for a closed group, with no expense or activity change.
- Cross-group tests prove an expense ID cannot be modified or deleted through another `groupId`.
- Recurrence tests prove no successor expense is created while closed and that reopening restores normal recurrence.
- Open-group tests prove existing create/update/delete, participant validation, and reads remain unchanged.
- UI tests verify the closed banner, close/reopen controls, and disabled expense actions.
- Run targeted expense/API tests first, then the existing full test suite for NFR-01.

## 7. Test Results

| Check                                                   | Actual result                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `npm test -- --runInBand`                               | Executed; 42 suites passed, 518 tests passed                                  |
| `npm run check-types`                                   | Executed after implementation; passed                                         |
| `npx prisma migrate dev --name add_group_closed_status` | Executed; created and applied `20261210025928_add_group_closed_status`        |
| `npm run seed:demo`                                     | Executed, but the local database credentials denied database access (`P1010`) |
