import { CATEGORY_LABELS } from "@/lib/constants";
import type {
  ActivityItem,
  BundleSession,
  CategorySharePoint,
  ClosetProfile,
  DashboardSummary,
  DemoState,
  FeedCard,
  Listing,
  OrderCase,
  TrendPoint,
  TrustLaneCase,
  UserProfile,
  UserSettings,
} from "@/lib/types";

const closetProfiles: ClosetProfile[] = [
  {
    id: "closet-cp-01",
    code: "CP-01",
    displayName: "青山ミオ",
    city: "東京",
    styleAxis: "ミニマル通勤",
    bio: "色数を絞った通勤服を丁寧に回しています。状態説明は毎回二文以上で残しています。",
    trustTier: "gold",
    ratingScore: 4.92,
    avgShippingHours: 18,
    followerCount: 1280,
    activeListings: 18,
    bundleMatchRate: 14,
    responseRate: 97,
    heroNote: "墨色とオフホワイトを軸に、オフィスでも休日でも着やすい closet です。",
    createdAt: "2026-01-05T09:10:00+09:00",
    updatedAt: "2026-03-11T08:40:00+09:00",
  },
  {
    id: "closet-cp-02",
    code: "CP-02",
    displayName: "中目シオリ",
    city: "東京",
    styleAxis: "ストリート古着",
    bio: "一点ずつ状態を書き切る streetwear closet です。色落ちや縫製の補修箇所も正面から説明します。",
    trustTier: "gold",
    ratingScore: 4.88,
    avgShippingHours: 14,
    followerCount: 1510,
    activeListings: 24,
    bundleMatchRate: 16,
    responseRate: 96,
    heroNote: "夜の撮影でも色が伝わるように、照明差分を2枚載せる運用を続けています。",
    createdAt: "2026-01-08T12:20:00+09:00",
    updatedAt: "2026-03-13T19:25:00+09:00",
  },
  {
    id: "closet-cp-03",
    code: "CP-03",
    displayName: "代々木ユナ",
    city: "東京",
    styleAxis: "モード黒基調",
    bio: "黒と深藍のモード服を中心に出品します。生地の重みと落ち感が分かる写真を重視しています。",
    trustTier: "silver",
    ratingScore: 4.81,
    avgShippingHours: 20,
    followerCount: 940,
    activeListings: 13,
    bundleMatchRate: 12,
    responseRate: 93,
    heroNote: "一着ごとの質感差を伝えるために、屋内と屋外で撮った写真を併記しています。",
    createdAt: "2026-01-11T08:55:00+09:00",
    updatedAt: "2026-03-09T13:15:00+09:00",
  },
  {
    id: "closet-cp-04",
    code: "CP-04",
    displayName: "自由が丘ナナ",
    city: "東京",
    styleAxis: "フェミニン定番",
    bio: "長く着られる上品服を整えて届けます。毎回クリーニング履歴と保管方法も追記しています。",
    trustTier: "gold",
    ratingScore: 4.95,
    avgShippingHours: 12,
    followerCount: 1690,
    activeListings: 20,
    bundleMatchRate: 18,
    responseRate: 98,
    heroNote: "発送前にボタンと裾を再点検する運用で、受取後の相談率を下げています。",
    createdAt: "2026-01-14T10:35:00+09:00",
    updatedAt: "2026-03-12T18:05:00+09:00",
  },
  {
    id: "closet-cp-05",
    code: "CP-05",
    displayName: "渋谷レン",
    city: "東京",
    styleAxis: "テックカジュアル",
    bio: "機能素材の街着を中心に扱います。撥水性能やポケット数を表にして比較できるようにしています。",
    trustTier: "silver",
    ratingScore: 4.77,
    avgShippingHours: 22,
    followerCount: 860,
    activeListings: 11,
    bundleMatchRate: 10,
    responseRate: 92,
    heroNote: "同系色の小物提案を添えることで bundle 率が上がっています。",
    createdAt: "2026-01-17T14:05:00+09:00",
    updatedAt: "2026-03-06T20:20:00+09:00",
  },
  {
    id: "closet-cp-06",
    code: "CP-06",
    displayName: "吉祥寺アオイ",
    city: "東京",
    styleAxis: "ナチュラル古着",
    bio: "柔らかい色味の古着を丁寧に撮影しています。シミやほつれも拡大写真で必ず見せています。",
    trustTier: "silver",
    ratingScore: 4.83,
    avgShippingHours: 19,
    followerCount: 780,
    activeListings: 12,
    bundleMatchRate: 11,
    responseRate: 94,
    heroNote: "生成り系アイテムの色差を伝えるため、自然光と室内光の両方で撮影しています。",
    createdAt: "2026-01-22T09:40:00+09:00",
    updatedAt: "2026-03-07T11:10:00+09:00",
  },
  {
    id: "closet-cp-07",
    code: "CP-07",
    displayName: "梅田カナ",
    city: "大阪",
    styleAxis: "大人ストリート",
    bio: "大阪らしい強さと抜け感を両立した closet です。ブランドの履歴とケア方法を短く添えています。",
    trustTier: "gold",
    ratingScore: 4.9,
    avgShippingHours: 16,
    followerCount: 1370,
    activeListings: 16,
    bundleMatchRate: 15,
    responseRate: 96,
    heroNote: "配送前に付属品一覧を写真化する運用で、高額帯の安心感を上げています。",
    createdAt: "2026-01-26T16:20:00+09:00",
    updatedAt: "2026-03-14T09:25:00+09:00",
  },
  {
    id: "closet-cp-08",
    code: "CP-08",
    displayName: "堀江ハル",
    city: "大阪",
    styleAxis: "ヴィンテージミックス",
    bio: "一点物の由来を必ず書くことを大切にしています。年代推定と補修歴を短文で残しています。",
    trustTier: "gold",
    ratingScore: 4.93,
    avgShippingHours: 15,
    followerCount: 1425,
    activeListings: 19,
    bundleMatchRate: 13,
    responseRate: 95,
    heroNote: "由来メモが保存率を押し上げているため、ブランド説明より先に背景情報を出しています。",
    createdAt: "2026-02-02T09:15:00+09:00",
    updatedAt: "2026-03-13T17:45:00+09:00",
  },
  {
    id: "closet-cp-09",
    code: "CP-09",
    displayName: "心斎橋マイ",
    city: "大阪",
    styleAxis: "ラグジュアリー小物",
    bio: "状態説明と付属品記載を細かく行います。高額品は真贋資料と保管環境もセットで開示しています。",
    trustTier: "trust_lane_ready",
    ratingScore: 4.97,
    avgShippingHours: 11,
    followerCount: 1880,
    activeListings: 9,
    bundleMatchRate: 9,
    responseRate: 99,
    heroNote: "高額品は Trust Lane を前提に、付属品一覧と角スレの拡大写真を必ず添えています。",
    createdAt: "2026-02-08T11:30:00+09:00",
    updatedAt: "2026-03-15T08:15:00+09:00",
  },
  {
    id: "closet-cp-10",
    code: "CP-10",
    displayName: "天満リホ",
    city: "大阪",
    styleAxis: "デイリー着回し",
    bio: "まとめ買いしやすい価格帯で揃えています。着回し例を2パターンずつ書いて buyer の迷いを減らします。",
    trustTier: "silver",
    ratingScore: 4.79,
    avgShippingHours: 21,
    followerCount: 730,
    activeListings: 17,
    bundleMatchRate: 17,
    responseRate: 91,
    heroNote: "まとめ買い率が高いため、色合わせしやすい商品を同じタイミングで出しています。",
    createdAt: "2026-02-12T15:10:00+09:00",
    updatedAt: "2026-03-10T21:20:00+09:00",
  },
];

