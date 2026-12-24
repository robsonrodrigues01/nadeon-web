"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { openCartDrawer } from "@/components/commerce/cart-drawer/use-cart-drawer";
import { Claim } from "@/components/commerce/product-card/claim";
import { QuizSignup } from "@/components/commerce/quiz/quiz-signup";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { useMarket } from "@/lib/market/context";
import { formatMoneyWithMarket } from "@/lib/market/formatter";
import { cartProvider } from "@/lib/providers/client";
import type { Answers, QuizProducts, RoutineQuiz } from "@/lib/quiz/routine";
import { QuizHeaderBar } from "./quiz-header-bar";
import { countUp, reducedMotion, shine } from "./quiz-motion";
import { QuizPack, slot } from "./quiz-pack";
import styles from "./routine-quiz.module.css";

const shinePack = (image: HTMLImageElement, wait?: number) =>
  shine(image, image.className, wait);

export function QuizResult({
  quiz,
  answers,
  products,
  onEdit,
  onRetake,
}: {
  quiz: RoutineQuiz;
  answers: Answers;
  products: QuizProducts;
  onEdit: (step: string) => void;
  onRetake: () => void;
}) {
  const { market } = useMarket();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [seen, setSeen] = useState(false);
  const shelf = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const alternativesRef = useRef<HTMLDivElement>(null);

  const routine = quiz.routine(answers, products);
  const alternatives = quiz.alternatives(answers, products);
  const steps = quiz.steps(answers);
  const total = routine.reduce(
    (sum, slug) => sum + (products[slug]?.price ?? 0),
    0
  );
  const money = (amount: number) => formatMoneyWithMarket(amount, market);
  const answerTo = (step: string) => {
    const question = quiz.question(step, answers, products);
    return {
      title: question.title,
      label: question.options.find((o) => o.value === answers[step])?.label,
    };
  };

  useEffect(() => {
    if (reducedMotion()) return;
    const packs = shelf.current?.querySelectorAll<HTMLImageElement>(
      `img:not(.${styles.box})`
    );
    const cleanups = [...(packs ?? [])].map((image, i) => {
      const run = () => shinePack(image, 1100 + i * 180);
      if (image.complete) run();
      else image.addEventListener("load", run, { once: true });
      return () => image.removeEventListener("load", run);
    });
    if (totalRef.current)
      cleanups.push(
        countUp(totalRef.current, total, (amount) =>
          formatMoneyWithMarket(amount, market)
        )
      );
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [total, market]);

  useEffect(() => {
    const element = alternativesRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.15 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  async function add(slugs: string[], name: string) {
    setAdding(true);
    setMessage("");
    try {
      await cartProvider.addLines(
        slugs.map((slug) => ({
          variantId: products[slug]!.variantId,
          quantity: 1,
        }))
      );
      setMessage(`Added ${name} to cart`);
      openCartDrawer(quiz.line);
    } catch {
      setMessage("Failed to add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  const names = routine.map((slug) => products[slug]?.name).join(" + ");
  const single = routine.length === 1;
  const owner = quiz.owner(answers);

  return (
    <>
      <QuizHeaderBar line={quiz.line} className={styles.resultHeader} />
      <section
        className={styles.dark}
        data-theme="dark"
        data-testid={`quiz-result-${quiz.line}`}
      >
        <div ref={shelf} className={styles.shelf} data-theme={quiz.line}>
          {routine.map((slug, i) => (
            <div
              key={slug}
              className={styles.slot}
              style={slot(i, slug)}
              onPointerEnter={(event) => {
                const image = event.currentTarget.querySelector("img");
                if (image && !image.classList.contains(styles.box))
                  shinePack(image);
              }}
            >
              <span className={styles.when}>
                {quiz.item(slug, answers, products).when}
              </span>
              <QuizPack
                slug={slug}
                product={products[slug]}
                className={styles.pack}
                alt={`${products[slug]?.name}, ${products[slug]?.technicalName}`}
              />
            </div>
          ))}
        </div>
        <div className={styles.buy}>
          <h1 tabIndex={-1}>
            {owner}{" "}
            {routine.length > 2 ? (
              <>
                <span className="whitespace-nowrap">three-part</span> routine
              </>
            ) : (
              `routine: ${names}`
            )}
          </h1>
          <p className={styles.why}>
            Based on:{" "}
            {steps
              .filter((step) => !quiz.quiet.includes(step))
              .map((step) => answerTo(step).label)
              .join(", ")}
            .
          </p>
          <ul>
            {routine.map((slug, i) => {
              const { why, note } = quiz.item(slug, answers, products);
              return (
                <li key={slug} style={slot(i)}>
                  <h2>{products[slug]?.name}</h2>
                  <span className={styles.price}>
                    {money(products[slug]?.price ?? 0)}
                  </span>
                  <p>
                    <Claim>{why}</Claim>
                    {note && <span className="block">{note}</span>}
                  </p>
                </li>
              );
            })}
          </ul>
          <div className={styles.total}>
            <span>{single ? "Total" : "One of each"}</span>
            <span ref={totalRef} className={styles.price}>
              {money(total)}
            </span>
          </div>
          <button
            type="button"
            className={styles.gold}
            disabled={adding}
            onClick={() => void add(routine, single ? names : "your routine")}
          >
            {single ? `Add ${names} to cart` : "Add routine to cart"}
          </button>
          <p className={styles.fine} role="status">
            {message || "60-day guarantee"}
          </p>
        </div>
      </section>

      <div className={styles.more}>
        <div className={styles.columns}>
          <section>
            <h2>Your answers</h2>
            <div className={styles.answers}>
              {steps.map((step) => {
                const { title, label } = answerTo(step);
                return (
                  <button key={step} type="button" onClick={() => onEdit(step)}>
                    <small>{title}</small>
                    <b>{label}</b>
                    <span>Change</span>
                  </button>
                );
              })}
            </div>
            <button type="button" className={styles.text} onClick={onRetake}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Retake the quiz
            </button>
          </section>
          {alternatives.length > 0 && (
            <section>
              <h2>Also a good fit</h2>
              <div
                ref={alternativesRef}
                className={`${styles.alternatives} ${seen ? styles.rise : ""}`}
              >
                {alternatives.map((slug, i) => {
                  const product = products[slug]!;
                  return (
                    <div
                      key={slug}
                      className={styles.alternative}
                      style={slot(i, slug)}
                    >
                      <QuizPack slug={slug} product={product} />
                      <div>
                        <h3>
                          <Link href={`/${quiz.line}/products/${slug}`}>
                            {product.name}
                          </Link>
                        </h3>
                        <p>
                          {product.technicalName} · {money(product.price)}
                        </p>
                        <button
                          type="button"
                          className={styles.text}
                          disabled={adding}
                          aria-label={`Add to cart: ${product.name}`}
                          onClick={() => void add([slug], product.name)}
                        >
                          Add to cart
                          <ArrowRight className="size-5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
        {NEWSLETTER_ENABLED && <QuizSignup source={`${quiz.line}-quiz`} />}
        <p className={styles.doctor}>{quiz.advice}</p>
      </div>
    </>
  );
}
