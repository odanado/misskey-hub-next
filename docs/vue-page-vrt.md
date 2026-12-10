# Vue固定ページのVRT対象

現在の`loadPages()`が生成する固定Vueページは**23実装・287 URL**。`pages/`の物理ファイルは26件で、内訳は固定ページ23件、Markdown用の動的レンダラー2件（docs・blog）、公開対象外のテンプレート1件。`error.vue`による404成果物は別枠である。

22実装が13言語に展開され、`pages/ns.vue`だけは言語を付けない`/ns/`を持つため、`22 × 13 + 1 = 287`となる。さらに言語なしの入口22 URLを含めると309 URL。入口は言語付きURLへの振り分けで、別のページ実装ではない。

## 総当たりの代わりに何を確認するか

23実装はそれぞれ確認し、13言語を代表化する。Vueでは同じコンポーネントを使っていても、イベント処理・クエリ・データ取得・レスポンシブ分岐が異なるため、タグ集合だけで別ページを省略しない。

1. まずPC・ライトで各実装の代表URLを1件ずつ確認する。5種類のレイアウト（landing/default/blank/tools/slim）も含まれる。
2. 共有レイアウトについて言語・テーマ・画面幅のケースを追加する。長い翻訳の折り返しや、漢字・ハングル・タイ文字の描画は代表言語で見る。各翻訳固有の不備まで網羅する場合は追加が必要。
3. 個別の状態を追加する。トップページはPC/スマホと3Dの読み込み、`share.client.vue`と`mi-web.client.vue`はクエリの有無・正常/不正入力、サーバー一覧等はデータ有無・エラー、ツールは主要入力と結果を確認する。外部APIは基準・候補に同じ応答を与える。
4. 言語なしの入口と404は、ページ全体の画素比較よりもHTTP・転送先・表示文言を確認する。

この23件は「すべてのVue実装を通す」ための基本セットであり、全JavaScript分岐・すべての入力値の最小集合ではない。今回のMarkdown49ケースの検証とは分けており、Vue23件のVRT全実行結果ではない。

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
