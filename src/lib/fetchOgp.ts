import { JSDOM } from "jsdom";

const ogpUrls = [
  "https://pathy.jp/",
  "https://tomomon.jp/",
  "https://tomokiota.com/en/gallery/shubodai",
  "https://tomokiota.com/ja/gallery/shubodai",
] as const;

type OgpUrl = (typeof ogpUrls)[number];
type OgpKey = "title" | "description" | "image" | "url";
type Ogp = {
  title: string;
  description: string;
  image: string;
  url: string;
  imageAlt?: string;
  favicon?: string;
};

export function selectOgpUrl(rawUrl: string): OgpUrl | undefined {
  const normalized = URL.parse(rawUrl)?.href;
  return ogpUrls.find((url) => url === normalized);
}

export const fetchOgp = async (url: OgpUrl): Promise<Ogp | null> => {
  const ogp: Ogp = {
    title: "",
    description: "",
    image: "",
    url: "",
  };

  try {
    const response = await fetch(url, { redirect: "manual" });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Unexpected HTTP status ${response.status}`);
    }

    const dom = new JSDOM(Buffer.from(await response.arrayBuffer()), {
      url,
      contentType: response.headers.get("content-type") ?? "text/html",
    });
    try {
      const host = new URL(url).host;
      ogp.favicon = `https://www.google.com/s2/favicons?domain=${host}&sz=20`;
      const metas = dom.window.document.getElementsByTagName("meta");

      for (const v of metas) {
        const prop = v.getAttribute("property");
        if (!prop) continue;
        const key = prop.replace("og:", "");
        if (key === "image:alt") ogp.imageAlt = v.getAttribute("content") || "";
        if (!isOgpKey(key)) continue;
        ogp[key] = v.getAttribute("content") || "";
      }
      ogp.url = url;
      return ogp;
    } finally {
      dom.window.close();
    }
  } catch (e) {
    console.error(`Failed to fetch OGP data for ${url}:`, e);
    return null;
  }
};

function isOgpKey(key: string): key is OgpKey {
  return (
    key === "title" ||
    key === "image" ||
    key === "description" ||
    key === "url" ||
    key === "alt"
  );
}
