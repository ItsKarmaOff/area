import { createRoot } from "react-dom/client";
import "./style.css";
import { Provider } from "react-redux";
import store from "./store";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/auth/auth";
import { CookiesProvider } from "react-cookie";
import { GoogleOAuthProvider } from "@react-oauth/google";
import AppRoutes from "./components/AppRoutes";
import Navbar from "./components/Navbar";
import "./i18n";

const queryClient = new QueryClient();

const App = () => {
  const OAuthClientId = import.meta.env.VITE_OAUTH_CLIENTID;
  return (
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId={OAuthClientId}>
        <BrowserRouter>
          <CookiesProvider>
            <AuthProvider>
              <Navbar />
              <AppRoutes />
              <Toaster />
            </AuthProvider>
          </CookiesProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("app")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