const listings: Listing[] = [
  {
    id: "listing-ls-01",
    code: "LS-01",
    closetId: "closet-cp-01",
    title: "墨黒ウールジャケット",
    category: "contemporary_women",
    brand: "日本橋テーラー",
    conditionGrade: "A",
    priceJpy: 16800,
    trustLaneRequired: false,
    description:
      "肩のラインがきれいに落ちる墨黒ジャケットです。着用回数は少なく、袖口の毛羽立ちもほとんどありません。通勤でも会食でも使いやすい丈感です。",
    size: "M",
    status: "公開中",
    shippingDays: "24時間以内",
    likes: 124,
    saves: 41,
    imageTone: "やわらかい白壁背景",
    createdAt: "2026-02-01T09:20:00+09:00",
    updatedAt: "2026-03-14T09:40:00+09:00",
  },
  {
    id: "listing-ls-02",
    code: "LS-02",
    closetId: "closet-cp-02",
    title: "ワイドデニムセットアップ",
    category: "streetwear",
    brand: "裏原アトリエ",
    conditionGrade: "A",
    priceJpy: 14500,
    trustLaneRequired: false,
    description:
      "色落ちの立体感がきれいなデニムセットアップです。ジャケット単体でも着回しやすく、膝の伸びはありません。金具の擦れも少ない状態です。",
    size: "L",
    status: "公開中",
    shippingDays: "当日発送",
    likes: 188,
    saves: 67,
    imageTone: "グレー背景と自然光",
    createdAt: "2026-02-03T11:05:00+09:00",
    updatedAt: "2026-03-13T19:10:00+09:00",
  },
  {
    id: "listing-ls-03",
    code: "LS-03",
    closetId: "closet-cp-03",
    title: "深藍ロングコート",
    category: "contemporary_women",
    brand: "夜色工房",
    conditionGrade: "B",
    priceJpy: 22800,
    trustLaneRequired: false,
    description:
      "深藍の色味がきれいなロングコートです。左ポケット付近にわずかな毛羽立ちがありますが、着用時には目立ちません。裏地の滑りも良好です。",
    size: "M",
    status: "公開中",
    shippingDays: "48時間以内",
    likes: 92,
    saves: 33,
    imageTone: "深藍を残す低彩度照明",
    createdAt: "2026-02-06T10:10:00+09:00",
    updatedAt: "2026-03-11T12:55:00+09:00",
  },
  {
    id: "listing-ls-04",
    code: "LS-04",
    closetId: "closet-cp-04",
    title: "柔白カシミヤニット",
    category: "contemporary_women",
    brand: "月見坂",
    conditionGrade: "A",
    priceJpy: 13200,
    trustLaneRequired: false,
    description:
      "柔らかい白色のカシミヤニットです。毛玉は見当たらず、首元の伸びもありません。薄手ですが保温性が高く、春先まで使いやすい一着です。",
    size: "S",
    status: "公開中",
    shippingDays: "当日発送",
    likes: 171,
    saves: 58,
    imageTone: "暖色寄りの自然光",
    createdAt: "2026-02-07T09:45:00+09:00",
    updatedAt: "2026-03-14T10:20:00+09:00",
  },
  {
    id: "listing-ls-05",
    code: "LS-05",
    closetId: "closet-cp-05",
    title: "撥水テックブルゾン",
    category: "streetwear",
    brand: "都市機能服",
    conditionGrade: "A",
    priceJpy: 18900,
    trustLaneRequired: false,
    description:
      "撥水素材を使った軽量ブルゾンです。ポケットの位置が使いやすく、通勤と自転車移動の両方で扱いやすい仕様です。ファスナーの噛みもありません。",
    size: "L",
    status: "公開中",
    shippingDays: "24時間以内",
    likes: 104,
    saves: 37,
    imageTone: "メタリックな反射を抑えた撮影",
    createdAt: "2026-02-10T14:20:00+09:00",
    updatedAt: "2026-03-09T16:30:00+09:00",
  },
  {
    id: "listing-ls-06",
    code: "LS-06",
    closetId: "closet-cp-06",
    title: "生成りリネンワンピース",
    category: "contemporary_women",
    brand: "小春布店",
    conditionGrade: "B",
    priceJpy: 9800,
    trustLaneRequired: false,
    description:
      "生成りの色味がやさしいリネンワンピースです。胸元に薄いシワ感がありますが、生地の風合いとして自然に見える範囲です。着丈はふくらはぎ下まであります。",
    size: "M",
    status: "公開中",
    shippingDays: "48時間以内",
    likes: 79,
    saves: 28,
    imageTone: "自然光で影を浅くした撮影",
    createdAt: "2026-02-11T08:30:00+09:00",
    updatedAt: "2026-03-07T12:40:00+09:00",
  },
  {
    id: "listing-ls-07",
    code: "LS-07",
    closetId: "closet-cp-07",
    title: "黒赤レザー切替パーカ",
    category: "streetwear",
    brand: "心拍図",
    conditionGrade: "A",
    priceJpy: 17500,
    trustLaneRequired: false,
    description:
      "黒と赤の切替が映えるレザーパーカです。袖口の擦れはなく、フードの立ち上がりもきれいに残っています。大阪らしい強さのある一着です。",
    size: "L",
    status: "公開中",
    shippingDays: "24時間以内",
    likes: 136,
    saves: 49,
    imageTone: "コントラスト高め",
    createdAt: "2026-02-14T12:15:00+09:00",
    updatedAt: "2026-03-15T08:05:00+09:00",
  },
  {
    id: "listing-ls-08",
    code: "LS-08",
    closetId: "closet-cp-08",
    title: "ヴィンテージ刺繍シャツ",
    category: "streetwear",
    brand: "堀江古布",
    conditionGrade: "B",
    priceJpy: 11800,
    trustLaneRequired: false,
    description:
      "胸元の刺繍がきれいに残ったヴィンテージシャツです。第二ボタン横に軽い補修跡がありますが、正面からは目立ちにくい位置です。春夏向けの薄手生地です。",
    size: "M",
    status: "公開中",
    shippingDays: "24時間以内",
    likes: 112,
    saves: 35,
    imageTone: "少し粗めの粒感を残した撮影",
    createdAt: "2026-02-18T10:55:00+09:00",
    updatedAt: "2026-03-13T17:10:00+09:00",
  },
  {
    id: "listing-ls-09",
    code: "LS-09",
    closetId: "closet-cp-09",
    title: "黒金チェーンバッグ",
    category: "bags",
    brand: "阪急クラフト",
    conditionGrade: "A",
    priceJpy: 64800,
    trustLaneRequired: true,
    description:
      "角スレが少なく、チェーンの光沢も残った黒金バッグです。保存袋と購入時カードが付属します。高額品のため Trust Lane の資料確認を経て発送します。",
    size: "ワンサイズ",
    status: "審査中",
    shippingDays: "Trust Lane 完了後",
    likes: 244,
    saves: 103,
    imageTone: "艶を残した黒背景撮影",
    createdAt: "2026-02-20T13:40:00+09:00",
    updatedAt: "2026-03-15T07:55:00+09:00",
  },
  {
    id: "listing-ls-10",
    code: "LS-10",
    closetId: "closet-cp-10",
    title: "着回し五分袖セット",
    category: "contemporary_women",
    brand: "天満日和",
    conditionGrade: "A",
    priceJpy: 8900,
    trustLaneRequired: false,
    description:
      "五分袖トップスとスカートのセットです。セットで着ても単体で着ても使いやすく、色合わせの悩みが少ない内容です。洗濯後の型崩れも見られません。",
    size: "M",
    status: "公開中",
    shippingDays: "48時間以内",
    likes: 68,
    saves: 24,
    imageTone: "日常感のある室内光",
    createdAt: "2026-02-24T09:05:00+09:00",
    updatedAt: "2026-03-10T18:00:00+09:00",
  },
];

