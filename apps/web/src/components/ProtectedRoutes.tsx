import { useAuth } from "@/context/auth/auth";
import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRoutesProps {
  roles: string[];
}

export default function ProtectedRoutes({ roles }: ProtectedRoutesProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <></>;
  }
  if (!user) {
    return <Navigate to="/login" />;
  }
  if (roles.includes(user.role)) {
    return <Outlet />;
  }
  return <Navigate to="/" />;
}
