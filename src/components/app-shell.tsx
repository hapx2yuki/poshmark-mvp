"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Store,
  UserCircle2,
} from "lucide-react";
import { useState } from "react";

import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const navItems = [
  { href: "/", label: "ダッシュボード", icon: LayoutDashboard },
  { href: "/feed", label: "発見フィード", icon: Compass },
  { href: "/closets", label: "クローゼット", icon: Store },
  { href: "/sell", label: "出品", icon: Shirt },
  { href: "/orders", label: "取引", icon: ShoppingBag },
  { href: "/trust-lane", label: "Trust Lane", icon: ShieldCheck },
  { href: "/settings", label: "設定", icon: Settings },
];

const quickLinks = [
  { href: "/feed", label: "いま見たい closet" },
  { href: "/orders", label: "取引を止めずに進める" },
  { href: "/trust-lane", label: "高額品の信頼を可視化する" },
  { href: "/account", label: "プロフィール" },
];

function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border/70 px-3 py-4">
        <div className="flex items-center justify-between">
          <Link className="text-sm font-semibold tracking-[0.18em] text-sidebar-foreground" href="/">
            {APP_NAME}
          </Link>
          <Button asChild size="icon" variant="ghost" className="h-8 w-8">
            <Link href="/feed" aria-label="発見フィードを開く">
              <Compass className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4">
        <SidebarMenu>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
                  <Link href={item.href}>
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/70 px-3 py-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-sidebar-border/70">
            <AvatarFallback>青</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-sidebar-foreground">
              青山ミオ
            </p>
            <Link
              className="text-xs text-sidebar-foreground/70 transition-colors hover:text-sidebar-foreground"
              href="/account"
            >
              アカウント設定
            </Link>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function GlobalCommandMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <Command>
        <CommandInput placeholder="画面名、closet 名、商品名で探す" />
        <CommandList>
          <CommandGroup heading="移動">
            {quickLinks.map((item) => (
              <CommandItem
                key={item.href}
                onSelect={() => {
                  window.location.assign(item.href);
                }}
              >
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-h-svh bg-[radial-gradient(circle_at_top_left,rgba(187,166,138,0.14),transparent_30%),linear-gradient(180deg,rgba(255,252,247,0.96),rgba(251,248,243,1))]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/80 bg-background/90 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="active:scale-[0.98]" />
            <Separator orientation="vertical" className="h-5" />
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Tokyo / Osaka resale demo
              </p>
              <p className="text-sm font-medium text-foreground">
                {pathname === "/" ? "今朝のクローゼット循環" : APP_NAME}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="active:scale-[0.98]"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="mr-2 h-4 w-4" />
              検索
            </Button>
            <Button asChild size="sm" variant="ghost" className="active:scale-[0.98]">
              <Link href="/orders">
                <Bell className="mr-2 h-4 w-4" />
                通知
              </Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="active:scale-[0.98]">
              <Link href="/sell">
                <Shirt className="mr-2 h-4 w-4" />
                下書き
              </Link>
            </Button>
            <Button asChild size="icon" variant="ghost" className="active:scale-[0.98]">
              <Link aria-label="プロフィールを開く" href="/account">
                <UserCircle2 className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </header>
        <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-sm text-amber-900 md:px-6">
          デモ版です。実際のデータではなく、buyer と seller の導線確認用データを表示しています。
        </div>
        <main className={cn("flex-1 p-4 transition-all duration-200 md:p-6 lg:p-8")}>
          {children}
        </main>
        <GlobalCommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
      </SidebarInset>
    </SidebarProvider>
  );
}
