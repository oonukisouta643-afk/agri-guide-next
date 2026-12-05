import type { Metadata } from "next";
import { HeroDay } from "@/components/home/HeroDay";
import { How } from "@/components/sections/How";
import { SimCta } from "@/components/sections/SimCta";
import { Field } from "@/components/sections/Field";
import { ProduceShowcase } from "@/components/sections/ProduceShowcase";
import { Tools } from "@/components/sections/Tools";
import { Regions } from "@/components/sections/Regions";
import { RoadmapSection } from "@/components/sections/RoadmapSection";
import { Contact } from "@/components/sections/Contact";

// トップページ（/）
// 出典：AgriGuide_Next移行_要件定義書v2.0 §5、OLD版 index.html（旧サイト）の実際のセクション順序
// 2026年10月27日：AdminSection（/admin へのリンク）を外した。/admin はサイト内からリンクしない（ハンドブック第4章）。
// 2026年10月28日：ファーストビューを Hero から HeroDay（今の文言のまま、右に季節ごとの農家の一日）に替えた（大貫さんの判断）。
// 2026年11月3日：Story（地域・行政側の課題の数字、情報格差の見出し、運営者の語り）を外した。読み手は就農を考える個人で、
// その判断材料にならないため（大貫さんの判断）。運営の説明は Contact の上に短く置いた。Story.tsx は /lab の見本が使っている。
// 2026年12月5日：StatsStrip（国の予算額と上限額の数字の帯）を外した。予算は毎年変わり、読み手の判断材料になりにくいため
// （東京後の運営の案「数字を出す場所を減らす」1回目、大貫さんの判断）。StatsStrip.tsx は /lab の見本が使っている。
// セクション順序：HeroDay→How→SimCta→Field→ProduceShowcase→Tools→Regions→RoadmapSection→Contact
// 2026年8月20日：OLD版との突合で欠落していたセクション（StatsStrip・SimCta・AdminSection・
// ProduceShowcase・RoadmapSection等）を復元。
// 2026年8月20日：チーム紹介セクション・連携調整中の機関チップは引き続き非掲載
// （運営者個人・協力者の情報を最小化する方針のため、意図的な除外）。

// 2026年10月28日：canonical を付けた（各ページも同じ。metadataBase の www 付きの URL になる）。
// layout に置くと全ページが / を指してしまうので、ページごとに書く。
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <HeroDay />
      <How />
      <SimCta />
      <Field />
      <ProduceShowcase />
      <Tools />
      <Regions />
      <RoadmapSection />
      <Contact />
    </>
  );
}
