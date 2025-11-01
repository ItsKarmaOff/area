import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ForgotPassword from "@/pages/auth/forgotPassword";
import ResetPassword from "@/pages/auth/resetPassword";
import Home from "@/pages/home";
import Dashboard from "@/pages/user/dashboard/dashboard";
import { Route, Routes } from "react-router-dom";
import ProtectedRoutes from "./ProtectedRoutes";
import Workflow from "@/pages/user/workflows/workflow";
import NotFound from "@/pages/notFound";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminWorkflows from "@/pages/admin/workflows";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/user"
        element={<ProtectedRoutes roles={["basic", "premium", "admin"]} />}
      >
        <Route path="dashboard" element={<Dashboard />} />
      </Route>

      <Route
        path="/admin/dashboard"
        element={<ProtectedRoutes roles={["admin"]} />}
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="workflows" element={<AdminWorkflows />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/resetPassword" element={<ResetPassword />} />
      <Route path="/workflow" element={<Workflow />} />
      <Route path="/client.apk" element={<Home />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
