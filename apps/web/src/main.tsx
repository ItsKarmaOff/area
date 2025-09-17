import { createRoot } from "react-dom/client";
import "./style.css";
import { Provider } from "react-redux";
import store from "./store";
import { Route, Routes } from "react-router-dom";
import Login from "./pages/auth/login";
import { BrowserRouter } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";

const App = () => {
  const queryClient = new QueryClient();
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route path="/" element={<></>} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

createRoot(document.getElementById("app")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
