import { useDarkArtwork } from "@accord360/ui";

export function BrandIcon() {
  const variant = useDarkArtwork() ? "dark-background" : "color";
  return <link rel="icon" type="image/svg+xml" sizes="any" href={`/brand/${variant}-favicon.svg`} />;
}

export function Brand() {
  const variant = useDarkArtwork() ? "dark-background" : "color";
  return (
    <a href="/" className="brand">
      <picture>
        <img src={`/brand/${variant}-horizontal.svg`} alt="Accord360 Cloud" width="200" height="32" />
      </picture>
    </a>
  );
}

export function ProductMark({ product }: { product: "auth" | "relay" | "agent" }) {
  const variant = useDarkArtwork() ? "dark-background" : "color";
  return <img src={`/brand/${product}360-${variant}-symbol.svg`} alt="" width="36" height="31" />;
}
