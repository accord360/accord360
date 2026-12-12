import { useTheme } from "@accord360/ui";

export function BrandIcon() {
  const { theme } = useTheme();
  const variant = theme === "dark" ? "dark-background" : "color";
  return (
    <>
      <link rel="icon" type="image/svg+xml" sizes="any" href={`/brand/${variant}-favicon.svg`} />
      {theme === "system" && (
        <link rel="icon" type="image/svg+xml" sizes="any" media="(prefers-color-scheme: dark)" href="/brand/dark-background-favicon.svg" />
      )}
    </>
  );
}

export function Brand() {
  const { theme } = useTheme();
  const dark = "/brand/dark-background-horizontal.svg";
  const light = "/brand/color-horizontal.svg";
  return (
    <a href="/" className="brand">
      <picture>
        {theme === "system" && <source media="(prefers-color-scheme: dark)" srcSet={dark} />}
        <img src={theme === "dark" ? dark : light} alt="Accord360 Cloud" width="200" height="32" />
      </picture>
    </a>
  );
}
