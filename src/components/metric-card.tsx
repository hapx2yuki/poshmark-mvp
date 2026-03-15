import { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  trend,
  icon,
}: {
  label: string;
  value: string;
  trend: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="border-border/70 bg-card/95 hover:shadow-md transition-shadow duration-150">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-3xl font-semibold tracking-tight text-foreground">
          {value}
        </div>
        <div className="inline-flex items-center gap-1 text-sm text-emerald-700">
          <ArrowUpRight className="h-4 w-4" />
          {trend}
        </div>
      </CardContent>
    </Card>
  );
}
