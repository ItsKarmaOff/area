import { LoginForm } from "@/components/login-form";
import { AuthContext } from "@/context/auth/auth";
import { loginUser } from "@/services/auth/auth";
import { ILogin } from "@repo/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import { useCookies } from "react-cookie";
import toast from "react-hot-toast";

function Login() {
  const [cookies, setCookies] = useCookies(["auth"]);

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: async (message) => {
      toast.success("You are loggin!");
      setCookies("auth", message);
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
          loginData={loginData}
          setLoginData={setLoginData}
          mutation={mutation}
        />
      </div>
    </div>
  );
}

export default Login;
