import type { Metadata } from "next";
import { fitDescription, fitTitle } from "./fit";
import { SITE_URL } from "./constants";
import { isProductionSite } from "./seo/is-production";
import { normalizeSeoDescription, normalizeSeoTitle } from "./seo/meta-limits";

const OG_IMAGE_ALT = "Persecution Expert, persecution expert witness UK";

export const OPEN_GRAPH_IMAGE = {
  url: `${SITE_URL}/brand/og.png`,
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
} as const;

export function createMetadata({
  title,
  description,
  path = "",
  noindex = false,
  follow = true,
}: {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  follow?: boolean;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const blockIndexing = noindex || !isProductionSite();
  // fitTitle adds the brand to titles under 30 characters, e.g. "Privacy Policy | Persecution Expert".
  const seoTitle = fitTitle(normalizeSeoTitle(title));
  const seoDescription = fitDescription(normalizeSeoDescription(description));
  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      siteName: "Persecution Expert",
      locale: "en_GB",
      type: "website",
      images: [OPEN_GRAPH_IMAGE],
    },
    twitter: { card: "summary_large_image", title: seoTitle, description: seoDescription },
    robots: blockIndexing
      ? { index: false, follow, googleBot: { index: false, follow } }
      : { index: true, follow: true },
  };
}
