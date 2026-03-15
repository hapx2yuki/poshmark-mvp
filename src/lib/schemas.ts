import { z } from "zod";

export const followClosetSchema = z.object({
  action: z.literal("follow"),
});

export const closetUpsertSchema = z.object({
  displayName: z.string().min(1, "closet 名を入力してください"),
  city: z.enum(["東京", "大阪"]),
  styleAxis: z.string().min(1, "得意スタイルを入力してください"),
  bio: z.string().min(10, "紹介文は10文字以上で入力してください"),
});

export const bundleSchema = z.object({
  closetId: z.string().min(1, "closet を選択してください"),
  buyerDisplayName: z.string().min(1, "購入者名を入力してください"),
  listingIds: z
    .array(z.string().min(1))
    .min(1, "少なくとも1点は選択してください"),
});

export const offerSchema = z.object({
  buyerDisplayName: z.string().min(1, "購入者名を入力してください"),
  amountJpy: z.coerce
    .number()
    .int("金額は整数で入力してください")
    .min(1000, "オファー金額は1,000円以上で入力してください"),
});

export const checkoutSchema = z.object({
  listingId: z.string().min(1, "商品IDが不正です"),
  deliveryPrefecture: z.string().min(1, "配送先を選択してください"),
  paymentMethod: z.enum(["カード", "あと払い", "ポイント利用"]),
});

export const listingSchema = z.object({
  closetId: z.string().min(1, "closet を選択してください"),
  title: z.string().min(2, "商品名は2文字以上で入力してください"),
  category: z.enum(["contemporary_women", "streetwear", "bags"]),
  brand: z.string().min(1, "ブランド名を入力してください"),
  conditionGrade: z.enum(["A", "B", "C"]),
  priceJpy: z.coerce
    .number()
    .int("価格は整数で入力してください")
    .min(3000, "価格は3,000円以上で入力してください"),
  description: z.string().min(30, "説明は30文字以上で入力してください"),
  size: z.string().min(1, "サイズを入力してください"),
  shippingDays: z.string().min(1, "発送目安を入力してください"),
  imageTone: z.string().min(1, "写真のトーンを入力してください"),
});

export const trustLanePrecheckSchema = z.object({
  brand: z.string().min(1, "ブランド名を入力してください"),
  category: z.enum(["contemporary_women", "streetwear", "bags"]),
  priceJpy: z.coerce.number().int().min(3000),
  conditionGrade: z.enum(["A", "B", "C"]),
});

export const orderCreateSchema = z.object({
  bundleId: z.string().min(1, "bundle を指定してください"),
  buyerDisplayName: z.string().min(1, "購入者名を入力してください"),
  prefecture: z.string().min(1, "配送先都道府県を入力してください"),
});

export const orderUpdateSchema = z.object({
  shippingStatus: z
    .enum(["preparing", "shipped", "delivered", "issue"])
    .optional(),
  reviewStatus: z.enum(["waiting", "ready", "done"]).optional(),
});

export const trustLaneCaseCreateSchema = z.object({
  listingId: z.string().min(1, "商品IDを指定してください"),
  closetId: z.string().min(1, "closet IDを指定してください"),
  sellerDisplayName: z.string().min(1, "seller 名を入力してください"),
  brand: z.string().min(1, "ブランド名を入力してください"),
  priceJpy: z.coerce.number().int().min(3000),
});

export const trustLaneDocumentSchema = z.object({
  documentType: z.string().min(1, "資料種別を選択してください"),
  submittedBy: z.string().min(1, "提出者名を入力してください"),
  note: z.string().min(10, "補足は10文字以上で入力してください"),
});

export const trustLaneStatusSchema = z.object({
  status: z.enum(["受付", "資料待ち", "審査中", "承認", "追加確認"]),
  reviewerNote: z.string().min(5, "審査コメントは5文字以上で入力してください"),
});

export const settingsSchema = z.object({
  notificationTiming: z.enum(["即時", "1時間ごと", "朝夕まとめ"]),
  shippingDefault: z.enum(["匿名配送", "コンパクト便", "宅配便"]),
  responseSlaHours: z.coerce
    .number()
    .int()
    .min(6, "SLA は6時間以上で設定してください")
    .max(72, "SLA は72時間以内で設定してください"),
  vacationMode: z.boolean(),
  trustLaneAutoNotify: z.boolean(),
  preferredRegion: z.enum(["東京", "大阪", "東京と大阪"]),
});

export const profileSchema = z.object({
  displayName: z.string().min(1, "表示名を入力してください"),
  bio: z.string().min(20, "プロフィール文は20文字以上で入力してください"),
  city: z.enum(["東京", "大阪"]),
  prefecture: z.string().min(1, "都道府県を入力してください"),
  postalCode: z
    .string()
    .regex(/^\d{3}-\d{4}$/, "郵便番号は 000-0000 形式で入力してください"),
  addressLine1: z.string().min(5, "住所は5文字以上で入力してください"),
  instagram: z.string().min(2, "Instagram 名を入力してください"),
  specialties: z.string().min(5, "得意カテゴリを入力してください"),
});
