import type { Metadata } from "next";

import { SellScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "出品",
};

export default function Page() {
  return <SellScreen />;
}
