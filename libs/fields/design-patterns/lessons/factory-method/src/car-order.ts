import { SedanDealership, SportsDealership, TruckDealership, type Dealership } from "./cars";

/** The dealerships the playground can pick from. */
export type DealershipId = "sedan" | "truck" | "sports";
export const DEALERSHIPS: DealershipId[] = ["sedan", "truck", "sports"];

const CLASS_NAME: Record<DealershipId, string> = {
  sedan: "SedanDealership",
  truck: "TruckDealership",
  sports: "SportsDealership",
};
const BUILD: Record<DealershipId, () => Dealership> = {
  sedan: () => new SedanDealership(),
  truck: () => new TruckDealership(),
  sports: () => new SportsDealership(),
};

export const dealershipName = (id: DealershipId) => CLASS_NAME[id];

export interface Sale {
  /** The code the reader would write. */
  expression: string;
  /** What order() returned. */
  receipt: string;
}

/** Build the chosen dealership and call order() on it, typed as the base class like a real client would. */
export function placeOrder(id: DealershipId): Sale {
  const dealership: Dealership = BUILD[id]();
  return { expression: `const dealership: Dealership = new ${CLASS_NAME[id]}();`, receipt: dealership.order() };
}