const bundleSessions: BundleSession[] = [
  {
    id: "bundle-bd-01",
    code: "BD-01",
    buyerDisplayName: "新宿サエ",
    closetId: "closet-cp-01",
    listingIds: ["listing-ls-01"],
    itemCount: 2,
    subtotalJpy: 25800,
    shippingDiscountJpy: 500,
    status: "draft",
    createdAt: "2026-02-10T11:30:00+09:00",
    updatedAt: "2026-03-10T11:30:00+09:00",
  },
  {
    id: "bundle-bd-02",
    code: "BD-02",
    buyerDisplayName: "池袋ミナ",
    closetId: "closet-cp-02",
    listingIds: ["listing-ls-02"],
    itemCount: 3,
    subtotalJpy: 30200,
    shippingDiscountJpy: 800,
    status: "accepted",
    createdAt: "2026-02-12T18:00:00+09:00",
    updatedAt: "2026-03-12T09:20:00+09:00",
  },
  {
    id: "bundle-bd-03",
    code: "BD-03",
    buyerDisplayName: "品川ユリ",
    closetId: "closet-cp-03",
    listingIds: ["listing-ls-03"],
    itemCount: 2,
    subtotalJpy: 24800,
    shippingDiscountJpy: 500,
    status: "shared",
    createdAt: "2026-02-14T09:45:00+09:00",
    updatedAt: "2026-03-08T10:10:00+09:00",
  },
  {
    id: "bundle-bd-04",
    code: "BD-04",
    buyerDisplayName: "武蔵野アヤ",
    closetId: "closet-cp-04",
    listingIds: ["listing-ls-04"],
    itemCount: 2,
    subtotalJpy: 18600,
    shippingDiscountJpy: 500,
    status: "draft",
    createdAt: "2026-02-17T14:10:00+09:00",
    updatedAt: "2026-03-11T13:05:00+09:00",
  },
  {
    id: "bundle-bd-05",
    code: "BD-05",
    buyerDisplayName: "世田谷ノア",
    closetId: "closet-cp-05",
    listingIds: ["listing-ls-05"],
    itemCount: 2,
    subtotalJpy: 21400,
    shippingDiscountJpy: 700,
    status: "shared",
    createdAt: "2026-02-20T12:30:00+09:00",
    updatedAt: "2026-03-07T16:25:00+09:00",
  },
  {
    id: "bundle-bd-06",
    code: "BD-06",
    buyerDisplayName: "三鷹ユキ",
    closetId: "closet-cp-06",
    listingIds: ["listing-ls-06"],
    itemCount: 3,
    subtotalJpy: 23600,
    shippingDiscountJpy: 900,
    status: "accepted",
    createdAt: "2026-02-22T11:10:00+09:00",
    updatedAt: "2026-03-06T19:30:00+09:00",
  },
  {
    id: "bundle-bd-07",
    code: "BD-07",
    buyerDisplayName: "難波ユウ",
    closetId: "closet-cp-07",
    listingIds: ["listing-ls-07"],
    itemCount: 2,
    subtotalJpy: 24100,
    shippingDiscountJpy: 600,
    status: "shared",
    createdAt: "2026-02-25T13:05:00+09:00",
    updatedAt: "2026-03-14T10:40:00+09:00",
  },
  {
    id: "bundle-bd-08",
    code: "BD-08",
    buyerDisplayName: "北浜ミサ",
    closetId: "closet-cp-08",
    listingIds: ["listing-ls-08"],
    itemCount: 2,
    subtotalJpy: 17300,
    shippingDiscountJpy: 500,
    status: "draft",
    createdAt: "2026-02-26T09:20:00+09:00",
    updatedAt: "2026-03-13T08:55:00+09:00",
  },
  {
    id: "bundle-bd-09",
    code: "BD-09",
    buyerDisplayName: "阿倍野マナ",
    closetId: "closet-cp-09",
    listingIds: ["listing-ls-09"],
    itemCount: 1,
    subtotalJpy: 64800,
    shippingDiscountJpy: 0,
    status: "accepted",
    createdAt: "2026-02-28T15:40:00+09:00",
    updatedAt: "2026-03-15T07:50:00+09:00",
  },
  {
    id: "bundle-bd-10",
    code: "BD-10",
    buyerDisplayName: "福島リサ",
    closetId: "closet-cp-10",
    listingIds: ["listing-ls-10"],
    itemCount: 3,
    subtotalJpy: 20300,
    shippingDiscountJpy: 900,
    status: "expired",
    createdAt: "2026-03-02T16:15:00+09:00",
    updatedAt: "2026-03-12T21:00:00+09:00",
  },
];

