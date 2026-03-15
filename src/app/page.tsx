import type { Metadata } from "next";

import { DashboardScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "ダッシュボード",
};

export default function Page() {
  return <DashboardScreen />;
}
