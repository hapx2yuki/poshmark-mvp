import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset, getStats } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { orderUpdateSchema } from "@/lib/schemas";
import {
  applyListQuery,
  errorResponse,
  getPaging,
  getSegments,
  list,
  ok,
  parseJsonBody,
} from "@/lib/server-api";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);
  const searchParams = request.nextUrl.searchParams;

  if (segments.length === 0 || segments[0] === "search") {
    const filtered = applyListQuery(dataset.orders, {
      searchParams,
      searchFields: [
        "code",
        "primaryListingTitle",
        "buyerDisplayName",
        "sellerDisplayName",
        "prefecture",
      ],
      defaultSortBy: "updatedAt",
      transform: (item, params) => {
        const status = params.get("status");
        if (!status || status === "all") {
          return true;
        }

        return (
          item.paymentStatus === status ||
          item.shippingStatus === status ||
          item.reviewStatus === status ||
          item.trustLaneStatus === status
        );
      },
    });
    const { page, perPage } = getPaging(searchParams);
    return list(filtered, page, perPage);
  }

  if (segments[0] === "stats") {
    return ok(getStats(state).orders);
  }

  const order = dataset.orders.find((item) => item.id === segments[0]);

  if (!order) {
    return errorResponse(404, "NOT_FOUND", "取引が見つかりません");
  }

  return ok(order);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);
  const order = dataset.orders.find((item) => item.id === segments[0]);

  if (!order) {
    return errorResponse(404, "NOT_FOUND", "取引が見つかりません");
  }

  const parsed = await parseJsonBody(request, orderUpdateSchema);
  if (parsed.error) {
    return parsed.error;
  }

  const nextPatch =
    segments[1] === "shipping"
      ? { shippingStatus: parsed.data.shippingStatus }
      : segments[1] === "review"
        ? { reviewStatus: parsed.data.reviewStatus }
        : parsed.data;

  const response = NextResponse.json({
    data: {
      ...order,
      ...nextPatch,
      updatedAt: new Date().toISOString(),
      message: "取引ステータスを更新しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    orderUpdates: {
      ...state.orderUpdates,
      [order.id]: {
        ...state.orderUpdates[order.id],
        ...nextPatch,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}
