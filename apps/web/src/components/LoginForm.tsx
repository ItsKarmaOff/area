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

  const handleResetPasswordMutation = useMutation({
    mutationFn: (email: string) => {
      return forgotAuthPassword(email);
    },
    onSuccess: () => {
      toast.success("Password reset instructions sent to your email");
      navigate("/forgotPassword");
    },
    onError: (e) => {
      console.log("e: ", e)
      toast.error(
        `Failed to send reset password instructions. Please try again. ${e.message}`
      );
    },
  });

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
                {/*
                <Button variant="outline" className="w-full">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                      fill="currentColor"
                    />
                  </svg>
                  Login with Apple
                </Button>
                */}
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
                      to='/forgotPassword'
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
