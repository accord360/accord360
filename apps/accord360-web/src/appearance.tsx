import { Button, HeaderActions, useTheme } from "@accord360/ui";
import { LanguageSwitcher } from "@accord360/ui/language-switcher";
import { Monitor } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { AppearanceControls } from "./appearance-controls";
import { Language, useCopy } from "./locale";

export function Appearance({ action }: { action?: ReactNode }) {
  const { locale, change } = useContext(Language);
  const { t } = useCopy();
  const { theme, setTheme } = useTheme();
  const systemLabel = t("Use system appearance", "डिवाइस की थीम अपनाएँ");
  return (
    <HeaderActions
      language={
        <LanguageSwitcher
          label={t("Language", "भाषा")}
          value={locale}
          onValueChange={change}
          options={[
            { value: "en", label: "English", lang: "en" },
            { value: "hi", label: "हिन्दी", lang: "hi" },
          ]}
        />
      }
      appearance={<AppearanceControls />}
      system={
        <Button
          variant="ghost"
          type="button"
          aria-pressed={theme === "system"}
          aria-label={systemLabel}
          title={systemLabel}
          onClick={() => setTheme("system")}
        >
          <Monitor size={16} aria-hidden="true" />
        </Button>
      }
      action={action}
    />
  );
}
