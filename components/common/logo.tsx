import React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  hideText?: boolean;
};

export default function Logo({ hideText = false }: Props) {
  return (
    <Link href={"/"} className="relative my-3 pl-3 flex items-center gap-1 overflow-hidden">
      <Image
        src={"/favicon.ico"}
        className="dark:invert dark:brightness-0 shrink-0"
        width={24}
        height={24}
        priority
        alt="Capcons"
      />
      <span
        className={cn(
          "font-bold text-lg tracking-tighter whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-300 ease-in-out",
          hideText ? "max-w-0 opacity-0" : "max-w-32 opacity-100"
        )}
      >
        CapCons.
      </span>
    </Link>
  );
}
