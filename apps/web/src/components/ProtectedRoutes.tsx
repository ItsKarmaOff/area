import { AuthContext } from "@/context/auth/auth";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";

export const ProtectedRoutes = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  if (!auth?.isAuthenticated) navigate("/");
};
