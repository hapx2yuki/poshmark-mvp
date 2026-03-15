import { NextRequest } from "next/server";

import { getDemoDataset } from "@/lib/demo-data";
import { parseDemoState } from "@/lib/demo-state";
import { checkoutSchema } from "@/lib/schemas";
import { errorResponse, getSegments, ok, parseJsonBody } from "@/lib/server-api";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const segments = getSegments(await context.params);

  if (segments[0] !== "start") {
    return errorResponse(404, "NOT_FOUND", "checkout API が見つかりません");
  }

  const parsed = await parseJsonBody(request, checkoutSchema);
  if (parsed.error) {
    return parsed.error;
  }

  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const listing = dataset.listings.find((item) => item.id === parsed.data.listingId);

  if (!listing) {
    return errorResponse(404, "NOT_FOUND", "商品が見つかりません");
  }

  return ok({
    listingId: listing.id,
    redirectTo: "/orders",
    message: "購入手続きを開始しました",
  });
}
