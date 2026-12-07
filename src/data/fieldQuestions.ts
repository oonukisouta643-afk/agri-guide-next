// フィールド調査アンケートの設問サンプル（Fieldセクションのアコーディオンで使用）
// 出典：OLD版 index.html #380-412（.ac-form）。2026-12-08 に、設問文と問数を実物の Google フォームに合わせた
// （旧い見本は実物に入らなかった改訂案だったため）。設問を変えたら、実物のフォームと照らし合わせて直す。
//
// URL・問数・対象者の要約は既存のsrc/data/forms.ts（surveyForms）にあるため、
// ここでは重複させず「formId（surveyFormsのidと対応）」で紐付ける。
// このファイルが持つのは、アコーディオンを開いたときに見せる実際の設問文のみ（タグの仕組みは残しているが、実物にない強調になるため今は使っていない）。

export type FieldQuestionTag = "最重要" | "新設" | "v3新設" | "修正";

export type FieldQuestion = {
  qn: string;
  text: string;
  tag?: FieldQuestionTag;
};

export type FieldFormQuestions = {
  /** src/data/forms.ts の SurveyForm.id と対応 */
  formId: string;
  icon: string;
  label: string;
  questions: FieldQuestion[];
};

export const fieldFormQuestions: FieldFormQuestions[] = [
  {
    formId: "FORM 01",
    icon: "🌾",
    label: "農業経験者・就農者向け（12問）",
    questions: [
      { qn: "Q6", text: "就農時に用意できた自己資金はどのくらいでしたか？（選択式）" },
      { qn: "Q8", text: "就農1年目の農業収入はどのくらいでしたか？（選択式）" },
      { qn: "Q10", text: "就農前に一番知りたかった情報は何ですか？（自由記述）" },
    ],
  },
  {
    formId: "FORM 02",
    icon: "🔴",
    label: "就農を断念した方向け（11問）",
    questions: [
      { qn: "Q7", text: "踏み出せなかった・断念した一番の理由を教えてください（選択式）" },
      { qn: "Q9", text: "「これがあれば踏み出せた」というものがあれば教えてください（任意）（自由記述）" },
      { qn: "Q10", text: "今も農業への関心は続いていますか？（選択式）" },
    ],
  },
  {
    formId: "FORM 03",
    icon: "🟡",
    label: "農業関係者向け 優位性調査（9問）",
    questions: [
      { qn: "Q4", text: "新規就農者が一番つまずく場面はどこだと思いますか？（選択式）" },
      { qn: "Q6", text: "後継者不足を感じていますか？（選択式）" },
      { qn: "Q8", text: "農業に漠然と興味がある都市部の人向けの情報サービスに期待することは何ですか？（自由記述）" },
    ],
  },
  {
    formId: "FORM 04",
    icon: "🔵",
    label: "就農検討中の方向け（13問）",
    questions: [
      { qn: "Q8", text: "就農を考えたとき一番不安なことは何ですか？（選択式）" },
      { qn: "Q9", text: "あと何があれば「もう少し真剣に考えられる」と思いますか？（自由記述）" },
      {
        qn: "Q12",
        text: "地域の農家さん同士のつながりやコミュニティの実態（後継者を探している農家さんとの接点、地域に受け入れられるまでのリアルな話など）について、もっと知りたいと思いますか？（選択式）",
      },
    ],
  },
  {
    formId: "FORM 05",
    icon: "🟣",
    label: "就農地域の選び方 調査（11問）",
    questions: [
      { qn: "Q4", text: "就農地域を選ぶとき一番重視することは何ですか？（選択式）" },
      { qn: "Q7", text: "福島県北地域への就農・移住を検討したいと思いますか？（選択式）" },
      { qn: "Q10", text: "今一番欲しい情報は何ですか？（自由記述）" },
    ],
  },
];
