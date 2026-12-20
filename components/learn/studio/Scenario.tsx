import { ArrowRight, Check, CircleHelp } from "lucide-react";
import type { Story, StoryKey } from "@/lib/learn/studio-content";
import { Scene } from "./ScenarioScene";
import styles from "./scenario.module.css";

// Native radio groups keep the comparison and answer feedback usable before hydration,
// on a slow connection, and in a browser with JavaScript disabled.
export function Scenario({ topic, story }: { topic: StoryKey; story: Story }) {
  return (
    <article className={styles.lesson}>
      <fieldset className={styles.tryout}>
        <legend>{story.prompt}</legend>
        <div className={styles.controls}>
          {story.options.map((option, i) => (
            <label key={option.label}>
              <input type="radio" name={topic} value={i} defaultChecked={i === (topic === "studio" ? 1 : 0)} aria-controls={`view-${i}`} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          {story.options.map((option, i) => (
            <section key={option.label} id={`view-${i}`} className={styles.panel}>
              <div className={styles.console}>
                <Scene topic={topic} step={i} />
                <ol className={styles.path}>
                  {option.path.map((part, index) => <li key={part}>
                    {index !== 0 && <ArrowRight size={16} aria-hidden="true" />}
                    <span>{part}</span>
                  </li>)}
                </ol>
              </div>
              <div className={styles.result}>
                <h2>{option.result}</h2>
                <p>{option.detail}</p>
                <div className={styles.test}><strong>Coba di lapangan</strong><p>{option.test}</p></div>
              </div>
            </section>
          ))}
        </div>
      </fieldset>
      <div className={styles.recap}>
        <div>
          <p className="mono-label text-accent-text">Inti materi</p>
          <p className={styles.takeaway}>{story.takeaway}</p>
        </div>
        <fieldset className={styles.quiz}>
          <legend>{story.quiz.question}</legend>
          {story.quiz.answers.map((answer, i) => (
            <label key={answer.label}>
              <input type="radio" name={`${topic}-quiz`} value={i} aria-controls={`answer-${i}`} />
              <span>{answer.label}</span>
            </label>
          ))}
          <div role="status" aria-atomic="true">
            {story.quiz.answers.map((answer, i) => (
              <p key={answer.label} id={`answer-${i}`} className={styles.feedback} data-correct={answer.correct}>
                {answer.correct ? <Check size={20} aria-hidden="true" /> : <CircleHelp size={20} aria-hidden="true" />}
                <span><strong>{answer.correct ? "Tepat. " : "Coba lagi. "}</strong>{answer.feedback}</span>
              </p>
            ))}
          </div>
        </fieldset>
      </div>
    </article>
  );
}
