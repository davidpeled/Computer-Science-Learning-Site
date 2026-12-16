/**
 * Design system — public API.
 *
 * Import from here, never from internal paths: the folder layout may change,
 * this surface should not.
 */

export { cn } from "./utils/cn";
export * as motionTokens from "./motion/tokens";
export { motion, useReducedMotion } from "./motion/motion";
export { ease, cssEase, duration, spring } from "./motion/tokens";

export { Button, buttonStyles, type ButtonProps, type ButtonStyleProps } from "./primitives/button";
export { Badge, badgeStyles, type BadgeProps } from "./primitives/badge";
export { Kbd } from "./primitives/kbd";
export { ModalDialog, type ModalDialogProps } from "./primitives/dialog";
export { Command } from "./primitives/command";
export { NavMenu, NavMenuDropdown, NavMenuItem, NavMenuLink, type NavMenuDropdownProps, type NavMenuProps } from "./primitives/nav-menu";
export { Tooltip, TooltipGroup, type TooltipProps } from "./primitives/tooltip";
export { ToggleChip, type ToggleChipProps } from "./primitives/toggle-chip";
export { Segmented, type SegmentedOption, type SegmentedProps } from "./primitives/segmented";
export { Scrubber, type ScrubberProps } from "./primitives/scrubber";

export { Container, FieldScope, Panel, type FieldScopeProps } from "./layout/layout";
export { Heading, Text, Prose, headingStyles, textStyles } from "./typography/typography";
export { LessonSection, Callout, KeyIdea, Figure } from "./lesson/lesson";
export { LinkProvider, RouteLink, TextLink, textLinkStyles, type RouteLinkComponentProps, type RouteLinkRender } from "./navigation/link";
export { CodeFrame } from "./code/code-frame";
export { CodeBlock, type CodeBlockProps } from "./code/code-block";
export { highlightCode, useHighlightedCode, type CodeLanguage } from "./code/highlight";
export { CopyButton } from "./code/copy-button";
