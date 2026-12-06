import type { MetadataRoute } from "next";
import { MUNICIPALITY_KEYS } from "@/data/subsidies";

// F-08：SEO設定（sitemap.xml）
// dashboard・adminページ（Phase 6・内部管理用）は検索エンジンにインデックスさせないため含めない。
//
// 2026年8月24日：/subsidies（補助金一覧ページ）が抜けていたのを追加。
// このファイルは8/17時点で書かれたもので、当時はまだ/subsidiesページが存在しなかったため
// 追加漏れになっていた。Search Consoleでサイトのページが1件もインデックスされていない状態が
// 確認されたため、まず判明していたこの漏れを修正する。

const BASE_URL = "https://www.fukushima-agri-guide.jp";

export default function sitemap(): MetadataRoute.Sitemap {
  // 2026年10月28日：/privacy（プライバシーポリシー）を追加。
  // 2026年10月30日：/soudan（就農相談。2026年12月6日に「農業を始めるか迷っている方の就農相談」へ名前を変更）を追加。
  // 2026年11月3日：lastModified（全ページ 2026-08-24 で固定）・changeFrequency・priority を外した。
  // 手で日付を保つと直し忘れて実際とずれやすく、ずれた lastmod は検索エンジンに信用されなくなるため。
  // 2026年12月5日：市町村ごとの補助金ページ（/subsidies/date など6つ）を追加。
  const routes = [
    "",
    "/simulator",
    "/tools",
    "/farmers",
    "/subsidies",
    ...MUNICIPALITY_KEYS.map((key) => `/subsidies/${key}`),
    "/privacy",
    "/soudan",
  ];

  return routes.map((route) => ({ url: `${BASE_URL}${route}` }));
}
