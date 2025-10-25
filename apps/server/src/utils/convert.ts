export function convertAllToSymbol(
  str: string | undefined
): string | undefined {
  if (!str) return undefined;
  if (str === "all") return "*";
  return str;
}

export function convertSymbolToAll(
  str: string | undefined
): string | undefined {
  if (!str) return undefined;
  if (str === "*") return "all";
  return str;
}
