import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ForgotPassword from "@/pages/auth/forgotPassword";
import ResetPassword from "@/pages/auth/resetPassword";
import Home from "@/pages/home";
import Dashboard from "@/pages/user/dashboard/dashboard";
import { Route, Routes } from "react-router-dom";
import ProtectedRoutes from "./ProtectedRoutes";
import Workflow from "@/pages/user/workflows/workflow";
import APKDownload from "@/pages/apk";
import NotFound from "@/pages/notFound";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/user" element={<ProtectedRoutes roles={["basic"]} />}>
        <Route path="dashboard" element={<Dashboard />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/resetPassword" element={<ResetPassword />} />
      <Route path="/workflow" element={<Workflow />} />
      <Route path="/mobile" element={<APKDownload />} />
      <Route path="/client.apk" element={<APKDownload />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
