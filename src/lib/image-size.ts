import "server-only";

import fs from "node:fs";
import path from "node:path";

export type ImageSize = { width: number; height: number };

const FALLBACK: ImageSize = { width: 400, height: 500 };

/** Reads the pixel size from a WebP header (VP8, VP8L and VP8X). */
export function readWebpSize(buf: Buffer): ImageSize | null {
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF") return null;
  if (buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const kind = buf.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    return {
      width: 1 + buf.readUIntLE(24, 3),
      height: 1 + buf.readUIntLE(27, 3),
    };
  }
  if (kind === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (kind === "VP8 ") {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  return null;
}

/** Size of a file under /public (e.g. `/images/flora/x.webp`), read at build time. */
export function getPublicImageSize(src: string): ImageSize {
  try {
    const file = path.join(process.cwd(), "public", src);
    return readWebpSize(fs.readFileSync(file)) ?? FALLBACK;
  } catch {
    return FALLBACK;
  }
}