const orderCases: OrderCase[] = [
  {
    id: "order-od-01",
    code: "OD-01",
    bundleId: "bundle-bd-01",
    primaryListingTitle: "墨黒ウールジャケット",
    paymentStatus: "paid",
    shippingStatus: "preparing",
    trustLaneStatus: "none",
    reviewStatus: "waiting",
    buyerDisplayName: "新宿サエ",
    sellerDisplayName: "青山ミオ",
    totalJpy: 25300,
    prefecture: "東京都",
    deadlineAt: "2026-03-16T12:00:00+09:00",
    createdAt: "2026-03-10T11:30:00+09:00",
    updatedAt: "2026-03-15T08:20:00+09:00",
  },
  {
    id: "order-od-02",
    code: "OD-02",
    bundleId: "bundle-bd-02",
    primaryListingTitle: "ワイドデニムセットアップ",
    paymentStatus: "paid",
    shippingStatus: "shipped",
    trustLaneStatus: "none",
    reviewStatus: "ready",
    buyerDisplayName: "池袋ミナ",
    sellerDisplayName: "中目シオリ",
    totalJpy: 29400,
    prefecture: "神奈川県",
    deadlineAt: "2026-03-17T14:00:00+09:00",
    createdAt: "2026-03-12T09:20:00+09:00",
    updatedAt: "2026-03-15T07:45:00+09:00",
  },
  {
    id: "order-od-03",
    code: "OD-03",
    bundleId: "bundle-bd-03",
    primaryListingTitle: "深藍ロングコート",
    paymentStatus: "pending",
    shippingStatus: "issue",
    trustLaneStatus: "none",
    reviewStatus: "waiting",
    buyerDisplayName: "品川ユリ",
    sellerDisplayName: "代々木ユナ",
    totalJpy: 24300,
    prefecture: "千葉県",
    deadlineAt: "2026-03-18T17:00:00+09:00",
    createdAt: "2026-03-08T10:10:00+09:00",
    updatedAt: "2026-03-14T13:10:00+09:00",
  },
  {
    id: "order-od-04",
    code: "OD-04",
    bundleId: "bundle-bd-04",
    primaryListingTitle: "柔白カシミヤニット",
    paymentStatus: "paid",
    shippingStatus: "delivered",
    trustLaneStatus: "none",
    reviewStatus: "done",
    buyerDisplayName: "武蔵野アヤ",
    sellerDisplayName: "自由が丘ナナ",
    totalJpy: 18100,
    prefecture: "東京都",
    deadlineAt: "2026-03-12T09:00:00+09:00",
    createdAt: "2026-03-05T09:10:00+09:00",
    updatedAt: "2026-03-12T19:10:00+09:00",
  },
  {
    id: "order-od-05",
    code: "OD-05",
    bundleId: "bundle-bd-05",
    primaryListingTitle: "撥水テックブルゾン",
    paymentStatus: "paid",
    shippingStatus: "preparing",
    trustLaneStatus: "none",
    reviewStatus: "waiting",
    buyerDisplayName: "世田谷ノア",
    sellerDisplayName: "渋谷レン",
    totalJpy: 20700,
    prefecture: "埼玉県",
    deadlineAt: "2026-03-16T18:00:00+09:00",
    createdAt: "2026-03-07T16:25:00+09:00",
    updatedAt: "2026-03-15T07:10:00+09:00",
  },
  {
    id: "order-od-06",
    code: "OD-06",
    bundleId: "bundle-bd-06",
    primaryListingTitle: "生成りリネンワンピース",
    paymentStatus: "paid",
    shippingStatus: "shipped",
    trustLaneStatus: "none",
    reviewStatus: "ready",
    buyerDisplayName: "三鷹ユキ",
    sellerDisplayName: "吉祥寺アオイ",
    totalJpy: 22700,
    prefecture: "山梨県",
    deadlineAt: "2026-03-17T12:00:00+09:00",
    createdAt: "2026-03-06T19:30:00+09:00",
    updatedAt: "2026-03-14T16:30:00+09:00",
  },
  {
    id: "order-od-07",
    code: "OD-07",
    bundleId: "bundle-bd-07",
    primaryListingTitle: "黒赤レザー切替パーカ",
    paymentStatus: "paid",
    shippingStatus: "preparing",
    trustLaneStatus: "none",
    reviewStatus: "waiting",
    buyerDisplayName: "難波ユウ",
    sellerDisplayName: "梅田カナ",
    totalJpy: 23500,
    prefecture: "兵庫県",
    deadlineAt: "2026-03-16T15:00:00+09:00",
    createdAt: "2026-03-14T10:40:00+09:00",
    updatedAt: "2026-03-15T08:00:00+09:00",
  },
  {
    id: "order-od-08",
    code: "OD-08",
    bundleId: "bundle-bd-08",
    primaryListingTitle: "ヴィンテージ刺繍シャツ",
    paymentStatus: "pending",
    shippingStatus: "issue",
    trustLaneStatus: "none",
    reviewStatus: "waiting",
    buyerDisplayName: "北浜ミサ",
    sellerDisplayName: "堀江ハル",
    totalJpy: 16800,
    prefecture: "京都府",
    deadlineAt: "2026-03-17T09:00:00+09:00",
    createdAt: "2026-03-13T08:55:00+09:00",
    updatedAt: "2026-03-15T06:30:00+09:00",
  },
  {
    id: "order-od-09",
    code: "OD-09",
    bundleId: "bundle-bd-09",
    primaryListingTitle: "黒金チェーンバッグ",
    paymentStatus: "paid",
    shippingStatus: "preparing",
    trustLaneStatus: "screening",
    reviewStatus: "waiting",
    buyerDisplayName: "阿倍野マナ",
    sellerDisplayName: "心斎橋マイ",
    totalJpy: 64800,
    prefecture: "大阪府",
    deadlineAt: "2026-03-18T18:00:00+09:00",
    createdAt: "2026-03-15T07:50:00+09:00",
    updatedAt: "2026-03-15T08:25:00+09:00",
  },
  {
    id: "order-od-10",
    code: "OD-10",
    bundleId: "bundle-bd-10",
    primaryListingTitle: "着回し五分袖セット",
    paymentStatus: "refunded",
    shippingStatus: "delivered",
    trustLaneStatus: "none",
    reviewStatus: "done",
    buyerDisplayName: "福島リサ",
    sellerDisplayName: "天満リホ",
    totalJpy: 19400,
    prefecture: "奈良県",
    deadlineAt: "2026-03-13T18:00:00+09:00",
    createdAt: "2026-03-03T21:00:00+09:00",
    updatedAt: "2026-03-13T18:00:00+09:00",
  },
];

