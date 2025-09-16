import { Result, ValidationError } from "express-validator";

type BasicReturnFunction = {
  status: string;
  message: string;
};

type ErrorFunction = BasicReturnFunction;

type ErrorsFunction = {
  status: string;
  message: ValidationError[];
};

export function errorF(message: string): ErrorFunction {
  return { status: "error", message };
}

export function errorsF(message: ValidationError[]): ErrorsFunction {
  return { status: "error", message };
}

export function returnFToken(
  message: string,
  token: string
): BasicReturnFunction & { token: string } {
  return { status: "ok", message, token };
}
