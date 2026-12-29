---
description: 'Real User Monitoring を設定します: アプリケーションを作成し、Datadog SDK をインストールして、RUM
  モジュールを有効にします。'
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/
  tag: ドキュメント
  text: 高度な設定
- link: /real_user_monitoring/guide/
  tag: ドキュメント
  text: RUMガイド
- link: https://www.datadoghq.com/blog/static-web-application-monitoring-best-practices/
  tag: ブログ
  text: 静的Webアプリケーションを監視するためのベストプラクティス
- link: https://www.datadoghq.com/blog/progressive-web-application-monitoring/
  tag: ブログ
  text: プログレッシブWebアプリケーションを監視するためのベストプラクティス
title: RUM の設定
---
{{< learning-center-callout header="ラーニングセンターで「Real User Monitoring (RUM) 入門」を試す" btn_title="今すぐ登録する" btn_url="https://learn.datadoghq.com/courses/intro-to-rum" hide_image="false" >}}
  アプリケーションのインストルメンテーション方法や、RUM データを使用してユーザーエクスペリエンスを向上させる方法など、Real User Monitoring の基礎を学びます。
{{< /learning-center-callout >}}

## 概要 {#overview}

Real User Monitoring (RUM) は、実際のユーザーが Web アプリケーションやモバイルアプリケーションをどのように体験しているかに関するデータを収集します。3 つのステップで RUM を設定します: アプリケーションを作成し、Datadog SDK をインストールして初期化し、RUM モジュールを有効にしてデータの収集を開始します。

## セットアップ手順 {#setup-steps}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/setup/create_application/" >}}
    <h3>1. Create a RUM Application</h3>
    Create a RUM application in Datadog to generate the application ID and client token your SDK uses to send data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/install/" >}}
    <h3>2. Install and Initialize the Datadog SDK</h3>
    Add the Datadog SDK to your application and initialize it.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/enable_rum/" >}}
    <h3>3. Enable the Datadog RUM Module</h3>
    Enable the RUM module to start collecting sessions, errors, and performance data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## プラットフォーム用の SDK をインストールする {#install-the-sdk-for-your-platform}

[RUM アプリケーションを作成](/real_user_monitoring/setup/create_application/)した後、プラットフォームを選択してインストール手順に進みます。

