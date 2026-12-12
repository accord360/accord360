import { LanguageSwitcher } from "@accord360/ui/language-switcher";
import { AppearanceControls } from "./appearance-controls";
import { useContext } from "react";
import { Language, useCopy } from "./locale";

export function Appearance() {
  const { locale, change } = useContext(Language);
  const { t } = useCopy();
  return (
    <div className="flex items-center gap-2">
      <LanguageSwitcher
        label={t("Language", "भाषा")}
        value={locale}
        onValueChange={change}
        options={[
          { value: "en", label: "English", lang: "en" },
          { value: "hi", label: "हिन्दी", lang: "hi" },
        ]}
      />
      <AppearanceControls
        labels={{
          appearance: t("Appearance", "दिखावट"),
          dark: t("Dark mode", "डार्क मोड"),
          accent: t("Accent", "मुख्य रंग"),
          colors: {
            emerald: t("Emerald", "पन्ना"),
            indigo: t("Indigo", "नील"),
            amber: t("Amber", "अंबर"),
            slate: t("Slate", "स्लेटी"),
          },
        }}
      />
    </div>
  );
}
