import Image from "next/image";

export function StorytaleLogo({ className }: { className?: string }) {
  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-black dark:bg-white text-white ${className ?? ""}`}
    >
      <Image
        src={"/favicon.ico"}
        className="brightness-0 invert dark:invert-0 dark:grayscale"
        width={18}
        height={18}
        priority
        alt="Capcons"
      />
    </div>
  );
}
