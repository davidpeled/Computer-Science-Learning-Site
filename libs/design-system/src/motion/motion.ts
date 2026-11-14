/**
 * The animation library, re-exported so the rest of the app imports it from the
 * design system. Swapping or upgrading it then touches one file. (ESLint blocks
 * direct "motion" imports outside libs/design-system.)
 */
export { motion, useReducedMotion } from "motion/react";
