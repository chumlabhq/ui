export { isBrowser } from "../../../utils/isBrowser.js";

export function scrollOptionIntoView(element: HTMLElement): void {
  try {
    element.scrollIntoView({ block: "nearest" });
  } catch {
    element.scrollIntoView(false);
  }
}
/**
 * Text as the search compares it: case and diacritics dropped, so "cote"
 * finds Côte d'Ivoire and "sao" finds São Tomé.
 */
export function normalizeSearchText(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
