# Markdownの機能を網羅する最小VRTセット

全1,440 Markdownを解析し、定義した**446項目を42ファイル・42 URLで網羅**するセットを選んだ。HiGHS 1.16.0による0–1整数計画で、ファイル件数と公開URL件数それぞれの最適性を確認した。どちらも`Optimal`、相対・絶対MIP gapは0。41件以下の解は存在しない。これは以下の有限な網羅項目に対する最小値であり、あらゆる文字列・属性値・画面状態の最小テスト数を意味しない。

## 網羅項目の定義

- 実際に解析されるHTMLタグ43種類と、サイトのVue/MDCコンポーネント15種類。未登録のカスタムタグはHTMLタグとして数え、Vueコンポーネントとは区別する。
- Markdown構文、見出しの深さ・ID重複、リスト・表・脚注・参照リンク、リンク先の種類と`.md`リンク変換、画像形式、コード言語19種類とVueのrouteブロック等。
- 属性の存在、方向・キャラクター・色・列結合等の有限な指定値、原稿に書かれたクラスとstyleプロパティ。本文・URL・画像ファイル名・任意の数値・全CSS値を一つずつ別項目にはしない。
- 親子タグの組み合わせ114種類、コンポーネント同士の入れ子、コンポーネント内のコード・表・画像等。単に`tip`が別のどこかにあればよい、とは扱わない。
- `MfmPreview`のprops内にあるMFMノード14種類・関数23種類・引数キー30種類。
- Ox/MDC互換の解析経路、docs/blog/staticの表示先、FAQへの埋め込み、日本語・漢字・ハングル・タイ文字・ラテン文字の出現。

コードフェンス内の`<video>`や`:::tip`などの例示は、実際のタグ・コンポーネントとして数えない。Markdown/MDCの構文木と、互換レンダラーが作るHASTから抽出する。コンポーネントの内部実装にある全分岐や、すべてのprops値の組み合わせまでは対象にしていない。

## 公開先と最適化

- 1,337 Markdownは本文を描画する公開URLがある。FAQは独立URLではなく各言語の`/contact/`へ対応付けた。
- 残る103件は現在公開対象に入っていない`ca/`（カタルーニャ語）の原稿。ただしこの103件の全網羅項目も公開原稿側に存在するため、全1,440件の446項目が選定セットでカバーされる。
- 公開原稿の機能集合を533の同値クラスへまとめ、まず件数を最小化する。同じ最小件数の解の中で、構文ノード数・原稿バイト数による撮影コストの近似値を小さくした。実測の撮影時間の最小性は主張しない。
- FAQは1 URLに複数原稿を含むため、URLごとに原稿の機能集合を合併した別モデルでも最小値42を確認した。各原稿に同一内容を使うURL別名があっても候補を重複させない。

## 選定一覧

「選定理由」は、この解でそのファイルだけがカバーしている項目から抜粋したもの。全理由は`selection.json`の`exclusivelyCovered`を参照。

