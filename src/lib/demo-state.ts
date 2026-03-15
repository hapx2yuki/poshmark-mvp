import { NextRequest, NextResponse } from "next/server";

import { DEMO_COOKIE_MAX_AGE, DEMO_COOKIE_NAME } from "@/lib/constants";
import type { DemoState } from "@/lib/types";

export const EMPTY_DEMO_STATE: DemoState = {
  followedClosetIds: [],
  createdListings: [],
  listingUpdates: {},
  deletedListingIds: [],
  deletedClosetIds: [],
  bundleAdditions: [],
  orderUpdates: {},
  trustCaseUpdates: {},
  documentAdditions: {},
  settings: null,
  profile: null,
};

export function parseDemoState(request: NextRequest) {
  const raw = request.cookies.get(DEMO_COOKIE_NAME)?.value;

  if (!raw) {
    return { ...EMPTY_DEMO_STATE };
  }

  try {
    const decoded = Buffer.from(raw, "base64url").toString("utf-8");
    const parsed = JSON.parse(decoded) as DemoState;
    return {
      ...EMPTY_DEMO_STATE,
      ...parsed,
      followedClosetIds: parsed.followedClosetIds ?? [],
      createdListings: parsed.createdListings ?? [],
      listingUpdates: parsed.listingUpdates ?? {},
      deletedListingIds: parsed.deletedListingIds ?? [],
      deletedClosetIds: parsed.deletedClosetIds ?? [],
      bundleAdditions: parsed.bundleAdditions ?? [],
      orderUpdates: parsed.orderUpdates ?? {},
      trustCaseUpdates: parsed.trustCaseUpdates ?? {},
      documentAdditions: parsed.documentAdditions ?? {},
      settings: parsed.settings ?? null,
      profile: parsed.profile ?? null,
    };
  } catch {
    return { ...EMPTY_DEMO_STATE };
  }
}

export function applyDemoState(
  response: NextResponse,
  nextState: DemoState | null | undefined
) {
  if (!nextState) {
    return response;
  }

  const encoded = Buffer.from(JSON.stringify(nextState), "utf-8").toString(
    "base64url"
  );

  response.cookies.set(DEMO_COOKIE_NAME, encoded, {
    maxAge: DEMO_COOKIE_MAX_AGE,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
