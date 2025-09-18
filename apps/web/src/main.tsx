import { createRoot } from "react-dom/client";
import "./style.css";
import { Provider } from "react-redux";
import store from "./store";
import { Route, Routes } from "react-router-dom";
import Login from "./pages/auth/login";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/auth/auth";
import { CookiesProvider } from "react-cookie";
import Register from "./pages/auth/register";
import { GoogleOAuthProvider } from "@react-oauth/google";
import HomePage from "./pages/homepage";
import Workflow from "./pages/auth/workflow";

const queryClient = new QueryClient();

const App = () => {
  const OAuthClientId = import.meta.env.VITE_OAUTH_CLIENTID;
  return (
    <GoogleOAuthProvider clientId={OAuthClientId}>
      <BrowserRouter>
        <CookiesProvider>
          <AuthProvider>
            <QueryClientProvider client={queryClient}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/workflow" element={<Workflow />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Routes>
              <Toaster />
            </QueryClientProvider>
          </AuthProvider>
        </CookiesProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
};

createRoot(document.getElementById("app")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
