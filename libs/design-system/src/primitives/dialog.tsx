import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export interface ModalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name. */
  label: string;
  className?: string;
  children: ReactNode;
}

/**
 * A top-anchored modal panel with a dimmed backdrop. Focus is trapped and Esc closes.
 * It has no enter/exit animation on purpose: today's only user is the keyboard-driven
 * search palette. Add motion here (modals may take up to 500ms) only for rarely-opened content.
 */
export function ModalDialog({ open, onOpenChange, label, className, children }: ModalDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] dark:bg-canvas/70" />
        <Dialog.Popup
          aria-label={label}
          className={cn(
            "fixed inset-x-3 top-[12vh] z-50 mx-auto max-w-xl overflow-hidden rounded-panel bg-surface shadow-lg outline-none",
            className,
          )}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
