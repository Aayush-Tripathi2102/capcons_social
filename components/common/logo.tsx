import React from "react";
import Link from "next/link";
import Image from "next/image";

type Props = {};

export default function Logo({}: Props) {
  return (
    <Link href={"/"} className="relative my-3 pl-3 flex items-center gap-1">
      <Image
        src={"/favicon.ico"}
        className="dark:invert  dark:brightness-0"
        width={24}
        height={24}
        priority
        alt="Capcons"
      />
      <span className=" font-bold text-xl tracking-tighter">CapCons.</span>
    </Link>
  );
}
