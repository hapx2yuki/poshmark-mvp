import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { settingsSchema } from "@/lib/schemas";
import { ok, parseJsonBody } from "@/lib/server-api";

export async function GET(request: NextRequest) {
  const state = parseDemoState(request);
  return ok(getDemoDataset(state).settings);
}

export async function PATCH(request: NextRequest) {
  const state = parseDemoState(request);
  const parsed = await parseJsonBody(request, settingsSchema);

  if (parsed.error) {
    return parsed.error;
  }

  const response = NextResponse.json({
    data: {
      settings: parsed.data,
      message: "設定を保存しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    settings: parsed.data,
  });
}
