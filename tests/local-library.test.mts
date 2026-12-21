import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseLibrary,
  toggleResource,
  updateProgress,
  type SavedResource,
} from "../lib/local-library.ts";
const resource: SavedResource = {
  id: "engineering:systems",
  title: "Systems",
  href: "/engineering/systems",
  kind: "engineering",
  progress: 0,
};
test("local collection supports save, progress, remove and rejects unsafe resource targets", () => {
  const saved = toggleResource([], resource);
  assert.deepEqual(saved, [resource]);
  assert.equal(updateProgress(saved, resource.id, 80)[0].progress, 80);
  assert.equal(updateProgress(saved, resource.id, 101)[0].progress, 0);
  assert.deepEqual(toggleResource(saved, resource), []);
  assert.deepEqual(
    parseLibrary(
      JSON.stringify([
        { ...resource, href: "https://evil.test" },
        { ...resource, progress: -1 },
      ]),
    ),
    [],
  );
  assert.deepEqual(parseLibrary("invalid"), []);
});

test("all publication collections support local and account bookmarks with stable distinct IDs", async () => {
  const { publicationBookmark } = await import("../lib/publication-schema.ts");
  const { libraryItem } = await import("../lib/member-library.ts");
  const collections = ["thinking", "journal", "work", "ventures", "research"] as const;
  const items = collections.map((collection) => ({
    ...publicationBookmark({ collection, slug: "a".repeat(100), title: "a".repeat(178) + "🎓 extra" }),
    progress: 50,
  }));
  assert.deepEqual(parseLibrary(JSON.stringify(items)), items);
  for (const item of items) {
    assert.equal(item.title, "a".repeat(178) + "…");
    const now = new Date().toISOString();
    libraryItem.parse({ ...item, savedAt: now, updatedAt: now });
  }
});
