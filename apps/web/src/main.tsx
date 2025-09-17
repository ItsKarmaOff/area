import "./i18n";
import { createRoot } from "react-dom/client";
import { useTranslation } from "react-i18next";
import "./style.css";
import { HelloComponent } from "./components/HelloComponent";
import { Provider } from "react-redux";
import store from "./store";

const App = () => {
  const { t, i18n } = useTranslation();
  return (
    <div>
      <div>
        <HelloComponent />
        <button
          onClick={() =>
            i18n.changeLanguage(i18n.language === "en" ? "fr" : "en")
          }
        >
          {t("button.changeLanguage")}
        </button>
      </div>
    </div>
  );
};

createRoot(document.getElementById("app")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
