import fs from "node:fs";
import path from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import {
  getArticleSlugs,
  getEntry,
  getEntryImageSrc,
  getEntryTitle,
} from "@/lib/content";

export const alt = "Avatar Wiki article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

/** The entry picture as a PNG data URL (the OG renderer can't read WebP). */
type Picture = { url: string; width: number; height: number };

async function entryPicture(src: string | null): Promise<Picture | null> {
  if (!src) return null;
  try {
    const file = path.join(process.cwd(), "public", src);
    const { data, info } = await sharp(fs.readFileSync(file))
      .resize({ height: 490, width: 420, fit: "inside" })
      .png()
      .toBuffer({ resolveWithObject: true });
    return {
      url: `data:image/png;base64,${data.toString("base64")}`,
      width: info.width,
      height: info.height,
    };
  } catch {
    return null;
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntry(slug);
  const title = entry ? getEntryTitle(entry) : "Avatar Wiki";
  const picture = entry ? await entryPicture(getEntryImageSrc(entry)) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 70,
        background: "linear-gradient(135deg, #0c4a6e, #082f49)",
        color: "white",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minWidth: 0,
        }}
      >
        <div style={{ fontSize: 34, color: "#7dd3fc" }}>Avatar Wiki</div>
        <div
          style={{
            fontSize: title.length > 24 ? 64 : 84,
            fontWeight: 700,
            marginTop: 20,
            lineHeight: 1.1,
          }}
        >
          {title}
        </div>
      </div>
      {picture && (
         
        <img
          src={picture.url}
          width={picture.width}
          height={picture.height}
          alt=""
          style={{ borderRadius: 24, marginLeft: 40 }}
        />
      )}
    </div>,
    size
  );
}
