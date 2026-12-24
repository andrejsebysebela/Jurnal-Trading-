"use client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Chromium's install event (not in the DOM typings). */
interface InstallPromptEvent extends Event { prompt(): Promise<unknown> }

// Listens at module level: the browser may fire the event before React hydrates.
let installPrompt: InstallPromptEvent | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { installPrompt = e as InstallPromptEvent; });
}

/** Opens the browser's install dialog; where there is none (iPhone, Safari, Firefox) it leads to the written steps. */
export function InstallButton({ label }: { label: string }) {
  return (
    <Button asChild variant="primary" size="lg">
      <a
        href="#install"
        onClick={(e) => {
          if (!installPrompt) return;
          e.preventDefault();
          void installPrompt.prompt();
          installPrompt = null; // the browser allows each event to be used once
        }}
      >
        <Download />{label}
      </a>
    </Button>
  );
}
