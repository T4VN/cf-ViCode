export type GameAgeRating = "00+" | "12+" | "18+";

export interface SiteConfig {
  readonly name: string;
  readonly shortName: string;
  readonly taglineVi: string;
  readonly taglineEn: string;
  readonly descriptionVi: string;
  readonly descriptionEn: string;
  readonly ownerName: string;
  readonly ownerEmail: string;
  readonly ownerPhone: string;
  readonly ownerAddress: string;
  readonly businessRegNote: string;
  readonly defaultLocale: "vi";
  readonly supportedLocales: readonly ["vi", "en"];
  readonly features: {
    readonly ecommercePolicies: boolean;
    readonly aiDisclosure: boolean;
    readonly gameAgeRating: GameAgeRating | null;
  };
  readonly publicSitemapPaths: readonly string[];
}

export const SITE_CONFIG: SiteConfig = {
  name: "CF-ViCode",
  shortName: "CF-ViCode",
  taglineVi: "Khởi tạo Web Cloudflare Free Tier Chuẩn SEO & Pháp Lý VN",
  taglineEn: "Cloudflare Free Tier Starter Kit for SEO & VN Legal Compliance",
  descriptionVi:
    "CF-ViCode là bộ khung khởi tạo web trên Cloudflare Free Tier, đạt chuẩn SEO, Google PageSpeed 95-100 điểm, bảo mật Edge và tuân thủ pháp lý Việt Nam.",
  descriptionEn:
    "CF-ViCode is a Cloudflare Free Tier web starter kit built for 95-100 Google PageSpeed, technical SEO, edge security, and Vietnam legal compliance.",
  ownerName: "T4VN / Chủ sở hữu Website",
  ownerEmail: "contact@example.com",
  ownerPhone: "+84 000 000 000",
  ownerAddress: "Việt Nam",
  businessRegNote: "Cập nhật thông tin chủ sở hữu / MST / ĐKKD trong src/config/site.ts trước khi vận hành chính thức.",
  defaultLocale: "vi" as const,
  supportedLocales: ["vi", "en"] as const,
  features: {
    ecommercePolicies: false,
    aiDisclosure: false,
    gameAgeRating: null as null | GameAgeRating,
  },
  publicSitemapPaths: ["/", "/privacy", "/terms"],
};

export function getActiveSitemapPaths(config: SiteConfig = SITE_CONFIG): string[] {
  const paths = [...config.publicSitemapPaths];
  if (config.features.ecommercePolicies) {
    paths.push("/payment-policy", "/shipping-policy", "/refund-policy");
  }
  return Array.from(new Set(paths));
}
