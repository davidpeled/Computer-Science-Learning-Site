import { Espresso, Milk, Sugar, Whip, type Drink } from "./coffee";

/** Add-ons the playground can wrap around the espresso. The list order is the wrapping order. */
export type AddOn = "milk" | "sugar" | "whip";
export const ADD_ONS: AddOn[] = ["milk", "sugar", "whip"];

const CLASS_NAME: Record<AddOn, string> = { milk: "Milk", sugar: "Sugar", whip: "Whip" };
const WRAP: Record<AddOn, (inner: Drink) => Drink> = {
  milk: (inner) => new Milk(inner),
  sugar: (inner) => new Sugar(inner),
  whip: (inner) => new Whip(inner),
};

export interface Order {
  /** The expression that built the drink, as the reader would write it. */
  expression: string;
  description: string;
  cents: number;
}

/** Wrap an Espresso in the add-ons, first one innermost, and ask the result what it is and what it costs. */
export function buildOrder(addOns: readonly AddOn[]): Order {
  let drink: Drink = new Espresso();
  let expression = "new Espresso()";
  for (const addOn of addOns) {
    drink = WRAP[addOn](drink);
    expression = `new ${CLASS_NAME[addOn]}(${expression})`;
  }
  return { expression, description: drink.description(), cents: drink.cost() };
}

export const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** Tap an add-on to put it on top of the others, or tap it again to take it off. */
export function toggleAddOn(addOns: readonly AddOn[], addOn: AddOn): AddOn[] {
  return addOns.includes(addOn) ? addOns.filter((a) => a !== addOn) : [...addOns, addOn];
}
