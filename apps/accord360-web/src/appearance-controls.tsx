import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  usePalette,
  useTheme,
  useThemeAttributes,
} from "@accord360/ui";
import { Palette, ChevronDown } from "lucide-react";

export function AppearanceControls({
  labels,
}: {
  labels: {
    appearance: string;
    dark: string;
    accent: string;
    colors: Record<string, string>;
  };
}) {
  const { theme, setTheme } = useTheme();
  const { palette, setPalette, palettes } = usePalette();
  const attrs = useThemeAttributes();
  return (
    <Popover>
      <PopoverTrigger
        className="appearance-trigger"
        aria-label={labels.appearance}
      >
        <Palette />
        <span>{labels.appearance}</span>
        <ChevronDown />
      </PopoverTrigger>
      <PopoverContent
        {...attrs}
        className="a360-root a360-theme-popover appearance-panel"
        aria-label={labels.appearance}
        collisionPadding={12}
        sideOffset={8}
      >
        <label>
          {labels.dark}
          <button
            type="button"
            role="switch"
            aria-label={labels.dark}
            aria-checked={theme === "dark"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span />
          </button>
        </label>
        <label>
          {labels.accent}
          <span className="accent-select">
            <select
              value={palette}
              onChange={(e) => setPalette(e.target.value)}
            >
              {palettes.map((p) => (
                <option key={p.id} value={p.id}>
                  {labels.colors[p.id] ?? p.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </span>
        </label>
      </PopoverContent>
    </Popover>
  );
}
