import { describe, expect, it } from "vitest";
import { FIELDS_AT_LG, FIELDS_AT_XL, moreMenuPlace, placeInHeader } from "./header-fit";

/** Whether an item with these classes shows at each of the two widths. */
const shown = (classes: string) => {
  const list = classes.split(" ");
  const lg = !list.includes("hidden");
  return { lg, xl: list.includes("xl:hidden") ? false : lg || list.includes("xl:block") };
};

describe("placeInHeader", () => {
  it("shows every field exactly once at every width: in the row or under More", () => {
    for (let index = 0; index < 12; index++) {
      const { inRow, inMore } = placeInHeader(index);
      expect(shown(inRow).lg).toBe(!shown(inMore).lg);
      expect(shown(inRow).xl).toBe(!shown(inMore).xl);
    }
  });
});

describe("moreMenuPlace", () => {
  it("shows More only where some field is left out of the row", () => {
    for (let count = 1; count < 12; count++) {
      expect(shown(moreMenuPlace(count))).toEqual({ lg: count > FIELDS_AT_LG, xl: count > FIELDS_AT_XL });
    }
  });
});
