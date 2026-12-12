import { defaultPalettes, type ThemePalette } from "@accord360/ui";

// Accord360 Cloud Palette B, with darker teal for text on light surfaces.
export const palettes: ThemePalette[] = [
  {
    id: "accord360",
    label: "Accord360",
    light: {
      primary: "#305BF5",
      primaryForeground: "#FFFFFF",
      primaryHover: "#2448CF",
      primarySoft: "#E9EFFF",
      secondary: "#00796D",
      secondaryForeground: "#FFFFFF",
      secondarySoft: "#DCF9F6",
    },
    dark: {
      primary: "#7297FF",
      primaryForeground: "#06132B",
      primaryHover: "#B6D6FF",
      primarySoft: "#10264A",
      secondary: "#22DFCC",
      secondaryForeground: "#10264A",
      secondarySoft: "#103942",
    },
  },
  ...defaultPalettes,
];
