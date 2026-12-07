import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ToolTabs } from "@/components/tools/ToolTabs";

// / tools　農業ツール集
// 出典：AgriGuide_Next移行_要件定義書v2.0 §2

export const metadata: Metadata = {
  title: "桃・なし・りんごの収益試算と就農準備ツール",
  alternates: { canonical: "/tools" },
  description:
    "福島県北で就農を考える人向けの無料ツール。農業カレンダー、農業適性チェック、就農タイムライン、果樹（もも・なし・りんご）の品目別収益モデルの4つです。",
};

export default function ToolsPage() {
  return (
    <div className="px-5 py-14 sm:px-10 sm:py-[72px]">
      <SectionHeader eye="tools" title="農業ツール集" lead="農業を始める前に、1年の仕事・お金・道のり・相性の目安を確かめられる、4つの無料ツールです。" />
      <div className="mx-auto mt-10 max-w-5xl">
        <ToolTabs />
      </div>
    </div>
  );
}
