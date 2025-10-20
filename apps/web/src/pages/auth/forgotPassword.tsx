import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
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
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { forgotAuthPassword } from "@/services/auth/auth";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: forgotAuthPassword,
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success("Password reset instructions sent!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to send reset instructions");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    mutation.mutate(email);
  };

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link
          to="/login"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to login
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Forgot password?</CardTitle>
            <CardDescription>
              {!isSubmitted
                ? "Enter your email address and we'll send you instructions to reset your password"
                : "Check your email for reset instructions"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isSubmitted ? (
              <form onSubmit={handleSubmit}>
                <div className="grid gap-6">
                  <div className="grid gap-3">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={mutation.isPending}
                  >
                    {mutation.isPending
                      ? "Sending..."
                      : "Send reset instructions"}
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    Remember your password?{" "}
                    <Link
                      to="/login"
                      className="text-primary underline underline-offset-4"
                    >
                      Sign in
                    </Link>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    We've sent password reset instructions to:
                  </p>
                  <p className="font-semibold text-sm">{email}</p>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setIsSubmitted(false);
                    setEmail("");
                  }}
                >
                  Try another email
                </Button>

                <div className="text-center">
                  <Link
                    to="/login"
                    className="text-sm text-primary underline underline-offset-4"
                  >
                    Back to login
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-muted-foreground text-center text-xs text-balance">
          Need help? Contact our{" "}
          <a
            href="#"
            className="underline underline-offset-4 hover:text-primary"
          >
            support team
          </a>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
