import { put } from "@vercel/blob";
import fs from "fs/promises";
import path from "path";

/**
 * Store an uploaded file and return its public URL.
 *
 * - With BLOB_READ_WRITE_TOKEN set (production / Vercel): uploads to Vercel Blob.
 * - Without a token (local development): saves under public/uploads so uploads
 *   still work. This only works where the filesystem is writable, so on Vercel
 *   you must set BLOB_READ_WRITE_TOKEN.
 */
export async function storeFile(
  pathname: string,
  file: Blob | Buffer,
  contentType: string,
): Promise<string> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) {
    const blob = await put(pathname, file, { access: "public", contentType, token });
    return blob.url;
  }

  // Normalise and refuse anything that could escape the uploads folder.
  const clean = path.posix.normalize(pathname.replace(/\\/g, "/")).replace(/^\/+/, "");
  if (!clean || clean.startsWith("..") || clean.includes("/../")) {
    throw new Error("Invalid upload path");
  }
  const root = path.join(process.cwd(), "public", "uploads");
  const dest = path.join(root, clean);
  if (!dest.startsWith(root)) throw new Error("Invalid upload path");

  await fs.mkdir(path.dirname(dest), { recursive: true });
  const data = Buffer.isBuffer(file) ? file : Buffer.from(await (file as Blob).arrayBuffer());
  await fs.writeFile(dest, data);
  return `/uploads/${clean}`;
}
