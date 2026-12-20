import { describe, expect, it } from "vitest";
import { briefText, decisions, reviewBrief, videoReview } from "../../lib/learn/brief-av";
import { salesSyllabus } from "../../lib/learn/sales-curriculum";
import { mentorNotes, syllabusText } from "../../lib/learn/sales-mentor";

describe("Sales AV, latihan tiga ruang", () => {
  it("only allows the requested training layout and flags exposure of HR documents", () => {
    const sources = ["a","b","c"] as const;
    for (const a of sources) for (const b of sources) for (const c of sources) {
      const issue = videoReview([a,b,c]);
      expect(issue === null).toBe(a+b+c === "aac");
      if (a === "c" || b === "c") expect(issue).toContain("Dokumen HR");
      expect(Boolean(briefText([a,b,c],[1,0,2,1],"Pesan"))).toBe(!issue);
    }
  });
  it("gives feedback even if the learner started with the last question", () => {
    const partial: number[] = [];
    partial[3] = 1;
    expect(reviewBrief(partial).filter(Boolean)).toHaveLength(3);
    expect(briefText(["a","a","c"],partial,"Pesan")).toBeNull();
  });
  it("exports only the agreed facts, correct demonstration and learner response", () => {
    const options = [0,1,2];
    expect(decisions).toHaveLength(4);
    for (const a of options) for (const b of options) for (const c of options) for (const d of options) {
      const answers = [a,b,c,d];
      const result = briefText(["a","a","c"],answers," Contoh pesan ");
      if (answers.join("") === "1021") {
        expect(result).toContain("A / A / C");
        expect(result).toContain("Contoh pesan");
        expect(result).toContain("jadwal belum disepakati");
      } else expect(result).toBeNull();
    }
  });
  it("keeps each mentor exercise and assessment in the downloadable syllabus", () => {
    const text = syllabusText();
    for (const item of salesSyllabus) {
      const mentor = mentorNotes[item.id]!;
      for (const part of [item.title, item.assignment, mentor.example, mentor.ask, mentor.evidence]) expect(text).toContain(part);
    }
  });
});
