"use client";
import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Progress } from "../ui/progress";
import { useRouter } from "next/navigation";

export interface OnboardingStep {
  id: string;
  label: string;
  href: string;
  completed?: boolean;
}

export interface OnboardingChecklistProps {
  steps: OnboardingStep[];

  title?: string;
  titleEmoji?: string;
  ctaLabel?: string;
  dismissLabel?: string;

  backgroundImage?: string;

  completedIds?: string[];
  onStepToggle?: (id: string, nowCompleted: boolean) => void;

  defaultCompletedIds?: string[];

  onCtaClick?: (completedIds: string[]) => void;
  onDismiss?: () => void;
  onAllComplete?: () => void;

  className?: string;
}

const CIRCUM = 2 * Math.PI * 20;

function ringOffset(n: number, total: number) {
  return CIRCUM * (1 - n / total);
}

function progressLabel(n: number, total: number) {
  if (n === 0) return "Not started yet";
  if (n === total) return "Profile complete";
  if (n === 1) return "1 step complete";
  return `${n} steps complete`;
}

interface StepRowProps {
  step: OnboardingStep;
  completed: boolean;
  index: number;
  onToggle: (id: string) => void;
}

const Checkmark = () => (
  <svg width="8" height="8" viewBox="0 0 9 9" fill="none">
    <path
      d="M1 4.5L3.5 7L8 1.5"
      stroke="white"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M5 3.5L8.5 7L5 10.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const StepRow = React.memo(
  ({ step, completed, index, onToggle }: StepRowProps) => {
    const [justDone, setJustDone] = useState(false);
    const router = useRouter();

    const handleClick = useCallback(() => {
      if (!completed) {
        if (step.href) {
            router.push(step.href);
        }
        setJustDone(true);
        setTimeout(() => setJustDone(false), 700);
      }
      onToggle(step.id);
    }, [completed, onToggle, step.id, step.href, router]);

    return (
      <motion.button
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.38, delay: index * 0.07, ease: "easeOut" }}
        onClick={handleClick}
        disabled={completed}
        className={cn(
          "group flex w-full items-center gap-2.5 rounded-[0.625rem] border border-border px-2.5 py-1.5 text-left",
          "transition-colors duration-150",
          completed
            ? "cursor-default border-transparent"
            : "cursor-pointer border-transparent hover:border-border hover:bg-muted dark:hover:border-border dark:hover:bg-muted",
        )}
      >
        <div className="relative shrink-0">
          {justDone && (
            <motion.span
              className="absolute -inset-0.75 rounded-full border-2 border-primary"
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{ opacity: 0, scale: 2.4 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
          )}
          <motion.div
            animate={justDone ? { scale: [0.4, 1.22, 1] } : { scale: 1 }}
            transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded-full border-[0.09375rem]",
              "transition-colors duration-250",
              completed
                ? "border-primary bg-primary"
                : "border-border bg-transparent dark:border-border",
            )}
          >
            <motion.span
              initial={false}
              animate={
                completed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }
              }
              transition={{
                duration: 0.22,
                delay: 0.06,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            >
              <Checkmark />
            </motion.span>
          </motion.div>
        </div>
        <span
          className={cn(
            "flex-1 text-xs font-medium leading-tight transition-colors duration-200",
            completed
              ? "text-muted-foreground line-through decoration-muted-foreground"
              : "text-foreground dark:text-foreground",
          )}
        >
          {step.label}
        </span>

        <div className="shrink-0">
          <AnimatePresence mode="wait">
            {completed ? null : (
              <motion.span
                key="arrow"
                className="text-muted-foreground opacity-0 transition-all duration-150 group-hover:opacity-100 group-hover:text-primary"
              >
                <Chevron />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.button>
    );
  },
);
StepRow.displayName = "StepRow";

const ProgressRing = ({
  n,
  total,
  allDone,
}: {
  n: number;
  total: number;
  allDone: boolean;
}) => {
  const [offset, setOffset] = useState(CIRCUM);
  useEffect(() => {
    const t = setTimeout(() => setOffset(ringOffset(n, total)), 100);
    return () => clearTimeout(t);
  }, [n, total]);

  const pct = Math.round((n / total) * 100);

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-border bg-muted/50 p-3 dark:border-border dark:bg-muted/30">
      <svg width="52" height="52" viewBox="0 0 52 52" className="shrink-0">
        <defs>
          <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.7" />
            <stop offset="100%" stopColor="var(--primary)" />
          </linearGradient>
        </defs>
        <circle
          cx="26"
          cy="26"
          r="20"
          fill="none"
          stroke="  var(--border)"
          strokeWidth="3.5"
        />
        <circle
          cx="26"
          cy="26"
          r="20"
          fill="none"
          stroke={allDone ? "   var(--primary)" : "url(#rg)"}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUM}
          strokeDashoffset={offset}
          style={{
            transformOrigin: "center",
            transform: "rotate(-90deg)",
            transition:
              "stroke-dashoffset .85s cubic-bezier(.16,1,.3,1), stroke .4s",
          }}
        />
        <text
          x="26"
          y="27"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="inherit"
          fill="currentColor"
        >
          {pct}%
        </text>
      </svg>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-foreground">
          {progressLabel(n, total)}
          {allDone && " ✓"}
        </p>
        <p className="mt-0.5 text-[0.625rem] leading-[1.45] text-muted-foreground">
          Complete your profile to get discovered and connect faster.
        </p>
      </div>
    </div>
  );
};

