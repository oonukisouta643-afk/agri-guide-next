import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WarningBox } from "@/components/ui/WarningBox";
import { SubsidyRegionPanel } from "@/components/subsidies/SubsidyRegionPanel";
import { MUNICIPALITY_KEYS, subsidyRegions } from "@/data/subsidies";

// / subsidies / [municipality]　市町村ごとの補助金・支援制度（2026年12月5日）
// /subsidies は地域をタブで切り替える作り（クライアント側）で、検索エンジンには最初のタブ（福島県）しか読まれない。
// 「伊達市 新規就農 補助金」のように市町村名で調べる人の入口として、6市町村を1ページずつ静的に出す。
// 中身は src/data/subsidies.ts のデータだけ（新しい数字・制度は足さない）。国・県・JA の制度は /subsidies に任せ、ここでは重ねて載せない。

function getRegion(key: string) {
  if (!(MUNICIPALITY_KEYS as readonly string[]).includes(key)) return undefined;
  return subsidyRegions.find((r) => r.key === key);
}

export const dynamicParams = false;
export function generateStaticParams() {
  return MUNICIPALITY_KEYS.map((municipality) => ({ municipality }));
}

type Props = { params: Promise<{ municipality: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { municipality } = await params;
  const region = getRegion(municipality);
  if (!region) return {};
  return {
    title: `${region.name}の新規就農 補助金・支援制度`,
    alternates: { canonical: `/subsidies/${region.key}` },
    description: `${region.name}（福島県）で新規就農を考える人向けに、${region.name}の補助金・支援制度と窓口をまとめています。出典と確認日つき。国・県の制度は別のページにまとめています。個人が運営する非公式のまとめです。`,
  };
}

export default async function MunicipalitySubsidiesPage({ params }: Props) {
  const { municipality } = await params;
  const region = getRegion(municipality);
  if (!region) notFound();

  const others = MUNICIPALITY_KEYS.filter((k) => k !== region.key)
    .map((k) => subsidyRegions.find((r) => r.key === k))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <div className="px-5 py-14 sm:px-10 sm:py-[72px]">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm">
          <Link href="/subsidies" className="font-bold text-green-700 hover:underline">
            ← 県北6市町村＋国・県の補助金・支援制度一覧
          </Link>
        </p>
        <p className="mt-6 font-mono text-xs font-bold lowercase tracking-widest text-green-700">
          subsidy guide
        </p>
        <h1 className="mt-2 text-ink">{region.name}の新規就農 補助金・支援制度</h1>
        <p className="mt-3 text-muted">
          {region.name}（福島県）で農業を始めたい人向けに、{region.name}の補助金・支援制度と窓口をまとめています。対象になるかは、条件によって変わります。国・県の制度（就農準備資金・経営開始資金など）とJAふくしま未来の支援は、
          <Link href="/subsidies" className="font-bold text-green-700 hover:underline">
            一覧のページ
          </Link>
          にまとめています。
        </p>

        <div className="mt-6">
          <WarningBox type="warn">
            掲載内容は、公式の情報をもとにまとめたものです。調べた日・確認した日は、下の出典の欄にあります。金額・要件は変更される場合があるため、申請前に必ず窓口へ直接ご確認ください。「要確認」表示のある項目は、公式サイト上で金額や詳細が確認できなかったものです。
          </WarningBox>
        </div>

        <div className="mt-10">
          <SubsidyRegionPanel region={region} />
        </div>

        <div className="mt-10 rounded-lg bg-white p-5 shadow">
          <p className="font-bold text-ink">農業を始めるか迷っている方へ</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            福島県北で農業を始めるか迷っている方の相談を、このサイトの運営者（個人）がうかがっています。公的な窓口ではありません。相談は無料で、地域に知り合いがいない方も歓迎です。市町村・団体・農家の方への紹介をお約束するものではありません。
          </p>
          <p className="mt-3 text-sm">
            <Link href="/soudan" className="font-bold text-green-700 hover:underline">
              相談のページへ →
            </Link>
          </p>
        </div>

        <nav className="mt-10" aria-label="ほかの市町村の補助金・支援制度">
          <p className="text-sm font-bold text-ink">ほかの市町村の補助金・支援制度</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {others.map((r) => (
              <li key={r.key}>
                <Link
                  href={`/subsidies/${r.key}`}
                  className="inline-block rounded border border-green-200 bg-white px-3 py-2 text-sm font-bold text-ink hover:bg-green-50"
                >
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-10 rounded-lg bg-white p-4 text-xs leading-relaxed text-muted shadow">
          このページは、{region.name}の公開情報をもとに作成した参考情報です。個人が運営する非公式のまとめで、{region.name}が作ったものではありません。制度は年度ごとに変更・終了する場合があります。実際の申請にあたっては、必ず窓口に最新の内容をご確認ください。
        </p>
      </div>
    </div>
  );
}
