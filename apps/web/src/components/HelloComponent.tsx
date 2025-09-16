import { useTranslation } from "react-i18next";

export function HelloComponent() {
  const { t } = useTranslation();

  return (
    <div>
      <div>{t("hello")}</div>
    </div>
  )
}
