import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../utils/cn";

/**
 * Site navigation with dropdown panels, built on Base UI's NavigationMenu.
 *
 *   <NavMenu aria-label="Fields">
 *     <NavMenuItem><NavMenuLink render={<RouterLink to="/x" />}>Plain link</NavMenuLink></NavMenuItem>
 *     <NavMenuDropdown label="Patterns">…panel content (use NavMenuLink for links)…</NavMenuDropdown>
 *   </NavMenu>
 *
 * Links take a `render` element so the app can supply its router's Link; the design
 * system stays router-agnostic.
 *
 * Motion: the panel scales from its trigger (origin-aware, 0.97 → 1) and fades in
 * 200ms ease-out; closing is faster (150ms). Moving between two open triggers
 * morphs the panel instead of re-opening it. Hover is gated to real pointers by Base UI.
 */

export const NavMenuItem = NavigationMenu.Item;
export const NavMenuLink = NavigationMenu.Link;

export interface NavMenuProps {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}

export function NavMenu({ children, className, ...aria }: NavMenuProps) {
  return (
    <NavigationMenu.Root className={className} {...aria}>
      <NavigationMenu.List className="flex items-center gap-1">{children}</NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner
          sideOffset={10}
          collisionPadding={{ top: 8, bottom: 8, left: 20, right: 20 }}
          collisionAvoidance={{ side: "none" }}
          className={cn(
            "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
            "transition-[top,left,right,bottom] duration-(--duration-popover) ease-out data-instant:transition-none",
            // Invisible bridge, so the pointer can travel from the trigger to the panel without it closing.
            "before:absolute before:content-[''] data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:h-2.5",
          )}
        >
          <NavigationMenu.Popup
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-panel bg-surface shadow-lg outline-none",
              "transition-[opacity,transform,width,height] duration-(--duration-popover) ease-out",
              "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
              "data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-150",
            )}
          >
            <NavigationMenu.Viewport className="relative h-full w-full overflow-hidden rounded-panel" />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}

export interface NavMenuDropdownProps {
  label: string;
  /** The current page belongs to this menu: show the label in the strong ink color. */
  active?: boolean;
  /** For the menu's item in the row, e.g. to hide it at some widths. */
  className?: string;
  children: ReactNode;
}

export function NavMenuDropdown({ label, active, className, children }: NavMenuDropdownProps) {
  return (
    <NavigationMenu.Item className={className}>
      <NavigationMenu.Trigger
        className={cn(
          "flex items-center gap-1 rounded-control px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink-muted outline-none select-none",
          "transition-colors duration-150 ease-out hover-capable:hover:text-ink data-popup-open:text-ink",
          "focus-visible:outline-2 focus-visible:outline-focus",
          active && "text-ink",
        )}
      >
        {label}
        <NavigationMenu.Icon className="transition-transform duration-(--duration-popover) ease-out data-popup-open:rotate-180">
          <ChevronDown aria-hidden className="size-3.5" />
        </NavigationMenu.Icon>
      </NavigationMenu.Trigger>
      <NavigationMenu.Content
        className={cn(
          "h-full w-max max-w-[calc(100vw-2.5rem)]",
          "transition-[opacity,transform] duration-(--duration-popover) ease-out",
          "data-starting-style:opacity-0 data-ending-style:opacity-0",
          "data-starting-style:data-[activation-direction=left]:-translate-x-1/4 data-starting-style:data-[activation-direction=right]:translate-x-1/4",
          "data-ending-style:data-[activation-direction=left]:translate-x-1/4 data-ending-style:data-[activation-direction=right]:-translate-x-1/4",
        )}
      >
        {children}
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}
