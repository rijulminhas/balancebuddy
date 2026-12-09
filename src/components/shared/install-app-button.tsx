"use client";

import { useState } from "react";
import { Check, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { usePwaInstall } from "@/store/pwa-install";

/**
 * Shared install logic. Uses the native prompt when the browser offers one;
 * otherwise sends the user to the install guide (scrolls if we're on the
 * landing page, navigates to /#pwa from anywhere else).
 */
function useInstallApp() {
  const deferredPrompt = usePwaInstall((s) => s.deferredPrompt);
  const isInstalled = usePwaInstall((s) => s.isInstalled);
  const setDeferredPrompt = usePwaInstall((s) => s.setDeferredPrompt);
  const [busy, setBusy] = useState(false);

  const goToGuide = () => {
    const el = document.getElementById("pwa");
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.location.assign("/#pwa");
  };

  const install = async () => {
    if (!deferredPrompt) {
      goToGuide();
      return;
    }
    setBusy(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") toast.success("Installing BalanceBuddy…");
    } catch {
      toast.error("Couldn't open the install prompt. Try the steps in the guide.");
      goToGuide();
    } finally {
      // The prompt can only be used once.
      setDeferredPrompt(null);
      setBusy(false);
    }
  };

  return { isInstalled, busy, install };
}

interface InstallAppButtonProps {
  /** "header" = compact; "hero" = large call-to-action. */
  variant?: "header" | "hero";
  className?: string;
}

export function InstallAppButton({ variant = "header", className }: InstallAppButtonProps) {
  const { isInstalled, busy, install } = useInstallApp();
  const isHero = variant === "hero";

  if (isInstalled) {
    return isHero ? (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
        <Check className="h-4 w-4" /> App installed
      </span>
    ) : null;
  }

  return (
    <Button
      type="button"
      variant={isHero ? "default" : "outline"}
      size={isHero ? "lg" : "sm"}
      onClick={install}
      disabled={busy}
      aria-label="Install BalanceBuddy app"
      className={className}
    >
      <Download className={isHero ? "mr-2 h-4 w-4" : "h-4 w-4 sm:mr-1.5"} />
      <span className={isHero ? "" : "hidden sm:inline"}>Install App</span>
    </Button>
  );
}

/** Same action as a dropdown-menu row (used on small screens in the app header). */
export function InstallAppMenuItem({ className }: { className?: string }) {
  const { isInstalled, busy, install } = useInstallApp();
  if (isInstalled) return null;

  return (
    <DropdownMenuItem
      disabled={busy}
      onSelect={() => void install()}
      className={cn("rounded-lg font-medium cursor-pointer", className)}
    >
      <Download className="mr-2 h-4 w-4" />
      Install App
    </DropdownMenuItem>
  );
}
