# Design

## Context

See proposal.md for motivation and specs/theming/spec.md for required behavior.

Current state:
- `app/globals.css` already has light tokens on `:root`, dark tokens on `.dark`, and `@custom-variant dark (&:is(.dark *))`. Putting a `dark` class on `<html>` switches every token-based color and every `dark:` utility.
- Nothing outside `components/ui/` uses fixed colors. An audit of `app/` and `components/expenses/` found no `bg-white`, `text-black`, palette classes like `zinc-*`, or hex colors. The shadcn primitives are token-based and already include `dark:` variants. The save-failure notice and validation messages use `destructive` tokens, which have dark values.
- shadcn is set up in the `base-nova` style, so its components are built on Base UI. Triggers take `render={<Button … />}` rather than Radix's `asChild`. `dropdown-menu` hasn't been added yet.
- `app/layout.tsx` is a Server Component that renders `<html>` with the Geist font variable classes. `app/page.tsx` is a Server Component whose `<header>` holds the title and subtitle. The tracker below it renders only in the browser, under `<Suspense>`.
- Next 16 / React 19.3 constraints, from `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`:
  - Avoiding a flash needs an inline script that runs before first paint.
  - React warns in development when a component renders a `<script>`. The documented workaround renders it with `type="text/javascript"` on the server and `type="text/plain"` on the client, with `suppressHydrationWarning`.
  - In development, Strict Mode's remount resets the attributes on `<html>`, which can clear what the script set.

## Goals / Non-Goals

**Goals:**
- Use next-themes as shadcn documents it for Next.js, changing it only where React 19.3 requires.
- Render nothing on the server that depends on the theme, so there are no hydration mismatches and no "mounted" flags. The icon and colors are driven by CSS from the `dark` class.
- Pass `npm run lint` and `npm run build` with no rule suppressions, and leave no console errors or warnings in development.

**Non-Goals:**
- Reading the theme on the server, for example from a cookie. The page is static, and the inline script makes that unnecessary.
- Unit tests for theme logic. There is no app-owned theme logic to test, since next-themes owns it. Behavior is checked in a real browser, in task 4.

## Decisions

### 1. next-themes with the class strategy
`components/theme-provider.tsx` is a `'use client'` wrapper around `NextThemesProvider`, as in shadcn's guide. `app/layout.tsx` wraps `{children}` in it inside `<body>`, with:
- `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`
- `storageKey="expense-tracker:theme"`, which namespaces the key like the existing `expense-tracker:expenses:v1`
- `enableColorScheme` left on (the default), so `<html>` gets `color-scheme: dark`, and native controls such as the date picker switch to their dark style

