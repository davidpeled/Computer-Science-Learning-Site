/**
 * How many fields the header has room for. The header never gets wider than the content,
 * so the fields that come first get a menu of their own and the others share "More".
 * Pages are prerendered, so this is decided with breakpoints and not by measuring.
 * Below lg there is no row at all: the menu button takes over.
 */
export const FIELDS_AT_LG = 3;
export const FIELDS_AT_XL = 5;

interface HeaderPlace {
  /** Classes for the field's own item in the row. */
  inRow: string;
  /** Classes for the field's entry in the "More" menu. */
  inMore: string;
}

export function placeInHeader(index: number): HeaderPlace {
  if (index < FIELDS_AT_LG) return { inRow: "", inMore: "hidden" };
  if (index < FIELDS_AT_XL) return { inRow: "hidden xl:block", inMore: "xl:hidden" };
  return { inRow: "hidden", inMore: "" };
}

/** Classes for the "More" menu itself: gone wherever every field already fits in the row. */
export function moreMenuPlace(fieldCount: number): string {
  if (fieldCount <= FIELDS_AT_LG) return "hidden";
  return fieldCount <= FIELDS_AT_XL ? "xl:hidden" : "";
}
