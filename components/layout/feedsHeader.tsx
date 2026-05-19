"use client";

import React from "react";
import { HelpCircle, LogOut, Menu, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import { Group, GroupSeparator } from "@/components/ui/group";
import { ModeToggle } from "@/components/mode-toggle";
import { useLogout } from "@/hooks/api";
import { MdLogout } from "react-icons/md";

export function FeedsHeader() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { mutate: logout, isPending } = useLogout();
  const handleLogout = async () => {
    logout();
  };
  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (media.matches) setIsMenuOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  const menuItems = [
    {
      label: "Chat",
      href: "/social/chat",
      icon: MessageCircle,
    },
    {
      label: "Help Centre",
      href: "/social/help",
      icon: HelpCircle,
    },
    {
      label: "Logout",
      href: "#",
      onClick: handleLogout,
      icon: MdLogout,
    },
  ];

  return (
    <>
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="flex h-12 items-center justify-between px-4 py-3">
          <Button
            size="icon"
            variant="ghost"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="size-9 md:hidden"
          >
            {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
          <div className="size-2 md:block hidden" />

          <Group aria-label="File actions" className="hidden gap-2! md:flex">
            <Link href="/social">
              <Button size="sm" variant="outline">
                For You
              </Button>
            </Link>
            <GroupSeparator />
            <Link href="/social/circle">
              <Button size="sm" variant="outline">
                Circles
              </Button>
            </Link>
          </Group>

          <div className="flex items-center gap-2">
            <ModeToggle />
          </div>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[998] bg-black/30 transition-opacity duration-300 md:hidden ${
          isMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsMenuOpen(false)}
      />

      <aside
        className={`fixed left-0 top-0 z-[999] h-dvh w-72 border-r border-border bg-background shadow-xl transition-transform duration-300 ease-out md:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-12 items-center justify-between border-b border-border px-4">
          <span className="text-sm font-semibold"><Logo /></span>

          <Button
            size="icon"
            variant="ghost"
            aria-label="Close menu"
            onClick={() => setIsMenuOpen(false)}
            className="size-8"
          >
            <X className="size-4" />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col p-3">
  <div className="flex flex-col gap-2">
    {menuItems
      .filter((item) => item.label !== "Logout")
      .map((item) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-muted"
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
  </div>

  <div className="mt-auto pt-4">
    <div className="mb-3 border-t border-border" />

    <button
      type="button"
      onClick={() => {
        setIsMenuOpen(false);
        handleLogout();
      }}
      disabled={isPending}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-500 transition-all duration-300 hover:bg-red-500/10 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <MdLogout className="size-4" />
      {isPending ? "Logging out..." : "Logout"}
    </button>
  </div>
</nav>
      </aside>
    </>
  );
}