<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

<!-- Browser -->
{% if equals($platform, "browser") %}
## 概要 {% #overview %}

Datadog Session Replay で予期しない動作が発生した場合は、このページを参照して問題を解決します。それでも問題が解決しない場合は、[Datadog Support][1] までお問い合わせください。各リリースには改善や修正が含まれているため、[RUM Browser SDK][2] を定期的に最新バージョンに更新します。

## Session Replay レコーダー {% #session-replay-recorder %}

### 一部の HTML 要素がリプレイ時に表示されない {% #some-html-elements-are-not-visible-at-replay %}

Session Replay は以下をサポートしていません。

- 以下の HTML 要素: `iframe`、`video`、`audio`、または `canvas`
  - Session Replay で iframe をレンダリングするには、iframe のコードを個別に計測できます。サブドメインをまたぐ iframe の場合は、`trackSessionAcrossSubdomains: true` を使用します。適切に計測を行うと、iframe とその親ウィンドウは同じセッション内の別々のページとして表示されます。iframe のリプレイを親ウィンドウに直接埋め込むことはサポートされていません。
- [Web Animations API][7]

Session Replay を使用するには、HTTPS 接続が必要です。安全な接続を使用していない場合、リソースがタイムアウトし、画像や一部のページ要素が表示されなくなります。

### フォントや画像が正しくレンダリングされない {% #fonts-or-images-do-not-render-properly %}

Session Replay は動画ではなく、DOM のスナップショットに基づいて再構築された実際の iframe です。そのため、リプレイはフォントや画像といったページのさまざまなアセットに依存します。

以下の理由により、リプレイ時にアセットが利用できない場合があります。

- リソースが存在しなくなっています。例えば、以前のデプロイメントの一部であった場合などです。
- リソースにアクセスできません。例えば、認証が必要な場合や、リソースが内部ネットワークからのみアクセス可能な場合などが考えられます。
- リソース(通常は Web フォント)が CORS によってブラウザにブロックされています。
   - リプレイは `session-replay-datadoghq.com` サンドボックスドメインでレンダリングされ、アセットリクエストはブラウザによるクロスオリジンセキュリティチェックの対象となります。指定されたアセットがそのドメインに対して承認されていない場合、ブラウザはリクエストをブロックします。
   - Web サイトが依存するフォントや画像のアセットについて、[`Access-Control-Allow-Origin`][3] ヘッダーを使用して `session-replay-datadoghq.com` を許可し、リプレイ時にこれらのリソースにアクセスできるようにします。詳細については、[Cross Origin Resource Sharing][4]を参照してください。

### CSS ルールが正しく適用されない/マウスホバーが再現されない {% #css-rules-not-properly-appliedmouse-hover-not-replayed %}

フォントや画像とは異なり、レコーダーは [CSSStyleSheet][5] インターフェースを使用して、記録データの一部として適用されたさまざまな CSS ルールをバンドルしようとします。これが不可能な場合は、CSS ファイルへのリンクを記録する方法にフォールバックします。

適切なマウスホバーサポートのためには、CSS ルールが CSSStyleSheet インターフェースを通じてアクセス可能である必要があります。

スタイルシートが Web ページとは異なるドメインでホストされている場合、CSS ルールへのアクセスはブラウザによるクロスオリジンセキュリティチェックの対象となるため、[crossorigin][6] 属性を使用して CORS でスタイルシートを読み込むようブラウザに指示する必要があります。

例えば、アプリケーションが `example.com` ドメイン上にあり、リンク要素を通じて `assets.example.com` 上の CSS ファイルに依存している場合、認証情報が必要でない限り、`crossorigin` 属性を `anonymous` に設定する必要があります。

```html
<link rel="stylesheet" crossorigin="anonymous"
      href="https://assets.example.com/style.css">
```

さらに、`assets.example.com` で `example.com` ドメインを承認します。これにより、[`Access-Control-Allow-Origin`][3] ヘッダーを設定することで、アセットファイルがリソースを読み込めるようになります。
{% /if %}
<!-- end Browser -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## 概要 {% #overview-1 %}

Datadog Mobile Session Replay で予期しない動作が発生した場合は、このページを参照して問題を解決します。それでも問題が解決しない場合は、[Datadog Support][1] までお問い合わせください。各リリースには改善や修正が含まれているため、RUM Mobile SDK を定期的に最新バージョンに更新します。

<!-- Flutter -->
{% if equals($platform, "flutter") %}
{% alert level="info" %}
Flutter 向け Datadog Session Replay はプレビュー版です。
{% /alert %}
{% /if %}
<!-- end Flutter -->

