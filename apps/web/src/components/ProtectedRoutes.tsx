import { useAuth } from "@/context/auth/auth";
import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRoutesProps {
  roles: string[]
}

export default function ProtectedRoutes({ roles }: ProtectedRoutesProps) {
  const { user } = useAuth();
  if (user) {
    if (roles.includes(user.role)) {
      return <Outlet />
    } else {
      return <Navigate to="/"></Navigate>
    }
  }
  return <Navigate to="/"></Navigate>
};
