import { Link } from "react-router";
import { Container } from "@cs/design-system";
import type { Field } from "@cs/kernel";
import { Wordmark } from "./wordmark";

export function SiteFooter({ fields }: { fields: readonly Field[] }) {
  return (
    <footer className="mt-24 border-t border-line">
      <Container className="flex flex-col gap-8 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xs">
          <Wordmark />
          <p className="mt-3 text-sm text-ink-muted">Free to read. No account, no tracking, nothing to install.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-12 text-sm">
          <ul className="space-y-2">
            {fields.map((field) => (
              <li key={field.slug}>
                <Link to={`/${field.slug}`} className="text-ink-soft hover-capable:hover:text-ink">
                  {field.title}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-2">
            <li>
              <Link to="/design-system" className="text-ink-soft hover-capable:hover:text-ink">
                Design system
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
