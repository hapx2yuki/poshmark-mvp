import { NextRequest } from "next/server";

import {
  getCategoryShare,
  getDashboardSummary,
  getDashboardTrends,
  getRecentActivities,
} from "@/lib/demo-data";
import { parseDemoState } from "@/lib/demo-state";
import { errorResponse, getSegments, ok } from "@/lib/server-api";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const segments = getSegments(await context.params);

  if (segments.length === 0 || segments[0] === "summary") {
    return ok(getDashboardSummary(state));
  }

  if (segments[0] === "trends") {
    return ok({
      series: getDashboardTrends(),
      categoryShare: getCategoryShare(),
    });
  }

  if (segments[0] === "activities") {
    return ok(getRecentActivities());
  }

  return errorResponse(404, "NOT_FOUND", "該当するダッシュボード API がありません");
}
