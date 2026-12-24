# Tasks

## 1. Dependencies

- [x] 1.1 Install `next-themes@^0.4` and add the shadcn `dropdown-menu` component with the project's shadcn CLI, so it is generated in the `base-nova` (Base UI) style. Check current docs for both first. Verify that `components/ui/dropdown-menu.tsx` exists, imports from `@base-ui/react`, and exports `DropdownMenuRadioGroup` / `DropdownMenuRadioItem`; that `package.json` lists `next-themes`; and that `npm run lint` and `npm run build` pass

## 2. Theme provider

- [x] 2.1 Create `components/theme-provider.tsx` (`'use client'` wrapper around next-themes' provider). Wrap `{children}` in `app/layout.tsx` with it, using `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`, `storageKey="expense-tracker:theme"`, and `scriptProps` with the server/client `type` switch. Add `suppressHydrationWarning` to `<html>`, keeping the existing font and layout classes. Verify:
  - `npm run lint` and `npm run build` pass
  - in a browser emulating `prefers-color-scheme: dark`, `<html>` has class `dark` and `color-scheme: dark`
  - with `light` emulated, it has neither
  - the development console shows no script-tag or hydration warnings

## 3. Theme toggle and header

- [x] 3.1 Build `components/theme-toggle.tsx`:
  - an outline icon `Button` as the `DropdownMenuTrigger` `render`, with `aria-label="Toggle theme"`
  - Sun and Moon icons switched by `dark:` classes
  - `DropdownMenuContent align="end"` with a `DropdownMenuRadioGroup` bound to `useTheme()`'s `theme` / `setTheme`
  - radio items Light, Dark, and System that close the menu when chosen

  Verify `npm run lint` passes with no `react-hooks` suppressions
- [x] 3.2 Put `<ThemeToggle />` in the `app/page.tsx` header, as a row with the existing title and subtitle on the left and the toggle on the right, outside the tracker's `<Suspense>`. Verify `npm run lint` and `npm run build` pass and that the toggle's button is present in the server-rendered HTML
- [x] 3.3 Audit colors:
  - confirm with a grep that `app/` and `components/expenses/` contain no fixed color classes (`bg-white`, `text-black`, palette classes such as `zinc-500`) or hex colors
  - check text contrast in both themes in a browser: convert computed colors to sRGB through a canvas, then require ≥ 4.5:1 for each visible text element against its effective background
  - include the header, form labels and inputs, validation messages, month navigation, total, list rows, empty state, loading skeleton, and save-failure notice
  - fix any failure with theme tokens

  Verify the grep finds nothing and every checked element passes in light and dark
- [x] 3.4 Update README.md to mention the Light / Dark / System theme control, that it follows the OS by default, and that the choice is kept in this browser. Verify `npm run dev` and `npm test` still run as documented

## 4. End-to-end verification

- [x] 4.1 Walk every scenario in specs/theming/spec.md in a browser with Playwright:
  - **switching:** Light ↔ Dark changes `<html>` class and the visible icon
  - **menu:** it marks the selected option with `aria-checked`, and the trigger has an accessible name
  - **defaults:** with no stored choice, the page follows emulated dark and light
  - **live updates:** changing the emulated color scheme switches the page while System is selected, and doesn't when Light is chosen
  - **persistence:** Dark and System both survive reload, an invalid stored value falls back to the OS, and expenses survive a theme change
  - **keyboard:** Enter, arrow keys, then Enter selects Dark, closes the menu and returns focus to the trigger; Escape dismisses without changing
  - **native controls:** the date input's computed `color-scheme` is dark in dark mode

  Run the first-paint check against `npm run build && npm run start`, for both a stored Dark choice and System with dark emulated: an init script records `<html>`'s class when `<body>` is first inserted, and it must already be `dark`. Then re-run the existing expense walkthrough to confirm nothing regressed. Verify there are no console errors or warnings in dev or production

## Workflow follow-up

- Archive the change after review with the openspec archive workflow.
