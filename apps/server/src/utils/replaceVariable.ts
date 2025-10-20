import { IFlowVariables } from "@repo/types";

type Primitive = string | number | boolean | null | undefined;
type VariableValue =
  | Primitive
  | IFlowVariables
  | VariableValue[]
  | { [key: string]: VariableValue };

export function replaceVariable(template: string, variables: IFlowVariables): string;
export function replaceVariable(template: string | undefined, variables: IFlowVariables): string | undefined;

export function replaceVariable(
  template: string | undefined,
  variables: IFlowVariables
): string | undefined {
  if (!template) return undefined;

  return template.replace(/\${(.*?)}/g, (_, key) => {
    try {
      const parts = key.split(".");
      let value: VariableValue = variables;

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];

        // 🟢 Cas d’un tableau avec wildcard : commits[*].message
        if (Array.isArray(value) && part === "*") {
          const rest = parts.slice(i + 1).join(".");
          const results = value.map((item) => {
            if (typeof item === "object" && item !== null) {
              return replaceVariable("${" + rest + "}", item as IFlowVariables) ?? "";
            }
            return String(item);
          });
          return results.join(", ");
        }

        // 🟢 Cas d’un index numérique : commits[0]
        const arrayMatch = part.match(/^(\w+)\[(\d+)\]$/);
        if (arrayMatch) {
          const [, arrayKey, indexStr] = arrayMatch;
          const index = Number(indexStr);
          const arrayValue: VariableValue = (value as Record<string, VariableValue>)[arrayKey];
          if (Array.isArray(arrayValue)) {
            value = arrayValue[index];
            continue;
          } else {
            return "";
          }
        }

        // 🟢 Navigation normale dans un objet
        if (typeof value === "object" && value !== null) {
          value = (value as Record<string, VariableValue>)[part];
        } else {
          return "";
        }

        if (value === undefined || value === null) return "";
      }

      // 🟢 Rendu final
      if (Array.isArray(value)) {
        // Si c’est un tableau → on fait un résumé lisible
        return value
          .map((v) =>
            typeof v === "object" ? JSON.stringify(v, null, 2) : String(v)
          )
          .join(", ");
      }

      if (typeof value === "object") {
        // Si c’est un objet → JSON stringifié proprement
        return JSON.stringify(value, null, 2);
      }

      return String(value ?? "");
    } catch (e) {
      console.error("replaceVariable error:", e);
      return "";
    }
  });
}
