import React from "react";
import { Card } from "../ui/card";
import Image from "next/image";

export default function ReferCard() {
  return (
    <Card className="overflow-hidden! justify-end!">
        <div className="bg-primary/20 aspect-video relative">
          <Image
            src={"/invite/giftbox.webp"}
            alt="Gift Box"
            width={500}
            height={500}
            className="object-cover size-42 absolute -bottom-15 -right-12"
          />
          <div>
            Refer & Earn
          </div>
        </div>
    </Card>
  );
}