| Markdown | 公開URL | 選定理由の例 |
| --- | --- | --- |
| [blog/2021-12-01-inside-misskey-hub.md](../../../content/blog/2021-12-01-inside-misskey-hub.md) | [/ja/blog/2021-12-01-inside-misskey-hub/](https://misskey-hub.net/ja/blog/2021-12-01-inside-misskey-hub/) | `code-language:md`、`html-tag:blockquote`、`html-tag:del`、`structure:blockquote>p` ほか |
| [blog/2023-12-03-inside-misskey-hub-next.md](../../../content/blog/2023-12-03-inside-misskey-hub-next.md) | [/ja/blog/2023-12-03-inside-misskey-hub-next/](https://misskey-hub.net/ja/blog/2023-12-03-inside-misskey-hub-next/) | `html-tag:rt`、`html-tag:ruby`、`structure:a>img`、`structure:g-details>h3` ほか |
| [blog/2023-12-19-mac202319.md](../../../content/blog/2023-12-19-mac202319.md) | [/ja/blog/2023-12-19-mac202319/](https://misskey-hub.net/ja/blog/2023-12-19-mac202319/) | `component:x--blog--2023-12-19-mac202319--figure1`、`code-language:css`、`code-language:jsx`、`code-language:vue` ほか |
| [blog/2024-12-31-2024recap.md](../../../content/blog/2024-12-31-2024recap.md) | [/ja/blog/2024-12-31-2024recap/](https://misskey-hub.net/ja/blog/2024-12-31-2024recap/) | `image-format:jpg` |
| [blog/2026-07-31-release.md](../../../content/blog/2026-07-31-release.md) | [/ja/blog/2026-07-31-release/](https://misskey-hub.net/ja/blog/2026-07-31-release/) | `structure:em>a` |
| [cn/docs/2.for-users/3.features/embed.md](../../../content/cn/docs/2.for-users/3.features/embed.md) | [/cn/docs/for-users/features/embed/](https://misskey-hub.net/cn/docs/for-users/features/embed/) | `component:mi-web-embed`、`structure:td>b`、`structure:td>br`、`structure:td>ul` ほか |
| [cn/docs/2.for-users/3.features/note.md](../../../content/cn/docs/2.for-users/3.features/note.md) | [/cn/docs/for-users/features/note/](https://misskey-hub.net/cn/docs/for-users/features/note/) | `html-tag:kbd`、`structure:p>kbd`、`attribute:kbd@className`、`authored-class:kbd.key` ほか |
| [cn/docs/2.for-users/3.features/timeline.md](../../../content/cn/docs/2.for-users/3.features/timeline.md) | [/cn/docs/for-users/features/timeline/](https://misskey-hub.net/cn/docs/for-users/features/timeline/) | `variant:th@colSpan=4`、`variant:th@rowSpan=2`、`variant:th@rowSpan=3`、`variant:th@scope=col` ほか |
| [cn/docs/2.for-users/4.resources/faq.md](../../../content/cn/docs/2.for-users/4.resources/faq.md) | [/cn/docs/for-users/resources/faq/](https://misskey-hub.net/cn/docs/for-users/resources/faq/) | `structure:b>br`、`structure:b>h2`、`structure:b>h3`、`structure:b>p` |
| [cn/docs/3.for-admin/features/announcement.md](../../../content/cn/docs/3.for-admin/features/announcement.md) | [/cn/docs/for-admin/features/announcement/](https://misskey-hub.net/cn/docs/for-admin/features/announcement/) | `structure:warning>ul`、`component-content:warning>ul`、`list:non-one-start`、`rendered-attribute:ol@start` |
| [cn/docs/3.for-admin/install/guides/docker.md](../../../content/cn/docs/3.for-admin/install/guides/docker.md) | [/cn/docs/for-admin/install/guides/docker/](https://misskey-hub.net/cn/docs/for-admin/install/guides/docker/) | `code-language:shell` |
| [cn/docs/4.for-developers/api/streaming/channel/main.md](../../../content/cn/docs/4.for-developers/api/streaming/channel/main.md) | [/cn/docs/for-developers/api/streaming/channel/main/](https://misskey-hub.net/cn/docs/for-developers/api/streaming/channel/main/) | `component:mk-schema-viewer`、`structure:mk-schema-viewer>h2`、`structure:mk-schema-viewer>h3`、`structure:mk-schema-viewer>mk-schema-viewer` ほか |
| [de/docs/1.about-misskey.md](../../../content/de/docs/1.about-misskey.md) | [/de/docs/about-misskey/](https://misskey-hub.net/de/docs/about-misskey/) | `variant:fukidashi@direction=right`、`attribute:fukidashi@direction`、`html:comment`、`rendered-attribute:fukidashi@direction` |
| [de/docs/2.for-users/3.features/mfm.md](../../../content/de/docs/2.for-users/3.features/mfm.md) | [/de/docs/for-users/features/mfm/](https://misskey-hub.net/de/docs/for-users/features/mfm/) | `structure:mfm-preview>h3`、`structure:mfm-preview>mfm-preview`、`structure:mfm-preview>p`、`structure:mfm-preview>pre` ほか |
| [de/docs/2.for-users/3.features/share-form.md](../../../content/de/docs/2.for-users/3.features/share-form.md) | [/de/docs/for-users/features/share-form/](https://misskey-hub.net/de/docs/for-users/features/share-form/) | `structure:td>a`、`structure:td>span`、`attribute:a@id`、`attribute:a@name` ほか |
| [de/docs/2.for-users/3.features/theme.md](../../../content/de/docs/2.for-users/3.features/theme.md) | [/de/docs/for-users/features/theme/](https://misskey-hub.net/de/docs/for-users/features/theme/) | `code-language:js`、`html-tag:h5`、`heading:h5`、`markdown:definition` ほか |
| [de/docs/2.for-users/4.resources/self-xss.md](../../../content/de/docs/2.for-users/4.resources/self-xss.md) | [/de/docs/for-users/resources/self-xss/](https://misskey-hub.net/de/docs/for-users/resources/self-xss/) | `structure:u>strong` |
| [de/docs/3.for-admin/install/guides/2.service.md](../../../content/de/docs/3.for-admin/install/guides/2.service.md) | [/de/docs/for-admin/install/guides/service/](https://misskey-hub.net/de/docs/for-admin/install/guides/service/) | `structure:h1>a` |
| [de/docs/4.for-developers/plugin/create-plugin.md](../../../content/de/docs/4.for-developers/plugin/create-plugin.md) | [/de/docs/for-developers/plugin/create-plugin/](https://misskey-hub.net/de/docs/for-developers/plugin/create-plugin/) | `code-language:ais` |
| [en/docs/2.for-users/3.features/webhook.md](../../../content/en/docs/2.for-users/3.features/webhook.md) | [/en/docs/for-users/features/webhook/](https://misskey-hub.net/en/docs/for-users/features/webhook/) | `component:mk-schema-viewer-item-object`、`structure:mk-schema-viewer-item-object>h2`、`structure:mk-schema-viewer-item-object>h3`、`structure:mk-schema-viewer-item-object>mk-schema-viewer-item-object` ほか |
| [en/docs/3.for-admin/install/resources/troubleshooting.md](../../../content/en/docs/3.for-admin/install/resources/troubleshooting.md) | [/en/docs/for-admin/install/resources/troubleshooting/](https://misskey-hub.net/en/docs/for-admin/install/resources/troubleshooting/) | `html-tag:small`、`structure:em>strong`、`structure:p>small`、`structure:strong>code` ほか |
| [en/docs/4.for-developers/api/token/50.app.md](../../../content/en/docs/4.for-developers/api/token/50.app.md) | [/en/docs/for-developers/api/token/app/](https://misskey-hub.net/en/docs/for-developers/api/token/app/) | `code-language:javascript`、`code-language:json` |
| [en/docs/5.releases.md](../../../content/en/docs/5.releases.md) | [/en/docs/releases/](https://misskey-hub.net/en/docs/releases/) | `structure:li>em`、`structure:strong>span` |
| [es/contact-faq/6.mention-spam.md](../../../content/es/contact-faq/6.mention-spam.md) | [/es/contact/](https://misskey-hub.net/es/contact/) | `structure:strong>u`、`frontmatter:question:present`、`page-kind:static`、`render-location:embedded-faq` |
| [es/docs/2.for-users/3.features/mfm.md](../../../content/es/docs/2.for-users/3.features/mfm.md) | [/es/docs/for-users/features/mfm/](https://misskey-hub.net/es/docs/for-users/features/mfm/) | `html-tag:center` |
| [es/docs/3.for-admin/features/cli.md](../../../content/es/docs/3.for-admin/features/cli.md) | [/es/docs/for-admin/features/cli/](https://misskey-hub.net/es/docs/for-admin/features/cli/) | `html-tag:comando`、`structure:p>comando` |
| [es/docs/3.for-admin/features/managing-emojis.md](../../../content/es/docs/3.for-admin/features/managing-emojis.md) | [/es/docs/for-admin/features/managing-emojis/](https://misskey-hub.net/es/docs/for-admin/features/managing-emojis/) | `code-language:typescript` |
| [es/docs/3.for-admin/install/guides/ubuntu-manual.md](../../../content/es/docs/3.for-admin/install/guides/ubuntu-manual.md) | [/es/docs/for-admin/install/guides/ubuntu-manual/](https://misskey-hub.net/es/docs/for-admin/install/guides/ubuntu-manual/) | `code-language:sql`、`structure:a>span`、`link-target:protocol:mailto` |
| [es/docs/9.misskey-and-misskey-servers.md](../../../content/es/docs/9.misskey-and-misskey-servers.md) | [/es/docs/misskey-and-misskey-servers/](https://misskey-hub.net/es/docs/misskey-and-misskey-servers/) | `structure:h2>span` |
| [id/docs/3.for-admin/install/guides/1.index.md](../../../content/id/docs/3.for-admin/install/guides/1.index.md) | [/id/docs/for-admin/install/guides/](https://misskey-hub.net/id/docs/for-admin/install/guides/) | `structure:a>em` |
| [ko/docs/2.for-users/2.onboarding/2.get-started.md](../../../content/ko/docs/2.for-users/2.onboarding/2.get-started.md) | [/ko/docs/for-users/onboarding/get-started/](https://misskey-hub.net/ko/docs/for-users/onboarding/get-started/) | `component-nesting:g-details>g-details`、`component-nesting:tip>g-details`、`structure:g-details>g-details`、`structure:tip>g-details` |
| [ko/docs/2.for-users/3.features/mfm.md](../../../content/ko/docs/2.for-users/3.features/mfm.md) | [/ko/docs/for-users/features/mfm/](https://misskey-hub.net/ko/docs/for-users/features/mfm/) | `mfm-node:quote` |
| [ko/docs/3.for-admin/features/search.md](../../../content/ko/docs/3.for-admin/features/search.md) | [/ko/docs/for-admin/features/search/](https://misskey-hub.net/ko/docs/for-admin/features/search/) | `list:loose` |
| [ko/docs/3.for-admin/install/guides/2.service.md](../../../content/ko/docs/3.for-admin/install/guides/2.service.md) | [/ko/docs/for-admin/install/guides/service/](https://misskey-hub.net/ko/docs/for-admin/install/guides/service/) | `structure:u>h2`、`structure:u>h3`、`structure:u>p`、`structure:u>ul` |
| [ko/docs/3.for-admin/install/guides/manual.md](../../../content/ko/docs/3.for-admin/install/guides/manual.md) | [/ko/docs/for-admin/install/guides/manual/](https://misskey-hub.net/ko/docs/for-admin/install/guides/manual/) | `component-nesting:g-details>tip`、`component-nesting:g-details>warning`、`structure:g-details>h2`、`structure:g-details>tip` ほか |
| [ko/docs/4.for-developers/api/permission.md](../../../content/ko/docs/4.for-developers/api/permission.md) | [/ko/docs/for-developers/api/permission/](https://misskey-hub.net/ko/docs/for-developers/api/permission/) | `component:api-permissions`、`structure:tip>api-permissions` |
| [ko/docs/4.for-developers/plugin/plugin-api-reference.md](../../../content/ko/docs/4.for-developers/plugin/plugin-api-reference.md) | [/ko/docs/for-developers/plugin/plugin-api-reference/](https://misskey-hub.net/ko/docs/for-developers/plugin/plugin-api-reference/) | `code-language:ts`、`structure:h2>code`、`structure:h4>code` |
| [ko/docs/5.releases.md](../../../content/ko/docs/5.releases.md) | [/ko/docs/releases/](https://misskey-hub.net/ko/docs/releases/) | `html-tag:emoji`、`html-tag:instance`、`structure:instance>emoji`、`structure:li>instance` ほか |
| [th/docs/3.for-admin/features/1.index.md](../../../content/th/docs/3.for-admin/features/1.index.md) | [/th/docs/for-admin/features/](https://misskey-hub.net/th/docs/for-admin/features/) | `attribute:mk-index@:sort`、`binding:mk-index@:sort`、`rendered-attribute:mk-index@:sort`、`text-script:thai` |
| [tw/docs/3.for-admin/install/guides/bash.md](../../../content/tw/docs/3.for-admin/install/guides/bash.md) | [/tw/docs/for-admin/install/guides/bash/](https://misskey-hub.net/tw/docs/for-admin/install/guides/bash/) | `structure:p>binding`、`attribute:binding@defaultValue`、`attribute:binding@value`、`mdc-runtime:binding` ほか |
| [tw/docs/3.for-admin/install/resources/nginx.md](../../../content/tw/docs/3.for-admin/install/resources/nginx.md) | [/tw/docs/for-admin/install/resources/nginx/](https://misskey-hub.net/tw/docs/for-admin/install/resources/nginx/) | `code-language:nginx`、`html-tag:section`、`html-tag:sup`、`structure:li>sup` ほか |
| [tw/docs/8.mi-card.md](../../../content/tw/docs/8.mi-card.md) | [/tw/docs/mi-card/](https://misskey-hub.net/tw/docs/mi-card/) | `component:x--docs--mi-card--calculator`、`component:x--docs--mi-card--interactive-view`、`component-nesting:g-details>x--docs--mi-card--calculator`、`html-tag:video` ほか |

## 撮影状態

42 URLの初期表示に加え、7 URLは`details`を開いた状態が必要で、推奨撮影ケースは計49件になる。FAQや`GDetails`が閉じたままでは、原稿の機能が含まれていても内側を画素比較できない。動画があるページでは、両側でデコード完了後に同じ時刻へ停止する。必要な状態を`cases.json`へ記録した。

`test:vrt --sample=markdown`は`cases.json`を読み、初期表示42件＋展開表示7件の**49ケース**を実行する。動画はデコード完了後に時刻0へ停止し、折りたたみは基準・候補の両方で同じ状態へ変更する。画像のマスク・許容差は使わない。結果は原稿の静的な機能被覆とは別に記録し、基準側の警告や撮影失敗も不合格として残す。実行結果は[検証レポート](../../../docs/ssg-migration.md)を参照。

Markdown本文を扱うセットなので、YAMLガイド・固定Vueページ・グローバルナビゲーション・言語切り替え・テーマ・レスポンシブ・フォーム操作のカバレッジは別枠で管理する。

## 再現と更新

```sh
pnpm test:vrt:select
pnpm test
# 選定42 URL・49状態を検証
pnpm test:vrt --sample=markdown --workers=2 --output-dir=.vrt/markdown-initial
```

`pnpm test`は、コード例を誤って機能に数えないこと、入れ子・props・MFMの抽出、貪欲法では最小にならない例での整数計画、保存したセットの鮮度と全446項目の被覆を検証する。原稿または網羅定義が変わった場合は、ハッシュ検証が失敗して再生成を促す。

- `pages.json`: VRT対象のURL一覧。
- `cases.json`: 原稿・URLと追加で必要な撮影状態。
- `selection.json`: 全体件数・最適性・各ファイルの選定理由・コーパスのSHA-256。
- `features.json`: 各網羅項目の原稿数と、選定セット内での担当原稿。
- `.vrt/markdown-selection/`: 全原稿の特徴量、スキップした原稿の被覆関係、LPモデルとソルバー結果。大きい中間データはGit管理外。
