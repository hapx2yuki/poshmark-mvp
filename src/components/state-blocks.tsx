import Link from "next/link";
import { type LucideIcon, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/60 px-6 py-16 text-center">
      <Icon className="mb-4 h-12 w-12 text-muted-foreground" />
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {actionHref ? (
        <Button asChild className="mt-5 active:scale-[0.98]">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : (
        <Button className="mt-5 active:scale-[0.98]" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Alert variant="destructive" className="rounded-2xl">
      <AlertTitle>読み込みに失敗しました</AlertTitle>
      <AlertDescription className="mt-2 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <span>{message}</span>
        <Button
          variant="outline"
          className="w-fit active:scale-[0.98]"
          onClick={onRetry}
        >
          <RefreshCcw className="mr-2 h-4 w-4" />
          再読み込みする
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in-0">
      <Skeleton className="h-28 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-28" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr_320px]">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 animate-in fade-in-0">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-3xl border border-border/70 bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
          <Skeleton className="mt-6 h-20 w-full rounded-2xl" />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-border/70 bg-background animate-in fade-in-0">
      <div className="grid min-w-[860px] grid-cols-[160px_220px_160px_160px_140px] gap-4 border-b border-border/70 px-4 py-3 text-sm font-medium text-muted-foreground">
        <span>案件番号</span>
        <span>商品 / 相手</span>
        <span>状態</span>
        <span>期限</span>
        <span>操作</span>
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="grid min-w-[860px] grid-cols-[160px_220px_160px_160px_140px] gap-4 px-4 py-4"
        >
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_360px] animate-in fade-in-0">
      <div className="space-y-5 rounded-3xl border border-border/70 bg-card p-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
      </div>
      <Skeleton className="h-[420px] rounded-3xl" />
    </div>
  );
}