const trustLaneCases: TrustLaneCase[] = [
  {
    id: "trust-tl-01",
    code: "TL-01",
    listingId: "listing-ls-09",
    closetId: "closet-cp-09",
    sellerDisplayName: "心斎橋マイ",
    brand: "阪急クラフト",
    status: "審査中",
    stage: "真贋確認",
    priority: "高",
    priceJpy: 64800,
    progress: 62,
    documentCount: 3,
    submittedAt: "2026-03-15T07:10:00+09:00",
    dueAt: "2026-03-15T18:00:00+09:00",
    reviewerNote: "保存袋とチェーン接合部の追加写真を確認中です。",
    updatedAt: "2026-03-15T08:20:00+09:00",
  },
  {
    id: "trust-tl-02",
    code: "TL-02",
    listingId: "listing-ls-01",
    closetId: "closet-cp-01",
    sellerDisplayName: "青山ミオ",
    brand: "日本橋テーラー",
    status: "受付",
    stage: "初期確認",
    priority: "通常",
    priceJpy: 16800,
    progress: 20,
    documentCount: 1,
    submittedAt: "2026-03-10T10:20:00+09:00",
    dueAt: "2026-03-16T12:00:00+09:00",
    reviewerNote: "高額帯ではないが資料テンプレートの検証用案件です。",
    updatedAt: "2026-03-14T11:00:00+09:00",
  },
  {
    id: "trust-tl-03",
    code: "TL-03",
    listingId: "listing-ls-02",
    closetId: "closet-cp-02",
    sellerDisplayName: "中目シオリ",
    brand: "裏原アトリエ",
    status: "資料待ち",
    stage: "初期確認",
    priority: "中",
    priceJpy: 14500,
    progress: 34,
    documentCount: 1,
    submittedAt: "2026-03-09T13:00:00+09:00",
    dueAt: "2026-03-16T10:00:00+09:00",
    reviewerNote: "品質タグの追加写真待ちです。",
    updatedAt: "2026-03-15T06:55:00+09:00",
  },
  {
    id: "trust-tl-04",
    code: "TL-04",
    listingId: "listing-ls-03",
    closetId: "closet-cp-03",
    sellerDisplayName: "代々木ユナ",
    brand: "夜色工房",
    status: "追加確認",
    stage: "真贋確認",
    priority: "中",
    priceJpy: 22800,
    progress: 48,
    documentCount: 2,
    submittedAt: "2026-03-08T11:30:00+09:00",
    dueAt: "2026-03-17T17:00:00+09:00",
    reviewerNote: "袖口の写真解像度が不足しているため再提出依頼を出しました。",
    updatedAt: "2026-03-15T07:05:00+09:00",
  },
  {
    id: "trust-tl-05",
    code: "TL-05",
    listingId: "listing-ls-04",
    closetId: "closet-cp-04",
    sellerDisplayName: "自由が丘ナナ",
    brand: "月見坂",
    status: "承認",
    stage: "配送前確認",
    priority: "通常",
    priceJpy: 13200,
    progress: 100,
    documentCount: 2,
    submittedAt: "2026-03-05T09:40:00+09:00",
    dueAt: "2026-03-12T14:00:00+09:00",
    reviewerNote: "資料確認完了。匿名配送ラベル発行待ちです。",
    updatedAt: "2026-03-12T13:40:00+09:00",
  },
  {
    id: "trust-tl-06",
    code: "TL-06",
    listingId: "listing-ls-05",
    closetId: "closet-cp-05",
    sellerDisplayName: "渋谷レン",
    brand: "都市機能服",
    status: "受付",
    stage: "初期確認",
    priority: "通常",
    priceJpy: 18900,
    progress: 18,
    documentCount: 1,
    submittedAt: "2026-03-07T12:20:00+09:00",
    dueAt: "2026-03-16T16:00:00+09:00",
    reviewerNote: "素材タグ写真と購入経路メモを確認中です。",
    updatedAt: "2026-03-14T18:10:00+09:00",
  },
  {
    id: "trust-tl-07",
    code: "TL-07",
    listingId: "listing-ls-06",
    closetId: "closet-cp-06",
    sellerDisplayName: "吉祥寺アオイ",
    brand: "小春布店",
    status: "資料待ち",
    stage: "初期確認",
    priority: "通常",
    priceJpy: 9800,
    progress: 22,
    documentCount: 1,
    submittedAt: "2026-03-06T15:40:00+09:00",
    dueAt: "2026-03-17T11:00:00+09:00",
    reviewerNote: "タグ撮影が不足しているため追加資料待ちです。",
    updatedAt: "2026-03-15T06:20:00+09:00",
  },
  {
    id: "trust-tl-08",
    code: "TL-08",
    listingId: "listing-ls-07",
    closetId: "closet-cp-07",
    sellerDisplayName: "梅田カナ",
    brand: "心拍図",
    status: "審査中",
    stage: "真贋確認",
    priority: "中",
    priceJpy: 17500,
    progress: 58,
    documentCount: 2,
    submittedAt: "2026-03-14T09:35:00+09:00",
    dueAt: "2026-03-16T18:30:00+09:00",
    reviewerNote: "金具の刻印写真を拡大確認しています。",
    updatedAt: "2026-03-15T08:05:00+09:00",
  },
  {
    id: "trust-tl-09",
    code: "TL-09",
    listingId: "listing-ls-08",
    closetId: "closet-cp-08",
    sellerDisplayName: "堀江ハル",
    brand: "堀江古布",
    status: "追加確認",
    stage: "真贋確認",
    priority: "中",
    priceJpy: 11800,
    progress: 44,
    documentCount: 2,
    submittedAt: "2026-03-13T09:05:00+09:00",
    dueAt: "2026-03-17T15:30:00+09:00",
    reviewerNote: "刺繍裏面の写真追加が必要です。",
    updatedAt: "2026-03-15T07:25:00+09:00",
  },
  {
    id: "trust-tl-10",
    code: "TL-10",
    listingId: "listing-ls-10",
    closetId: "closet-cp-10",
    sellerDisplayName: "天満リホ",
    brand: "天満日和",
    status: "承認",
    stage: "配送前確認",
    priority: "通常",
    priceJpy: 8900,
    progress: 100,
    documentCount: 1,
    submittedAt: "2026-03-02T18:10:00+09:00",
    dueAt: "2026-03-12T12:00:00+09:00",
    reviewerNote: "資料確認済み。発送待ちです。",
    updatedAt: "2026-03-12T11:40:00+09:00",
  },
];

