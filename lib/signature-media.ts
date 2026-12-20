import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";

export function signatureMedia(name: string, override?: string): string | undefined {
  if (override) return override;
  if (!/^[a-z-]+\.(webp|mp4)$/.test(name)) return undefined;
  return existsSync(join(process.cwd(), "public", "media", name)) ? "/media/" + name : undefined;
}
