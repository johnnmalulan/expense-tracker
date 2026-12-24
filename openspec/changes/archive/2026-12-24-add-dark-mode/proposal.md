# Proposal

## Why

The app only has a light appearance, even for people whose system is set to dark mode, and it gives no way to choose. `app/globals.css` already defines a full set of dark color tokens under `.dark`, but nothing ever applies that class, so the dark palette goes unused.

## What Changes

- Add a theme control to the page header with three options: Light, Dark, and System. Its button shows a sun icon when the page is light and a moon icon when it is dark.
- Start on System for anyone who hasn't chosen. System follows the operating system's light/dark setting and switches immediately if that setting changes while the page is open.
- Remember the chosen option in the browser across reloads.
- Apply the right theme before the page first appears, so it never flashes the wrong one.
- Keep everything that exists today readable in both themes: the form, the month navigation, the total, the list, the empty state, the loading skeleton, validation messages, and the save-failure notice. The current components already use theme tokens rather than fixed colors like `bg-white` or `text-black`, so the work here is checking that, not rewriting colors.
- Make the control fully usable with the keyboard.

**Out of scope:** custom color palettes, themes beyond light and dark, syncing the choice across devices or browsers, and theming built-in browser UI beyond what the browser's `color-scheme` provides.

## Capabilities

### New Capabilities
- `theming`: choosing between light, dark, and system appearance, remembering the choice, applying it before first paint, and keeping the UI readable in each theme.

### Modified Capabilities
<!-- None: expense-tracking requirements don't change; readability in both themes belongs to theming. -->

## Impact

- **New dependency:** `next-themes`.
- **New shadcn component:** `components/ui/dropdown-menu.tsx`, added with the shadcn CLI in the project's `base-nova` (Base UI) style.
- **New components:** a client theme provider wrapper and the theme toggle.
- **`app/layout.tsx`:** wrap the page in the provider and add `suppressHydrationWarning` to `<html>`.
- **`app/page.tsx`:** the header gets the toggle.
- **`app/globals.css`:** unchanged. The existing `:root` / `.dark` tokens and the `dark` custom variant are reused.
- **Storage:** one more browser-storage entry for the theme choice. Expense data and its key are untouched.
