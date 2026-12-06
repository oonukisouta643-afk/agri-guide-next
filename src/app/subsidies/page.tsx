import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WarningBox } from "@/components/ui/WarningBox";
import { SubsidyTabs } from "@/components/subsidies/SubsidyTabs";
import { MUNICIPALITY_KEYS, subsidyRegions } from "@/data/subsidies";

// / subsidies　補助金・支援制度一覧
// 出典：旧サイト（Netlify版）agri-subsidies.html（2026年8月20日調査・作成）をNext.js版へ移植。
// 福島県・県北6市町村（伊達市／桑折町／国見町／二本松市／大玉村／本宮市）・JAふくしま未来の
// 就農支援制度を地域タブで切り替えて確認できるページ。

export const metadata: Metadata = {
  title: "福島県北の新規就農 補助金・支援制度一覧（国・県＋6市町村）",
  alternates: { canonical: "/subsidies" },
  description:
    "福島県北（伊達市・桑折町・国見町・二本松市・大玉村・本宮市）で新規就農に使える補助金・支援制度の一覧です。国・県の制度（就農準備資金・経営開始資金など）と各市町村の独自制度、JAふくしま未来の支援を、出典と確認日つきでまとめています。個人が運営する非公式のまとめです。",
};

export default function SubsidiesPage() {
  return (
    <div className="px-5 py-14 sm:px-10 sm:py-[72px]">
      <SectionHeader
        eye="subsidy guide"
        title="県北6市町村＋国・県の新規就農 補助金・支援制度一覧"
        lead="新規就農・農業経営に関する補助金は、市町村ごとに制度も窓口も異なります。地域を選んで、使えそうな制度を確認してください。"
      />

      <div className="mx-auto mt-6 max-w-5xl space-y-4">
        <WarningBox type="warn">
          掲載内容は、2026年8月20日の調査をもとに、10月に公式の資料で金額・要件を確かめ直したものです。金額・要件は変更される場合があるため、申請前に必ず各窓口へ直接ご確認ください。「要確認」表示のある項目は、公式サイト上で金額や詳細が確認できなかったものです。
        </WarningBox>

        {/* 出典：ResultScreen.tsxの④.5と同内容。地域を比較検討するこのページでも
            同じ期待値調整メッセージを伝えるために追加（2026年9月5日）。 */}
        <WarningBox type="info">
          <p className="font-bold">🤝 地域に受け入れられるまでの実態</p>
          <p className="mt-1 leading-relaxed">
            補助金・制度と同じくらい重要なのが、地域のコミュニティとの関係づくりです。現地の農家・行政・JA・農業普及機関への取材を通じて見えてきたことですが、新規就農者は地域おこし協力隊や地元出身者（Uターン）のケースが中心で、農地や技術の引き継ぎも地域の人間関係の中で進むことが多いようです。比較検討の段階から、研修や農業体験などで早めに現地に顔を出しておくことをおすすめします。
          </p>
          <p className="mt-2 text-xs opacity-80">
            ※ 桑折町の新規就農者・行政関係者への取材をもとにした実態把握であり、網羅的な調査結果ではありません。
          </p>
        </WarningBox>
      </div>

      {/* 2026年12月5日：市町村ごとのページへのリンク。タブの中身は検索エンジンに読まれにくいため、各市町村を1ページずつにした。 */}
      <nav className="mx-auto mt-10 max-w-5xl" aria-label="市町村ごとの補助金・支援制度">
        <p className="text-sm font-bold text-ink">市町村ごとのページ</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {MUNICIPALITY_KEYS.map((key) => {
            const region = subsidyRegions.find((r) => r.key === key);
            if (!region) return null;
            return (
              <li key={key}>
                <Link
                  href={`/subsidies/${key}`}
                  className="inline-block rounded border border-green-200 bg-white px-3 py-2 text-sm font-bold text-ink hover:bg-green-50"
                >
                  {region.name}の補助金
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-auto mt-10 max-w-5xl">
        <SubsidyTabs />
      </div>

      <p className="mx-auto mt-10 max-w-5xl rounded-lg bg-white p-4 text-xs leading-relaxed text-muted shadow">
        このページは、各自治体・県・JAの公開情報（2026年8月20日に調査、10月に確かめ直し）をもとに作成した参考情報です。制度は年度ごとに変更・終了する場合があります。実際の申請にあたっては、必ず各窓口に最新の内容をご確認ください。誤りにお気づきの場合はお問い合わせよりご連絡いただけると助かります。
      </p>
    </div>
  );
}
