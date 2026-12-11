---
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: RUM & Session Replay Guides
description: Web アプリケーションとモバイルアプリケーション向けの RUM(Real User Monitoring) と Session Replay
  の実装、最適化、ベストプラクティスに関する包括的なガイド
disable_toc: true
private: true
title: Real User Monitoring と Session Replay のガイド
---
{{< whatsnext desc="一般的な RUM" >}}
    {{< nextlink href="real_user_monitoring/guide/understanding-the-rum-event-hierarchy" >}}RUM イベント階層の理解{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/compute-apdex-with-rum-data" >}}RUM データを使用した Apdex とカスタムパフォーマンス指標の計算{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/alerting-with-rum" >}}RUM データを使用したアラートの作成{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/create-charts-with-rum-custom-metrics" >}}RUM カスタムメトリクスを使用したチャートの作成{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/monitor-your-rum-usage" >}}RUM の使用状況の監視{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/track-rum-usage-with-attribution-tags" >}}使用量アトリビューションタグを使用した RUM の使用状況の追跡{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/getting-started-rum-deployment-tracking" >}}RUM Deployment Tracking の開始方法{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/monitor-kiosk-sessions-using-rum" >}}RUM を使用したキオスクセッションの監視{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/best-practices-for-rum-sampling" >}}RUM サンプリングのベストプラクティス{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/debug-symbols" >}}RUM デバッグシンボルを使用した難読化されたスタックトレースの調査{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/retention_filter_best_practices" >}}リテンションフィルターのベストプラクティス{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/best-practices-tracing-native-ios-android-apps" >}}ネイティブ iOS アプリと Android アプリのトレーシングに関するベストプラクティス{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="オペレーション監視" >}}
    {{< nextlink href="real_user_monitoring/guide/best-practices-for-operations-setup" >}}Critical Operations の設定に関するベストプラクティス{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/best-practices-for-creating-slos-on-operations" >}}Critical Operations の SLO(サービスレベル目標)の作成に関するベストプラクティス{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Browser RUM" >}}
    {{< nextlink href="real_user_monitoring/guide/send-custom-user-actions" >}}カスタムユーザーアクションの送信{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/identify-bots-in-the-ui" >}}[RUM Explorer] でボットを識別する{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/upload-javascript-source-maps" >}}JavaScript ソースマップをアップロードする{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/upload-webassembly-symbols" >}}WebAssembly シンボルをアップロードする{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/sampling-browser-plans" >}}Browser RUM と Browser RUM & Session Replay のサンプリング設定を使用してセッション数を制御する{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/enrich-and-control-rum-data" >}}Browser RUM データを充実させ、制御する{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/browser-sdk-upgrade" >}}RUM Browser SDK をアップグレードする{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/proxy-rum-data" >}}Browser RUM データをプロキシする {{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/devtools-tips" >}}ブラウザの開発者ツールを使用する際のヒント{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/define-services-and-track-ui-components-in-your-browser-application/" >}}ブラウザアプリケーションでサービスを定義し、UI(ユーザーインターフェイス)コンポーネントを追跡する {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/enable-rum-shopify-store/" >}}Shopify ストアで RUM を有効にする{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/enable-rum-squarespace-store/" >}}Squarespace ストアで RUM を有効にする{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/enable-rum-woocommerce-store/" >}}WordPress + WooCommerce ストアで RUM を有効にする{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/monitor-your-nextjs-app-with-rum/" >}}RUM を使用して Next.js アプリケーションを監視する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/monitor-electron-applications-using-browser-sdk/" >}}ブラウザ SDK を使用して Electron アプリケーションを監視する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/monitor-capacitor-applications-using-browser-sdk/" >}}ブラウザ SDK を使用して Capacitor アプリケーションを監視する{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Mobile RUM" >}}
    {{< nextlink href="real_user_monitoring/guide/mobile-sdk-deprecation-policy" >}}RUM Mobile SDK の非推奨ポリシー{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/mobile-sdk-upgrade" >}}RUM Mobile SDK をアップグレードする{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/mobile-sdk-multi-instance" >}}Mobile SDK の複数のインスタンスを使用する{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/proxy-mobile-rum-data" >}}Mobile RUM データをプロキシする{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/initialize-your-native-sdk-before-react-native-starts" >}}React Native の起動前にネイティブ SDK を初期化する{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/guide/monitor-hybrid-react-native-applications" >}}ハイブリッド React Native アプリケーションを監視する{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Session Replay" >}}
    {{< nextlink href="/real_user_monitoring/guide/session-replay-service-worker" >}}Session Replay でサードパーティのサービスワーカーを許可する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/session-replay-for-solutions" >}}サポートワークフローで Session Replay を使用する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/shadow-dom" >}}Shadow DOM コンポーネントを使用して Session Replay の情報を充実させる{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/connect-session-replay-to-your-third-party-tools" >}}Session Replay をサードパーティツールに接続する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/using-session-replay-as-a-key-tool-in-post-mortems" >}}事後検証の主要ツールとして Session Replay を使用する{{< /nextlink >}}
    {{< nextlink href="/synthetics/guide/rum-to-synthetics" >}}Session Replay から Synthetic Tests を生成する{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/guide/investigate-zendesk-tickets-with-session-replay" >}}Session Replay を使用して Zendesk チケットを調査する{{< /nextlink >}}
{{< /whatsnext >}}