import { LoginForm } from "@/components/LoginForm";
import { loginUser, updateGoogleToken } from "@/services/auth/auth";
import { ILogin } from "@repo/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { parseErrorMessage } from "@/lib/errorUtils";

function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  function onSuccessLogin(provider?: string) {
    if (provider) {
      toast.success(`You are logged in with ${provider}!`);
    } else {
      toast.success(`You are logged in!`);
    }
    queryClient.invalidateQueries({ queryKey: ["me"] });
    navigate("/user/dashboard");
  }

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: () => onSuccessLogin(),
    onError: (error: Error) => {
      toast.error(parseErrorMessage(error));
    },
  });

  const mutationGoogle = useMutation({
    mutationFn: updateGoogleToken,
    onSuccess: () => onSuccessLogin("Google"),
    onError: (error: Error) => {
      toast.error(parseErrorMessage(error) || "Google login failed");
    },
  });

  const [loginData, setLoginData] = useState<ILogin>({
    email: "",
    password: "",
  });
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <LoginForm
          mutationGoogle={mutationGoogle}
          loginData={loginData}
          setLoginData={setLoginData}
          mutation={mutation}
        />
      </div>
    </div>
  );
}

export default Login;