const dashboardTrends: TrendPoint[] = [
  { label: "2/10", repeatPurchaseRate: 29, bundleConversionRate: 8, trustLaneAttachRate: 12 },
  { label: "2/17", repeatPurchaseRate: 30, bundleConversionRate: 9, trustLaneAttachRate: 13 },
  { label: "2/24", repeatPurchaseRate: 31, bundleConversionRate: 9, trustLaneAttachRate: 14 },
  { label: "3/3", repeatPurchaseRate: 32, bundleConversionRate: 10, trustLaneAttachRate: 15 },
  { label: "3/10", repeatPurchaseRate: 34, bundleConversionRate: 11, trustLaneAttachRate: 17 },
  { label: "3/15", repeatPurchaseRate: 35, bundleConversionRate: 12, trustLaneAttachRate: 18 },
];

const categoryShare: CategorySharePoint[] = [
  { name: "きれいめ", value: 46, trustRate: 12 },
  { name: "ストリート", value: 34, trustRate: 8 },
  { name: "バッグ", value: 20, trustRate: 28 },
];

const baseActivities: ActivityItem[] = [
  {
    id: "activity-01",
    actorName: "心斎橋マイ",
    actionText: "黒金チェーンバッグの追加資料を提出しました",
    href: "/trust-lane",
    createdAt: "2026-03-15T08:18:00+09:00",
  },
  {
    id: "activity-02",
    actorName: "中目シオリ",
    actionText: "ワイドデニムセットアップが発送済みに更新されました",
    href: "/orders",
    createdAt: "2026-03-15T07:42:00+09:00",
  },
  {
    id: "activity-03",
    actorName: "自由が丘ナナ",
    actionText: "柔白カシミヤニットが高保存率に入りました",
    href: "/feed",
    createdAt: "2026-03-15T07:10:00+09:00",
  },
  {
    id: "activity-04",
    actorName: "梅田カナ",
    actionText: "黒赤レザー切替パーカに新しい購入意向が入りました",
    href: "/listings/listing-ls-07",
    createdAt: "2026-03-15T06:55:00+09:00",
  },
  {
    id: "activity-05",
    actorName: "青山ミオ",
    actionText: "墨黒ウールジャケットのbundle 候補が更新されました",
    href: "/closets/closet-cp-01",
    createdAt: "2026-03-15T06:20:00+09:00",
  },
];