## Session Replay レコーダー {% #session-replay-recorder-1 %}

### アプリケーションの一部が空白になる、またはプレイヤーに表示されない {% #some-parts-of-the-application-are-blank-or-not-visible-in-the-player %}

<!-- Android -->
{% if equals($platform, "android") %}
Mobile Session Replay はネイティブフレームワークのみをサポートしています。これらのフレームワークでも、以下のような一部のコンポーネントや画面が再生時に表示されない場合があります。

- 特定のシステム要素(`actionBar`、プログレスバー、スピナーなど)
- リッチなシステムコンテンツ（ビデオプレイヤー、音楽プレイヤー、地図ウィジェットなど）
- 直接キャンバス描画を使用するビュー
- 高度なテキストスタイリング
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
Mobile Session Replay はネイティブフレームワークのみをサポートしています。これらのフレームワークでは、次のようなコンポーネントや画面が表示されない場合があります。

- SwiftUI は、**実験的**機能を通じてサポートされています。この実験的なサポートが **有効になっていない** 場合、SwiftUI の画面が空白または不完全に見えることがあります。
- 特定のシステム要素（プログレスバーやスピナーなど）
- リッチなシステムコンテンツ（ビデオプレイヤー、音楽プレイヤー、地図ウィジェットなど）
- 直接キャンバス描画を使用するビュー
- 高度なテキストスタイリング
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Mobile Session Replay はネイティブフレームワークのみをサポートしています。これらのフレームワークでは、次のようなコンポーネントや画面が表示されない場合があります。

- SwiftUI は、**実験的**機能を通じてサポートされています。この実験的なサポートが **有効になっていない** 場合、SwiftUI の画面が空白または不完全に見えることがあります。
- 特定のシステム要素(Android 上の `actionBar`、プログレスバー、スピナーなど)
- リッチなシステムコンテンツ（ビデオプレイヤー、音楽プレイヤー、地図ウィジェットなど）
- 直接キャンバス描画を使用するビュー
- 高度なテキストスタイリング
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
Mobile Session Replay は React Native がレンダリングするネイティブビュー階層を記録します。これらのフレームワークでは、次のようなコンポーネントや画面が表示されない場合があります。

- 特定のシステム要素(Android 上の `actionBar`、プログレスバー、スピナーなど)
- リッチなシステムコンテンツ（ビデオプレイヤー、音楽プレイヤー、地図ウィジェットなど）
- 直接キャンバス描画を使用するビュー
- 高度なテキストスタイリング
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Flutter 向け Session Replay はアプリケーションのウィジェットツリーを記録します。リプレイには、以下のような一部のコンテンツが含まれていない場合があります。

- マウントされていないウィジェット、または幅や高さがゼロのウィジェット
- 直接キャンバス描画を使用するビュー
- 高度なテキストスタイリング

Flutter 向け Session Replay には、ウィジェットツリーのルートに `SessionReplayCapture` ウィジェットが必要です。アプリケーションの一部がリプレイに表示されない場合は、それらが `SessionReplayCapture` の下でレンダリングされていることを確認します。詳細については、[セットアップと構成][8]を参照してください。
{% /if %}
<!-- end Flutter -->

### 画像が正しくレンダリングされない {% #images-do-not-render-properly %}

Mobile Session Replay の SDK 構成によっては、画像が常に表示されるとは限りません。

<!-- Android -->
{% if equals($platform, "android") %}
画像の表示は、SDK のプライバシー設定に依存します。`mask_large_only` が使用されている場合、100x100dp までの画像のみがキャプチャされます。その他のすべての画像は、UI 上で「Content Image」のプレースホルダーに置き換えられます。

[画像プライバシー設定][9]の詳細をご覧ください。
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
画像の表示は、SDK のプライバシー設定に依存します。`maskNonBundledOnly` が有効な場合、UIKit で使用されるバンドル画像と、SwiftUI 上の 100x100 ポイントまでの画像のみがキャプチャされます。その他のすべての画像は、UI(ユーザーインターフェース) 上で「Content Image」というプレースホルダーに置き換えられます。

詳しくは、[画像のプライバシー設定][9]を参照します。
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
画像の表示は、SDK(ソフトウェア開発キット) のプライバシー設定に依存します。`MASK_LARGE_ONLY` が使用されている場合、以下の画像がキャプチャされます: 
- Android では、100x100 dp までの画像
- iOS では、UIKit で使用されるバンドル画像と、SwiftUI 上の 100x100 ポイントまでの画像

その他のすべての画像は、UI 上で「Content Image」というプレースホルダーに置き換えられます。

