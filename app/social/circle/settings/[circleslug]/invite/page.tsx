"use client";
import InviteCardPage from "@/app/(auth)/register/_components/InviteCardPage";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "@/app/social/settings/_components/SettingsSection";
import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxValue,
} from "@/components/ui/combobox";

function TitleandDescription({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-foreground">{title}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </div>
  );
}

const isValidCustomer = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[6-9]\d{9}$/;
  return emailRegex.test(value) || phoneRegex.test(value);
};

function CircleSettingsInvitePage() {
  const [users, setUsers] = React.useState<string[]>([]);

  const handleChange = (newUsers: string[]) => {
    setUsers(newUsers);
  };

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Invite" },
        ]}
      />
      <SettingsContainer>
        <SettingsDescription>
          Check out other places for helpful information to learn more about
          capcons products and services.
        </SettingsDescription>
        <SettingsList className="space-y-6!">
          <div className="space-y-2">
            <TitleandDescription
              title="Invite"
              description="Invite members by email or mention"
            />
            <Combobox
              multiple
              value={users.map((v) => ({
                label: v,
                value: v,
              }))}
              onValueChange={(next: { value: string }[]) =>
                handleChange(next.map((n) => n.value))
              }
            >
              <ComboboxChips
                className={"focus-within:border-primary! focus-within:ring-0!"}
              >
                <ComboboxValue>
                  {(value) => (
                    <>
                      {value.map((item: { value: string; label: string }) => (
                        <ComboboxChip key={item.value}>
                          {item.label}
                        </ComboboxChip>
                      ))}
                      <InputGroup className="focus-within:border-primary focus-within:ring-0!">
                        <InputGroupInput
                          aria-label="invite-link"
                          placeholder="Invite users by email or mention"
                          type="text"
                          size={"xs"}
                          className={"*:[input]:text-xs! focus:border-primary!"}
                          onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();

                            const input = e.currentTarget.value.trim();
                            if (!isValidCustomer(input)) return;

                            if (!users.includes(input)) {
                              handleChange([...users, input]);
                            }

                            e.currentTarget.value = "";
                          }}
                        />
                        <InputGroupAddon
                          align="inline-end"
                          className="p-1 mr-1!"
                        >
                          {/* <Button size={"xs"} variant={"destructive-outline"}>
                          <X /> 
                        </Button> */}
                          <Button size={"xs"}>
                            <Send /> Invite
                          </Button>
                        </InputGroupAddon>
                      </InputGroup>
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
            </Combobox>
          </div>
          <hr />
          <div className="space-y-2">
            <TitleandDescription
              title="Invite card"
              description="Send your card to invites"
            />
            <div className="max-w-100 w-full">
              <InviteCardPage />
            </div>
          </div>
        </SettingsList>
      </SettingsContainer>
    </>
  );
}

export default CircleSettingsInvitePage;
