import logoAsset from "@/assets/Logo.png.asset.json";

export function BrandLogo() {
  return (
    <img
      src={logoAsset.url}
      alt="Floortile Calculator"
      width={132}
      height={42}
      className="h-12 w-auto"
    />
  );
}