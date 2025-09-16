type ErrorFunction = {
  status: string;
  message: string;
};

export function errorF(status: string, message: string): ErrorFunction {
  return { status, message };
}
