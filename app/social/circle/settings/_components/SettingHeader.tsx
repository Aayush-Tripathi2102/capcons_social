"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";

type BreadcrumbItemType = {
  label: string;
  href?: string;
  icon?: ReactNode;
};

interface SettingHeaderProps {
  items: BreadcrumbItemType[];
  showBack?: boolean;
  collapseAfter?: number; // when to show ellipsis
}

export default function SettingHeader({
  items,
  showBack = true,
  collapseAfter = 3,
}: SettingHeaderProps) {
  const router = useRouter();

  const shouldCollapse = items.length > collapseAfter;

  const visibleItems = shouldCollapse
    ? [
        items[0],
        ...items.slice(-2), // last 2 visible
      ]
    : items;

  const hiddenItems = shouldCollapse ? items.slice(1, -2) : [];

  return (
    <div className="sticky top-0 z-12 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="flex items-center gap-4 px-4 py-3 h-12">
        {/* 🔙 Back */}
        {showBack && (
          <ArrowLeft
            className="size-5 cursor-pointer shrink-0"
            onClick={() => router.back()}
          />
        )}

        {/* 🧭 Breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            {visibleItems.map((item, index) => {
              const isLast = index === visibleItems.length - 1;

              return (
                <div key={index} className="flex items-center">
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage>
                        <span className="flex items-center gap-1">
                          {item.icon}
                          {item.label}
                        </span>
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink render={<Link href={item.href || "#"} />}>
                        <span className="flex items-center gap-1">
                          {item.icon}
                          {item.label}
                        </span>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>

                  {/* Insert ellipsis after first item */}
                  {index === 0 && hiddenItems.length > 0 && (
                    <>
                      <BreadcrumbSeparator />

                      <BreadcrumbItem>
                        <Menu>
                          <MenuTrigger
                            render={
                              <Button
                                className="-m-1.5 text-muted-foreground"
                                size="icon-sm"
                                variant="ghost"
                              />
                            }
                          >
                            <BreadcrumbEllipsis />
                          </MenuTrigger>

                          <MenuPopup align="start">
                            {hiddenItems.map((hidden, i) => (
                              <MenuItem
                                key={i}
                                render={<Link href={hidden.href || "#"} />}
                              >
                                <span className="flex items-center gap-2">
                                  {hidden.icon}
                                  {hidden.label}
                                </span>
                              </MenuItem>
                            ))}
                          </MenuPopup>
                        </Menu>
                      </BreadcrumbItem>

                      <BreadcrumbSeparator />
                    </>
                  )}

                  {!isLast && <BreadcrumbSeparator />}
                </div>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </div>
  );
}
