// タブ⑤：競合ポジション（調べた範囲で直接重なるサービスが見当たらない立ち位置）
// 2026年10月26日：見出しと Agri-Guide の特徴の言い過ぎを弱めた（docs/INSTRUCTIONS_admin-overview.md「5.」）。
// 出典：「AgriGuide_プロジェクト完全記録」8章「競合分析・ポジショニング」より転記（実データ）。
// 2026年12月7日：本線の言い方の変更に合わせ、Agri-Guide・ふくのう・就農フェアの行を直した。見出しは、もとの調査が旧い定義（地域特化×潜在層）のものなので、確かめ直すまで変えない。

export const competitorHeadline =
  "調べた範囲では、「地域特化×就農前の潜在層」を主な対象にしたサービスは見当たりませんでした。";

export const competitors = [
  {
    service: "Agri-Guide",
    target: "農業を始めるか迷っている人（地域とのつながりの有無は問わない）",
    relation: "本体",
    feature: "県北に絞って、お金と道のりの目安を確かめる",
    isSelf: true,
  },
  {
    service: "ふくのう",
    target: "就農検討者",
    relation: "公式の相談窓口（役割が別）",
    feature: "福島県公式。就農相談・研修紹介",
    isSelf: false,
  },
  {
    service: "スマウト",
    target: "移住検討者全般",
    relation: "参考競合",
    feature: "移住全般プラットフォーム。農業は一部のみ",
    isSelf: false,
  },
  {
    service: "農水省ポータル",
    target: "就農検討者",
    relation: "情報源",
    feature: "全国×情報提供のみ。地域比較しにくい",
    isSelf: false,
  },
  {
    service: "マイナビ農業",
    target: "農業就職希望者",
    relation: "非競合",
    feature: "全国×求人マッチング特化",
    isSelf: false,
  },
  {
    service: "就農フェア",
    target: "来場者（来る気あり）",
    relation: "別の場",
    feature: "行政主催の相談の場。Agri-Guide とは役割が別",
    isSelf: false,
  },
];
