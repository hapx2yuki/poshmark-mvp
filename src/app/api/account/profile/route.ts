import { NextRequest, NextResponse } from "next/server";

import { getDemoDataset } from "@/lib/demo-data";
import { applyDemoState, parseDemoState } from "@/lib/demo-state";
import { profileSchema } from "@/lib/schemas";
import { ok, parseJsonBody } from "@/lib/server-api";

export async function GET(request: NextRequest) {
  const state = parseDemoState(request);
  return ok(getDemoDataset(state).profile);
}

export async function PATCH(request: NextRequest) {
  const state = parseDemoState(request);
  const parsed = await parseJsonBody(request, profileSchema);

  if (parsed.error) {
    return parsed.error;
  }

  const response = NextResponse.json({
    data: {
      profile: parsed.data,
      message: "プロフィールを更新しました",
    },
  });

  return applyDemoState(response, {
    ...state,
    profile: parsed.data,
  });
}
