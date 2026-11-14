import { forwardRef } from "react";
import { CodeFrame } from "./code-frame";
import { useHighlightedCode, type CodeLanguage } from "./highlight";

export interface CodeBlockProps {
  code: string;
  lang: CodeLanguage;
  /** Header label; defaults to the language. */
  label?: string;
  className?: string;
}

const languageLabel: Record<CodeLanguage, string> = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  python: "Python",
  java: "Java",
  go: "Go",
  pseudo: "Pseudocode",
};

/**
 * Highlighted code. The inner element is exposed via ref so step-synced
 * wrappers (CodeTrace) can mark active lines.
 */
export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  { code, lang, label, className },
  ref,
) {
  const html = useHighlightedCode(code, lang);
  return (
    <CodeFrame label={label ?? languageLabel[lang]} code={code} className={className}>
      <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    </CodeFrame>
  );
});
