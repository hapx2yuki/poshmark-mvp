import { NextRequest } from "next/server";

import { getFeedCards, getFeedSuggestions } from "@/lib/demo-data";
import { parseDemoState } from "@/lib/demo-state";
import { applyListQuery, errorResponse, getPaging, getSegments, list, ok } from "@/lib/server-api";

function matchesPriceBand(price: number, priceBand: string | null) {
  if (!priceBand || priceBand === "all") {
    return true;
  }

  if (priceBand === "under-15000") {
    return price < 15000;
  }

  if (priceBand === "15000-30000") {
    return price >= 15000 && price <= 30000;
  }

  if (priceBand === "over-30000") {
    return price > 30000;
  }

  return true;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const searchParams = request.nextUrl.searchParams;
  const state = parseDemoState(request);
  const segments = getSegments(await context.params);

  if (segments[0] === "suggestions") {
    return ok(getFeedSuggestions(state));
  }

  if (segments.length > 0) {
    return errorResponse(404, "NOT_FOUND", "該当するフィード API がありません");
  }

  const cards = getFeedCards(state).map((card) => ({
    ...card,
    latestArrival:
      card.previewListings
        .map((listing) => listing.updatedAt)
        .sort()
        .at(-1) ?? card.closet.updatedAt,
  }));

  const filtered = applyListQuery(cards, {
    searchParams,
    searchFields: ["latestArrival"],
    defaultSortBy: "latestArrival",
    transform: (item, params) => {
      const city = params.get("city");
      const category = params.get("category");
      const q = params.get("q")?.trim().toLowerCase() ?? "";
      const priceBand = params.get("price_band");

      const matchesCity = !city || city === "all" || item.closet.city === city;
      const matchesCategory =
        !category ||
        category === "all" ||
        item.previewListings.some((listing) => listing.category === category);
      const matchesPrice = item.previewListings.some((listing) =>
        matchesPriceBand(listing.priceJpy, priceBand)
      );
      const matchesQuery =
        q.length === 0 ||
        item.closet.displayName.toLowerCase().includes(q) ||
        item.closet.styleAxis.toLowerCase().includes(q) ||
        item.previewListings.some(
          (listing) =>
            listing.title.toLowerCase().includes(q) ||
            listing.brand.toLowerCase().includes(q)
        );

      return matchesCity && matchesCategory && matchesPrice && matchesQuery;
    },
  });

  const sortBy = searchParams.get("sort_by");
  const sorted = filtered.sort((left, right) => {
    if (sortBy === "rating") {
      return right.closet.ratingScore - left.closet.ratingScore;
    }

    if (sortBy === "shipping") {
      return left.closet.avgShippingHours - right.closet.avgShippingHours;
    }

    return right.latestArrival.localeCompare(left.latestArrival);
  });

  const { page, perPage } = getPaging(searchParams);
  return list(sorted, page, perPage);
}
