"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { WarningBox } from "@/components/ui/WarningBox";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import type { SimulatorState } from "@/lib/simulator/types";
import {
  calcFunding,
  calcRegionMatch,
  calcTimingAlerts,
  calcMotivationLevel,
  nextStepByLevel,
  buildMailto,
  encodeStateToParam,
  type SubsidyBadge,
} from "@/lib/simulator/calculations";
import { windowReferrals } from "@/data/windowReferral";
import { buildRoadmap } from "@/data/roadmap";
import { trackEvent } from "@/lib/analytics";
import { describeAnswers, isNotifyEnabled, sendSimulatorNotice } from "@/lib/simulator/notify";
import { ContactRequestForm } from "@/components/simulator/ContactRequestForm";

// シミュレーター結果画面（12要素）
// 出典：AgriGuide_Next移行_要件定義書v2.0 §6「結果画面の表示順序」
// ／agri-simulator-v4.html（旧版）の結果画面（293〜391行目）から仮データ表示バナー・
// コスト表・4リンクグリッド・免責文言などを移植。

const subsidyBadgeColor: Record<SubsidyBadge, "green" | "gold" | "red"> = {
  ok: "green",
  req: "gold",
  no: "red",
};

const subsidyBadgeText: Record<SubsidyBadge, string> = {
  ok: "対象可能性あり",
  req: "要件確認必要",
  no: "対象外",
};

// 旧版「ふくのうへの4リンクグリッド」（344〜359行目）を移植。
// 4つ目の相談リンクは/support/（Q10回答連動のwindowReferralで使う/syuno/とは別ページ）。
// 「お試し就農生」の内容の出典：ふくのう「お試し就農生募集」https://start-fukuagri.jp/trainee/ （2026年10月27日に確認）。
// 1〜3日の無料体験ではなく、時給制の研修生として県内の農業法人等で働き、研修後の雇用就農を目指す仕組み。
const fukunouLinks = [
  {
    href: "https://start-fukuagri.jp/trainee/",
    icon: "🌱",
    title: "お試し就農生",
    desc: "農業法人などで働く時給制の研修",
  },
  {
    href: "https://start-fukuagri.jp/procedure/",
    icon: "📋",
    title: "就農までのステップ",
    desc: "ふくのう公式・全体の流れを確認",
  },
  {
    href: "https://start-fukuagri.jp/modelcase/",
    icon: "👨‍🌾",
    title: "就農ロールモデル",
    desc: "就農した方の実例",
  },
  {
    href: "https://start-fukuagri.jp/support/",
    icon: "📞",
    title: "就農支援センターに相談",
    desc: "ふくのうから申し込み・就農前でもOK",
  },
];

type ResultScreenProps = {
  answers: SimulatorState;
  onRestart: () => void;
  /** 10問に答えて出た結果なら true。共有用URL（?sim=）で開いた結果は false で、運営者には送らない */
  answeredHere: boolean;
};

