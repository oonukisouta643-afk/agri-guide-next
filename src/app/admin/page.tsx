import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AdminTabs } from "@/components/admin/AdminTabs";

// / admin　行政・関係団体の方へ（説明資料）
// 2026年12月7日：本線の言い方の変更（12月6日、大貫さんの決定）に合わせ、「提案書素材」から「説明資料」に改めた。
// 出典：AgriGuide_Next移行_要件定義書v2.0 §2「/ admin」
// 内部・行政向けの資料のため、検索エンジンにはインデックスさせない（noindex）。

export const metadata: Metadata = {
  title: "行政・関係団体の方へ（説明資料）",
  description: "県北ふくしまAgri-Guideの、行政・関係団体の方向けの説明資料。",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="px-5 py-14 sm:px-10 sm:py-[72px]">
      <SectionHeader
        eye="admin"
        title="行政・関係団体の方へ（説明資料）"
        lead="県北ふくしまAgri-Guideは、個人が運営する非公式のサイトです。このページは、福島県北地域の行政・農業関係者の方へ、Agri-Guideが何をしているか・何をしていないかをお伝えし、ご意見をうかがうための資料です。とくに、「全体像」タブの「お聞きしたいこと」についてお聞かせください。"
      />
      <div className="mx-auto mt-10 max-w-5xl">
        <AdminTabs />
      </div>
    </div>
  );
}
