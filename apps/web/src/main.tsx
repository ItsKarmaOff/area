import { createRoot } from "react-dom/client";
import "./style.css";

const App = () => (
  <div>
    <h1 className="text-xl">Testing tailwind</h1>
  </div>
);

createRoot(document.getElementById("app")!).render(<App />);
