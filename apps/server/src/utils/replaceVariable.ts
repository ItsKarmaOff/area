import { IFlowVariables } from "@repo/types";

export function replaceVariable(template: string, variables: IFlowVariables): string;
export function replaceVariable(template: string | undefined, variables: IFlowVariables): string | undefined;

export function replaceVariable(template: string | undefined, variables: IFlowVariables): string | undefined {
  if (!template) return undefined;

  return template.replace(/\${(.*?)}/g, (_, key) => {
    const value = variables[key as keyof IFlowVariables];
    return value ?? "";
  });
}
