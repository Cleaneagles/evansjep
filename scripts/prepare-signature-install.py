#!/usr/bin/env python3
"""Prepare a deterministic, four-asset signature-media candidate in CI only.

The held source stays in a temporary extraction directory, not in public/.
Run from the isolated checkout; the caller must verify before committing.
"""
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APPROVED = {
    "public/photos/founder-silhouette.webp": 50056,
    "public/photos/about-standing.webp": 240196,
    "public/photos/about-seated.webp": 102300,
    "public/media/purpose-loop-v4.mp4": 4393053,
}
HELD = "public/photos/global-outlook.webp"
EXPECTED = {**APPROVED, HELD: 189946}
LEGACY = "public/media/purpose-loop.mp4"

def replace(path, old, new):
    p = ROOT / path
    text = p.read_text(encoding="utf-8")
    if text.count(old) != 1:
        raise ValueError(f"Unexpected baseline: {path}")
    p.write_text(text.replace(old, new), encoding="utf-8")

def prepare(archive):
    if (ROOT / HELD).exists():
        raise ValueError("Global Outlook must remain withheld")
    legacy = hashlib.sha256((ROOT / LEGACY).read_bytes()).hexdigest()
    with tempfile.TemporaryDirectory(prefix="ej-signature-") as temp:
        temp = Path(temp)
        with zipfile.ZipFile(archive) as z:
            for name, size in EXPECTED.items():
                matches = [i for i in z.infolist() if i.filename == name]
                if len(matches) != 1 or matches[0].file_size != size:
                    raise ValueError(name)
                with z.open(matches[0]) as src:
                    data = src.read(size + 1)
                if len(data) != size:
                    raise ValueError(name)
                target = temp / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
        subprocess.run(["node", str(ROOT / "scripts/verify-signature-assets.mjs"), str(temp)], check=True, cwd=ROOT)
        for name in APPROVED:
            target = ROOT / name
            data = (temp / name).read_bytes()
            if target.exists() and target.read_bytes() != data:
                raise ValueError(f"Refusing to overwrite different asset: {name}")
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    replace("lib/signature-media.ts", '  | "purpose-loop.mp4"', '  | "purpose-loop.mp4"\n  | "purpose-loop-v4.mp4"')
    replace("app/page.tsx", 'signatureMedia("purpose-loop.mp4", process.env.NEXT_PUBLIC_HOME_VIDEO_URL)', 'signatureMedia("purpose-loop-v4.mp4", process.env.NEXT_PUBLIC_HOME_VIDEO_URL)')
    replace("app/about/page.tsx", 'import Link from "next/link";', 'import Image from "next/image";\nimport Link from "next/link";')
    replace("app/about/page.tsx", '"/photos/evans-jep-hero-enhanced.webp"', '"/photos/founder-silhouette.webp"')
    replace("app/about/page.tsx", '<Link href="/media">Biography &amp; Media</Link>', '<Link href="/media">Biography &amp; Media</Link>\n          <figure className="biography-portrait"><Image src="/photos/about-standing.webp" alt="Evans Jep standing" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>')
    replace("app/about/page.tsx", '<Link href="/faith">Explore Faith &amp; Convictions</Link>', '<Link href="/faith">Explore Faith &amp; Convictions</Link>\n          <figure className="biography-portrait"><Image src="/photos/about-seated.webp" alt="Evans Jep seated" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>')
    with (ROOT / "app/home.css").open("a", encoding="utf-8") as css:
        css.write("\n/* Signature media: preserve supplied portrait proportions and keep the editorial reading flow. */\n.biography-portrait { position: relative; width: 100%; max-width: 520px; aspect-ratio: 3 / 4; margin: 1.75rem auto 0; overflow: hidden; background: #101110; }\n.biography-portrait img { object-fit: contain; }\n")
    replace("tests/signature.spec.ts", '"/about": "/photos/evans-jep-hero-enhanced.webp"', '"/about": "/photos/founder-silhouette.webp"')
    replace("tests/signature.spec.ts", '"/media/purpose-loop.mp4"', '"/media/purpose-loop-v4.mp4"')
    replace("tests/signature.spec.ts", '  await expect(film).toHaveJSProperty("videoWidth", 1280);\n  await expect(film).toHaveJSProperty("duration", 48);', '  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThanOrEqual(640);\n  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => Number.isFinite(v.duration) ? v.duration : 0)).toBeGreaterThan(5);')
    with (ROOT / "tests/signature.spec.ts").open("a", encoding="utf-8") as tests:
        tests.write("""
test("authorized biography assets decode; withheld image is never installed", async ({ page, request }) => {
  await page.goto("/about");
  for (const src of ["/photos/about-standing.webp", "/photos/about-seated.webp"]) {
    const photo = page.locator(`img[src="${src}"]`);
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  const held = await request.get("/photos/global-outlook.webp");
  expect(held.status()).toBe(404);
  const legacy = await request.get("/media/purpose-loop.mp4");
  expect(legacy.ok()).toBe(true);
});
""")
    if (ROOT / HELD).exists() or hashlib.sha256((ROOT / LEGACY).read_bytes()).hexdigest() != legacy:
        raise ValueError("Hold or legacy preservation failed")
    print("Candidate prepared; legacy film byte-identical, Global Outlook absent.")
if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: prepare-signature-install.py <temporary archive>")
    prepare(Path(sys.argv[1]))
