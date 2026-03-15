export type SortOrder = "asc" | "desc";

export interface ApiMeta {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ApiMeta;
}

export interface ApiSingleResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export interface ClosetProfile {
  id: string;
  code: string;
  displayName: string;
  city: "東京" | "大阪";
  styleAxis: string;
  bio: string;
  trustTier: "gold" | "silver" | "trust_lane_ready";
  ratingScore: number;
  avgShippingHours: number;
  followerCount: number;
  activeListings: number;
  bundleMatchRate: number;
  responseRate: number;
  heroNote: string;
  createdAt: string;
  updatedAt: string;
  isFollowed?: boolean;
}

export interface Listing {
  id: string;
  code: string;
  closetId: string;
  title: string;
  category: "contemporary_women" | "streetwear" | "bags";
  brand: string;
  conditionGrade: "A" | "B" | "C";
  priceJpy: number;
  trustLaneRequired: boolean;
  description: string;
  size: string;
  status: "公開中" | "下書き" | "審査中" | "売切れ";
  shippingDays: string;
  likes: number;
  saves: number;
  imageTone: string;
  createdAt: string;
  updatedAt: string;
}

export interface BundleSession {
  id: string;
  code: string;
  buyerDisplayName: string;
  closetId: string;
  listingIds: string[];
  itemCount: number;
  subtotalJpy: number;
  shippingDiscountJpy: number;
  status: "draft" | "shared" | "accepted" | "expired";
  createdAt: string;
  updatedAt: string;
}

export interface OrderCase {
  id: string;
  code: string;
  bundleId: string;
  primaryListingTitle: string;
  paymentStatus: "paid" | "pending" | "refunded";
  shippingStatus: "preparing" | "shipped" | "delivered" | "issue";
  trustLaneStatus: "none" | "screening" | "approved" | "attention";
  reviewStatus: "waiting" | "ready" | "done";
  buyerDisplayName: string;
  sellerDisplayName: string;
  totalJpy: number;
  prefecture: string;
  deadlineAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrustLaneCase {
  id: string;
  code: string;
  listingId: string;
  closetId: string;
  sellerDisplayName: string;
  brand: string;
  status: "受付" | "資料待ち" | "審査中" | "承認" | "追加確認";
  stage: "初期確認" | "真贋確認" | "配送前確認";
  priority: "高" | "中" | "通常";
  priceJpy: number;
  progress: number;
  documentCount: number;
  submittedAt: string;
  dueAt: string;
  reviewerNote: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  actorName: string;
  actionText: string;
  href: string;
  createdAt: string;
}

export interface TrendPoint {
  label: string;
  repeatPurchaseRate: number;
  bundleConversionRate: number;
  trustLaneAttachRate: number;
}

export interface CategorySharePoint {
  name: string;
  value: number;
  trustRate: number;
}

export interface DashboardSummary {
  hero: {
    metricName: string;
    value: string;
    trendLabel: string;
    description: string;
  };
  kpis: Array<{
    id: string;
    label: string;
    value: string;
    trend: string;
  }>;
  trustQueueCount: number;
  highlightedClosetId: string;
}

export interface FeedCard {
  closet: ClosetProfile;
  previewListings: Listing[];
  trustLaneCount: number;
}

export interface UserSettings {
  notificationTiming: "即時" | "1時間ごと" | "朝夕まとめ";
  shippingDefault: "匿名配送" | "コンパクト便" | "宅配便";
  responseSlaHours: number;
  vacationMode: boolean;
  trustLaneAutoNotify: boolean;
  preferredRegion: "東京" | "大阪" | "東京と大阪";
}

export interface UserProfile {
  displayName: string;
  bio: string;
  city: "東京" | "大阪";
  prefecture: string;
  postalCode: string;
  addressLine1: string;
  instagram: string;
  specialties: string;
}

export interface DemoState {
  followedClosetIds: string[];
  createdListings: Listing[];
  listingUpdates: Record<string, Partial<Listing>>;
  deletedListingIds: string[];
  deletedClosetIds: string[];
  bundleAdditions: BundleSession[];
  orderUpdates: Record<string, Partial<OrderCase>>;
  trustCaseUpdates: Record<string, Partial<TrustLaneCase>>;
  documentAdditions: Record<string, number>;
  settings: UserSettings | null;
  profile: UserProfile | null;
}
