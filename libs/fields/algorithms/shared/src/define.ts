import { createTopicFactory } from "@cs/kernel";
import type { AlgorithmCategory } from "./categories";

/** Kept apart from ./index.ts so topic modules never import the list that imports them. */
export const defineTopic = createTopicFactory<AlgorithmCategory>();
