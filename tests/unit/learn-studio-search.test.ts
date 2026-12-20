import { describe, expect, it } from "vitest";
import { lessonDoc } from "@/lib/learn/search/corpus";
import { createSearchIndex, searchLearn } from "@/lib/learn/search/query";

describe("Learn segment search", () => {
  const docs = Array.from({ length: 5 }, (_, index) => ({
    segment: "Inside Projects",
    ...lessonDoc({
      title: `Contoh ruang ${index + 1}`,
      slug: `materi/ruang-${index + 1}`,
      excerpt: "Inside Projects · Studi desain ruang rapat",
    }),
  }));
  const other = lessonDoc({ title: "Inside Projects overview", slug: "overview" });
  const index = createSearchIndex([...docs, other]);

  it("keeps the fifth lesson selectable when searching by segment", () => {
    const result = searchLearn(index, "  inside PROJECTS  ");
    expect(result.total).toBe(5);
    expect(result.groups[0]?.results.map(hit => hit.doc.href).sort()).toEqual(docs.map(doc => doc.href));
  });

  it("still ranks other content for ordinary keyword searches", () => {
    const result = searchLearn(index, "inside");
    expect(result.total).toBe(6);
    expect(result.shown).toBe(4);
    expect(result.groups[0]?.results[0]?.doc.href).toBe(other.href);
  });

  it("honours explicit limits while counting all matches", () => {
    const result = searchLearn(index, "inside projects", { groupCap: 2 });
    expect(result.shown).toBe(2);
    expect(result.total).toBe(5);
  });
});
