import { LoginForm } from "@/components/LoginForm";
import { loginUser, updateGoogleToken } from "@/services/auth/auth";
import { ILogin } from "@repo/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useCookies } from "react-cookie";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";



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
    navigate("/");
  }


  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: () => onSuccessLogin(),
    onError: (error: any) => {
      toast.error(error.message || "Login failed");
    }
  });

  const mutationGoogle = useMutation({
    mutationFn: updateGoogleToken,
    onSuccess: () => onSuccessLogin("Google"),
    onError: (error: any) => {
      toast.error(error.message || "Google login failed");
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
