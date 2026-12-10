# Vue固定ページのVRT対象

現在の`loadPages()`が生成する固定Vueページは**23実装・287 URL**。`pages/`の物理ファイルは26件で、内訳は固定ページ23件、Markdown用の動的レンダラー2件（docs・blog）、公開対象外のテンプレート1件。`error.vue`による404成果物は別枠である。

22実装が13言語に展開され、`pages/ns.vue`だけは言語を付けない`/ns/`を持つため、`22 × 13 + 1 = 287`となる。さらに言語なしの入口22 URLを含めると309 URL。入口は言語付きURLへの振り分けで、別のページ実装ではない。

## 総当たりの代わりに何を確認するか

23実装はそれぞれ確認し、13言語を代表化する。Vueでは同じコンポーネントを使っていても、イベント処理・クエリ・データ取得・レスポンシブ分岐が異なるため、タグ集合だけで別ページを省略しない。

1. まずPC・ライトで各実装の代表URLを1件ずつ確認する。5種類のレイアウト（landing/default/blank/tools/slim）も含まれる。
2. 共有レイアウトについて言語・テーマ・画面幅のケースを追加する。長い翻訳の折り返しや、漢字・ハングル・タイ文字の描画は代表言語で見る。各翻訳固有の不備まで網羅する場合は追加が必要。
3. 個別の状態を追加する。トップページはPC/スマホと3Dの読み込み、`share.client.vue`と`mi-web.client.vue`はクエリの有無・正常/不正入力、サーバー一覧等はデータ有無・エラー、ツールは主要入力と結果を確認する。外部APIは基準・候補に同じ応答を与える。
4. 言語なしの入口と404は、ページ全体の画素比較よりもHTTP・転送先・表示文言を確認する。

この23件は「すべてのVue実装を通す」ための基本セットであり、全JavaScript分岐・すべての入力値の最小集合ではない。Markdown49ケースの検証とは分けて実行する。2026-12-10にこの基本23 URLの初期表示をすべて実行した結果を以下に記録する。

## 実行結果（2026-12-10）

Nuxtの基準生成物（`ba746680`、2026-10-31生成）と、Ox Content 3.15.0の移行版（`168e695d`）を比較した。macOS arm64 / Chromium 145.0.7632.6 / 1440×900・ライト、2 workers。各ページは独立したブラウザーコンテキストで撮影し、RGBA・画像寸法の完全一致を要求する。外部通信を遮断し、時刻・乱数・モーションを共通のVRT設定で固定する。マスク・許容差・自動リトライは使っていない。

| 対象 | 完全一致 | 画像差分 | 基準不成立 |
| --- | ---: | ---: | ---: |
| 基本23 URLの初期表示 | **21/23（91.30%）** | **1** | **1** |
| 比較可能URLのみ | **21/22（95.45%）** | **1** | — |

- 一括実行で画像差分となったのは`/ja/tools/aid-converter/`。1,487,520画素中9画素（約0.00061%）で、ボタンの輪郭付近に限られる。別実行の単独再確認1回、および追加診断の4組ではすべて完全一致した。追加4組は同じ版の初回画像との比較も完全一致した。原因は未確定であり、元の一括実行の差分を一致に差し替えていない。
- 基準不成立は`/ja/`。基準側で`Failed to fetch`が2件発生した。スタックを確認すると、Nuxt版の`components/index/mobile.vue`のサーバー一覧取得に到達しており、要求先はVRTで遮断する`https://instanceapp.misskey.page/_hub/instances20.json`。移行版の一括撮影は連続した画素が安定せず`unstable`になった。別の診断では移行版を撮影でき、基準・移行版とも粒子用canvasと1,000×1,000のthree.js canvasを確認したが、トップページの完全一致を証明する結果にはしていない。
- その他21 URL（寄稿者一覧を含む）は一括実行で完全一致した。個別結果は下表の基本セットから、上記2 URLを除いたものに対応する。

### 寄稿者一覧の入力条件

初回は`/ja/about-us/team/`に4,806画素の差があった。原因はビルド時に取得した寄稿者APIの値・並び順が異なっていたことで、Nuxtの保存済み`/ja/about-us/team/_payload.json`からcontributorsオブジェクトを復元し、移行版のビルド時fetchに同じJSONを返して再生成した。生成された`site-data.fetchCache`が復元オブジェクトと一致することを検証した。基準HTML・候補HTMLの書き換えや、撮影画像の正規化は行っていない。

この入力を揃えた全23 URLの実行を上の主表とする。API入力を揃える前の初回結果は上書きせず保存した。再生成は全公開2,003 URL＋404の生成に成功している。今回はSSG時間の比較を取り直していない。

### 確認範囲と保存先

今回の23件は初期表示のみ。287 URLの全翻訳、ダーク・スマホ、共有/mi-webのクエリ指定、APIの正常応答による一覧表示、各ツールの入力・計算結果までは網羅していない。特にサーバー系ページは外部通信を遮断した状態での一致であり、APIデータがある状態の検証は別途必要になる。

生成物・画像・ログはGit管理外の`.vrt/vue-verified/`に保存した。

