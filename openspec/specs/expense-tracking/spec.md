# expense-tracking Specification

## Purpose

Lets a user record what they spend, review and remove recorded expenses, and see the running total, with data kept in their browser across page reloads.

## Requirements

### Requirement: Add an expense
The system SHALL let the user add an expense by entering a description, an amount, and a date, and SHALL show the new expense in the list immediately after it is added, switching the selected month to the expense's month when it differs.

#### Scenario: Valid expense is added
- **WHEN** the user enters description "Coffee", amount "4.50", date 2026-12-20 and submits
- **THEN** an expense "Coffee" for 4.50 dated 2026-12-20 appears in the list
- **AND** the form fields are cleared, except the date which resets to today

#### Scenario: Date defaults to today
- **WHEN** the user opens the add form
- **THEN** the date field is pre-filled with the current local date

#### Scenario: Adding switches to the expense's month
- **GIVEN** today is 2026-12-24 and the selected month is November 2026
- **WHEN** the user adds "Gift" for 30.00 dated 2026-12-03
- **THEN** the selected month becomes December 2026
- **AND** "Gift" appears in the list

#### Scenario: Adding in the selected month keeps it
- **GIVEN** the selected month is November 2026
- **WHEN** the user adds "Books" for 12.00 dated 2026-11-15
- **THEN** the selected month stays November 2026
- **AND** "Books" appears in the list

### Requirement: Validate expense input
The system SHALL reject a submission whose description is empty or whitespace-only, whose amount is not a number greater than zero with at most two decimal places, or whose date is missing or later than today's local date, and SHALL show a message identifying the invalid field without adding an expense.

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

#### Scenario: Future date is rejected
- **GIVEN** today is 2026-12-24
- **WHEN** the user submits with date 2026-12-25 and a valid description and amount
- **THEN** no expense is added
- **AND** a message indicates the date cannot be in the future

#### Scenario: Today's date is accepted
- **GIVEN** today is 2026-12-24
- **WHEN** the user submits with date 2026-12-24 and a valid description and amount
- **THEN** the expense is added

### Requirement: List expenses newest first
The system SHALL display the recorded expenses whose date falls in the selected month, showing description, amount, and date, ordered by date with the most recent first; expenses with the same date SHALL be ordered with the most recently added first. Expenses from other months SHALL NOT appear.

#### Scenario: Ordered by date descending
- **GIVEN** the selected month is December 2026
- **AND** expenses dated 2026-12-01, 2026-12-15, and 2026-12-10
- **WHEN** the user views the list
- **THEN** they appear in the order 2026-12-15, 2026-12-10, 2026-12-01

#### Scenario: Same-date tie broken by entry order
- **GIVEN** "Lunch" then "Dinner" were added, both dated 2026-12-20
- **AND** the selected month is December 2026
- **WHEN** the user views the list
- **THEN** "Dinner" appears above "Lunch"

#### Scenario: Only the selected month's expenses appear
- **GIVEN** expenses "Rent" dated 2026-11-01 and "Coffee" dated 2026-12-20
- **WHEN** the user views December 2026
- **THEN** "Coffee" appears and "Rent" does not
- **AND** when the user moves to November 2026, "Rent" appears and "Coffee" does not

#### Scenario: Empty state
- **GIVEN** no expenses are recorded in the selected month
- **WHEN** the user views the list
- **THEN** a message indicates there are no expenses for that month yet

#### Scenario: New month starts empty without losing history
- **GIVEN** expenses were recorded in November 2026 and none in December 2026
- **WHEN** the user opens the page on 2026-12-01
- **THEN** December 2026 shows the empty state
- **AND** the November 2026 expenses still appear when the user moves to November 2026

### Requirement: Delete an expense
The system SHALL let the user delete any single expense from the list, removing it immediately without affecting other expenses.

#### Scenario: Expense is deleted
- **GIVEN** expenses "Coffee" and "Lunch" are recorded
- **WHEN** the user deletes "Coffee"
- **THEN** "Coffee" no longer appears in the list
- **AND** "Lunch" still appears

