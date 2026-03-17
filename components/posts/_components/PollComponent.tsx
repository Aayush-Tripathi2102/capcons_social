import React from "react";
import { MediaPoll, PollOption } from "./type";
import { BarList } from "@/components/charts/barListChart";
import { cn } from "@/lib/utils";
import { useVotePoll } from "@/hooks/api";

export function PollComponent({
  options: initialOptions,
  showPercentage = true,
  allowRevote = false,
  className,
  endsIn,
  isVoted,
  votedOptionId = null,
  postId,
  totalVotes: propTotalVotes,
}: MediaPoll) {
  const [options, setOptions] = React.useState<PollOption[] | null>(
    initialOptions || null,
  );
  const [isUserVoted, setIsUserVoted] = React.useState(isVoted);
  const [userVotedOptionId, setUserVotedOptionId] = React.useState<
    string | null
  >(votedOptionId ?? null);
  const { mutateAsync: votePoll } = useVotePoll();

  console.log(
    "options", options,
    "showPercentage", showPercentage,
    "allowRevote", allowRevote,
    "endsIn", endsIn,
    "isVoted", isVoted,
    "votedOptionId", votedOptionId,
    "propTotalVotes", propTotalVotes,
  );

  const totalVotes = React.useMemo(() => {

    const sum = options?.reduce((sum, opt) => sum + opt.votes, 0) ?? 0;
    return sum > 0 ? sum : (propTotalVotes ?? 0);
  }, [options, propTotalVotes]);
  // console.log("totalVotes", totalVotes);

  const winner = React.useMemo(() => {
    if (totalVotes === 0 || !options) return null;
    return [...options].sort((a, b) => b.votes - a.votes)[0];
  }, [options, totalVotes]);

  const handleVote = async (option: PollOption) => {
    if ((isUserVoted && !allowRevote) || !postId) return;

    setOptions((prev) =>
      prev
        ? prev.map((opt) =>
            opt.id === option.id ? { ...opt, votes: opt.votes + 1 } : opt,
          )
        : null,
    );

    setIsUserVoted(true);
    setUserVotedOptionId(option.id);

    await votePoll({
      poll_id: postId ?? "",
      option_id: option.id,
    });
  };

  const formattedData = React.useMemo(() => {
    return options?.map((opt) => ({
      ...opt,
      value: opt.votes,
      percentage:
        totalVotes === 0 || !totalVotes || !options
          ? 0
          : Math.round((opt.votes / totalVotes) * 100),
    }));
  }, [options, totalVotes]);

  // console.log("formattedData", formattedData);

  return (
    <div className={cn("mt-3", className)}>
      <BarList
        data={formattedData ?? []}
        sortOrder="descending"
      
        onValueChange={(item) => {
          if (isUserVoted && !allowRevote) return;
          handleVote(item);
        }}
        valueFormatter={(value) => {
          if (!totalVotes) return "0%";
          const percentage =
            totalVotes === 0 ? 0 : Math.round((value / totalVotes) * 100);

          return showPercentage ? `${percentage}%` : value.toLocaleString();
        }}
        aria-disabled={isUserVoted && !allowRevote}
        selectedOption={userVotedOptionId ?? undefined}
      />

      {isUserVoted && (
        <p className="flex items-center gap-1 px-1 text-[13px] text-zinc-500 dark:text-zinc-400 select-none">
          <span>
            {totalVotes?.toLocaleString()} vote{totalVotes !== 1 ? "s" : ""}
          </span>
          <span aria-hidden>·</span>
          <span>{endsIn ? `Ends in ${endsIn}` : "Final"}</span>
          {isUserVoted && userVotedOptionId && (
            <>
              <span aria-hidden>·</span>
              <span>
                You voted for{" "}
                <strong className="text-zinc-700 dark:text-zinc-300 font-medium">
                  {options?.find((o) => o.id === votedOptionId)?.name}
                </strong>
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}
