import type { RoomSources } from "./studio-simulation";

export type Decision = {
  title: string;
  prompt: string;
  options: readonly { text: string; feedback?: string }[];
};

export function evaluateBrief(
  decisions: readonly Decision[],
  videoFeedback: { exposure: string; lostSource: string; wrongSource: string },
  copy: { heading: string; context: string; request: string; followUp: string },
) {
  function videoReview(outputs: RoomSources) {
    if (outputs[0] === "c" || outputs[1] === "c") return videoFeedback.exposure;
    if (outputs[2] !== "c") return videoFeedback.lostSource;
    if (outputs[0] !== "a" || outputs[1] !== "a") return videoFeedback.wrongSource;
    return null;
  }

  function reviewBrief(choices: readonly number[]) {
    return decisions.map(({ options }, index) => {
      const option = options[choices[index] ?? -1];
      return option ? option.feedback ?? null : "Pilih satu jawaban untuk bagian ini.";
    });
  }

  function briefText(outputs: RoomSources, choices: readonly number[], notes: string) {
    if (videoReview(outputs) || reviewBrief(choices).some(Boolean)) return null;
    return [
      copy.heading,
      copy.context,
      copy.request,
      ...decisions.map((decision, i) => decision.title + "\n" + decision.options[choices[i]!]!.text),
      "Sumber layar 1 / 2 / 3\nRapat terpisah: A / B / C\nPelatihan: " + outputs.join(" / ").toUpperCase(),
      copy.followUp,
      "Pesan latihan untuk klien (ditinjau mentor)\n" + (notes.trim() || "Belum diisi"),
    ].join("\n\n");
  }

  return { videoReview, reviewBrief, briefText };
}