### Requirement: Show total spent
The system SHALL display the sum of the amounts of the recorded expenses in the selected month, formatted to two decimal places, and SHALL update it whenever an expense is added or deleted or the selected month changes.

#### Scenario: Total reflects all expenses
- **GIVEN** expenses of 4.50 and 12.25 are recorded in the selected month
- **WHEN** the user views the total
- **THEN** the total shows 16.75

#### Scenario: Total updates on delete
- **GIVEN** expenses of 4.50 and 12.25 are recorded in the selected month
- **WHEN** the user deletes the 4.50 expense
- **THEN** the total shows 12.25

#### Scenario: Total with no expenses
- **GIVEN** no expenses are recorded in the selected month
- **WHEN** the user views the total
- **THEN** the total shows 0.00

#### Scenario: No floating-point drift
- **GIVEN** expenses of 0.10 and 0.20 are recorded in the selected month
- **WHEN** the user views the total
- **THEN** the total shows exactly 0.30

#### Scenario: Total excludes other months
- **GIVEN** an expense of 100.00 dated 2026-11-30 and an expense of 5.00 dated 2026-12-01
- **WHEN** the user views December 2026
- **THEN** the total shows 5.00
- **AND** when the user moves to November 2026, the total shows 100.00

### Requirement: Persist expenses across reloads
The system SHALL keep recorded expenses in the user's browser so that the same expenses, and therefore the same monthly lists and totals, are shown after the page is refreshed or reopened in that browser. A saved expense with no date SHALL be kept and given the local date of its creation time, or today's date when it has no creation time, and that date SHALL be saved so it does not change later. A saved expense dated after today SHALL be kept unchanged.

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

#### Scenario: Undated expense uses its creation date
- **GIVEN** a saved expense "Taxi" has no date and was created on 2026-11-05 local time
- **WHEN** the user opens the page
- **THEN** "Taxi" appears in November 2026 dated 2026-11-05

#### Scenario: Undated expense without creation time uses today
- **GIVEN** today is 2026-12-24 and a saved expense "Snack" has neither a date nor a creation time
- **WHEN** the user opens the page
- **THEN** "Snack" appears in December 2026 dated 2026-12-24
- **AND** after a refresh on a later day it is still dated 2026-12-24

#### Scenario: Future-dated saved expense is kept
- **GIVEN** today is 2026-12-24 and a saved expense "Concert" is dated 2027-01-10
- **WHEN** the user opens the page
- **THEN** "Concert" is not shown in any month the user can select
- **AND** it is still saved, and appears in January 2027 once that becomes the current month

### Requirement: Select the month to view
The system SHALL show expenses one calendar month at a time, SHALL open on the current local month, SHALL display the selected month by name and year, and SHALL let the user move to the previous or next month, never past the current month.

#### Scenario: Opens on the current month
- **GIVEN** today is 2026-12-24
- **WHEN** the user opens the page
- **THEN** the selected month is shown as "December 2026"

#### Scenario: Move to the previous month
- **GIVEN** the selected month is December 2026
- **WHEN** the user moves to the previous month
- **THEN** the selected month is shown as "November 2026"

#### Scenario: Previous month crosses a year
- **GIVEN** the selected month is January 2026
- **WHEN** the user moves to the previous month
- **THEN** the selected month is shown as "December 2025"

#### Scenario: Move back to a later month
- **GIVEN** today is 2026-12-24 and the selected month is October 2026
- **WHEN** the user moves to the next month
- **THEN** the selected month is shown as "November 2026"

#### Scenario: Cannot move past the current month
- **GIVEN** today is 2026-12-24 and the selected month is December 2026
- **WHEN** the user tries to move to the next month
- **THEN** the control to move to the next month is unavailable
- **AND** the selected month stays December 2026

#### Scenario: No limit going back
- **GIVEN** no expenses are recorded before 2026
- **WHEN** the user moves to the previous month from January 2026
- **THEN** December 2025 is selected and shows the empty state and a total of 0.00

#### Scenario: Selected month resets on reload
- **GIVEN** the user has moved to October 2026 and today is 2026-12-24
- **WHEN** the user refreshes the page
- **THEN** the selected month is December 2026
