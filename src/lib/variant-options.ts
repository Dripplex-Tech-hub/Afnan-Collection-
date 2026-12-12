import { caseFold } from "unicode-case-folding";

export function variantOptionKey(value: string): string {
  return caseFold(value.trim().normalize("NFC")).normalize("NFC");
}

export function variantCombinationKey(color: string, size: string): string {
  return JSON.stringify([variantOptionKey(color), variantOptionKey(size)]);
}

export function uniqueVariantOptions(values: string[]): string[] {
  return [...new Map(values.map((value) => [variantOptionKey(value), value])).values()];
}
