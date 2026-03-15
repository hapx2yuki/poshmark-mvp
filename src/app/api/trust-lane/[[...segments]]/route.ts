import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset, getStats } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import {
  trustLaneDocumentSchema,
  trustLanePrecheckSchema,
  trustLaneStatusSchema,
} from "@/lib/schemas";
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

  if (segments[0] === "cases" && (!segments[1] || segments[1] === "search")) {
    const filtered = applyListQuery(dataset.trustLaneCases, {
      searchParams,
      searchFields: ["code", "brand", "sellerDisplayName", "status", "stage"],
      defaultSortBy: "updatedAt",
      transform: (item, params) => {
        const status = params.get("status");
        const priority = params.get("priority");

        const matchesStatus = !status || status === "all" || item.status === status;
        const matchesPriority =
          !priority || priority === "all" || item.priority === priority;

        return matchesStatus && matchesPriority;
      },
    });
    const { page, perPage } = getPaging(searchParams);
    return list(filtered, page, perPage);
  }

  if (segments[0] === "cases" && segments[1] === "stats") {
    return ok(getStats(state).trustLaneCases);
  }

  if (segments[0] === "cases" && segments[1]) {
    const trustCase = dataset.trustLaneCases.find((item) => item.id === segments[1]);

    if (!trustCase) {
      return errorResponse(404, "NOT_FOUND", "Trust Lane 案件が見つかりません");
    }

    return ok(trustCase);
  }

  return errorResponse(404, "NOT_FOUND", "該当する Trust Lane API がありません");
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ segments?: string[] }> }
) {
  const state = parseDemoState(request);
  const dataset = getDemoDataset(state);
  const segments = getSegments(await context.params);

  if (segments[0] === "precheck") {
    const parsed = await parseJsonBody(request, trustLanePrecheckSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const required =
      parsed.data.priceJpy >= 45000 ||
      (parsed.data.category === "bags" && parsed.data.priceJpy >= 30000);

    return ok({
      required,
      reason: required
        ? "高額帯またはバッグカテゴリのため Trust Lane 対象です"
        : "通常商品として公開できます",
    });
  }

  if (
    segments[0] === "cases" &&
    segments[1] &&
    segments[2] === "documents"
  ) {
    const parsed = await parseJsonBody(request, trustLaneDocumentSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const trustCase = dataset.trustLaneCases.find((item) => item.id === segments[1]);
    if (!trustCase) {
      return errorResponse(404, "NOT_FOUND", "Trust Lane 案件が見つかりません");
    }

    const response = NextResponse.json({
      data: {
        caseId: trustCase.id,
        documentType: parsed.data.documentType,
        message: "追加資料を提出しました",
      },
    });

    return applyDemoState(response, {
      ...state,
      documentAdditions: {
        ...state.documentAdditions,
        [trustCase.id]: (state.documentAdditions[trustCase.id] ?? 0) + 1,
      },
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

  if (!(segments[0] === "cases" && segments[1])) {
    return errorResponse(404, "NOT_FOUND", "Trust Lane 案件が見つかりません");
  }

  const trustCase = dataset.trustLaneCases.find((item) => item.id === segments[1]);
  if (!trustCase) {
    return errorResponse(404, "NOT_FOUND", "Trust Lane 案件が見つかりません");
  }

  const parsed = await parseJsonBody(request, trustLaneStatusSchema);
  if (parsed.error) {
    return parsed.error;
  }

  const response = NextResponse.json({
    data: {
      ...trustCase,
      status: parsed.data.status,
      reviewerNote: parsed.data.reviewerNote,
      updatedAt: new Date().toISOString(),
      message: "審査状態を更新しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    trustCaseUpdates: {
      ...state.trustCaseUpdates,
      [trustCase.id]: {
        ...state.trustCaseUpdates[trustCase.id],
        status: parsed.data.status,
        reviewerNote: parsed.data.reviewerNote,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}
