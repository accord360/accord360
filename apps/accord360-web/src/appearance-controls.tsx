import { AppearancePicker } from "@accord360/ui";
import { useCopy } from "./locale";

export function AppearanceControls() {
  const { t } = useCopy();
  return <AppearancePicker label={t("Appearance", "दिखावट")} />;
}
