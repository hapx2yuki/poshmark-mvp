"use client";

import Link from "next/link";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useState,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Resolver, useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  BadgeCheck,
  BellDot,
  Boxes,
  CalendarClock,
  ChevronRight,
  Compass,
  Heart,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useApiResource, requestJson } from "@/hooks/use-api-resource";
import { DEBOUNCE_MS, TRUST_TIER_LABELS } from "@/lib/constants";
import {
  listingSchema,
  profileSchema,
  settingsSchema,
  trustLaneDocumentSchema,
} from "@/lib/schemas";
import type {
  ApiListResponse,
  ApiSingleResponse,
  BundleSession,
  CategorySharePoint,
  ClosetProfile,
  DashboardSummary,
  FeedCard,
  Listing,
  OrderCase,
  TrendPoint,
  TrustLaneCase,
  UserProfile,
  UserSettings,
} from "@/lib/types";
import {
  formatCompactNumber,
  formatCurrency,
  formatDateTime,
} from "@/lib/utils";
import { MetricCard } from "@/components/metric-card";
import { PaginationBar } from "@/components/pagination-bar";
import { PageHeader } from "@/components/page-header";
import {
  CardGridSkeleton,
  DashboardSkeleton,
  EmptyState,
  ErrorState,
  FormSkeleton,
  TableSkeleton,
} from "@/components/state-blocks";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";

type ListingFormValues = {
  closetId: string;
  title: string;
  category: "contemporary_women" | "streetwear" | "bags";
  brand: string;
  conditionGrade: "A" | "B" | "C";
  priceJpy: number;
  description: string;
  size: string;
  shippingDays: string;
  imageTone: string;
};
type SettingsFormValues = UserSettings;
type ProfileFormValues = UserProfile;
type TrustLaneDocumentFormValues = z.infer<typeof trustLaneDocumentSchema>;

function StatusBadge({ value }: { value: string }) {
  if (
    value === "承認" ||
    value === "done" ||
    value === "delivered" ||
    value === "ready"
  ) {
    return <Badge className="bg-emerald-600 text-white">{value}</Badge>;
  }

  if (
    value === "資料待ち" ||
    value === "追加確認" ||
    value === "issue" ||
    value === "attention"
  ) {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 bg-amber-50 text-amber-900"
      >
        {value}
      </Badge>
    );
  }

  if (value === "pending" || value === "受付" || value === "審査中") {
    return <Badge variant="secondary">{value}</Badge>;
  }

  if (value === "refunded") {
    return <Badge variant="destructive">{value}</Badge>;
  }

  return <Badge variant="outline">{value}</Badge>;
}

function ListMeta({
  total,
  page,
  perPage,
}: {
  total: number;
  page: number;
  perPage: number;
}) {
  if (total === 0) {
    return <p className="text-sm text-muted-foreground">表示できるデータがありません</p>;
  }

  const start = (page - 1) * perPage + 1;
  const end = Math.min(total, page * perPage);

  return (
    <p className="text-sm text-muted-foreground">
      全{total}件中 {start}-{end}件を表示
    </p>
  );
}

function ToolbarSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full md:max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        className="pl-9"
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          startTransition(() => onChange(event.target.value));
        }}
      />
    </div>
  );
}