export const OnboardingChecklist = ({
  steps,
  title = "Get started",
  titleEmoji = "👋",
  ctaLabel = "Complete your profile",
  dismissLabel = "Dismiss for now",
  backgroundImage,
  completedIds: controlledIds,
  onStepToggle,
  defaultCompletedIds,
  onCtaClick,
  onDismiss,
  onAllComplete,
  className,
}: OnboardingChecklistProps) => {
  const [internalDone, setInternalDone] = useState<Set<string>>(
    () =>
      new Set(
        defaultCompletedIds ??
          steps.filter((s) => s.completed).map((s) => s.id),
      ),
  );

  const isControlled = controlledIds !== undefined;
  const doneSet = React.useMemo(() => isControlled ? new Set(controlledIds) : internalDone, [isControlled, controlledIds, internalDone]);

  const n = doneSet.size;
  const total = steps.length;
  const allDone = n === total;

  const prevAllDone = React.useRef(false);
  useEffect(() => {
    if (allDone && !prevAllDone.current) {
      onAllComplete?.();
    }
    prevAllDone.current = allDone;
  }, [allDone, onAllComplete]);

  const toggle = useCallback(
    (id: string) => {
      const nowDone = !doneSet.has(id);
      if (isControlled) {
        onStepToggle?.(id, nowDone);
      } else {
        setInternalDone((prev) => {
          const next = new Set(prev);
          nowDone ? next.add(id) : next.delete(id);
          return next;
        });
        onStepToggle?.(id, nowDone);
      }
    },
    [doneSet, isControlled, onStepToggle],
  );

  const handleCta = useCallback(() => {
    onCtaClick?.(Array.from(doneSet));
  }, [doneSet, onCtaClick]);

  return (
    <Card
      className={cn(
        "relative overflow-hidden shadow-none border! border-zinc-300 dark:border-border rounded-2xl p-0",
        className,
      )}
    >
      <CardContent className="p-0!">
        <div className="relative aspect-[1.5/1] overflow-hidden cursor-pointer">
          <Image
            src="/cards/cardbg.png"
            fill
            alt="cardbg"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 via-60% via-transparent to-transparent pointer-events-none" />
        </div>

        <div className="p-4 flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-[0.875rem] font-medium tracking-[-0.02em] text-foreground">
                {title}
              </span>
              <motion.span
                className="inline-block origin-[70%_80%] text-[1.125rem]"
                animate={{ rotate: [0, -18, 14, -7, 0] }}
                transition={{ delay: 0.6, duration: 0.75 }}
              >
                {titleEmoji}
              </motion.span>
            </div>{" "}
            <span suppressHydrationWarning className="text-xs font-medium tracking-[-0.02em] text-foreground">
              {n}/{total}
            </span>
          </div>

          <div className="mb-3.5">
            <Progress value={n} max={total} className="h-1" />
          </div>

          <div className="mb-3 flex flex-col">
            {steps.map((step, i) => (
              <StepRow
                key={step.id}
                step={step}
                completed={doneSet.has(step.id)}
                index={i}
                onToggle={toggle}
              />
            ))}
          </div>

          <Separator className="mb-3" />

          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: steps.length * 0.07 + 0.15, duration: 0.38 }}
            onClick={handleCta}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            className={cn(
              "relative w-full overflow-hidden rounded-[0.625rem] py-2 px-4",
              "text-[0.8125rem] font-medium tracking-[.01em] text-white",
              "bg-primary cursor-pointer",
              "transition-shadow duration-200",
            )}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg,rgba(255,255,255,.13) 0%,transparent 100%)",
              }}
            />
            <span className="relative z-1 flex items-center justify-center gap-1.5">
              <AnimatePresence mode="wait">
                {allDone ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    You&apos;re all set 🎉
                  </motion.span>
                ) : (
                  <motion.span
                    key="cta"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    {ctaLabel}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>
        </div>
      </CardContent>
      {/* <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        {backgroundImage && (
          <div className="relative h-24 overflow-hidden">
            <img
              src={backgroundImage}
              alt=""
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, transparent 30%, hsl(var(--card)))",
              }}
            />
          </div>
        )}
        <div className="relative z-1 px-4 pb-4 pt-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <motion.span
                className="inline-block origin-[70%_80%] text-[1.125rem]"
                animate={{ rotate: [0, -18, 14, -7, 0] }}
                transition={{ delay: 0.6, duration: 0.75 }}
              >
                {titleEmoji}
              </motion.span>
              <span className="text-[0.875rem] font-bold tracking-[-0.02em] text-foreground">
                {title}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.span
                key={allDone ? "done" : n}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "rounded-full px-2.5 py-0.75 text-[0.625rem] font-medium tabular-nums",
                  allDone
                    ? "bg-primary/10 text-primary dark:bg-primary/10 dark:text-primary"
                    : "bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground",
                )}
              >
                {allDone ? "All done 🎉" : `${n} of ${total}`}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="mb-3.5">
            <ProgressRing n={n} total={total} allDone={allDone} />
          </div>

          <div className="mb-3 flex flex-col">
            {steps.map((step, i) => (
              <StepRow
                key={step.id}
                step={step}
                completed={doneSet.has(step.id)}
                index={i}
                onToggle={toggle}
              />
            ))}
          </div>

          <Separator className="mb-3" />

          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: steps.length * 0.07 + 0.15, duration: 0.38 }}
            onClick={handleCta}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            className={cn(
              "relative w-full overflow-hidden rounded-[0.625rem] py-2 px-4",
              "text-[0.8125rem] font-medium tracking-[.01em] text-white",
              "bg-primary cursor-pointer",
              "transition-shadow duration-200",
            )}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg,rgba(255,255,255,.13) 0%,transparent 100%)",
              }}
            />
            <span className="relative z-1 flex items-center justify-center gap-1.5">
              <AnimatePresence mode="wait">
                {allDone ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    You&apos;re all set 🎉
                  </motion.span>
                ) : (
                  <motion.span
                    key="cta"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    {ctaLabel}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>
        </div>
      </motion.div> */}
    </Card>
  );
};

export default OnboardingChecklist;