詳しくは、[画像のプライバシー設定][9]を参照します。
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
画像の表示は、SDK のプライバシー設定に依存します: 
- Android では、`MASK_LARGE_ONLY` が使用されている場合、100x100 dp までの画像のみがキャプチャされます。
- iOS では、`MASK_NON_BUNDLED_ONLY` が有効な場合、UIKit で使用されるバンドル画像と、SwiftUI 上の 100x100 ポイントまでの画像のみがキャプチャされます。

その他のすべての画像は、UI 上で「Content Image」というプレースホルダーに置き換えられます。

詳しくは、[画像のプライバシー設定][9]を参照します。
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
画像の表示は、SDK のプライバシー設定に依存します。`maskNonAssetsOnly` を使用する場合、`AssetImage` を画像プロバイダーとして使用する画像のみがキャプチャされます。その他のすべての画像は、UI 上で「Content Image」というプレースホルダーに置き換えられます。

パフォーマンス上の理由から、大きな画像(合計 1000x1000 ピクセルを超える画像)はマスクされ、Session Replay プレーヤーには「Large Image」と表示されます。

詳しくは、[画像のプライバシー設定][9]を参照します。
{% /if %}
<!-- end Flutter -->

画像は別の処理パイプラインで処理されるため、リプレイをアップロードしてから、その画像を Web プレーヤーで表示できるようになるまでに、わずかな遅延が生じる場合があります。
この場合は、数分待ってからリプレイを再読み込みします。

<!-- iOS, Kotlin Multiplatform, or React Native -->
{% if includes($platform, ["ios", "kotlin_multiplatform", "react_native"]) %}
iOS では、ベクター画像は Session Replay でサポートされておらず、リプレイ内では「Unsupported image type」というプレースホルダーとして表示されます。これを回避するには、アセットカタログで [Preserve Vector Data](ベクターデータを保持) オプションを無効にし、Xcode で画像をラスタライズして正しくキャプチャできるようにします。SF Symbols もサポートされていません。
{% /if %}
<!-- end iOS, Kotlin Multiplatform, or React Native -->

### Session Replay のレンダリングがアプリケーションの表示と完全には一致しない {% #the-session-replay-rendering-does-not-exactly-mirror-my-application %}

Mobile Session Replay は、パフォーマンスとユーザビリティを両立させるアプローチを採用しています。これを実現するため、アプリをピクセル単位で完全に再現するのではなく、画面の骨組みを表示して後からスタイルや状況に応じた画像を追加できるハイブリッドな方法で視覚的に表現します。

### 非常に短いセッションにはリプレイが添付されているが、表示できない {% #for-sessions-that-are-very-short-i-see-a-replay-attached-but-im-unable-to-view-the-replay %}

セッションの長さが 1 ns の場合、Datadog はレコードを処理できないため、リプレイは添付されません。

## データセキュリティ {% #data-security %}

### モバイルセッションリプレイの収集時にモバイルアプリでの同意を考慮する必要がある {% #i-need-to-account-for-mobile-app-consent-when-collecting-mobile-session-replays %}

データが Datadog にアップロードされる前は、アプリケーションのキャッシュディレクトリに平文で保存されます。SDK の開始時に、トラッキング同意の値を以下のいずれかに設定する必要があります: 

- 値が **not granted** の場合、データはディスクに書き込まれません。
- 値が **pending** の場合、データは Datadog にアップロードできない一時フォルダーに書き込まれます。
- 値が **granted** の場合、データは「upload」フォルダーに書き込まれ、バックグラウンドで処理された後、最終的に Datadog にアップロードされます。

ホストアプリのライフサイクル中はいつでも、トラッキング同意を変更できます。同意の状態が pending から granted に変わると、一時フォルダー内のデータは「upload」フォルダーに移動されます。
{% /if %}
<!-- end Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## 概要 {% #overview-2 %}

Electron レンダラーは Browser SDK によって記録されるため、[ブラウザの Session Replay のトラブルシューティング][10]が適用されます。それでも問題が解決しない場合は、[Datadog Support][1] にお問い合わせください。

`allowedRendererHosts` にレンダラーホストが表示されない場合や、`init` より前にウィンドウが開かれる場合など、Electron のセットアップに関する問題については、[Electron のトラブルシューティング][11]を参照します。
{% /if %}
<!-- end Electron -->

[1]: /ja/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
[4]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[5]: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet
[6]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API
[8]: /ja/session_replay/setup_and_configuration/
[9]: /ja/session_replay/privacy_options/#image-masking
[10]: /ja/session_replay/troubleshooting/?platform=browser
[11]: /ja/real_user_monitoring/reference/troubleshooting/?platform=electron
