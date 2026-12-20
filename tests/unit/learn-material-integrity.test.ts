import { describe, expect, it } from "vitest";
import { isArticleId } from "@/lib/learn/save/schema";
import { checklists, formatLabel, materials, sections } from "@/lib/learn/studio";
import { sources, stories } from "@/lib/learn/studio-lessons";

describe("Public Learn library", () => {
  it("keeps bookmarks, URLs and titles unique across the four collections", () => {
    expect(sections).toHaveLength(4);
    for (const section of sections) {
      expect(materials.filter(item => item.category === section.id), section.label).toHaveLength(5);
    }
    for (const field of ["id", "key", "slug", "title"] as const) {
      expect(new Set(materials.map(item => item[field])).size, field).toBe(materials.length);
    }
    for (const item of materials) {
      expect(isArticleId(item.id), item.slug).toBe(true);
      expect(formatLabel(item.key), item.slug).toBeTruthy();
      expect(sources[item.key].length, item.slug).toBeGreaterThan(0);
      for (const source of sources[item.key]) {
        expect(source.label.trim(), item.slug).not.toBe("");
        expect(source.href, item.slug).toMatch(/^(https:\/\/|\/(?!\/))/);
      }
    }
  });

  it("offers distinct outcomes and explains both correct and incorrect answers", () => {
    for (const [key, story] of Object.entries(stories)) {
      expect(story.options.length, key).toBeGreaterThan(1);
      expect(new Set(story.options.map(option => option.result)).size, key).toBe(story.options.length);
      for (const option of story.options) {
        expect(option.path.length, key).toBeGreaterThan(1);
        expect(option.test.trim(), key).not.toBe("");
      }
      const answers = story.quiz.answers;
      expect(answers.filter(answer => answer.correct), key).toHaveLength(1);
      expect(answers.some(answer => !answer.correct), key).toBe(true);
      for (const answer of answers) expect(answer.feedback.trim(), key).not.toBe("");
    }
  });

  it("gives each field note its own checks with observable expected results", () => {
    for (const item of materials) {
      if (item.category !== "field-notes") continue;
      const steps = checklists[item.key];
      expect(steps.length, item.slug).toBeGreaterThan(1);
      for (const step of steps) {
        expect(step.title.trim(), item.slug).not.toBe("");
        expect(step.expected.trim(), item.slug).not.toBe("");
      }
    }
  });
});
