import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { bundleSchema } from "@/lib/schemas";
import { errorResponse, parseJsonBody } from "@/lib/server-api";

export async function POST(request: NextRequest) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const parsed = await parseJsonBody(request, bundleSchema);

  if (parsed.error) {
    return parsed.error;
  }

  const selectedListings = dataset.listings.filter((listing) =>
    parsed.data.listingIds.includes(listing.id)
  );

  if (selectedListings.length === 0) {
    return errorResponse(404, "NOT_FOUND", "対象商品が見つかりません");
  }

  const subtotal = selectedListings.reduce((sum, listing) => sum + listing.priceJpy, 0);

  const bundle = {
    id: `bundle-user-${Date.now()}`,
    code: `BD-${String(dataset.bundles.length + 1).padStart(2, "0")}`,
    buyerDisplayName: parsed.data.buyerDisplayName,
    closetId: parsed.data.closetId,
    listingIds: parsed.data.listingIds,
    itemCount: parsed.data.listingIds.length,
    subtotalJpy: subtotal,
    shippingDiscountJpy: parsed.data.listingIds.length >= 2 ? 800 : 0,
    status: "draft" as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const response = NextResponse.json({
    data: {
      bundle,
      message: "まとめ買い候補を保存しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    bundleAdditions: [...state.bundleAdditions, bundle],
  });
}
