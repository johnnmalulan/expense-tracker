"use client";

import type { ComponentProps } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// Inline scripts here run from the server HTML, before first paint. Marking
// them text/plain on the client stops React's dev warning about script tags
// without stopping them from running on page load.
const scriptType =
  typeof window === "undefined" ? "text/javascript" : "text/plain";
const scriptProps = { type: scriptType };

const CHOICES = ["light", "dark", "system"];

/**
 * next-themes applies any stored value as-is, so a stored value other than
 * light/dark/system would leave the page in neither theme. Remove it first so
 * next-themes falls back to its default (system).
 */
function storedChoiceGuard(storageKey: string): string {
  const key = JSON.stringify(storageKey);
  const choices = JSON.stringify(CHOICES);
  return `try{var v=localStorage.getItem(${key});if(v!==null&&${choices}.indexOf(v)<0)localStorage.removeItem(${key})}catch(e){}`;
}

export function ThemeProvider({
  children,
  storageKey = "theme",
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <>
      <script
        type={scriptType}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: storedChoiceGuard(storageKey) }}
      />
      <NextThemesProvider
        scriptProps={scriptProps}
        storageKey={storageKey}
        {...props}
      >
        {children}
      </NextThemesProvider>
    </>
  );
}
