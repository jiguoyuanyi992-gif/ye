import { BPLineChart } from "@/components/bp-line-chart";
import { PageTransition } from "@/components/page-transition";

export default function BPTrendPage() {
  return (
    <PageTransition>
      <h1 className="text-xl font-semibold text-[#4A5D4A] mb-5">血压趋势</h1>
      <BPLineChart />
    </PageTransition>
  );
}
