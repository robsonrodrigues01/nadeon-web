"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Claim } from "@/components/commerce/product-card/claim";
import { QuizFooter } from "@/components/commerce/quiz/quiz-footer";
import { useMarket } from "@/lib/market/context";
import { formatMoneyWithMarket } from "@/lib/market/formatter";
import {
  humanQuestion,
  humanRoutine,
  humanSteps,
  missingStep,
  type HumanAnswers,
  type HumanStep,
  type QuizProducts,
} from "@/lib/quiz/human";
import { QuizHeaderBar } from "./quiz-header-bar";
import { QuizHero, type Screen } from "./quiz-hero";
import { flood, reducedMotion } from "./quiz-motion";
import { QuizPack, slot } from "./quiz-pack";
import { HumanQuizResult } from "./human-quiz-result";
import styles from "./human-quiz.module.css";

function followPointer(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = event.clientX - box.x;
  card.style.setProperty("--x", `${x}px`);
  card.style.setProperty("--y", `${event.clientY - box.y}px`);
  card.style.setProperty("--tilt", ((x / box.width) * 2 - 1).toFixed(2));
}

export function HumanQuizClient({ products }: { products: QuizProducts }) {
  const { market } = useMarket();
  const [answers, setAnswers] = useState<HumanAnswers>({});
  const [{ at, from }, setScreen] = useState<{ at: Screen; from?: Screen }>({
    at: "start",
  });
  const [editing, setEditing] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!from) return;
    window.scrollTo(0, 0);
    root.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [at, from]);

  const go = (screen: Screen) => setScreen({ at: screen, from: at });

  const steps = humanSteps(answers);
  const step = at === "start" || at === "result" ? null : at;
  const index = step ? steps.indexOf(step) : -1;
  const question = step ? humanQuestion(step, answers, products) : null;
  const missing = missingStep(answers, products);
  const answered = question?.options.some((o) => o.value === answers[step!]);

  /** Opens the next question, or the result, from the option just picked. */
  async function advance(
    given: HumanAnswers,
    tap: { x: number; y: number } | null = null
  ) {
    if (busy.current || !step) return;
    const order = humanSteps(given);
    const next: Screen =
      (editing
        ? missingStep(given, products)
        : order[order.indexOf(step) + 1]) ?? "result";
    const swap = () => {
      if (next === "result") setEditing(false);
      go(next);
    };
    const card = root.current
      ?.querySelector("input:checked")
      ?.closest<HTMLElement>("label");
    if (!card || !veil.current || reducedMotion()) return swap();
    busy.current = true;
    await flood(veil.current, card, tap, next === "result", () => {
      flushSync(swap);
      // Answers count again while the color is still lifting.
      busy.current = false;
    });
  }

  function choose(event: MouseEvent<HTMLInputElement>, value: string) {
    if (busy.current || !step) return;
    const given = { ...answers, [step]: value };
    // A real click or tap moves on; arrow keys only select.
    const tapped = event.detail > 0;
    const tap = { x: event.clientX, y: event.clientY };
    flushSync(() => setAnswers(given));
    if (tapped) void advance(given, tap);
  }

  function back() {
    if (busy.current) return;
    if (editing && !missing) {
      setEditing(false);
      go("result");
    } else go(index > 0 ? steps[index - 1] : "start");
  }

  const layout = !step
    ? styles.start
    : step === "size"
      ? styles.sizes
      : question!.options.length === 2
        ? styles.two
        : question!.options.length > 3
          ? styles.many
          : "";
  const goingBack =
    step &&
    from &&
    from !== "result" &&
    steps.indexOf(from as HumanStep) > index;

  return (
    <div ref={root} className={styles.quiz}>
      <main id="main-content" tabIndex={-1}>
        {at === "result" ? (
          <HumanQuizResult
            answers={answers}
            products={products}
            onEdit={(target) => {
              setEditing(true);
              go(target);
            }}
            onRetake={() => {
              setAnswers({});
              go("start");
            }}
          />
        ) : (
          <div className={`${styles.flow} ${step ? styles.asking : ""}`}>
            <QuizHero at={at} from={from} />
            <div className={styles.side} data-side>
              <QuizHeaderBar>
                {step && (
                  <div
                    className={styles.bar}
                    role="progressbar"
                    aria-label="Quiz progress"
                    aria-valuemin={0}
                    aria-valuemax={steps.length}
                    aria-valuenow={index + 1}
                  >
                    <span
                      style={{
                        transform: `scaleX(${(index + 1) / steps.length})`,
                      }}
                    />
                  </div>
                )}
              </QuizHeaderBar>
              <div
                key={at}
                className={`${styles.step} ${layout} ${goingBack ? styles.back : ""}`}
              >
                {!question || !step ? (
                  <>
                    <h1 tabIndex={-1}>Find your daily routine</h1>
                    <p className={styles.lead}>
                      A few quick questions, then what to take and when.
                    </p>
                    <button
                      type="button"
                      className={styles.gold}
                      onClick={() => go("goal")}
                    >
                      Start the quiz
                      <ArrowRight className="size-5" aria-hidden="true" />
                    </button>
                    <p className={styles.note}>
                      Your answers stay private. We only use them to suggest a
                      routine.
                    </p>
                  </>
                ) : (
                  <>
                    <fieldset>
                      <legend>
                        <h1 tabIndex={-1}>{question.title}</h1>
                      </legend>
                      <p className={styles.hint}>{question.hint}</p>
                      <div className={styles.options}>
                        {question.options.map((option, i) => {
                          const routine =
                            step === "size"
                              ? humanRoutine(answers, products, i + 1)
                              : [];
                          return (
                            <label
                              key={option.value}
                              className={`${styles.option} ${option.pack ? "" : styles.plain}`}
                              style={slot(i, option.pack)}
                              onPointerMove={followPointer}
                            >
                              <input
                                type="radio"
                                name={step}
                                value={option.value}
                                checked={answers[step] === option.value}
                                onChange={() => {}}
                                onClick={(event) => choose(event, option.value)}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" && answered)
                                    void advance(answers);
                                }}
                              />
                              <span>
                                <b>{option.label}</b>
                                <small>
                                  <Claim>{option.text}</Claim>
                                  {routine.length > 0 && (
                                    <span className="block">
                                      {formatMoneyWithMarket(
                                        routine.reduce(
                                          (sum, slug) =>
                                            sum + (products[slug]?.price ?? 0),
                                          0
                                        ),
                                        market
                                      )}
                                    </span>
                                  )}
                                </small>
                              </span>
                              {option.pack && (
                                <QuizPack
                                  slug={option.pack}
                                  product={products[option.pack]}
                                  className={styles.pack}
                                />
                              )}
                              {routine.length > 0 && (
                                <span className={styles.packs}>
                                  {routine.map((slug) => (
                                    <QuizPack
                                      key={slug}
                                      slug={slug}
                                      product={products[slug]}
                                    />
                                  ))}
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                    <div className={styles.nav}>
                      <button
                        type="button"
                        className={styles.text}
                        onClick={back}
                      >
                        <ArrowLeft className="size-5" aria-hidden="true" />
                        Back
                      </button>
                      <button
                        type="button"
                        className={styles.gold}
                        disabled={!answered}
                        onClick={() => void advance(answers)}
                      >
                        {step === "size" || (editing && !missing)
                          ? "See my routine"
                          : "Continue"}
                        <ArrowRight className="size-5" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <QuizFooter />
      <div ref={veil} className={styles.veil} aria-hidden="true" />
    </div>
  );
}
