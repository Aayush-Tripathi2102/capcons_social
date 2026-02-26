"use client";

import { useForm } from "@tanstack/react-form";
import { X, Plus, BarChart2, Equal } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Poll, PollDuration, PollOption } from "./types";
import { POLL_DURATION_LABELS } from "./types";

interface PollBuilderProps {
  onSave: (poll: Poll) => void;
  onCancel: () => void;
}

const createOption = (): PollOption => ({
  id: crypto.randomUUID(),
  text: "",
});

export function PollBuilder({ onSave, onCancel }: PollBuilderProps) {
  const form = useForm({
    defaultValues: {
      options: [createOption(), createOption()],
      duration: "1d" as PollDuration,
    },
    onSubmit: ({ value }) => {
      const filled = value.options.filter((o) => o.text.trim().length > 0);
      if (filled.length < 2) return;

      onSave({
        options: filled,
        duration: value.duration,
      });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="rounded-xl bg-card text-card-foreground space-y-4"
    >
      <div className="flex items-center gap-2">
        <BarChart2 className="size-4 text-primary" />
        <span className="text-sm font-semibold">Create Poll</span>
      </div>

      <form.Field name="options" mode="array">
        {(field) => (
          <div className="space-y-2">
            {field.state.value.map((opt, i) => (
              <div key={opt.id} className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <form.Field name={`options[${i}].text`}>
                    {(sub) => (
                      <>
                        <Input
                          value={sub.state.value}
                          placeholder={`Choice ${i + 1}${
                            i < 2 ? " (required)" : ""
                          }`}
                          maxLength={25}
                          onChange={(e) => sub.handleChange(e.target.value)}
                          className={cn(
                            "pr-10 bg-muted/50 focus:ring-primary/30",
                            "transition-all duration-150 shadow-none border! border-border! text-sm placeholder:text-xs",
                          )}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[0.625rem] text-muted-foreground">
                          {sub.state.value.length}/25
                        </span>
                      </>
                    )}
                  </form.Field>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => field.removeValue(i)}
                  disabled={field.state.value.length <= 2}
                >
                  <Equal className="size-4" />
                </Button>
              </div>
            ))}

            {field.state.value.length < 4 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => field.pushValue(createOption())}
                className="h-8 px-2 text-xs text-primary font-medium"
              >
                <Plus className="size-3.5 mr-1" />
                Add choice
              </Button>
            )}
          </div>
        )}
      </form.Field>

      <div className="flex flex-wrap justify-between items-center gap-4 pt-3 border-t border-border/80">
        <form.Field name="duration">
          {(field) => (
            <Select
              value={field.state.value}
              onValueChange={(v) => field.handleChange(v as PollDuration)}
            >
              <SelectTrigger
                size={"sm"}
                className="h-8 w-30 shadow-none! text-xs bg-muted/50"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {Object.entries(POLL_DURATION_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </form.Field>
        <div className="flex items-center justify-end gap-2 pt-1">
          <form.Subscribe
            selector={(state) =>
              state.values.options.filter((o) => o.text.trim().length > 0)
                .length >= 2
            }
          >
            {(canSave) => (
              <Button
                type="submit"
                size="sm"
                disabled={!canSave}
                className={cn(
                  "text-xs font-semibold",
                  canSave ? "bg-primary hover:bg-sky-600 text-white" : "",
                )}
              >
                Add Poll
              </Button>
            )}
          </form.Subscribe>
        </div>
      </div>
    </form>
  );
}
