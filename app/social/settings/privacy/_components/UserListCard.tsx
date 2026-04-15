import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import React, { ReactNode } from "react";

function UserDialog({
  children,
  image,
  username,
  name,
  target,
}: {
  children: ReactNode;
  image: string;
  username: string;
  name: string;
  target: "blocked" | "muted";
}) {
  return (
    <Dialog>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogPopup className="sm:max-w-sm">
        <DialogPanel className="flex flex-col items-center justify-center">
          <Avatar className="ring-1 ring-slate-200 cursor-pointer size-15">
            <AvatarImage
              src={image}
              alt={`${name}'s profile photo`}
              className={cn("border-none!")}
            />
            <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
              {name?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="font-semibold text-sm mt-2">
            Unblock @{username}
          </span>
          <p className="text-muted-foreground text-sm mt-2 text-center">
            {target === "blocked"
              ? `@${username} will now be able to connect you on capcons. They won’t
            be notified that you unblocked them.`
              : `You will receive notifications of @${username} of messages, posts etc.`}
          </p>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" size={"xs"} />}>
            Cancel
          </DialogClose>
          <Button size={"xs"} type="submit">
            {target === "blocked" ? "Unblock" : "Unmute"}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

export function UserCard({
  name,
  username,
  image,
  target,
}: {
  name: string;
  username: string;
  image: string;
  target: "blocked" | "muted";
}) {
  return (
    <>
      <div className="flex items-center justify-between p-2">
        <div className="flex gap-3 items-center">
          <Avatar className="ring-1 ring-slate-200 cursor-pointer size-10">
            <AvatarImage
              src={image}
              alt={`${name}'s profile photo`}
              className={cn("border-none!")}
            />
            <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
              {name?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="select-none">
            <p className="text-sm cursor-pointer font-medium">{name}</p>
            <p className="text-xs font-medium cursor-pointer text-primary">
              @{username}
            </p>
          </div>
        </div>
        <UserDialog
          name={name}
          username={username}
          target={target}
          image={image}
        >
          <Button size={"xs"}>
            {target === "blocked" ? "Unblock" : "Unmute"}
          </Button>
        </UserDialog>
      </div>
    </>
  );
}

const userlist = [
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "New world",
    name: "Hello world",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
  {
    username: "Redhair",
    name: "Vipin Bhati",
    image:
      "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp",
  },
];

export function UserListCard({
  target = "blocked",
}: {
  target?: "blocked" | "muted";
}) {
  return (
    <div className="flex gap-4 flex-col">
      {userlist.map((user, idx) => (
        <UserCard
          name={user.name}
          username={user.username}
          image={user.image}
          key={idx}
          target={target}
        />
      ))}
    </div>
  );
}
