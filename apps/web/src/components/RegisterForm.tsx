import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IRegisterFormData } from "@repo/types";
import { Dispatch, SetStateAction, useState } from "react";
import { UseMutationResult } from "@tanstack/react-query";

export function RegisterForm({
  className,
  registerData,
  setRegisterData,
  mutation,
  ...props
}: React.ComponentProps<"div"> & {
  registerData: IRegisterFormData;
  setRegisterData: Dispatch<SetStateAction<IRegisterFormData>>;
  mutation: UseMutationResult<unknown, Error, IRegisterFormData, unknown>;
}) {
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>();

  function handleConfirmPassword() {
    if (registerData.confirmPassword != registerData.password) {
      setConfirmPasswordError("Passwords are not the same!");
      return;
    }
    mutation.mutate(registerData);
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardContent>
          <form>
            <div className="grid gap-6">
              <div className="flex justify-center">
                <span className="bg-card text-black text-xl relative z-10 px-2">
                  Create an account
                </span>
              </div>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        name: e.target.value,
                      })
                    }
                    value={registerData.name}
                    id="name"
                    type="name"
                    placeholder="name"
                    required
                  />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        email: e.target.value,
                      })
                    }
                    value={registerData.email}
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                  </div>
                  <Input
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        password: e.target.value,
                      })
                    }
                    value={registerData.password}
                    id="password"
                    type="password"
                    required
                    placeholder="password"
                  />
                  {mutation.isError && (
                    <p className="flex justify-center text-red-600">
                      {mutation.error.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-3">
                  <div className="flex items-center">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                  </div>
                  <Input
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        confirmPassword: e.target.value,
                      })
                    }
                    value={registerData.confirmPassword}
                    id="confirmPassword"
                    type="password"
                    required
                    placeholder="confirmPassword"
                  />
                  {confirmPasswordError ? (
                    <p className="flex justify-center text-red-600">
                      {confirmPasswordError}
                    </p>
                  ) : mutation.isError ? (
                    <p className="flex justify-center text-red-600">
                      {mutation.error.message}
                    </p>
                  ) : null}
                </div>

                <Button
                  onClick={() => {
                    handleConfirmPassword();
                  }}
                  type="button"
                  className="w-full"
                >
                  Register
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        By clicking register, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </div>
    </div>
  );
}
