# expense-tracking Specification

## Purpose

Lets a user record what they spend, review and remove recorded expenses, and see the running total, with data kept in their browser across page reloads.

## Requirements

### Requirement: Add an expense
The system SHALL let the user add an expense by entering a description, an amount, and a date, and SHALL show the new expense in the list immediately after it is added.

#### Scenario: Valid expense is added
- **WHEN** the user enters description "Coffee", amount "4.50", date 2026-12-20 and submits
- **THEN** an expense "Coffee" for 4.50 dated 2026-12-20 appears in the list
- **AND** the form fields are cleared, except the date which resets to today

#### Scenario: Date defaults to today
- **WHEN** the user opens the add form
- **THEN** the date field is pre-filled with the current local date

### Requirement: Validate expense input
The system SHALL reject a submission whose description is empty or whitespace-only, whose amount is not a number greater than zero with at most two decimal places, or whose date is missing, and SHALL show a message identifying the invalid field without adding an expense.

#### Scenario: Empty description is rejected
- **WHEN** the user submits with description "   " and a valid amount and date
- **THEN** no expense is added
- **AND** a message indicates the description is required

#### Scenario: Non-positive amount is rejected
- **WHEN** the user submits with amount "0" or "-5"
- **THEN** no expense is added
- **AND** a message indicates the amount must be greater than zero

#### Scenario: Too many decimal places is rejected
- **WHEN** the user submits with amount "1.234"
- **THEN** no expense is added
- **AND** a message indicates the amount may have at most two decimal places

#### Scenario: Missing date is rejected
- **WHEN** the user clears the date field and submits
- **THEN** no expense is added
- **AND** a message indicates the date is required

### Requirement: List expenses newest first
The system SHALL display all recorded expenses showing description, amount, and date, ordered by date with the most recent first; expenses with the same date SHALL be ordered with the most recently added first.

#### Scenario: Ordered by date descending
- **GIVEN** expenses dated 2026-12-01, 2026-12-15, and 2026-12-10
- **WHEN** the user views the list
- **THEN** they appear in the order 2026-12-15, 2026-12-10, 2026-12-01

#### Scenario: Same-date tie broken by entry order
- **GIVEN** "Lunch" then "Dinner" were added, both dated 2026-12-20
- **WHEN** the user views the list
- **THEN** "Dinner" appears above "Lunch"

#### Scenario: Empty state
- **GIVEN** no expenses are recorded
- **WHEN** the user views the list
- **THEN** a message indicates there are no expenses yet

### Requirement: Delete an expense
The system SHALL let the user delete any single expense from the list, removing it immediately without affecting other expenses.

#### Scenario: Expense is deleted
- **GIVEN** expenses "Coffee" and "Lunch" are recorded
- **WHEN** the user deletes "Coffee"
- **THEN** "Coffee" no longer appears in the list
- **AND** "Lunch" still appears

### Requirement: Show total spent
The system SHALL display the sum of the amounts of all recorded expenses, formatted to two decimal places, and SHALL update it whenever an expense is added or deleted.

#### Scenario: Total reflects all expenses
- **GIVEN** expenses of 4.50 and 12.25 are recorded
- **WHEN** the user views the total
- **THEN** the total shows 16.75

#### Scenario: Total updates on delete
- **GIVEN** expenses of 4.50 and 12.25 are recorded
- **WHEN** the user deletes the 4.50 expense
- **THEN** the total shows 12.25

#### Scenario: Total with no expenses
- **GIVEN** no expenses are recorded
- **WHEN** the user views the total
- **THEN** the total shows 0.00

#### Scenario: No floating-point drift
- **GIVEN** expenses of 0.10 and 0.20 are recorded
- **WHEN** the user views the total
- **THEN** the total shows exactly 0.30

### Requirement: Persist expenses across reloads
The system SHALL keep recorded expenses in the user's browser so that the same expenses, and therefore the same list and total, are shown after the page is refreshed or reopened in that browser.

#### Scenario: Expenses survive refresh
- **GIVEN** the user has added "Coffee" for 4.50
- **WHEN** the user refreshes the page
- **THEN** "Coffee" for 4.50 is still in the list and included in the total

#### Scenario: Deletion survives refresh
- **GIVEN** the user has deleted "Coffee"
- **WHEN** the user refreshes the page
- **THEN** "Coffee" does not reappear

#### Scenario: Corrupt stored data
- **GIVEN** the stored expense data in the browser is unreadable
- **WHEN** the user opens the page
- **THEN** the page loads with an empty list instead of failing