`<html>` gets `suppressHydrationWarning`, because the script changes its `class` and `style` before React hydrates.
- *Why:* This is the stack you asked for and shadcn's documented setup. It handles the stored choice and the `prefers-color-scheme` listener. It does not validate the stored value; see Decision 2a.
- *Alternatives:* a hand-written inline script plus a `matchMedia` listener (more code for the same result); a cookie read on the server (would make the page dynamic and isn't needed).

### 2. Silence React's dev script warning with `scriptProps`
next-themes renders its inline `<script>` from a client component, which triggers React 19's development warning about script tags. next-themes spreads `scriptProps` onto the script before its own attributes, so `type` can be set there. Pass `scriptProps={{ type: typeof window === "undefined" ? "text/javascript" : "text/plain" }}`, the same server/client `type` pattern the Next guide uses for `InlineScript`. Hydration warnings are already suppressed on that script.
- *Why:* The script still runs from the server HTML, so there's still no flash, and the client render no longer looks like a script it would need to run.
- *Verification:* task 4.1 checks the development console for the warning, and checks that the theme still applies before first paint in a production build. In practice this single-page app showed no warning even without the switch, because React doesn't create the script afresh on the client here. It is kept as the documented safeguard for client-side remounts.

### 2a. Guard against an invalid stored choice
next-themes applies whatever is stored as-is. A stored value such as `purple` becomes a `purple` class, so the page shows neither theme and ignores the OS. That breaks the spec's "unreadable stored choice" scenario. The provider wrapper therefore renders a one-line inline script just before next-themes' script. It removes the stored value unless it is `light`, `dark`, or `system`, so next-themes falls back to its `system` default from the first frame. It uses the same server/client `type` switch as Decision 2.
- *Alternatives:* relaxing the spec (rejected by the user); passing `themes` (doesn't help, since next-themes still applies the unknown value).

### 3. Icon switches with CSS, not React state
The toggle button renders both icons, as in shadcn's mode toggle:
- `Sun` uses `scale-100 rotate-0 dark:scale-0 dark:-rotate-90`
- `Moon` uses `absolute scale-0 rotate-90 dark:scale-100 dark:rotate-0`

The button gets `aria-label="Toggle theme"`.
- *Why:* The server can't know the theme. Driving the icon from the `dark` class means it is right on the first frame, even before React runs, and the server and client render the same markup.

### 4. Menu: Base UI dropdown with a radio group
Add the shadcn `dropdown-menu` component with the CLI, so it is generated in the `base-nova` style. Then `components/theme-toggle.tsx` (`'use client'`) renders:
- `DropdownMenuTrigger` with `render={<Button variant="outline" size="icon" aria-label="Toggle theme" />}`
- `DropdownMenuContent align="end"` holding a `DropdownMenuRadioGroup` with `value={theme}` and `onValueChange={setTheme}`
- Radio items Light / Dark / System, each set to close the menu when chosen. The Base UI radio items stay open on selection by default, and the spec says the menu closes after a choice.

The popup only mounts when opened, which happens after hydration, so `theme` from `useTheme()` is already known when the selection mark first renders. Base UI's menu provides the keyboard behavior: Enter, Space and arrow keys to open and move, Enter to choose, Escape to dismiss, and focus returning to the trigger.
- *Why radio items:* they give the "selected option is marked" behavior and `menuitemradio` / `aria-checked` semantics without extra code.
- *Alternative:* plain items plus a hand-drawn check mark (no `aria-checked`).

### 5. Header layout
In `app/page.tsx`, the `<header>` becomes a row: the existing title and subtitle on the left and `<ThemeToggle />` on the right. The toggle sits outside the tracker's `<Suspense>` and browser-only boundary, so it appears in the prerendered HTML.

### 6. Readability check rather than a color rewrite
Since the audit found no fixed colors, readability is verified, not rewritten. Task 3.3 covers it in two parts:
- a grep that fails on fixed color classes or hex values in `app/` and `components/expenses/`
- a browser check of text contrast in both themes

The contrast check converts computed colors to sRGB through a canvas, because Chromium reports these colors in `oklch()`. It then requires WCAG AA, 4.5:1, for body text against its effective background. Any failure found gets fixed with theme tokens, not hard-coded overrides.

## Risks / Trade-offs

- [Strict Mode's dev-only remount clears `class` on `<html>`, so development may briefly lose the theme until next-themes' effect re-applies it] → Development only. The first-paint check runs against `next build && next start`. If the gap is visible in development, add a `useLayoutEffect` re-apply in the provider wrapper, as the Next guide shows.
- [The `scriptProps` `type` trick relies on next-themes 0.4.x spreading `scriptProps` before its own attributes] → Pin `next-themes@^0.4`, which matches today's source. Task 4.1's console and first-paint checks would catch a regression.
- [next-themes predates React 19.3; there may be other dev warnings] → Task 4.1 fails on any console warning or error. Fixing one would be the provider wrapper's job, not a change to the spec.
- [`disableTransitionOnChange` briefly disables all transitions on every switch] → Intended. It prevents a half-animated color change. The icon swap still snaps to its final state.
- [Choosing System and choosing nothing look the same after reload, since both follow the OS] → Matches the spec. The stored value is `system` after an explicit choice, so the menu still shows System selected.

## Migration Plan

No data migration. The theme gets its own storage key, separate from expense data. Removing the feature later would just leave an unused `expense-tracker:theme` entry behind.