{{< card-grid card_width="210" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=browser" src="integrations_logos/javascript_large.svg" alt="ブラウザ" title="ブラウザ" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=android" src="integrations_logos/android_large.svg" alt="Android" title="Android エコシステム" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=ios" src="integrations_logos/ios_large.svg" alt="Apple" title="Apple エコシステム" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=flutter" src="integrations_logos/flutter_large.svg" alt="Flutter" title="Flutter" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=react_native" src="integrations_logos/react-native_large.svg" alt="React Native" title="React Native" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" title="Kotlin Multiplatform" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=cpp" src="integrations_logos/cpp_large.svg" alt="C++" title="C++" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=electron" src="integrations_logos/rum-electron_large.svg" alt="Electron" title="Electron" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=roku" src="integrations_logos/roku_large.svg" alt="Roku" title="Roku" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" title="Unity" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" title=".NET MAUI" >}}
{{< /card-grid >}}

## 機能とプラットフォームのサポート {#capabilities-and-platform-support}

Android SDK は、Android TV、Android Automotive OS、Amazon Fire OS を含む Android エコシステムをサポートしています。iOS SDK は、iOS、iPadOS、tvOS、watchOS、visionOS を含む Apple エコシステムをサポートしています。

**注**: Datadog Flutter SDK は、macOS、Windows、Linux ではサポートされていません。

次の表は、各プラットフォームでサポートされている RUM 機能を示しています。

| 機能 | ブラウザ | Android エコシステム | Apple エコシステム | Flutter | React Native | Kotlin Multiplatform | C++ | Electron | Roku | Unity | .NET MAUI | 備考 |
|---------|---------|-------------------|-----------------|---------|--------------|----------------------|-----|----------|------|-------|-----------|-------|
| ログを Datadog に送信する | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| ネットワークリクエストの分散トレーシング | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Roku** は、一部の種類の HTTP リクエストのみを追跡できます。<br>- **Unity** は、リクエスト追跡を実行するために `UnityWebRequest` のラッパーを使用します。|
| ビューとアクションの追跡 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Flutter Web** で追跡されるすべてのアクションは、`custom` として記録されます。<br>- **C++**、**Roku**、および **Unity** は、手動アクション追跡のみをサポートしています。<br>- **C++** および **Roku** は、手動ビュー追跡のみをサポートしています。|
| フィーチャーフラグ追跡とリリース追跡 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  | {{< X >}} |  |  |
| エラートラッキングとソースマッピング | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| クラッシュトラッキング、シンボリケーション、および難読化解除 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| セッションの停止 (キオスク監視) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| ウェブビューでのイベント追跡 |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  |  |  | - **Apple エコシステム**: tvOS または watchOS では利用できません。<br>- **ブラウザ**: モバイルアプリがウェブビューで表示するウェブページに、ブラウザ SDK をインストールします。|
| プラットフォーム固有のバイタル監視 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| ログにおけるグローバルコンテキストと属性の追跡 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} | **Electron** は、ユーザー属性とアカウント属性をレンダラーログに付加します。メインプロセスで設定されたグローバルコンテキストは、RUM イベントにのみ適用されます。ログにグローバルコンテキストを追加するには、各レンダラーで Browser Logs SDK を使用して設定します。|
| クライアントサイドトレーシング |  | {{< X >}} | {{< X >}} |  |  |  |  |  |  |  |  |  |
| Session Replay | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | - **Apple ecosystem**: iOS only.<br>- **Flutter** Session Replay はプレビュー版です。|
| フラストレーションシグナル | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | **モバイル**アプリケーションでは部分的にのみサポートされています。|
| WebSocketモニタリング | {{< X >}} |  |  |  |  |  |  |  |  |  |  | **ブラウザ**の WebSocket モニタリングはプレビュー版です。[WebSocket 接続の追跡][5]を参照します。|

## SDK ドメインでサポートされるエンドポイント {#supported-endpoints-for-sdk-domains}

すべての Datadog SDK トラフィックは、SSL (デフォルトのポート 443) 経由で以下のドメインに送信されます。

| Site | Site URL                                      |
|------|-----------------------------------------------|
| US1  | `https://browser-intake-datadoghq.com`        |
| US3  | `https://browser-intake-us3-datadoghq.com`    |
| US5  | `https://browser-intake-us5-datadoghq.com`    |
| EU1  | `https://browser-intake-datadoghq.eu`         |
| US1-FED  | `https://browser-intake-ddog-gov.com`     |
| US2-FED  | `https://browser-intake-us2-ddog-gov.com` |
| AP1  | `https://browser-intake-ap1-datadoghq.com`    |
| AP2  | `https://browser-intake-ap2-datadoghq.com`    |
| UK1  | `https://browser-intake-uk1-datadoghq.com`    |

### Remote Configuration 用の追加エンドポイント {#additional-endpoints-for-remote-configuration}

[Remote Configuration][4] が有効な場合、Browser およびモバイル SDK は、標準インテークオリジンの `sdk-configuration.` サブドメインから構成を取得します。

| サイト | Remote Configuration URL |
|------|--------------------------|
| US1  | `https://sdk-configuration.browser-intake-datadoghq.com` |
| US3  | `https://sdk-configuration.browser-intake-us3-datadoghq.com` |
| US5  | `https://sdk-configuration.browser-intake-us5-datadoghq.com` |
| EU1  | `https://sdk-configuration.browser-intake-datadoghq.eu` |
| US1-FED | `https://sdk-configuration.browser-intake-ddog-gov.com` |
| US2-FED | `https://sdk-configuration.browser-intake-us2-ddog-gov.com` |
| AP1  | `https://sdk-configuration.browser-intake-ap1-datadoghq.com` |
| AP2  | `https://sdk-configuration.browser-intake-ap2-datadoghq.com` |
| UK1  | `https://sdk-configuration.browser-intake-uk1-datadoghq.com` |

[プロキシ][2]を使用している場合、または[コンテンツセキュリティポリシー (CSP)][3]がある場合は、これらの `sdk-configuration.` ドメインも許可します。iOS および Android では、SDK プロキシ構成は Remote Configuration リクエストにも適用されます。Browser では、`proxy` 初期化パラメータは Remote Configuration リクエストには適用されないため、ブラウザは `sdk-configuration.` ドメインに直接アクセスできる必要があります。

### Browser Profiling 用の追加エンドポイント {#additional-endpoints-for-browser-profiling}

[Browser Profiling][1] が有効な場合、SDK はクォータ API にも接続し、現在のセッションでプロファイリングが許可されているかどうかを判断します。これには、標準インテークオリジンの `quota.` サブドメインが使用されます。

| サイト | クォータ API URL                                             |
|------|-----------------------------------------------------------|
| US1  | `https://quota.browser-intake-datadoghq.com`             |
| US3  | `https://quota.browser-intake-us3-datadoghq.com`         |
| US5  | `https://quota.browser-intake-us5-datadoghq.com`         |
| EU1  | `https://quota.browser-intake-datadoghq.eu`              |
| US1-FED  | `https://quota.browser-intake-ddog-gov.com`          |
| US2-FED  | `https://quota.browser-intake-us2-ddog-gov.com`      |
| AP1  | `https://quota.browser-intake-ap1-datadoghq.com`         |
| AP2  | `https://quota.browser-intake-ap2-datadoghq.com`         |
| UK1  | `https://quota.browser-intake-uk1-datadoghq.com`         |

[プロキシ][2]を使用している場合や[コンテンツセキュリティポリシー (CSP)][3]を設定している場合は、これらの `quota.` ドメインも許可します。詳細は、[Browser Profiling のセットアップ][1]ページを参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[2]: /ja/real_user_monitoring/guide/proxy-rum-data
[3]: /ja/integrations/content_security_policy_logs
[4]: /ja/real_user_monitoring/remote_configuration/
[5]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-websocket-connections