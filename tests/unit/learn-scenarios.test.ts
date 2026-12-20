import { describe, expect, it } from "vitest";
import { formatLabel, materials } from "@/lib/learn/studio";
import { stories } from "@/lib/learn/studio-lessons";

describe("Learn scenario layout and disclosure", () => {
  it("maps all three controls to three distinct panes and three answer explanations", () => {
    // The native radio layout maps each position to a specific panel, including without JS.
    for (const [topic, story] of Object.entries(stories)) {
      expect(story.options, topic).toHaveLength(3);
      expect(new Set(story.options.map(option => option.label)).size, topic).toBe(3);
      for (const option of story.options) expect(option.path, topic).toHaveLength(3);
      expect(story.quiz.answers, topic).toHaveLength(3);
      expect(new Set(story.quiz.answers.map(answer => answer.label)).size, topic).toBe(3);
      expect(story.intro.trim(), topic).not.toBe("");
    }
  });

  it("separates the documented project from the four hypothetical designs", () => {
    const projectItems = materials.filter(item => item.category === "projects");
    const studies = projectItems.filter(item => item.key in stories);
    expect(studies).toHaveLength(4);
    for (const study of studies) expect(formatLabel(study.key)).toBe("Simulasi desain");
    expect(projectItems.filter(item => formatLabel(item.key).startsWith("Proyek ACTA")).map(item => item.key)).toEqual(["project"]);
  });
});
