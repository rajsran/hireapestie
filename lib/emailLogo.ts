import fs from "fs";
import path from "path";

// The logo is embedded in each email as an inline (CID) attachment, so it shows
// even when the site isn't publicly reachable and mail clients don't block it
// as a remote image.
let cached: Buffer | null = null;

export function logoAttachment() {
  if (!cached) cached = fs.readFileSync(path.join(process.cwd(), "public", "logo.png"));
  return {
    filename: "logo.png",
    content: cached,
    contentId: "hireapestie-logo",
    contentType: "image/png",
  };
}

// White header band so the dark logo text is readable, with a lime accent.
export function emailHeader(tagline: string): string {
  return `<div style="background:#ffffff;padding:22px 32px 18px;border:1px solid #DCEEB5;border-bottom:4px solid #8CC63F;border-radius:10px 10px 0 0;">
      <img src="cid:hireapestie-logo" alt="Hire a Pestie" width="190" style="width:190px;height:auto;display:block;margin-bottom:10px;border:0;" />
      <p style="color:#232B5C;margin:0;font-size:13px;font-weight:bold;">${tagline}</p>
    </div>`;
}
