# theming Specification

## Purpose

Lets the user see the app in a light or dark appearance, or have it follow their operating system's setting, with the choice remembered in their browser and applied without a flash of the wrong theme.

## Requirements

### Requirement: Choose a theme
The system SHALL provide a theme control in the page header offering exactly three options, Light, Dark, and System, and SHALL apply the selected option to the whole page immediately. The control's button SHALL show a sun icon while the page is displayed light and a moon icon while it is displayed dark, and the open menu SHALL indicate which option is currently selected.

#### Scenario: Switch to dark
- **GIVEN** the page is displayed light
- **WHEN** the user opens the theme control and chooses Dark
- **THEN** the page is displayed dark
- **AND** the control's button shows a moon icon

#### Scenario: Switch to light
- **GIVEN** the page is displayed dark
- **WHEN** the user opens the theme control and chooses Light
- **THEN** the page is displayed light
- **AND** the control's button shows a sun icon

#### Scenario: Current option is indicated
- **GIVEN** the user has chosen Dark
- **WHEN** the user opens the theme control
- **THEN** Dark is marked as the selected option and Light and System are not

#### Scenario: Control is labelled
- **WHEN** an assistive technology reads the theme control's button
- **THEN** it is announced with a name that identifies it as the theme control

### Requirement: Follow the system setting
The system SHALL use the System option when the user has not chosen a theme. While System is selected, the page SHALL be displayed in the operating system's light or dark preference and SHALL switch as soon as that preference changes, without a reload.

#### Scenario: Defaults to system dark
- **GIVEN** the user has never chosen a theme and the operating system prefers dark
- **WHEN** the user opens the page
- **THEN** the page is displayed dark
- **AND** System is the selected option

#### Scenario: Defaults to system light
- **GIVEN** the user has never chosen a theme and the operating system prefers light
- **WHEN** the user opens the page
- **THEN** the page is displayed light

#### Scenario: Live update while on System
- **GIVEN** System is selected and the page is displayed light
- **WHEN** the operating system preference changes to dark while the page is open
- **THEN** the page is displayed dark without a reload
- **AND** the control's button shows a moon icon

#### Scenario: Explicit choice ignores system changes
- **GIVEN** the user has chosen Light
- **WHEN** the operating system preference changes to dark
- **THEN** the page stays light

### Requirement: Remember the theme choice
The system SHALL keep the user's chosen option (Light, Dark, or System) in their browser and SHALL apply it when the page is refreshed or reopened in that browser. If the stored choice cannot be read or is not one of the three options, the system SHALL behave as if System were chosen.

#### Scenario: Dark choice survives reload
- **GIVEN** the operating system prefers light and the user chose Dark
- **WHEN** the user refreshes the page
- **THEN** the page is displayed dark
- **AND** Dark is the selected option

#### Scenario: Returning to System survives reload
- **GIVEN** the user chose Dark and then chose System, and the operating system prefers light
- **WHEN** the user refreshes the page
- **THEN** the page is displayed light
- **AND** System is the selected option

#### Scenario: Unreadable stored choice
- **GIVEN** the stored theme choice is not Light, Dark, or System
- **WHEN** the user opens the page
- **THEN** the page follows the operating system preference

#### Scenario: Expense data is unaffected
- **GIVEN** the user has recorded expenses
- **WHEN** the user changes the theme and refreshes the page
- **THEN** the same expenses are still shown

### Requirement: No flash of the wrong theme
The system SHALL apply the theme that will be displayed before the page's content is first painted, so that loading or refreshing the page never briefly shows the other theme.

#### Scenario: Dark choice loads dark from the first paint
- **GIVEN** the user chose Dark and the operating system prefers light
- **WHEN** the page loads
- **THEN** the first painted frame is already dark

#### Scenario: System dark loads dark from the first paint
- **GIVEN** System is selected and the operating system prefers dark
- **WHEN** the page loads
- **THEN** the first painted frame is already dark

### Requirement: Readable in both themes
The system SHALL display all of its interface in colors drawn from the active theme, so that text, controls, borders, and messages stay legible in both light and dark. This covers the header, theme control, add form and its validation messages, month navigation, total, expense list and delete buttons, empty state, loading placeholder, and save-failure notice.

#### Scenario: Dark theme uses dark colors throughout
- **GIVEN** the page is displayed dark
- **WHEN** the user views the page with expenses, a validation message, and the save-failure notice visible
- **THEN** the page background is dark and every piece of text is light enough to read against what is behind it
- **AND** no element keeps a light-theme background or dark-theme-unreadable text color

#### Scenario: Native date control matches the theme
- **GIVEN** the page is displayed dark
- **WHEN** the user views the date field in the add form
- **THEN** the browser draws the date field and its picker icon in its dark style

### Requirement: Keyboard-operable theme control
The system SHALL let the user open the theme control, move between its options, choose one, and close it using only the keyboard, and SHALL return focus to the control's button after the menu closes.

#### Scenario: Choose a theme with the keyboard
- **GIVEN** focus is on the theme control's button
- **WHEN** the user presses Enter, moves to Dark with the arrow keys, and presses Enter
- **THEN** the page is displayed dark
- **AND** the menu is closed and focus is back on the theme control's button

#### Scenario: Dismiss without changing
- **GIVEN** the theme menu is open
- **WHEN** the user presses Escape
- **THEN** the menu closes, the theme is unchanged, and focus is back on the theme control's button
