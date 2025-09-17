import { RegisterForm } from "@/components/register-form";
import {} from "@/context/auth/auth";
import { regiserUser } from "@/services/auth/auth";
import { IRegister } from "@repo/types";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useCookies } from "react-cookie";
import toast from "react-hot-toast";

function Register() {
  const [cookies, setCookies] = useCookies(["auth"]);

  const mutation = useMutation({
    mutationFn: regiserUser,
    onSuccess: async (message) => {
      toast.success("You are register!");
      setCookies("auth", message);
    },
  });

  const [registerData, setRegisterData] = useState<IRegister>({
    name: "",
    email: "",
    password: "",
    role: "",
  });
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <RegisterForm
          registerData={registerData}
          setRegisterData={setRegisterData}
          mutation={mutation}
        />
      </div>
    </div>
  );
}

export default Register;
