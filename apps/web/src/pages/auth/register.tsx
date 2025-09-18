import { RegisterForm } from "@/components/register-form";
import {} from "@/context/auth/auth";
import { registerUser } from "@/services/auth/auth";
import { IRegister } from "@repo/types";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useCookies } from "react-cookie";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();
  const [, setCookies] = useCookies(["auth"]);

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: async (message) => {
      toast.success("You are registered!");
      setCookies("auth", message);
      navigate("/");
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
