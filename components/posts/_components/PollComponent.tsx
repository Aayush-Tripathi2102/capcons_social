import React from "react";
import { MediaPoll, PollOption } from "./type";
import { BarList } from "@/components/charts/barListChart";
import { cn } from "@/lib/utils";

export function PollComponent({
  options: initialOptions,
  showPercentage = true,
  allowRevote = false,
  className,
  endsIn,
  isVoted: initialIsVoted = false,
  votedOptionId: initialVotedOptionId = null,
}: MediaPoll) {
  const [options, setOptions] = React.useState(initialOptions);
  const [isVoted, setIsVoted] = React.useState(initialIsVoted);
  const [votedOptionId, setVotedOptionId] = React.useState<string | null>(
    initialVotedOptionId,
  );

  const totalVotes = React.useMemo(
    () => options.reduce((sum, opt) => sum + opt.votes, 0),
    [options],
  );

  const winner = React.useMemo(() => {
    if (totalVotes === 0) return null;
    return [...options].sort((a, b) => b.votes - a.votes)[0];
  }, [options, totalVotes]);

  const handleVote = (option: PollOption) => {
    if (isVoted && !allowRevote) return;

    setOptions((prev) =>
      prev.map((opt) =>
        opt.id === option.id ? { ...opt, votes: opt.votes + 1 } : opt,
      ),
    );

    setIsVoted(true);
    setVotedOptionId(option.id);
  };

  const formattedData = React.useMemo(() => {
    return options.map((opt) => ({
      ...opt,
      value: opt.votes,
      percentage:
        totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100),
    }));
  }, [options, totalVotes]);

  return (
    <div className={cn("mt-3", className)}>
      <BarList
        data={formattedData}
        sortOrder="descending"
        onValueChange={(item) => handleVote(item)}
        valueFormatter={(value) => {
          const percentage =
            totalVotes === 0 ? 0 : Math.round((value / totalVotes) * 100);

          return showPercentage ? `${percentage}%` : value.toLocaleString();
        }}
      />

      <p className="flex items-center gap-1 px-1 text-[13px] text-zinc-500 dark:text-zinc-400 select-none">
        <span>
          {totalVotes.toLocaleString()} vote{totalVotes !== 1 ? "s" : ""}
        </span>
        <span aria-hidden>·</span>
        <span>{endsIn ? `Ends in ${endsIn}` : "Final"}</span>
        {isVoted && votedOptionId && (
          <>
            <span aria-hidden>·</span>
            <span>
              You voted for{" "}
              <strong className="text-zinc-700 dark:text-zinc-300 font-medium">
                {options.find((o) => o.id === votedOptionId)?.name}
              </strong>
            </span>
          </>
        )}
      </p>
    </div>
  );
}
