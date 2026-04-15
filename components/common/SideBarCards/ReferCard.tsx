import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiVipCrownLine } from "react-icons/ri";
import { PiUsers } from "react-icons/pi";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RxLightningBolt } from "react-icons/rx";
import { EnhancedImage } from "@/components/ehnanceImage";

export default function ReferCard() {
  return (
    <Card className="p-4!">
      <Card className="overflow-hidden! shadow-none! border-none! before:shadow-none!">
        <div className="bg-primary/5 dark:bg-muted flex justify-end p-4 pb-6 flex-col aspect-video relative">
          <EnhancedImage
            src={"/invite/giftbox.webp"}
            alt="Gift Box"
            width={500}
            height={500}
            placeholder="blur"
            blurDataURL="LDP?OK}#,$%EH%v|jWxU=+ocN%WG"
            className="object-cover size-42 absolute -bottom-15 -right-12"
            loading="eager"
          />
          <Badge className="absolute top-4 bg-white left-4 text-muted-foreground px-4! py-3!">
            Earn 10+ credits
          </Badge>
          <div className="space-y-1">
            <div className="text-base font-medium">Refer & Earn</div>
            <div className="text-xs font-medium text-muted-foreground">
              for each friend that you invite
            </div>
          </div>
        </div>
      </Card>

      <CardContent className="p-0! mt-2!">
        <div className="space-y-3 mt-2">
          <div className="text-sm font-medium">How it works:</div>
          <div className="space-y-2">
            <div className="flex gap-2 items-start ">
              <RxLightningBolt className="size-4! mt-1" />
              <span className="text-xs">Share your invite link</span>
            </div>
            <div className="flex gap-2 items-start">
              <RiVipCrownLine className="size-5!" />
              <span className="text-xs">
                Your friend gets <strong>20 xp points</strong> when they
                subscribe
              </span>
            </div>
            <div className="flex gap-2 items-start">
              <PiUsers className="size-5!" />
              <span className="text-xs">
                You receive <strong>10 xp points</strong> for each referral
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1">
            <p className="text-xs text-muted-foreground">Your invite link:</p>
            <InputGroup className="cursor-pointer!">
              <InputGroupInput
                aria-label="invite-link"
                placeholder="Invite-link"
                type="text"
                readOnly
                value="https://anshi.com/capcorns/ahad"
                className={"*:[input]:text-xs! *:[input]:cursor-pointer"}
              />
              <InputGroupAddon align="inline-start" className="p-1 ml-1!">
                <LinkIcon className="size-6 cursor-pointer" />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end" className="p-1 mr-1!">
                <Button size={"sm"} className="px-4">
                  Copy
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
