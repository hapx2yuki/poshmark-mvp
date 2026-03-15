import type { Metadata } from "next";

import { FeedScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "発見フィード",
};

export default function Page() {
  return <FeedScreen />;
}
