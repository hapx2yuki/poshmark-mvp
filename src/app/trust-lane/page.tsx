import type { Metadata } from "next";

import { TrustLaneScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "Trust Lane",
};

export default function Page() {
  return <TrustLaneScreen />;
}
