import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset, getListingById, getStats } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { listingSchema, offerSchema } from "@/lib/schemas";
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
    const filtered = applyListQuery(dataset.listings, {
      searchParams,
      searchFields: ["title", "brand", "description", "status"],
      defaultSortBy: "updatedAt",
      transform: (item, params) => {
        const category = params.get("category");
        const status = params.get("status");
        const trustLane = params.get("trust_lane");

        const matchesCategory =
          !category || category === "all" || item.category === category;
        const matchesStatus = !status || status === "all" || item.status === status;
        const matchesTrust =
          !trustLane ||
          trustLane === "all" ||
          String(item.trustLaneRequired) === trustLane;

        return matchesCategory && matchesStatus && matchesTrust;
      },
    });
    const { page, perPage } = getPaging(searchParams);
    return list(filtered, page, perPage);
  }

  if (segments[0] === "stats") {
    return ok(getStats(state).listings);
  }

  const listingDetail = getListingById(segments[0], state);

  if (!listingDetail) {
    return errorResponse(404, "NOT_FOUND", "商品が見つかりません");
  }

  if (!segments[1]) {
    return ok(listingDetail);
  }

  return errorResponse(404, "NOT_FOUND", "該当する商品 API がありません");
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);

  if (segments.length === 0) {
    const parsed = await parseJsonBody(request, listingSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const newListing = {
      id: `listing-user-${Date.now()}`,
      code: `LS-${String(dataset.listings.length + 1).padStart(2, "0")}`,
      ...parsed.data,
      trustLaneRequired: parsed.data.priceJpy >= 45000 || parsed.data.category === "bags",
      likes: 0,
      saves: 0,
      status: "公開中" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const response = NextResponse.json({
      data: {
        listing: newListing,
        message: "出品を作成しました",
      },
    });

    return applyDemoState(response, {
      ...state,
      createdListings: [...state.createdListings, newListing],
    });
  }

  if (segments.length === 2 && segments[1] === "offers") {
    const parsed = await parseJsonBody(request, offerSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const listing = dataset.listings.find((item) => item.id === segments[0]);
    if (!listing) {
      return errorResponse(404, "NOT_FOUND", "商品が見つかりません");
    }

    return ok({
      listingId: listing.id,
      amountJpy: parsed.data.amountJpy,
      buyerDisplayName: parsed.data.buyerDisplayName,
      message: "offer を送信しました",
    });
  }

  return errorResponse(405, "METHOD_NOT_ALLOWED", "この操作は利用できません");
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);
  const listing = dataset.listings.find((item) => item.id === segments[0]);

  if (!listing) {
    return errorResponse(404, "NOT_FOUND", "商品が見つかりません");
  }

  const parsed = await parseJsonBody(request, listingSchema.partial());
  if (parsed.error) {
    return parsed.error;
  }

  const response = NextResponse.json({
    data: {
      listing: {
        ...listing,
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      },
      message: "出品情報を更新しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    listingUpdates: {
      ...state.listingUpdates,
      [listing.id]: {
        ...state.listingUpdates[listing.id],
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);
  const listing = dataset.listings.find((item) => item.id === segments[0]);

  if (!listing) {
    return errorResponse(404, "NOT_FOUND", "商品が見つかりません");
  }

  const response = NextResponse.json({
    data: {
      listingId: listing.id,
      status: "deleted",
      message: "出品を削除しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    deletedListingIds: Array.from(new Set([...state.deletedListingIds, listing.id])),
  });
}
