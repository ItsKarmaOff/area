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

const queryClient = new QueryClient();

const App = () => {
  return (
    <BrowserRouter>
      <CookiesProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <Routes>
              <Route path="/" element={<></>} />
              <Route path="/login" element={<Login />} />
            </Routes>
            <Toaster />
          </QueryClientProvider>
        </AuthProvider>
      </CookiesProvider>
    </BrowserRouter>
  );
};

createRoot(document.getElementById("app")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