const defaultSettings: UserSettings = {
  notificationTiming: "即時",
  shippingDefault: "匿名配送",
  responseSlaHours: 24,
  vacationMode: false,
  trustLaneAutoNotify: true,
  preferredRegion: "東京と大阪",
};

const defaultProfile: UserProfile = {
  displayName: "青山ミオ",
  bio: "ミニマルな通勤服と上品なニットを中心に、状態説明を丁寧に残す closet を運営しています。",
  city: "東京",
  prefecture: "東京都",
  postalCode: "150-0001",
  addressLine1: "東京都渋谷区神宮前1-2-3",
  instagram: "@aoyama_closet",
  specialties: "ジャケット / ニット / 落ち着いた通勤服",
};

export interface DemoDataset {
  closets: ClosetProfile[];
  listings: Listing[];
  bundles: BundleSession[];
  orders: OrderCase[];
  trustLaneCases: TrustLaneCase[];
  settings: UserSettings;
  profile: UserProfile;
}

function applyState<T extends { id: string }>(
  items: T[],
  updates: Record<string, Partial<T>>
) {
  return items.map((item) => ({
    ...item,
    ...(updates[item.id] ?? {}),
  }));
}

export function getDemoDataset(state: DemoState): DemoDataset {
  const visibleClosets = closetProfiles.filter(
    (closet) => !state.deletedClosetIds.includes(closet.id)
  );

  const withFollowState = visibleClosets.map((closet) => {
    const isFollowed = state.followedClosetIds.includes(closet.id);

    return {
      ...closet,
      isFollowed,
      followerCount: closet.followerCount + (isFollowed ? 1 : 0),
    };
  });

  const baseListings = listings.filter(
    (listing) =>
      !state.deletedListingIds.includes(listing.id) &&
      !state.deletedClosetIds.includes(listing.closetId)
  );

  const mergedListings = applyState(
    [...baseListings, ...state.createdListings],
    state.listingUpdates
  );

  const mergedBundles = [...bundleSessions, ...state.bundleAdditions];
  const mergedOrders = applyState(orderCases, state.orderUpdates);
  const mergedTrustCases = applyState(trustLaneCases, state.trustCaseUpdates).map(
    (item) => ({
      ...item,
      documentCount: item.documentCount + (state.documentAdditions[item.id] ?? 0),
    })
  );

  return {
    closets: withFollowState,
    listings: mergedListings,
    bundles: mergedBundles,
    orders: mergedOrders,
    trustLaneCases: mergedTrustCases,
    settings: state.settings ?? defaultSettings,
    profile: state.profile ?? defaultProfile,
  };
}

