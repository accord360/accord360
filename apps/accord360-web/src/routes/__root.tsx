import { BrandIcon } from "../brand";
import { palettes } from "../palette";
import { Footer } from "../footer";
import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { I18nProvider } from "@accord360/ui/i18n";
import { useState } from "react";
import { Language } from "../locale";
const readLocale = createServerFn().handler(() =>
  getCookie("accord_language") === "hi" ? "hi" : "en",
);
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { ThemeRoot } from "@accord360/ui";
import "../style.css";

export const Route = createRootRoute({
  loader: () => readLocale(),
  head: () => ({
    meta: [
      {property:"og:image", content:"/brand/social-preview.png"},
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Accord360 — Infrastructure for modern apps" },
      {
        name: "description",
        content:
          "Explore Auth360 for customer identity, Relay360 for transactional email, and Agent360 for building AI agents in Rust.",
      },
    ],
    links: [
      {rel:"apple-touch-icon",href:"/brand/apple-touch-icon.png"},
      {rel:"manifest",href:"/brand/site.webmanifest"}
    ],
  }),
  component: Outlet,
  shellComponent: Document,
});
function Document({ children }: { children: React.ReactNode }) {
  const [locale, set] = useState<string>(Route.useLoaderData() ?? "en");
  function change(value: string) {
    const next = value === "hi" ? "hi" : "en";
    document.cookie =
      "accord_language=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
    set(next);
  }
  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body id="top">
        <Language.Provider value={{ locale, change }}>
          <I18nProvider
            locale={locale}
            messages={locale === "hi" ? {
              close: "बंद करें",
              "appearance.darkMode": "डार्क मोड",
              "appearance.accent": "मुख्य रंग",
              "palette.emerald": "पन्ना",
              "palette.indigo": "नील और सियान",
              "palette.amber": "अंबर",
              "palette.slate": "स्लेटी",
            } : {}}
          >
            <ThemeRoot data-product-ui=""
              className="min-h-screen overflow-x-clip"
              defaultTheme="dark"
              palettes={palettes} defaultPalette="accord360"
              storageKey="accord360.mode"
              paletteStorageKey="accord360.palette"
            >
              <BrandIcon />
              {children}
              <Footer />
            </ThemeRoot>
          </I18nProvider>
        </Language.Provider>
        <Scripts />
      </body>
    </html>
  );
}