| パス | 内容 |
| --- | --- |
| `initial/` | API入力を揃える前の23 URLの結果 |
| `final/` | 入力を揃えた23 URLの主集計・URL別結果・差分画像 |
| `build-inputs.json` / `reference-contributors.json` | 基準から復元した寄稿者API入力 |
| `build-controlled.log` | 同じAPI入力でのfull SSGログ |
| `home-diagnostic.json` | トップページのスタック・通信先・canvas診断 |
| `aid-recheck/` / `aid-repeat.json` | aid変換ページの単独確認と追加4組の診断 |
| `summary.json` | 主集計、追加確認、入力のハッシュ、生成件数 |

## 基本セット

| Vue実装 | 代表URL | 公開URL数 | レイアウト |
| --- | --- | ---: | --- |
| [pages/index.vue](../pages/index.vue) | [/ja/](https://misskey-hub.net/ja/) | 13 | `landing` |
| [pages/about-us/index.vue](../pages/about-us/index.vue) | [/ja/about-us/](https://misskey-hub.net/ja/about-us/) | 13 | `default` |
| [pages/about-us/history.vue](../pages/about-us/history.vue) | [/ja/about-us/history/](https://misskey-hub.net/ja/about-us/history/) | 13 | `landing` |
| [pages/about-us/team.vue](../pages/about-us/team.vue) | [/ja/about-us/team/](https://misskey-hub.net/ja/about-us/team/) | 13 | `default` |
| [pages/blog/index.vue](../pages/blog/index.vue) | [/ja/blog/](https://misskey-hub.net/ja/blog/) | 13 | `default` |
| [pages/brand-assets.vue](../pages/brand-assets.vue) | [/ja/brand-assets/](https://misskey-hub.net/ja/brand-assets/) | 13 | `default` |
| [pages/contact.vue](../pages/contact.vue) | [/ja/contact/](https://misskey-hub.net/ja/contact/) | 13 | `default` |
| [pages/docs/index.vue](../pages/docs/index.vue) | [/ja/docs/](https://misskey-hub.net/ja/docs/) | 13 | `default` |
| [pages/learn-more.vue](../pages/learn-more.vue) | [/ja/learn-more/](https://misskey-hub.net/ja/learn-more/) | 13 | `default` |
| [pages/mi-web.client.vue](../pages/mi-web.client.vue) | [/ja/mi-web/](https://misskey-hub.net/ja/mi-web/) | 13 | `blank` |
| [pages/servers/index.vue](../pages/servers/index.vue) | [/ja/servers/](https://misskey-hub.net/ja/servers/) | 13 | `default` |
| [pages/servers/stats.vue](../pages/servers/stats.vue) | [/ja/servers/stats/](https://misskey-hub.net/ja/servers/stats/) | 13 | `default` |
| [pages/share.client.vue](../pages/share.client.vue) | [/ja/share/](https://misskey-hub.net/ja/share/) | 13 | `blank` |
| [pages/test.vue](../pages/test.vue) | [/ja/test/](https://misskey-hub.net/ja/test/) | 13 | `default` |
| [pages/tools/index.vue](../pages/tools/index.vue) | [/ja/tools/](https://misskey-hub.net/ja/tools/) | 13 | `tools` |
| [pages/tools/aid-converter.vue](../pages/tools/aid-converter.vue) | [/ja/tools/aid-converter/](https://misskey-hub.net/ja/tools/aid-converter/) | 13 | `tools` |
| [pages/tools/avatar-decoration-preview.vue](../pages/tools/avatar-decoration-preview.vue) | [/ja/tools/avatar-decoration-preview/](https://misskey-hub.net/ja/tools/avatar-decoration-preview/) | 13 | `tools` |
| [pages/tools/custom-emoji-preview.vue](../pages/tools/custom-emoji-preview.vue) | [/ja/tools/custom-emoji-preview/](https://misskey-hub.net/ja/tools/custom-emoji-preview/) | 13 | `tools` |
| [pages/tools/hub-servers-preview.vue](../pages/tools/hub-servers-preview.vue) | [/ja/tools/hub-servers-preview/](https://misskey-hub.net/ja/tools/hub-servers-preview/) | 13 | `tools` |
| [pages/tools/identicon-generator.vue](../pages/tools/identicon-generator.vue) | [/ja/tools/identicon-generator/](https://misskey-hub.net/ja/tools/identicon-generator/) | 13 | `tools` |
| [pages/tools/mfm-playground.vue](../pages/tools/mfm-playground.vue) | [/ja/tools/mfm-playground/](https://misskey-hub.net/ja/tools/mfm-playground/) | 13 | `tools` |
| [pages/tools/share-link-generator.vue](../pages/tools/share-link-generator.vue) | [/ja/tools/share-link-generator/](https://misskey-hub.net/ja/tools/share-link-generator/) | 13 | `tools` |
| [pages/ns.vue](../pages/ns.vue) | [/ns/](https://misskey-hub.net/ns/) | 1 | `slim` |

対象一覧は[tests/vrt/vue-pages.json](../tests/vrt/vue-pages.json)に保存した。新しい固定Vueページが増えた際には、代表から漏れていないか`pnpm test`が検出する。

```sh
pnpm test:vrt --sample=vue --workers=2 --output-dir=.vrt/vue-initial
```
