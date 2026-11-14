import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button, FieldScope, ModalDialog } from "@cs/design-system";
import type { NavField } from "./nav-model";

/**
 * The header menu on small screens: the same fields, categories and lessons as the
 * dropdowns, as one scrolling list in a dialog. Hidden from md up.
 */
export function MobileNav({ nav }: { nav: NavField[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const link = "block rounded-control py-1.5 text-ink-soft outline-none focus-visible:outline-2 focus-visible:outline-focus active:text-ink";

  return (
    <>
      <Button intent="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
        <Menu aria-hidden />
      </Button>
      <ModalDialog open={open} onOpenChange={setOpen} label="Menu">
        <div className="flex h-12 items-center justify-between border-b border-line pr-2 pl-4">
          <span className="text-sm font-semibold text-ink">Menu</span>
          <Button intent="ghost" size="icon-sm" aria-label="Close menu" onClick={close}>
            <X aria-hidden />
          </Button>
        </div>
        <nav aria-label="Fields" className="max-h-[70vh] overflow-y-auto overscroll-contain px-4 py-3">
          <ul className="divide-y divide-line">
            {nav.map((field) => (
              <li key={field.slug} className="py-3">
                <FieldScope hue={field.hue}>
                  <Link to={field.href} onClick={close} className="flex items-center gap-2.5 rounded-control font-semibold text-ink outline-none focus-visible:outline-2 focus-visible:outline-focus">
                    <span aria-hidden className="h-4 w-1 rounded-pill bg-accent" />
                    {field.title}
                  </Link>
                  {field.hasMenu && (
                    <ul className="mt-2 ml-3.5 space-y-3 border-l border-line pl-4">
                      {field.groups.map((group) => (
                        <li key={group.slug}>
                          <Link to={group.href} onClick={close} className="text-sm font-medium text-ink outline-none focus-visible:outline-2 focus-visible:outline-focus">
                            {group.title}
                          </Link>
                          {group.lessons.length > 0 ? (
                            <ul>
                              {group.lessons.map((lesson) => (
                                <li key={lesson.href}>
                                  <Link to={lesson.href} onClick={close} className={link + " text-sm"}>
                                    {lesson.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="py-1 text-xs text-ink-muted">Coming soon</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </FieldScope>
              </li>
            ))}
          </ul>
        </nav>
      </ModalDialog>
    </>
  );
}
