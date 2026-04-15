"use client";
import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "../../ui/progress";
import { useRouter } from "next/navigation";
import { EnhancedImage } from "../../ehnanceImage";
import { StepRowProps, OnboardingChecklistProps } from "./types";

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

        <div className="w-4 shrink-0">
          <AnimatePresence mode="wait">
            {completed ? null : (
              <motion.span
                key="arrow"
                className="flex justify-center text-muted-foreground opacity-0 transition-all duration-150 group-hover:opacity-100 group-hover:text-primary"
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

export const OnboardingChecklist = ({
  steps,
  title = "Get started",
  titleEmoji = "👋",
  ctaLabel = "Complete your profile",
  completedIds: controlledIds,
  onStepToggle,
  defaultCompletedIds,
  onCtaClick,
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
  const doneSet = React.useMemo(
    () => (isControlled ? new Set(controlledIds) : internalDone),
    [isControlled, controlledIds, internalDone],
  );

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
          if (nowDone) {
            next.add(id);
          } else {
            next.delete(id);
          }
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
        "relative overflow-hidden shadow-none border! border-border rounded-2xl p-0",
        className,
      )}
    >
      <CardContent className="p-0!">
        <div className="relative aspect-[1.5/1] overflow-hidden cursor-pointer">
          <EnhancedImage
            src="/cards/cardbg.png"
            fill
            alt="cardbg"
            sizes="400px"
            placeholder="blur"
            blurDataURL="LEQI-?}}eRxVMSv{WBoax9ofkqWC"
            loading="eager"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-card via-card/40 via-60% to-transparent pointer-events-none" />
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
            <span
              suppressHydrationWarning
              className="min-w-8 text-right text-xs font-medium tracking-[-0.02em] tabular-nums text-foreground"
            >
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
    </Card>
  );
};

export const Checkmark = () => (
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

export const Chevron = () => (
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