export function DashboardScreen() {
  const summary = useApiResource<ApiSingleResponse<DashboardSummary>>(
    "/api/dashboard/summary"
  );
  const trends = useApiResource<
    ApiSingleResponse<{ series: TrendPoint[]; categoryShare: CategorySharePoint[] }>
  >("/api/dashboard/trends");
  const activities = useApiResource<ApiSingleResponse<Array<{ id: string; actorName: string; actionText: string; href: string; createdAt: string }>>>(
    "/api/dashboard/activities"
  );
  const [focus, setFocus] = useState("buyer");

  if (
    (summary.isLoading && !summary.data) ||
    (trends.isLoading && !trends.data) ||
    (activities.isLoading && !activities.data)
  ) {
    return <DashboardSkeleton />;
  }

  if (summary.error || trends.error || activities.error || !summary.data || !trends.data || !activities.data) {
    return (
      <ErrorState
        message="最新指標を取得できませんでした。接続を確認して再読み込みしてください。"
        onRetry={() => {
          void Promise.all([summary.reload(), trends.reload(), activities.reload()]);
        }}
      />
    );
  }

  const summaryData = summary.data.data;
  const trendData = trends.data.data;
  const activityData = activities.data.data;

  if (trendData.series.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="まだ closet の循環データがありません"
        description="最初の closet をフォローして分析を始めましょう。"
        actionLabel="closet を探す"
        actionHref="/closets"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="今朝のクローゼット循環"
        description="売れる closet と安心して買える商品を一画面で見る"
        actions={
          <>
            <Button asChild className="active:scale-[0.98]">
              <Link href={`/closets/${summaryData.highlightedClosetId}`}>
                注目 closet を見る
              </Link>
            </Button>
            <Button asChild variant="outline" className="active:scale-[0.98]">
              <Link href="/trust-lane">Trust Lane を確認する</Link>
            </Button>
            <Button
              variant="secondary"
              className="active:scale-[0.98]"
              onClick={() => toast.success("表示条件を保存しました")}
            >
              表示条件を保存する
            </Button>
          </>
        }
      />

      <Card className="border-border/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(244,236,228,0.96))] hover:shadow-md transition-shadow duration-150">
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                {summaryData.hero.metricName}
              </p>
              <div className="text-5xl font-semibold tracking-tight text-foreground">
                {summaryData.hero.value}
              </div>
              <p className="flex items-center gap-2 text-sm text-emerald-700">
                <TrendingUp className="h-4 w-4" />
                {summaryData.hero.trendLabel}
              </p>
            </div>
            <Tabs value={focus} onValueChange={setFocus} className="w-full lg:max-w-xs">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="buyer">buyer</TabsTrigger>
                <TabsTrigger value="seller">seller</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <CardDescription>{summaryData.hero.description}</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryData.kpis.map((kpi) => (
          <MetricCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            trend={kpi.trend}
            icon={<BadgeCheck className="h-4 w-4 text-muted-foreground" />}
          />
        ))}
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[1.25fr_1fr_320px]">
        <Card className="min-w-0 hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>循環トレンド折れ線</CardTitle>
            <CardDescription>repeat purchase / bundle / Trust Lane の推移</CardDescription>
          </CardHeader>
          <CardContent className="h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData.series}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis />
                <RechartsTooltip />
                <Line
                  type="monotone"
                  dataKey="repeatPurchaseRate"
                  stroke="var(--color-chart-1)"
                  strokeWidth={3}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="bundleConversionRate"
                  stroke="var(--color-chart-2)"
                  strokeWidth={3}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="trustLaneAttachRate"
                  stroke="var(--color-chart-3)"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="min-w-0 hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>カテゴリ構成比</CardTitle>
            <CardDescription>Trust Lane 率を含めたカテゴリの見え方</CardDescription>
          </CardHeader>
          <CardContent className="h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trendData.categoryShare}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {trendData.categoryShare.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === "きれいめ"
                          ? "var(--color-chart-1)"
                          : entry.name === "ストリート"
                            ? "var(--color-chart-2)"
                            : "var(--color-chart-5)"
                      }
                    />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>直近アクティビティ</CardTitle>
            <CardDescription>最新 5 件の更新と次アクション</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-72 pr-3">
              <div className="space-y-4">
                {activityData.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="block rounded-2xl border border-border/70 bg-background/90 p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">{item.actorName}</p>
                        <p className="text-sm text-muted-foreground">{item.actionText}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function FeedScreen() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [priceBand, setPriceBand] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);
  const url = `/api/feed?q=${encodeURIComponent(
    deferredQuery
  )}&city=${city}&category=${category}&price_band=${priceBand}&sort_by=${sortBy}&page=${page}&per_page=10&debounce=${DEBOUNCE_MS}`;
  const feed = useApiResource<ApiListResponse<FeedCard>>(url);
  const suggestions = useApiResource<ApiSingleResponse<FeedCard[]>>(
    "/api/feed/suggestions"
  );
  const [pendingClosetId, setPendingClosetId] = useState<string | null>(null);

  async function followCloset(closetId: string) {
    setPendingClosetId(closetId);
    try {
      const response = await requestJson<
        ApiSingleResponse<{ message: string; closetId: string; status: string }>
      >(`/api/closets/${closetId}/follow`, {
        method: "POST",
        body: JSON.stringify({ action: "follow" }),
      });
      toast.success(response.data.message);
      await Promise.all([feed.reload(), suggestions.reload()]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "closet のフォローに失敗しました"
      );
    } finally {
      setPendingClosetId(null);
    }
  }

  if ((feed.isLoading && !feed.data) || (suggestions.isLoading && !suggestions.data)) {
    return <CardGridSkeleton count={9} />;
  }

  if (feed.error || suggestions.error || !feed.data || !suggestions.data) {
    return (
      <ErrorState
        message="フィードを取得できませんでした。時間をおいて再読み込みしてください。"
        onRetry={() => {
          void Promise.all([feed.reload(), suggestions.reload()]);
        }}
      />
    );
  }

  const items = feed.data.data;
  const meta = feed.data.meta;

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="いま見たい closet"
          description="あなたの好みに近い seller から新着を受け取る"
        />
        <EmptyState
          icon={Heart}
          title="フォロー中の closet がまだありません"
          description="好みに近い seller を見つけると、ここに新着とおすすめ closet が並びます。"
          actionLabel="closet を探す"
          actionHref="/closets"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="いま見たい closet"
        description="あなたの好みに近い seller から新着を受け取る"
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToolbarSearch
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          placeholder="ブランド、seller 名、商品名を検索する"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="カテゴリ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのカテゴリ</SelectItem>
              <SelectItem value="contemporary_women">きれいめ</SelectItem>
              <SelectItem value="streetwear">ストリート</SelectItem>
              <SelectItem value="bags">バッグ</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={city}
            onValueChange={(value) => {
              setCity(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="地域" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">東京と大阪</SelectItem>
              <SelectItem value="東京">東京</SelectItem>
              <SelectItem value="大阪">大阪</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={priceBand}
            onValueChange={(value) => {
              setPriceBand(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="価格帯" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての価格帯</SelectItem>
              <SelectItem value="under-15000">15,000円未満</SelectItem>
              <SelectItem value="15000-30000">15,000円〜30,000円</SelectItem>
              <SelectItem value="over-30000">30,000円超</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="active:scale-[0.98]">
                並び替え
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortBy("latest")}>
                新着順
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("rating")}>
                評価順
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("shipping")}>
                発送速度順
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <ListMeta total={meta.total} page={meta.page} perPage={meta.per_page} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <Card
                key={item.closet.id}
                className="overflow-hidden border-border/70 hover:shadow-md transition-shadow duration-150"
              >
                <CardHeader className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="text-xl">{item.closet.displayName}</CardTitle>
                      <CardDescription>
                        {item.closet.city} / {item.closet.styleAxis}
                      </CardDescription>
                    </div>
                    <StatusBadge value={TRUST_TIER_LABELS[item.closet.trustTier]} />
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.closet.heroNote}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    {item.previewListings.map((listing) => (
                      <Link
                        key={listing.id}
                        href={`/listings/${listing.id}`}
                        className="rounded-2xl border border-border/70 bg-muted/35 p-3 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-foreground">{listing.title}</p>
                            <p className="text-sm text-muted-foreground">{listing.brand}</p>
                          </div>
                          <p className="text-sm font-medium">{formatCurrency(listing.priceJpy)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 rounded-2xl bg-secondary/50 p-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">評価</p>
                      <p className="font-medium">{item.closet.ratingScore.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">発送目安</p>
                      <p className="font-medium">{item.closet.avgShippingHours}時間</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button asChild className="flex-1 active:scale-[0.98]">
                      <Link href={`/closets/${item.closet.id}`}>商品を見る</Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 active:scale-[0.98]"
                      disabled={pendingClosetId === item.closet.id || item.closet.isFollowed}
                      onClick={() => {
                        void followCloset(item.closet.id);
                      }}
                    >
                      {item.closet.isFollowed ? "フォロー済み" : "この closet をフォローする"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <PaginationBar
            page={meta.page}
            totalPages={meta.total_pages}
            onPageChange={setPage}
          />
        </div>

        <Card className="h-fit border-border/70">
          <CardHeader>
            <CardTitle>おすすめ closet</CardTitle>
            <CardDescription>seller 起点の回遊を増やす候補です</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.data.data.map((item) => (
              <Link
                key={item.closet.id}
                href={`/closets/${item.closet.id}`}
                className="block rounded-2xl border border-border/70 bg-background/90 p-4 transition-colors hover:bg-muted/50"
              >
                <p className="font-medium">{item.closet.displayName}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.closet.styleAxis} / {item.closet.city}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ClosetsScreen() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [trustTier, setTrustTier] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);
  const url = `/api/closets/search?q=${encodeURIComponent(
    deferredQuery
  )}&city=${city}&trust_tier=${trustTier}&sort_by=${sortBy}&page=${page}&per_page=10`;
  const closets = useApiResource<ApiListResponse<ClosetProfile>>(url);
  const [pendingClosetId, setPendingClosetId] = useState<string | null>(null);

  async function handleFollow(closetId: string) {
    setPendingClosetId(closetId);
    try {
      const response = await requestJson<
        ApiSingleResponse<{ message: string; closetId: string }>
      >(`/api/closets/${closetId}/follow`, {
        method: "POST",
        body: JSON.stringify({ action: "follow" }),
      });
      toast.success(response.data.message);
      await closets.reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "closet の保存に失敗しました"
      );
    } finally {
      setPendingClosetId(null);
    }
  }

  if (closets.isLoading && !closets.data) {
    return <CardGridSkeleton count={10} />;
  }

  if (closets.error || !closets.data) {
    return (
      <ErrorState
        message="closet 一覧を取得できませんでした。検索条件を見直してください。"
        onRetry={() => {
          void closets.reload();
        }}
      />
    );
  }

  const items = closets.data.data;
  const meta = closets.data.meta;

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="信頼できる closet を探す"
          description="発送速度、得意ブランド、評価密度で seller を選ぶ"
        />
        <EmptyState
          icon={Compass}
          title="条件に合う closet が見つかりません"
          description="価格帯か地域を広げると、新しい seller 候補が見つかります。"
          actionLabel="条件をリセットする"
          onAction={() => {
            setQuery("");
            setCity("all");
            setTrustTier("all");
            setSortBy("rating");
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="信頼できる closet を探す"
        description="発送速度、得意ブランド、評価密度で seller を選ぶ"
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToolbarSearch
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          placeholder="seller 名、得意ブランド、都市を検索する"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={city}
            onValueChange={(value) => {
              setCity(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="地域" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">東京と大阪</SelectItem>
              <SelectItem value="東京">東京</SelectItem>
              <SelectItem value="大阪">大阪</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={trustTier}
            onValueChange={(value) => {
              setTrustTier(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[170px]">
              <SelectValue placeholder="Trust" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての trust</SelectItem>
              <SelectItem value="gold">配送が安定</SelectItem>
              <SelectItem value="silver">状態説明が丁寧</SelectItem>
              <SelectItem value="trust_lane_ready">高額品に対応</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">並び替え</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortBy("rating")}>評価順</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("shipping")}>
                発送速度順
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("followers")}>
                フォロー増加順
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ListMeta total={meta.total} page={meta.page} perPage={meta.per_page} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <Card
            key={item.id}
            className="border-border/70 hover:shadow-md transition-shadow duration-150"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-xl">{item.displayName}</CardTitle>
                  <CardDescription>
                    {item.city} / {item.styleAxis}
                  </CardDescription>
                </div>
                <StatusBadge value={TRUST_TIER_LABELS[item.trustTier]} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-muted-foreground">{item.bio}</p>
              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-secondary/50 p-3 text-sm">
                <div>
                  <p className="text-muted-foreground">評価</p>
                  <p className="font-medium">{item.ratingScore.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">発送目安</p>
                  <p className="font-medium">{item.avgShippingHours}時間</p>
                </div>
                <div>
                  <p className="text-muted-foreground">followers</p>
                  <p className="font-medium">{formatCompactNumber(item.followerCount)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">公開中</p>
                  <p className="font-medium">{item.activeListings}件</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild className="flex-1">
                  <Link href={`/closets/${item.id}`}>closet を見る</Link>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  disabled={pendingClosetId === item.id || item.isFollowed}
                  onClick={() => {
                    void handleFollow(item.id);
                  }}
                >
                  {item.isFollowed ? "フォロー済み" : "フォローする"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <PaginationBar
        page={meta.page}
        totalPages={meta.total_pages}
        onPageChange={setPage}
      />
    </div>
  );
}

export function ClosetDetailScreen({ id }: { id: string }) {
  const closetDetail = useApiResource<
    ApiSingleResponse<{ closet: ClosetProfile; listingCount: number; trustLaneCount: number }>
  >(`/api/closets/${id}`);
  const listings = useApiResource<ApiListResponse<Listing>>(
    `/api/closets/${id}/listings?per_page=12`
  );
  const [selectedListingIds, setSelectedListingIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [followSaving, setFollowSaving] = useState(false);

  async function saveBundle() {
    setSaving(true);
    try {
      const response = await requestJson<
        ApiSingleResponse<{ bundle: BundleSession; message: string }>
      >("/api/bundles", {
        method: "POST",
        body: JSON.stringify({
          closetId: id,
          buyerDisplayName: "新宿サエ",
          listingIds: selectedListingIds,
        }),
      });
      toast.success(response.data.message);
      setSelectedListingIds([]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "まとめ買い候補の保存に失敗しました"
      );
    } finally {
      setSaving(false);
    }
  }

  async function followCloset() {
    setFollowSaving(true);
    try {
      const response = await requestJson<ApiSingleResponse<{ message: string }>>(
        `/api/closets/${id}/follow`,
        {
          method: "POST",
          body: JSON.stringify({ action: "follow" }),
        }
      );
      toast.success(response.data.message);
      await closetDetail.reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "closet のフォローに失敗しました"
      );
    } finally {
      setFollowSaving(false);
    }
  }

  if ((closetDetail.isLoading && !closetDetail.data) || (listings.isLoading && !listings.data)) {
    return <CardGridSkeleton count={6} />;
  }

  if (closetDetail.error || listings.error || !closetDetail.data || !listings.data) {
    return (
      <ErrorState
        message="closet 情報を取得できませんでした。時間をおいて再読み込みしてください。"
        onRetry={() => {
          void Promise.all([closetDetail.reload(), listings.reload()]);
        }}
      />
    );
  }

  const closet = closetDetail.data.data.closet;
  const closetListings = listings.data.data;

  if (closetListings.length === 0) {
    return (
      <EmptyState
        icon={Boxes}
        title="この closet には公開中の商品がありません"
        description="近い seller の closet を見ながら、公開待ちの商品が追加されるのを待てます。"
        actionLabel="近い closet を見る"
        actionHref="/closets"
      />
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/feed">発見フィード</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/closets">クローゼット</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{closet.displayName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        title="closet の世界観を見る"
        description="得意ブランド、発送品質、最近売れた組み合わせを確認する"
        actions={
          <>
            <Button
              variant="outline"
              disabled={followSaving || closet.isFollowed}
              onClick={() => {
                void followCloset();
              }}
            >
              {closet.isFollowed ? "フォロー済み" : "この closet をフォローする"}
            </Button>
            <Button
              disabled={selectedListingIds.length === 0 || saving}
              onClick={() => {
                void saveBundle();
              }}
            >
              まとめ買い候補に入れる
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.05fr_1fr_320px]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-2xl">{closet.displayName}</CardTitle>
                <CardDescription>
                  {closet.city} / {closet.styleAxis}
                </CardDescription>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <StatusBadge value={TRUST_TIER_LABELS[closet.trustTier]} />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  発送速度、状態説明、付属品情報から trust を整理しています。
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{closet.heroNote}</p>
            <Separator />
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">評価</p>
                <p className="font-medium">{closet.ratingScore.toFixed(2)}</p>
              </div>
              <div className="rounded-2xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">発送目安</p>
                <p className="font-medium">{closet.avgShippingHours}時間</p>
              </div>
              <div className="rounded-2xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">bundle 相性</p>
                <p className="font-medium">{closet.bundleMatchRate}%</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
          {closetListings.map((listing) => {
            const isSelected = selectedListingIds.includes(listing.id);
            return (
              <Card
                key={listing.id}
                className="hover:shadow-md transition-shadow duration-150"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{listing.title}</CardTitle>
                      <CardDescription>{listing.brand}</CardDescription>
                    </div>
                    {listing.trustLaneRequired ? (
                      <StatusBadge value="Trust Lane" />
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {listing.description}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span>{formatCurrency(listing.priceJpy)}</span>
                    <span className="text-muted-foreground">{listing.shippingDays}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button asChild variant="outline" className="flex-1">
                      <Link href={`/listings/${listing.id}`}>商品詳細を開く</Link>
                    </Button>
                    <Button
                      className="flex-1"
                      variant={isSelected ? "secondary" : "default"}
                      onClick={() => {
                        setSelectedListingIds((current) =>
                          current.includes(listing.id)
                            ? current.filter((item) => item !== listing.id)
                            : [...current, listing.id]
                        );
                      }}
                    >
                      {isSelected ? "候補から外す" : "候補に入れる"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="h-fit hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>bundle 候補</CardTitle>
            <CardDescription>同じ closet でまとめ買いしやすい商品を集めます</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedListingIds.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                商品を選ぶと、ここに候補と割引イメージが表示されます。
              </p>
            ) : (
              <>
                {closetListings
                  .filter((listing) => selectedListingIds.includes(listing.id))
                  .map((listing) => (
                    <div
                      key={listing.id}
                      className="rounded-2xl border border-border/70 bg-secondary/50 p-3 text-sm"
                    >
                      <p className="font-medium">{listing.title}</p>
                      <p className="text-muted-foreground">{formatCurrency(listing.priceJpy)}</p>
                    </div>
                  ))}
                <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
                  2点以上で匿名配送の割引を適用できます。高額品を含む場合は Trust Lane の完了後に発送されます。
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ListingDetailScreen({ id }: { id: string }) {
  const detail = useApiResource<
    ApiSingleResponse<{
      listing: Listing;
      closet: ClosetProfile | null;
      trustLaneCase: TrustLaneCase | null;
      relatedListings: Listing[];
    }>
  >(`/api/listings/${id}`);
  const [offerAmount, setOfferAmount] = useState("12000");
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  async function submitOffer() {
    setSubmittingOffer(true);
    try {
      const response = await requestJson<ApiSingleResponse<{ message: string }>>(
        `/api/listings/${id}/offers`,
        {
          method: "POST",
          body: JSON.stringify({
            buyerDisplayName: "新宿サエ",
            amountJpy: Number(offerAmount),
          }),
        }
      );
      toast.success(response.data.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "offer の送信に失敗しました"
      );
    } finally {
      setSubmittingOffer(false);
    }
  }

  async function startCheckout() {
    setCheckingOut(true);
    try {
      const response = await requestJson<ApiSingleResponse<{ redirectTo: string; message: string }>>(
        "/api/checkout/start",
        {
          method: "POST",
          body: JSON.stringify({
            listingId: id,
            deliveryPrefecture: "東京都",
            paymentMethod: "カード",
          }),
        }
      );
      toast.success(response.data.message);
      window.location.assign(response.data.redirectTo);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "購入手続きの開始に失敗しました"
      );
    } finally {
      setCheckingOut(false);
    }
  }

  if (detail.isLoading && !detail.data) {
    return <CardGridSkeleton count={4} />;
  }

  if (detail.error || !detail.data) {
    return (
      <ErrorState
        message="商品詳細を取得できませんでした。時間をおいて再読み込みしてください。"
        onRetry={() => {
          void detail.reload();
        }}
      />
    );
  }

  const { listing, closet, trustLaneCase, relatedListings } = detail.data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="商品を安心して決める"
        description="価格の前に状態と trust を確認する"
        actions={
          <>
            <Button disabled={checkingOut} onClick={() => void startCheckout()}>
              {checkingOut ? "購入手続きを開始しています" : "購入手続きへ進む"}
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">offer を送る</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>offer を送る</DialogTitle>
                  <DialogDescription>
                    seller に届く価格提案を登録します。送信後に取引一覧へ反映されます。
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <Input
                    value={offerAmount}
                    onChange={(event) => setOfferAmount(event.target.value)}
                  />
                  <Button
                    className="w-full"
                    disabled={submittingOffer}
                    onClick={() => void submitOffer()}
                  >
                    {submittingOffer ? "送信しています" : "offer を送信する"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-2xl">{listing.title}</CardTitle>
                <CardDescription>
                  {listing.brand} / {listing.size}
                </CardDescription>
              </div>
              <StatusBadge value={listing.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-3xl bg-[linear-gradient(135deg,rgba(244,236,228,0.75),rgba(231,225,219,0.95))] p-6">
              <div className="flex min-h-[280px] items-end justify-between rounded-2xl border border-white/60 bg-white/70 p-6">
                <div>
                  <p className="text-sm text-muted-foreground">写真トーン</p>
                  <p className="mt-2 text-lg font-medium text-foreground">{listing.imageTone}</p>
                </div>
                <p className="text-3xl font-semibold">{formatCurrency(listing.priceJpy)}</p>
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Trust と配送</AlertTitle>
              <AlertDescription>
                {listing.trustLaneRequired
                  ? "この商品は高額帯のため、Trust Lane の資料確認後に匿名配送へ進みます。"
                  : "通常商品として匿名配送で進められます。発送目安は seller の過去実績を反映しています。"}
              </AlertDescription>
            </Alert>

            <Accordion type="single" collapsible>
              <AccordionItem value="condition">
                <AccordionTrigger>状態説明を読む</AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm leading-6 text-muted-foreground">
                  <p>{listing.description}</p>
                  <p>発送目安: {listing.shippingDays}</p>
                  <p>保存数: {listing.saves}件 / いいね: {listing.likes}件</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <CardTitle>seller trust</CardTitle>
              <CardDescription>
                {closet ? `${closet.displayName} / ${closet.city}` : "seller 情報"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {closet ? (
                <>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={TRUST_TIER_LABELS[closet.trustTier]} />
                    <span className="text-sm text-muted-foreground">
                      評価 {closet.ratingScore.toFixed(2)} / 発送 {closet.avgShippingHours}時間
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{closet.heroNote}</p>
                </>
              ) : null}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    Trust Lane 詳細を見る
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Trust Lane の確認内容</DialogTitle>
                    <DialogDescription>
                      高額品は資料点数、期限、審査コメントを確認してから発送します。
                    </DialogDescription>
                  </DialogHeader>
                  {trustLaneCase ? (
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span>状態</span>
                        <StatusBadge value={trustLaneCase.status} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>期限</span>
                        <span>{formatDateTime(trustLaneCase.dueAt)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>提出資料</span>
                        <span>{trustLaneCase.documentCount}点</span>
                      </div>
                      <p className="rounded-2xl bg-secondary/50 p-3 text-muted-foreground">
                        {trustLaneCase.reviewerNote}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">通常商品のため追加審査はありません。</p>
                  )}
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <CardTitle>同じ closet の候補</CardTitle>
              <CardDescription>seller の文脈を保ったまま比べられます</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedListings.map((item) => (
                <Link
                  key={item.id}
                  href={`/listings/${item.id}`}
                  className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/90 p-3 transition-colors hover:bg-muted/50"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.brand}</p>
                  </div>
                  <span className="text-sm">{formatCurrency(item.priceJpy)}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function SellScreen() {
  const closets = useApiResource<ApiListResponse<ClosetProfile>>(
    "/api/closets?per_page=20"
  );
  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema) as Resolver<ListingFormValues>,
    mode: "onChange",
    defaultValues: {
      closetId: "",
      title: "",
      category: "contemporary_women",
      brand: "",
      conditionGrade: "A",
      priceJpy: 12000,
      description: "",
      size: "",
      shippingDays: "24時間以内",
      imageTone: "やわらかい自然光",
    },
  });
  const [precheckMessage, setPrecheckMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const closetOptions = closets.data?.data ?? [];

  async function runPrecheck() {
    const values = form.getValues();

    if (!values.brand || !values.category || !values.priceJpy) {
      return;
    }

    try {
      const response = await requestJson<
        ApiSingleResponse<{ required: boolean; reason: string }>
      >("/api/trust-lane/precheck", {
        method: "POST",
        body: JSON.stringify({
          brand: values.brand,
          category: values.category,
          priceJpy: values.priceJpy,
          conditionGrade: values.conditionGrade,
        }),
      });
      setPrecheckMessage(response.data.reason);
    } catch {
      setPrecheckMessage("Trust Lane の事前判定に失敗しました。");
    }
  }

  async function handleSubmit(values: ListingFormValues) {
    setIsSubmitting(true);
    try {
      const response = await requestJson<
        ApiSingleResponse<{ listing: Listing; message: string }>
      >("/api/listings", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success(response.data.message);
      form.reset({
        ...values,
        title: "",
        description: "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "出品の作成に失敗しました"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (closets.isLoading && !closets.data) {
    return <FormSkeleton />;
  }

  if (closets.error || !closets.data) {
    return (
      <ErrorState
        message="出品フォームを読み込めませんでした。入力内容を確認してください。"
        onRetry={() => {
          void closets.reload();
        }}
      />
    );
  }

  if (closetOptions.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="最初のテンプレートを作りましょう"
        description="まず seller の closet を準備すると、新しい出品を追加できます。"
        actionLabel="closet を探す"
        actionHref="/closets"
      />
    );
  }

  const values = form.watch();

  return (
    <div className="space-y-6">
      <PageHeader
        title="closet に新しい一着を追加する"
        description="高額品は Trust Lane の事前判定を確認しながら、seller の説明負荷を減らします。"
      />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_360px]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardContent className="p-6">
            <Form {...form}>
              <form
                className="space-y-5"
                onSubmit={form.handleSubmit((submittedValues) => {
                  void handleSubmit(submittedValues);
                })}
              >
                <FormField
                  control={form.control}
                  name="closetId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>対象 closet</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="closet を選択する" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {closetOptions.map((closet) => (
                            <SelectItem key={closet.id} value={closet.id}>
                              {closet.displayName} / {closet.city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>商品名</FormLabel>
                        <FormControl>
                          <Input placeholder="例: 黒金チェーンバッグ" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ブランド</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="例: 阪急クラフト"
                            {...field}
                            onBlur={async (event) => {
                              field.onBlur();
                              field.onChange(event.target.value);
                              await runPrecheck();
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>カテゴリ</FormLabel>
                        <Select
                          onValueChange={async (value) => {
                            field.onChange(value);
                            await runPrecheck();
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="contemporary_women">きれいめ</SelectItem>
                            <SelectItem value="streetwear">ストリート</SelectItem>
                            <SelectItem value="bags">バッグ</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="conditionGrade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>状態</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priceJpy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>価格</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onBlur={async (event) => {
                              field.onChange(Number(event.target.value));
                              await runPrecheck();
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>サイズ</FormLabel>
                        <FormControl>
                          <Input placeholder="例: M" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>発送目安</FormLabel>
                        <FormControl>
                          <Input placeholder="例: 24時間以内" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>説明文</FormLabel>
                      <FormControl>
                        <Textarea
                          className="min-h-36"
                          placeholder="状態、付属品、着用感、保管方法を具体的に書く"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imageTone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>写真トーン</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 自然光で影を浅くした撮影" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {precheckMessage ? (
                  <Alert>
                    <BellDot className="h-4 w-4" />
                    <AlertTitle>Trust Lane 事前判定</AlertTitle>
                    <AlertDescription>{precheckMessage}</AlertDescription>
                  </Alert>
                ) : null}
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "公開しています" : "公開する"}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="outline">
                        入力内容を初期化する
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>本当に削除しますか？</AlertDialogTitle>
                        <AlertDialogDescription>
                          この操作は取り消せません。現在の入力内容を破棄します。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>キャンセル</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            form.reset();
                          }}
                        >
                          初期化する
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="h-fit hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>公開プレビュー</CardTitle>
            <CardDescription>実際の feed で見える情報を先に確認できます</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-3xl bg-[linear-gradient(135deg,rgba(244,236,228,0.7),rgba(231,225,219,0.92))] p-5">
              <p className="text-sm text-muted-foreground">商品名</p>
              <p className="mt-2 text-xl font-semibold">
                {values.title || "商品名を入力するとここに表示されます"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">価格</p>
                <p className="font-medium">{formatCurrency(Number(values.priceJpy || 0))}</p>
              </div>
              <div className="rounded-2xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">状態</p>
                <p className="font-medium">{values.conditionGrade}</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              {values.description || "説明文を入力すると buyer に見える文章量を確認できます。"}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function OrdersScreen() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);
  const orders = useApiResource<ApiListResponse<OrderCase>>(
    `/api/orders?q=${encodeURIComponent(
      deferredQuery
    )}&status=${status}&sort_by=${sortBy}&page=${page}&per_page=10`
  );

  async function updateOrder(
    orderId: string,
    type: "shipping" | "review",
    value: string
  ) {
    try {
      const response = await requestJson<ApiSingleResponse<OrderCase & { message: string }>>(
        `/api/orders/${orderId}/${type}`,
        {
          method: "PATCH",
          body: JSON.stringify(
            type === "shipping"
              ? { shippingStatus: value }
              : { reviewStatus: value }
          ),
        }
      );
      toast.success(response.data.message);
      await orders.reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "取引更新に失敗しました"
      );
    }
  }

  if (orders.isLoading && !orders.data) {
    return <TableSkeleton />;
  }

  if (orders.error || !orders.data) {
    return (
      <ErrorState
        message="取引一覧を取得できませんでした。時間をおいて再読み込みしてください。"
        onRetry={() => {
          void orders.reload();
        }}
      />
    );
  }

  const items = orders.data.data;
  const meta = orders.data.meta;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="まだ取引データがありません"
        description="購入や発送が始まると、ここに支払・発送・評価の現在地が並びます。"
        actionLabel="商品を探す"
        actionHref="/feed"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="取引を止めずに進める"
        description="発送、受取、評価の現在地を同じ画面で追いかけます。"
      />
      <Alert>
        <CalendarClock className="h-4 w-4" />
        <AlertTitle>今日の注意</AlertTitle>
        <AlertDescription>
          24時間以内に発送期限を迎える案件が {items.filter((item) => item.shippingStatus === "preparing").length} 件あります。
        </AlertDescription>
      </Alert>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToolbarSearch
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          placeholder="商品名、相手名、注文番号を検索する"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[170px]">
              <SelectValue placeholder="状態" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての状態</SelectItem>
              <SelectItem value="preparing">発送準備</SelectItem>
              <SelectItem value="shipped">発送済み</SelectItem>
              <SelectItem value="waiting">評価待ち</SelectItem>
              <SelectItem value="ready">受取確認</SelectItem>
              <SelectItem value="issue">要対応</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">並び替え</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortBy("updatedAt")}>
                更新日順
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("deadlineAt")}>
                発送期限順
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ListMeta total={meta.total} page={meta.page} perPage={meta.per_page} />
      <div className="overflow-x-auto rounded-3xl border border-border/70 bg-background">
        <Table className="min-w-[960px]">
          <TableHeader>
            <TableRow>
              <TableHead>案件番号</TableHead>
              <TableHead>商品 / 相手</TableHead>
              <TableHead>発送状況</TableHead>
              <TableHead>Trust</TableHead>
              <TableHead>期限</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/50">
                <TableCell className="font-medium">{item.code}</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <p>{item.primaryListingTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.buyerDisplayName} / {item.sellerDisplayName}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge value={item.shippingStatus} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {item.trustLaneStatus}
                </TableCell>
                <TableCell>{formatDateTime(item.deadlineAt)}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="active:scale-[0.98]"
                      onClick={() => {
                        void updateOrder(item.id, "shipping", "shipped");
                      }}
                    >
                      発送済みにする
                    </Button>
                    <Button
                      size="sm"
                      className="active:scale-[0.98]"
                      onClick={() => {
                        void updateOrder(item.id, "review", "ready");
                      }}
                    >
                      評価待ちにする
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <PaginationBar
        page={meta.page}
        totalPages={meta.total_pages}
        onPageChange={setPage}
      />
    </div>
  );
}

export function TrustLaneScreen() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [page, setPage] = useState(1);
  const cases = useApiResource<ApiListResponse<TrustLaneCase>>(
    `/api/trust-lane/cases?q=${encodeURIComponent(
      useDeferredValue(query)
    )}&status=${status}&priority=${priority}&page=${page}&per_page=10`
  );
  const [documentTarget, setDocumentTarget] = useState<TrustLaneCase | null>(null);
  const documentForm = useForm<TrustLaneDocumentFormValues>({
    resolver: zodResolver(trustLaneDocumentSchema),
    mode: "onChange",
    defaultValues: {
      documentType: "付属品写真",
      submittedBy: "心斎橋マイ",
      note: "",
    },
  });

  async function submitDocument(values: TrustLaneDocumentFormValues) {
    if (!documentTarget) {
      return;
    }

    try {
      const response = await requestJson<ApiSingleResponse<{ message: string }>>(
        `/api/trust-lane/cases/${documentTarget.id}/documents`,
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      );
      toast.success(response.data.message);
      setDocumentTarget(null);
      documentForm.reset();
      await cases.reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "資料提出に失敗しました"
      );
    }
  }

  async function updateStatus(caseId: string, nextStatus: TrustLaneCase["status"], reviewerNote: string) {
    try {
      const response = await requestJson<ApiSingleResponse<TrustLaneCase & { message: string }>>(
        `/api/trust-lane/cases/${caseId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus, reviewerNote }),
        }
      );
      toast.success(response.data.message);
      await cases.reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "審査更新に失敗しました"
      );
    }
  }

  if (cases.isLoading && !cases.data) {
    return <TableSkeleton />;
  }

  if (cases.error || !cases.data) {
    return (
      <ErrorState
        message="審査情報を再取得できませんでした。"
        onRetry={() => {
          void cases.reload();
        }}
      />
    );
  }

  const items = cases.data.data;
  const meta = cases.data.meta;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="対象商品を選ぶとここに表示されます"
        description="高額品や確認が必要な商品は Trust Lane に入り、期限と資料点数を追跡できます。"
        actionLabel="商品を探す"
        actionHref="/feed"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="高額品の信頼を可視化する"
        description="高額品だけに審査を載せ、通常商品には重い導線を混ぜません。"
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToolbarSearch
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          placeholder="案件番号、brand、seller 名を検索する"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="審査状態" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての状態</SelectItem>
              <SelectItem value="受付">受付</SelectItem>
              <SelectItem value="資料待ち">資料待ち</SelectItem>
              <SelectItem value="審査中">審査中</SelectItem>
              <SelectItem value="承認">承認</SelectItem>
              <SelectItem value="追加確認">追加確認</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={priority}
            onValueChange={(value) => {
              setPriority(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="優先度" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての優先度</SelectItem>
              <SelectItem value="高">高</SelectItem>
              <SelectItem value="中">中</SelectItem>
              <SelectItem value="通常">通常</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <ListMeta total={meta.total} page={meta.page} perPage={meta.per_page} />
      <div className="overflow-x-auto rounded-3xl border border-border/70 bg-background">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow>
              <TableHead>案件番号</TableHead>
              <TableHead>brand / seller</TableHead>
              <TableHead>状態</TableHead>
              <TableHead>進捗</TableHead>
              <TableHead>期限</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/50">
                <TableCell className="font-medium">{item.code}</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <p>{item.brand}</p>
                    <p className="text-sm text-muted-foreground">{item.sellerDisplayName}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge value={item.status} />
                </TableCell>
                <TableCell className="w-[220px]">
                  <div className="space-y-2">
                    <Progress value={item.progress} />
                    <p className="text-xs text-muted-foreground">
                      資料 {item.documentCount}点 / {item.stage}
                    </p>
                  </div>
                </TableCell>
                <TableCell>{formatDateTime(item.dueAt)}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setDocumentTarget(item);
                      }}
                    >
                      資料を追加
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        void updateStatus(item.id, "承認", "資料確認が完了しました");
                      }}
                    >
                      承認する
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <PaginationBar
        page={meta.page}
        totalPages={meta.total_pages}
        onPageChange={setPage}
      />

      <Dialog
        open={Boolean(documentTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDocumentTarget(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>追加資料を提出する</DialogTitle>
            <DialogDescription>
              資料を増やすと審査の停滞を減らせます。提出内容は直後に案件へ反映します。
            </DialogDescription>
          </DialogHeader>
          <Form {...documentForm}>
            <form
              className="space-y-4"
              onSubmit={documentForm.handleSubmit((values) => {
                void submitDocument(values);
              })}
            >
              <FormField
                control={documentForm.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>資料種別</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={documentForm.control}
                name="submittedBy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>提出者</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={documentForm.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>補足</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="min-h-28" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">資料を提出する</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SettingsScreen() {
  const settings = useApiResource<ApiSingleResponse<UserSettings>>("/api/settings");
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema) as Resolver<SettingsFormValues>,
    mode: "onChange",
    defaultValues: {
      notificationTiming: "即時",
      shippingDefault: "匿名配送",
      responseSlaHours: 24,
      vacationMode: false,
      trustLaneAutoNotify: true,
      preferredRegion: "東京と大阪",
    },
  });

  useEffect(() => {
    if (settings.data) {
      form.reset(settings.data.data);
    }
  }, [settings.data, form]);

  async function handleSubmit(values: SettingsFormValues) {
    try {
      const response = await requestJson<
        ApiSingleResponse<{ settings: UserSettings; message: string }>
      >("/api/settings", {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "設定保存に失敗しました");
    }
  }

  if (settings.isLoading && !settings.data) {
    return <FormSkeleton />;
  }

  if (settings.error || !settings.data) {
    return (
      <ErrorState
        message="設定内容を読み込めませんでした。"
        onRetry={() => {
          void settings.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="設定"
        description="通知と配送既定値を管理する"
      />
      <Card className="max-w-3xl hover:shadow-md transition-shadow duration-150">
        <CardContent className="p-6">
          <Form {...form}>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit((values) => {
                void handleSubmit(values);
              })}
            >
              <FormField
                control={form.control}
                name="notificationTiming"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>通知タイミング</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="即時">即時</SelectItem>
                        <SelectItem value="1時間ごと">1時間ごと</SelectItem>
                        <SelectItem value="朝夕まとめ">朝夕まとめ</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingDefault"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>既定の配送方法</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="匿名配送">匿名配送</SelectItem>
                        <SelectItem value="コンパクト便">コンパクト便</SelectItem>
                        <SelectItem value="宅配便">宅配便</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="responseSlaHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>返信 SLA（時間）</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="vacationMode"
                  render={({ field }) => (
                    <FormItem className="rounded-2xl border border-border/70 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <FormLabel>休止モード</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            出荷遅延が見込まれる期間だけ停止します。
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="trustLaneAutoNotify"
                  render={({ field }) => (
                    <FormItem className="rounded-2xl border border-border/70 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <FormLabel>Trust Lane 自動通知</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            資料待ちと追加確認を自動で通知します。
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="preferredRegion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>優先エリア</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="東京">東京</SelectItem>
                        <SelectItem value="大阪">大阪</SelectItem>
                        <SelectItem value="東京と大阪">東京と大阪</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">設定を保存する</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

export function AccountScreen() {
  const profile = useApiResource<ApiSingleResponse<UserProfile>>("/api/account/profile");
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema) as Resolver<ProfileFormValues>,
    mode: "onChange",
    defaultValues: {
      displayName: "",
      bio: "",
      city: "東京",
      prefecture: "",
      postalCode: "150-0001",
      addressLine1: "",
      instagram: "",
      specialties: "",
    },
  });

  useEffect(() => {
    if (profile.data) {
      form.reset(profile.data.data);
    }
  }, [profile.data, form]);

  async function handleSubmit(values: ProfileFormValues) {
    try {
      const response = await requestJson<
        ApiSingleResponse<{ profile: UserProfile; message: string }>
      >("/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      toast.success(response.data.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "プロフィール更新に失敗しました"
      );
    }
  }

  if (profile.isLoading && !profile.data) {
    return <FormSkeleton />;
  }

  if (profile.error || !profile.data) {
    return (
      <ErrorState
        message="プロフィールを読み込めませんでした。"
        onRetry={() => {
          void profile.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="プロフィール"
        description="seller identity と住所情報を整える"
      />
      <Card className="max-w-3xl hover:shadow-md transition-shadow duration-150">
        <CardContent className="p-6">
          <Form {...form}>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit((values) => {
                void handleSubmit(values);
              })}
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>表示名</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="instagram"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instagram</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>紹介文</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-32" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-5 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>活動都市</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="東京">東京</SelectItem>
                          <SelectItem value="大阪">大阪</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="prefecture"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>都道府県</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="postalCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>郵便番号</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="addressLine1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>住所</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="specialties"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>得意カテゴリ</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">プロフィールを更新する</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
