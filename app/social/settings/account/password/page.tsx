"use client";
import React, { useState } from "react";
import SettingHeader from "../../_components/SettingHeader";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { EyeOffIcon, EyeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

export default function ChangePasswordSettingsPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Your Account", href: "/social/settings/account" },
          { label: "Change your password" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Change your password at any time.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          <InputGroup>
            <InputGroupInput
              aria-label="Password with toggle visibility"
              placeholder="Enter your current password"
              type={showCurrentPassword ? "text" : "password"}
            />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label={
                        showCurrentPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      size="icon-xs"
                      variant="ghost"
                    />
                  }
                >
                  {showCurrentPassword ? <EyeOffIcon /> : <EyeIcon />}
                </TooltipTrigger>
                <TooltipPopup>
                  {showCurrentPassword ? "Hide password" : "Show password"}
                </TooltipPopup>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput
              aria-label="Password with toggle visibility"
              placeholder="Enter your new password"
              type={showNewPassword ? "text" : "password"}
            />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      size="icon-xs"
                      variant="ghost"
                    />
                  }
                >
                  {showNewPassword ? <EyeOffIcon /> : <EyeIcon />}
                </TooltipTrigger>
                <TooltipPopup>
                  {showNewPassword ? "Hide password" : "Show password"}
                </TooltipPopup>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput
              aria-label="Password with toggle visibility"
              placeholder="Confirm your new password"
              type={showConfirmPassword ? "text" : "password"}
            />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      size="icon-xs"
                      variant="ghost"
                    />
                  }
                >
                  {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                </TooltipTrigger>
                <TooltipPopup>
                  {showConfirmPassword ? "Hide password" : "Show password"}
                </TooltipPopup>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>
    </>
  );
}
