import { IFlowVariables } from "@repo/types";

type Primitive = string | number | boolean | null | undefined;
type VariableValue =
  | Primitive
  | IFlowVariables
  | VariableValue[]
  | { [key: string]: VariableValue };

export function replaceVariable(
  template: string,
  variables: IFlowVariables
): string;
export function replaceVariable(
  template: string | undefined,
  variables: IFlowVariables
): string | undefined;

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

        const arrayStarMatch = part.match(/^(\w+)\[\*\|?(.*)?\]$/);
        if (arrayStarMatch) {
          const [, arrayKey, sepRaw] = arrayStarMatch;
          const separator = sepRaw
            ? sepRaw.replace(/\\n/g, "\n").replace(/\\t/g, "\t")
            : ", ";

          const arrayValue = (value as Record<string, VariableValue>)[arrayKey];
          if (!Array.isArray(arrayValue)) return "";

          const rest = parts.slice(i + 1).join(".");
          const results = arrayValue.map((item) => {
            if (rest)
              return (
                replaceVariable("${" + rest + "}", item as IFlowVariables) ?? ""
              );
            return typeof item === "object"
              ? JSON.stringify(item, null, 2)
              : String(item);
          });
          return results.join(separator);
        }

        const arrayIndexMatch = part.match(/^(\w+)\[(\d+)\]$/);
        if (arrayIndexMatch) {
          const [, arrayKey, indexStr] = arrayIndexMatch;
          const index = Number(indexStr);
          const arrayValue: VariableValue = (
            value as Record<string, VariableValue>
          )[arrayKey];
          if (Array.isArray(arrayValue)) {
            value = arrayValue[index];
            continue;
          } else return "";
        }

        if (typeof value === "object" && value !== null) {
          value = (value as Record<string, VariableValue>)[part];
        } else {
          return "";
        }

        if (value === undefined || value === null) return "";
      }

      if (Array.isArray(value)) {
        return value
          .map((v) =>
            typeof v === "object" ? JSON.stringify(v, null, 2) : String(v)
          )
          .join(", ");
      }

      if (typeof value === "object") {
        return JSON.stringify(value, null, 2);
      }

      return String(value ?? "");
    } catch (e) {
      console.error("replaceVariable error:", e);
      return "";
    }
  });
}
