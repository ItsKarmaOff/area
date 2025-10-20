import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ILogin } from "@repo/types";
import { Dispatch, SetStateAction } from "react";
import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { CredentialResponse, GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";

import { Link, useNavigate } from "react-router-dom";
import { forgotAuthPassword } from "@/services/auth/auth";

export function LoginForm({
  className,
  loginData,
  setLoginData,
  mutation,
  mutationGoogle,
  ...props
}: React.ComponentProps<"div"> & {
  loginData: ILogin;
  setLoginData: Dispatch<SetStateAction<ILogin>>;
  mutation: UseMutationResult<unknown, Error, ILogin, unknown>;
  mutationGoogle: UseMutationResult<
    unknown,
    Error,
    {
      credential: string;
    },
    unknown
  >;
}) {
  const navigate = useNavigate();

  const responseMessage = (response: CredentialResponse) => {
    if (!response.credential) {
      toast.error("An error occurred");
      return;
    }
    mutationGoogle.mutate({
      credential: response.credential,
    });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Login with your Google account</CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <div className="grid gap-6">
              <div className="flex flex-col gap-4">
                <div className="w-full flex justify-center">
                  <GoogleLogin onSuccess={responseMessage} />
                </div>
              </div>
              <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                <span className="bg-card text-muted-foreground relative z-10 px-2">
                  Or continue with
                </span>
              </div>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    value={loginData.email}
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      to="/forgotPassword"
                      className="text-xs text-muted-foreground hover:text-primary underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    value={loginData.password}
                    id="password"
                    type="password"
                    required
                    placeholder="password"
                  />
                </div>

                <Button
                  onClick={() => {
                    mutation.mutate(loginData);
                  }}
                  type="button"
                  className="w-full"
                >
                  Login
                </Button>
              </div>
              <div className="text-center text-sm">
                Don&apos;t have an account?{" "}
                <Link to={"/register"} className="underline underline-offset-4">
                  Sign up
                </Link>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        By clicking login, you agree to our <a href="#">Terms of Service</a> and{" "}
        <a href="#">Privacy Policy</a>.
      </div>
    </div>
  );
}
