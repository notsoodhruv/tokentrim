import { MODELS } from "./models";
/** Newest price-check date across all models; shown on every report so readers know how fresh the numbers are. */
export const PRICES_AS_OF = MODELS.map((m) => m.checked).sort().at(-1)!;
