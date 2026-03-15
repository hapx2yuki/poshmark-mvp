import { NextRequest, NextResponse } from "next/server";

import { getClosetById, getClosetListings, getDemoDataset, getStats } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { closetUpsertSchema, followClosetSchema } from "@/lib/schemas";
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
    const filtered = applyListQuery(dataset.closets, {
      searchParams,
      searchFields: ["displayName", "styleAxis", "bio", "city"],
      defaultSortBy: "updatedAt",
      transform: (item, params) => {
        const city = params.get("city");
        const trustTier = params.get("trust_tier");

        const matchesCity = !city || city === "all" || item.city === city;
        const matchesTier =
          !trustTier || trustTier === "all" || item.trustTier === trustTier;

        return matchesCity && matchesTier;
      },
    });

    const sortBy = searchParams.get("sort_by");
    const sorted = filtered.sort((left, right) => {
      if (sortBy === "rating") {
        return right.ratingScore - left.ratingScore;
      }

      if (sortBy === "shipping") {
        return left.avgShippingHours - right.avgShippingHours;
      }

      if (sortBy === "followers") {
        return right.followerCount - left.followerCount;
      }

      return right.updatedAt.localeCompare(left.updatedAt);
    });

    const { page, perPage } = getPaging(searchParams);
    return list(sorted, page, perPage);
  }

  if (segments[0] === "stats") {
    return ok(getStats(state).closets);
  }

  const [id, child] = segments;
  const closet = getClosetById(id, state);

  if (!closet) {
    return errorResponse(404, "NOT_FOUND", "closet が見つかりません");
  }

  if (!child) {
    return ok({
      closet,
      listingCount: dataset.listings.filter((listing) => listing.closetId === id).length,
      trustLaneCount: dataset.trustLaneCases.filter((item) => item.closetId === id).length,
    });
  }

  if (child === "listings") {
    const listingParams = request.nextUrl.searchParams;
    const filtered = applyListQuery(getClosetListings(id, state), {
      searchParams: listingParams,
      searchFields: ["title", "brand", "description", "status"],
      defaultSortBy: "updatedAt",
      transform: (item, params) => {
        const status = params.get("status");
        return !status || status === "all" || item.status === status;
      },
    });
    const { page, perPage } = getPaging(listingParams);
    return list(filtered, page, perPage);
  }

  return errorResponse(404, "NOT_FOUND", "該当する closet API がありません");
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const segments = getSegments(await context.params);

  if (segments.length === 2 && segments[1] === "follow") {
    const parsed = await parseJsonBody(request, followClosetSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const closet = getClosetById(segments[0], state);
    if (!closet) {
      return errorResponse(404, "NOT_FOUND", "closet が見つかりません");
    }

    const nextState = {
      ...state,
      followedClosetIds: Array.from(
        new Set([...state.followedClosetIds, closet.id])
      ),
    };

    const response = NextResponse.json({
      data: {
        closetId: closet.id,
        status: "followed",
        message: "closet をフォローしました",
      },
    });

    return applyDemoState(response, nextState);
  }

  return errorResponse(405, "METHOD_NOT_ALLOWED", "この操作は利用できません");
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const segments = getSegments(await context.params);
  const closet = getClosetById(segments[0] ?? "", state);

  if (!closet) {
    return errorResponse(404, "NOT_FOUND", "closet が見つかりません");
  }

  const parsed = await parseJsonBody(request, closetUpsertSchema);
  if (parsed.error) {
    return parsed.error;
  }

  return ok({
    ...closet,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const segments = getSegments(await context.params);
  const closet = getClosetById(segments[0] ?? "", state);

  if (!closet) {
    return errorResponse(404, "NOT_FOUND", "closet が見つかりません");
  }

  const nextState = {
    ...state,
    deletedClosetIds: Array.from(new Set([...state.deletedClosetIds, closet.id])),
  };

  const response = NextResponse.json({
    data: {
      closetId: closet.id,
      status: "deleted",
    },
  });

  return applyDemoState(response, nextState);
}
