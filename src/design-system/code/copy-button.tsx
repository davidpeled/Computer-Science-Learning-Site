import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../primitives/button";
import { cn } from "../utils/cn";

/**
 * Icons cross-fade with a slight blur so the swap reads as one object
 * changing state rather than two icons trading places.
 */
export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); leave state as is.
    }
  }

  const icon = "absolute inset-0 m-auto transition-[opacity,filter,transform] duration-200 ease-out";

  return (
    <Button intent="ghost" size="sm" onClick={copy} aria-label={copied ? "Copied" : "Copy code"}>
      <span className="relative size-[1.1em]">
        <Copy aria-hidden className={cn(icon, copied && "scale-75 opacity-0 blur-[2px]")} />
        <Check aria-hidden className={cn(icon, "text-tip", !copied && "scale-75 opacity-0 blur-[2px]")} />
      </span>
      <span className="tabular">{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}