export function getDashboardSummary(state: DemoState): DashboardSummary {
  const dataset = getDemoDataset(state);
  const trustQueueCount = dataset.trustLaneCases.filter(
    (item) => item.status === "資料待ち" || item.status === "追加確認"
  ).length;

  return {
    hero: {
      metricName: "buyer repeat purchase",
      value: "35%",
      trendLabel: "前週比 +4pt",
      description: "seller を起点に回遊した buyer の再購入率が今週も伸びています。",
    },
    kpis: [
      {
        id: "retention",
        label: "seller 90日継続率",
        value: "45%",
        trend: "前週比 +2pt",
      },
      {
        id: "attach-rate",
        label: "高額 lane attach rate",
        value: "18%",
        trend: "前週比 +1pt",
      },
      {
        id: "gmv",
        label: "月間 GMV",
        value: "7億円",
        trend: "前週比 +8%",
      },
      {
        id: "bundle",
        label: "bundle conversion",
        value: "12%",
        trend: "前週比 +3pt",
      },
    ],
    trustQueueCount,
    highlightedClosetId: dataset.closets[0]?.id ?? "closet-cp-01",
  };
}

export function getDashboardTrends() {
  return dashboardTrends;
}

export function getCategoryShare() {
  return categoryShare;
}

export function getRecentActivities() {
  return baseActivities;
}

export function getFeedCards(state: DemoState) {
  const dataset = getDemoDataset(state);

  const cards: FeedCard[] = dataset.closets.map((closet) => {
    const previewListings = dataset.listings
      .filter((listing) => listing.closetId === closet.id)
      .sort((left, right) => right.priceJpy - left.priceJpy)
      .slice(0, 2);

    return {
      closet,
      previewListings,
      trustLaneCount: previewListings.filter((item) => item.trustLaneRequired).length,
    };
  });

  return cards;
}

export function getFeedSuggestions(state: DemoState) {
  return getFeedCards(state)
    .filter((card) => !card.closet.isFollowed)
    .sort((left, right) => right.closet.ratingScore - left.closet.ratingScore)
    .slice(0, 4);
}

export function getClosetById(id: string, state: DemoState) {
  return getDemoDataset(state).closets.find((item) => item.id === id) ?? null;
}

export function getClosetListings(id: string, state: DemoState) {
  return getDemoDataset(state).listings.filter((item) => item.closetId === id);
}

export function getListingById(id: string, state: DemoState) {
  const dataset = getDemoDataset(state);
  const listing = dataset.listings.find((item) => item.id === id) ?? null;

  if (!listing) {
    return null;
  }

  const closet = dataset.closets.find((item) => item.id === listing.closetId) ?? null;
  const trustLaneCase =
    dataset.trustLaneCases.find((item) => item.listingId === listing.id) ?? null;
  const relatedListings = dataset.listings
    .filter((item) => item.closetId === listing.closetId && item.id !== listing.id)
    .slice(0, 3);

  return {
    listing,
    closet,
    trustLaneCase,
    relatedListings,
  };
}

export function getStats(state: DemoState) {
  const dataset = getDemoDataset(state);

  return {
    closets: {
      total: dataset.closets.length,
      followed: dataset.closets.filter((item) => item.isFollowed).length,
      averageRating:
        dataset.closets.reduce((sum, item) => sum + item.ratingScore, 0) /
        dataset.closets.length,
    },
    listings: {
      total: dataset.listings.length,
      trustLaneReady: dataset.listings.filter((item) => item.trustLaneRequired).length,
      averagePrice:
        dataset.listings.reduce((sum, item) => sum + item.priceJpy, 0) /
        dataset.listings.length,
    },
    orders: {
      total: dataset.orders.length,
      preparing: dataset.orders.filter((item) => item.shippingStatus === "preparing")
        .length,
      reviewReady: dataset.orders.filter((item) => item.reviewStatus === "ready")
        .length,
    },
    trustLaneCases: {
      total: dataset.trustLaneCases.length,
      urgent: dataset.trustLaneCases.filter((item) => item.priority === "高").length,
      waitingDocs: dataset.trustLaneCases.filter((item) => item.status === "資料待ち")
        .length,
    },
  };
}

export function getCategoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category;
}
