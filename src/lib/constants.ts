export const APP_NAME = "Closet Loop";
export const APP_DESCRIPTION =
  "東京と大阪のファッション resale を想定した seller 起点のマーケットプレイスデモです。";
export const DEMO_COOKIE_NAME = "closet_loop_demo_state";
export const DEMO_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
export const DEBOUNCE_MS = 200;

export const CATEGORY_LABELS: Record<string, string> = {
  contemporary_women: "きれいめ",
  streetwear: "ストリート",
  bags: "バッグ",
};

export const TRUST_TIER_LABELS: Record<string, string> = {
  gold: "配送が安定",
  silver: "状態説明が丁寧",
  trust_lane_ready: "高額品に対応",
};