export function ResultScreen({ answers, onRestart, answeredHere }: ResultScreenProps) {
  const funding = useMemo(() => calcFunding(answers), [answers]);
  const regionMatches = useMemo(() => calcRegionMatch(answers), [answers]);
  const level = useMemo(() => calcMotivationLevel(answers), [answers]);
  const nextStep = useMemo(() => nextStepByLevel(level), [level]);
  const mailtoHref = useMemo(() => buildMailto(answers), [answers]);
  const roadmap = useMemo(() => buildRoadmap(answers), [answers]);
  const windowReferral = windowReferrals[answers.window ?? "any"];

  const [currentMonth, setCurrentMonth] = useState<number | null>(null);
  useEffect(() => {
    setCurrentMonth(new Date().getMonth() + 1);
  }, []);

  // GA4：結果画面を表示した時点で、就農意欲レベル（Lv1〜3）をパラメータ付きで送信。
  // 個人を特定する情報は含めない。市町村への紹介料モデル検討のため、
  // 「Lv3（実行層）到達者数」をGA4上で追えるようにする目的。
  useEffect(() => {
    trackEvent("simulator_result_view", { motivation_level: level });
  }, [level]);

  // 運営者への通知（2026年11月3日）：10問に答えた結果だけを1回送る。氏名・連絡先は含めない。
  // 開発時の StrictMode で effect が2回走っても1回にするため ref で止める。
  const notified = useRef(false);
  useEffect(() => {
    if (!answeredHere || notified.current) return;
    notified.current = true;
    void sendSimulatorNotice({ kind: "result", answers: describeAnswers(answers), level });
  }, [answeredHere, answers, level]);
  const timingAlerts = useMemo(
    () => (currentMonth ? calcTimingAlerts(answers.crops.filter((c) => c !== "any"), currentMonth) : []),
    [answers.crops, currentMonth]
  );

  const [shareState, setShareState] = useState<"idle" | "copied">("idle");
  function handleShare() {
    const param = encodeStateToParam(answers);
    const url = `${window.location.origin}/simulator?sim=${param}`;
    navigator.clipboard
      .writeText(url)
      .then(() => setShareState("copied"))
      .catch(() => setShareState("idle"));
    setTimeout(() => setShareState("idle"), 2500);
  }

  return (
    <div className="mx-auto max-w-content space-y-6">
      {/* 仮データ表示中バナー（旧版.draft-notice、294行目の移植） */}
      <Reveal>
        <WarningBox type="warn">
          <p className="font-bold">⚠️ 仮データを含みます（農家さんへの聞き取りがそろったら更新します）</p>
          <p className="mt-1">
            農機・設備の初期費用は出典未確認の仮データです。農地賃借料は伊達市の公表値を例として示しています（下の表の注記参照）。福島県北地域の実データは聞き取りがそろったら更新します。
          </p>
        </WarningBox>
      </Reveal>

      {/* 結果ヒーロー見出し（旧版.r-title、523行目：年代・家族構成・目標年収） */}
      <Reveal>
        <div className="rounded-lg bg-gradient-to-br from-green-900 to-[#0E2210] p-6 text-center text-white">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
            シミュレーション結果
          </p>
          <p className="mt-2 font-serif text-base font-black leading-relaxed">
            {funding.titleText}
          </p>
        </div>
      </Reveal>

      {/* ① KPIサマリー */}
      <Reveal>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card className="text-center">
            <p className="text-xs text-muted">条件が合えば使える資金の上限</p>
            <p className="mt-1 font-serif text-xl font-bold text-green-700">
              {funding.maxSubsidyText}
            </p>
            <p className="mt-1 text-xs text-muted">{funding.maxSubsidyNote}</p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-muted">あなたが選んだ就農の希望時期（推定ではありません）</p>
            <p className="mt-1 font-serif text-xl font-bold text-green-700">
              {funding.durationEstimateText}
            </p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-muted">農機・設備の初期費用（出典未確認の仮データ）</p>
            <p className="mt-1 font-serif text-xl font-bold text-green-700">
              {funding.initialCostEstimateText}
            </p>
          </Card>
        </div>
      </Reveal>

      {/* ② 補助金リスト */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">利用できそうな補助金・支援制度</h3>
          <ul className="mt-3 space-y-3">
            {funding.subsidyItems.map((item) => (
              <li key={item.name} className="border-b border-green-200 pb-3 last:border-b-0">
                <div className="flex flex-wrap items-start gap-2">
                  <span className="text-xl leading-none">{item.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{item.name}</span>
                      <Badge text={subsidyBadgeText[item.badge]} color={subsidyBadgeColor[item.badge]} />
                    </div>
                    <p className="mt-1 text-sm font-bold text-green-700">{item.amountText}</p>
                    <p className="text-xs text-muted">{item.note}</p>
                    {item.warn && (
                      <WarningBox type="warn" className="mt-2 text-xs">
                        ⚠ {item.warn}
                      </WarningBox>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 text-center">
            <Link
              href="/subsidies"
              className="inline-block rounded-full border border-green-200 px-5 py-2 text-xs font-bold text-green-700 hover:bg-green-50"
            >
              県北6市町村＋県の補助金一覧を見る →
            </Link>
          </div>
        </Card>
      </Reveal>

      {/* ③ 農地・初期費用テーブル（旧版308〜334行目の5行構成を移植。2026年10月27日に根拠のない「合計上限」の行を外して4行） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">農地・初期費用の目安</h3>
          <p className="mt-2 text-xs text-muted">
            ※ 農地賃借料は、伊達市農業委員会「賃借料情報」（令和7年に締結された賃貸借、畑の平均9,400円/10a・年、最高18,000円・最低3,400円）を例として示したものです（2027年1月1日に確認：https://www.city.fukushima-date.lg.jp/uploaded/attachment/76076.pdf）。他の市町村・園地の条件で変わります。農機・設備の初期費用50〜300万円は出典未確認の仮データで、根拠になる統計は確認できていません。
          </p>
          <table className="mt-3 w-full text-sm">
            <tbody>
              <tr className="border-b border-green-200">
                <td className="py-2 text-muted">農地賃借料（伊達市・畑の平均の例）</td>
                <td className="py-2 text-right font-mono font-bold text-ink">約1万円/反・年</td>
              </tr>
              <tr className="border-b border-green-200 bg-green-50/40">
                <td className="py-2 text-muted">農機・設備（初期・出典未確認の仮データ）</td>
                <td className="py-2 text-right font-mono font-bold text-ink">50〜300万円</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-4 text-center">
            <Link
              href="/tools#profit"
              className="inline-block rounded-full border border-green-200 px-5 py-2 text-xs font-bold text-green-700 hover:bg-green-50"
            >
              もも・なし・りんごの初期投資と所得の試算を見る →
            </Link>
          </div>
        </Card>
      </Reveal>

      {/* ④ 地域マッチング（要件定義書§6の表示順序一覧で「常時表示」と明記されているため、
          スコアが0でも候補地域を表示する。品目を選択した場合はより精度の高い候補になる） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">おすすめの地域</h3>
          <p className="mt-1 text-xs text-muted">
            ※ 仮データです。
          </p>
          <div className="mt-3 space-y-3">
            {regionMatches.map((match) => (
              <div
                key={match.region.key}
                className={`rounded border-l-4 p-4 ${
                  match.isTop ? "border-green-700 bg-green-50" : "border-gold bg-[#fbf3e3]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge text={match.isTop ? "おすすめ" : "次点"} color={match.isTop ? "green" : "gold"} />
                  <span className="font-bold text-ink">{match.region.name}</span>
                  <span className="ml-auto text-xs text-muted">{match.region.tag}</span>
                </div>
                {match.reasons.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {match.reasons.map((reason, i) => (
                      <span
                        key={i}
                        className="rounded-sm bg-white px-2 py-0.5 text-xs text-ink"
                      >
                        ✓ {reason}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-sm text-ink">{match.region.push}</p>
                {!match.isTop && (
                  <p className="mt-1 text-xs text-muted">⚠ {match.region.tradeoff}</p>
                )}
                <ExternalLink
                  href={match.region.link}
                  className="mt-2 inline-block text-sm font-bold text-green-700 hover:underline"
                  onClick={() =>
                    trackEvent("region_referral_click", {
                      region_key: match.region.key,
                      region_name: match.region.name,
                      is_top: match.isTop,
                      motivation_level: level,
                      source: "simulator_result",
                    })
                  }
                >
                  詳細を確認する →
                </ExternalLink>
              </div>
            ))}
          </div>
        </Card>
      </Reveal>

      {/* ④.5 地域コミュニティとの関わり方（期待値調整）
          出典：2026年8月29日・桑折町で新規就農4年目の果樹農家さんへのインタビューと、
          2026年9月3日・伊達市農政課／JAふくしま未来／県北農林事務所（普及所）同席の合同相談会
          （claude/2026-09-03_伊達市合同相談会_結果.md）で複数の立場から共通して伺った内容。
          「情報を知っている」だけでなく地域コミュニティとの信頼構築が就農の実質的なハードルに
          なっている、という実態を事前に伝え、期待値調整をする目的で追加（意義性整理.md 8/29・
          9/3追記の「見えない壁の可視化」を反映）。まだ限られた取材件数がもとになっている
          ため、断定的な書き方は避けている。 */}
      <Reveal>
        <WarningBox type="info">
          <p className="font-bold">🤝 地域に受け入れられるまでの実態</p>
          <p className="mt-1 leading-relaxed">
            現地の農家・行政・JA・農業普及機関への取材を通じて見えてきたことですが、新規就農では「情報を知っている」ことと同じくらい、地域のコミュニティに時間をかけて信頼してもらうことが重要になる場面が多いようです。実際、新規就農者は地域おこし協力隊や地元出身者（Uターン）のケースが中心で、縁もゆかりもない状態からいきなり就農するケースは今のところ多くありません。農地や技術の引き継ぎも、地域の人間関係の中で進むことが多いと言われています。
          </p>
          <p className="mt-2 leading-relaxed">
            就農を具体的に考え始めたら、研修や農業体験などを通じて早めに現地に顔を出す機会を作ることをおすすめします。
          </p>
          <p className="mt-2 text-xs opacity-80">
            ※ 桑折町の新規就農者・行政関係者への取材をもとにした実態把握であり、網羅的な調査結果ではありません。地域・品目によって状況は異なる場合があります。
          </p>
        </WarningBox>
      </Reveal>

      {/* ⑤ タイミング警告 */}
      {timingAlerts.length > 0 &&
        timingAlerts.map((alert) => (
          <Reveal key={alert.crop}>
            <WarningBox type={alert.urgent ? "warn" : "tip"}>
              <p className="font-bold">
                {alert.urgent ? "⏰ 動き始めるなら今がタイミングです" : "📅 農業には申し込みの旬があります"}
              </p>
              <p className="mt-1" dangerouslySetInnerHTML={{ __html: alert.messageHtml }} />
              <p className="mt-1 text-xs opacity-80">{alert.seasonText}</p>
            </WarningBox>
          </Reveal>
        ))}

      {/* ⑥ 似た条件の人カードは、作った人物だったため2026年10月28日に外した（本物の話がそろったら作り直す） */}

      {/* ⑦ 窓口斡旋ボックス（旧版WINDOWSオブジェクト：desc・per-window色テーマを移植） */}
      <Reveal>
        <div
          className="rounded-lg border p-6"
          style={{ background: windowReferral.bg, borderColor: windowReferral.border }}
        >
          <p className="text-xs font-bold" style={{ color: windowReferral.color }}>
            📞 あなたへのおすすめ相談窓口
          </p>
          <h3 className="mt-2 font-bold text-ink">{windowReferral.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">{windowReferral.desc}</p>
          <a
            href={windowReferral.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded px-4 py-2 text-sm font-bold text-white hover:opacity-90"
            style={{ background: windowReferral.color }}
            onClick={() =>
              trackEvent("window_referral_click", {
                window_key: windowReferral.key,
                window_name: windowReferral.name,
                motivation_level: level,
              })
            }
          >
            {windowReferral.label} →
          </a>
        </div>
      </Reveal>

      {/* ⑦.5 相談ページへの入口（2026年11月1日に追加。文言は /soudan とトップのカードにそろえた） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">農業を始めるか迷っている方へ</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            この結果をもとに、お金のことや何から始めればいいかの相談を受け付けています（無料）。地域に知り合いがいない方も歓迎です。紹介をお約束するものではありません。
          </p>
          <div className="mt-4">
            <Link
              href="/soudan"
              onClick={() => trackEvent("soudan_link_click", { source: "simulator_result" })}
              className="inline-block rounded bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-green-600"
            >
              相談ページを見る →
            </Link>
          </div>
        </Card>
      </Reveal>

      {/* ⑧ 次のステップ（就農意欲レベルはユーザーに見せない） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">次のステップ</h3>
          <p className="mt-2 text-sm text-ink">{nextStep.message}</p>
          <ExternalLink
            href={nextStep.url}
            className="mt-3 inline-block text-sm font-bold text-green-700 hover:underline"
          >
            詳しく見る →
          </ExternalLink>
        </Card>
      </Reveal>

      {/* ⑨ 就農ロードマップ（回答内容に応じて動的に3〜5ステップを構築） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">就農ロードマップ</h3>
          {/* 2026年12月5日：金額は「時点つきで残す」（運営者の判断）。時点は下の免責事項と同じ確認月。 */}
          <p className="mt-1 text-xs text-muted">
            金額は公式資料で確かめた時点のものです（制度ごとに確認日が異なり、一部は2027年1月1日に確認しています）。年度で変わることがあるので、申し込む前に窓口で確かめてください。
          </p>
          <div className="mt-4 space-y-4">
            {roadmap.map((step, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-2xl">{step.icon}</span>
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wide text-green-700">
                    {step.phase}
                  </p>
                  <p className="font-bold text-ink">{step.title}</p>
                  <p className="text-sm text-muted">{step.description}</p>
                  <ul className="mt-1 list-inside list-disc text-xs text-muted">
                    {step.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  {step.warn && (
                    <WarningBox type="warn" className="mt-2 text-xs">
                      ⚠ {step.warn}
                    </WarningBox>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </Reveal>

      {/* ⑩ ふくのうへの4リンクグリッド（旧版344〜359行目のアイコン＋説明カード構成を移植） */}
      <Reveal>
        <Card>
          <h3 className="font-bold text-ink">次のステップ：就農支援センターに相談する</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            シミュレーションで方向性が見えてきたら、県の就農サイト「ふくのう」から、福島県農業経営・就農支援センターへの相談を申し込めます。ふくのうには、県内の農業法人などで働く時給制の研修「お試し就農生」の募集や、就農の手順の案内もあります。
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {fukunouLinks.map((link) => (
              <ExternalLink
                key={link.href}
                href={link.href}
                className="block rounded-lg border border-green-200 bg-green-50 px-3 py-2 hover:bg-green-100"
              >
                <p className="text-sm font-bold text-green-700">
                  {link.icon} {link.title}
                </p>
                <p className="mt-0.5 text-xs text-muted">{link.desc}</p>
              </ExternalLink>
            ))}
          </div>
        </Card>
      </Reveal>

      {/* ⑩.5 返事がほしい方の連絡先（任意。2026年11月3日に追加） */}
      {isNotifyEnabled && (
        <Reveal>
          <ContactRequestForm answers={answers} level={level} />
        </Reveal>
      )}

      {/* ⑪ メール相談CTA */}
      <Reveal>
        <div className="text-center">
          <a
            href={mailtoHref}
            className="inline-block rounded bg-green-700 px-6 py-3 font-bold text-white hover:bg-green-600"
          >
            メールで相談する
          </a>
        </div>
      </Reveal>

      {/* URLシェア（F-30・F-36） */}
      <Reveal>
        <div className="text-center">
          <button
            type="button"
            onClick={handleShare}
            className="text-sm font-bold text-green-700 hover:underline"
          >
            {shareState === "copied" ? "リンクをコピーしました ✓" : "この結果をシェアする（リンクをコピー）"}
          </button>
        </div>
      </Reveal>

      {/* ⑫ 再シミュレーションボタン */}
      <Reveal>
        <div className="text-center">
          <Button variant="secondary" onClick={onRestart}>
            もう一度シミュレーションする
          </Button>
        </div>
      </Reveal>

      {/* 免責事項（旧版.disc、388行目の移植） */}
      <Reveal>
        <p className="rounded bg-black/[.03] p-3 text-[11px] leading-relaxed text-muted">
          ※ 本シミュレーションは概算です（補助金の金額は公式資料で確認した時点のもので、一部は2027年1月1日に確認）。補助金の受給には各制度の要件を満たす必要があります。実際の金額・条件は申請時に各窓口にご確認ください。
        </p>
      </Reveal>
    </div>
  );
}
