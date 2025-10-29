import { RegisterForm } from "@/components/RegisterForm";
import { registerUser } from "@/services/auth/auth";
import { IRegisterFormData } from "@repo/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { parseErrorMessage } from "@/lib/errorUtils";

function Register() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: IRegisterFormData) => registerUser(data),
    onSuccess: async () => {
      toast.success("You are registered!");
      queryClient.invalidateQueries({ queryKey: ["me"] });
      navigate("/");
    },
    onError: (error: Error) => {
      toast.error(parseErrorMessage(error));
    },
  });

  const [registerData, setRegisterData] = useState<IRegisterFormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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
