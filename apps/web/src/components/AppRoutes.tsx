import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Home from "@/pages/home";
import Dashboard from "@/pages/user/dashboard/dashboard";
import { Route, Routes } from "react-router-dom";
import ProtectedRoutes from "./ProtectedRoutes";
import Workflow from "@/pages/user/workflows/workflow";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/user" element={<ProtectedRoutes roles={["basic"]} />}>
        <Route path="dashboard" element={<Dashboard />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/workflow" element={<Workflow />} />
    </Routes>
  );
}

export default AppRoutes;
