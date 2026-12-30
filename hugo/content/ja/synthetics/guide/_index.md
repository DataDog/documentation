---
aliases:
- /ja/synthetics/faq/uptime-check-internal-website/
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Synthetic Monitoring Guides
disable_toc: true
private: true
title: Synthetic Monitoring ガイド
---
{{< whatsnext desc="全般ガイド" >}}
    {{< nextlink href="synthetics/guide/identify_synthetics_bots/" >}}Synthetic ボットを識別する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/clone-test" >}}Synthetic テストを複製する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/otp-email-synthetics-test" >}}Synthetic ブラウザテストを使用してメール本文からワンタイムパスコードを抽出する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/version_history" >}}Synthetic Monitoring のバージョン履歴{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/kerberos-authentication/" >}}Synthetic Monitoring の Kerberos 認証{{< /nextlink >}}
     {{< nextlink href="synthetics/guide/step-duration/" >}}ブラウザテストにおけるステップの所要時間の決定方法{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/export-tests-to-terraform" >}}Synthetic テストを Terraform にエクスポートする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="アラート設定" >}}
    {{< nextlink href="monitors/types/synthetic_monitoring/" >}}Synthetic テストモニターを使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/synthetic-test-retries-monitor-status/" >}}Synthetic テストの再試行によるモニターのステータスの決定方法{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/uptime-percentage-widget" >}}サービスレベル目標 (SLO) を使用して Web サイトの稼働時間を監視する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/how-synthetics-monitors-trigger-alerts" >}}Synthetic モニターがアラートをトリガーする仕組み{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="API (アプリケーションプログラミングインターフェース)" >}}
    {{< nextlink href="synthetics/guide/create-api-test-with-the-api" >}}API を使用して API テストを作成する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/manage-browser-tests-through-the-api/" >}}ブラウザテストをプログラムで管理する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/migrate-from-application-keys/" >}}アプリケーションキーからアクセストークンへ移行する{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="ベストプラクティス" >}}
    {{< nextlink href="synthetics/guide/synthetic-tests-caching" >}}Synthetic テストでのキャッシュの問題を回避する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/monitor-https-redirection" >}}HTTP (ハイパーテキスト転送プロトコル) リクエストが HTTPS (セキュアハイパーテキスト転送プロトコル) にリダイレクトされることを監視する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/reusing-browser-test-journeys/" >}}テストスイート全体でブラウザテストジャーニーを再利用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/conditional-logic-subtests/" >}}Synthetic テストに条件付きロジックを実装する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/custom-javascript-assertion/" >}}ブラウザテストでカスタム JavaScript アサーションを使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/email-validation/" >}}ブラウザテストでメール検証を使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/testing-file-upload-and-download/" >}}テストファイルをアップロードおよびダウンロードする{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/popup/" >}}ブラウザテストでポップアップを処理する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/recording-custom-user-agent/" >}}カスタム User-Agent でステップを記録する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/manually-adding-chrome-extension/" >}}ブラウザテスト用に Chrome 拡張機能を手動で追加する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/browser-tests-using-shadow-dom/" >}}シャドウ DOM (ドキュメントオブジェクトモデル) を使用するアプリケーションでテストを実行する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/http-tests-with-hmac/" >}}ハッシュベースのメッセージ認証コード (HMAC) 認証を使用して HTTP テストを作成する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/canvas-content-javascript/" >}}JavaScript を使用してキャンバスコンテンツをアサートする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Datadog インテグレーション" >}}
    {{< nextlink href="logs/guide/ease-troubleshooting-with-cross-product-correlation" >}}製品間相関でトラブルシューティングを容易にする{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/explore-rum-through-synthetics/" >}}Synthetic Monitoring で RUM (リアルユーザーモニタリング) 機能のプレビューを確認する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/rum-to-synthetics" >}}Session Replay から Synthetic テストを生成する{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="メトリクス" >}}
    {{< nextlink href="synthetics/guide/monitor-usage/" >}}推定使用量メトリクスを使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/using-synthetic-metrics/" >}}モニターで Synthetic メトリクスを使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/api_test_timing_variations/" >}}API テストのタイミングを理解し、変動をトラブルシューティングする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="データセキュリティ" >}}
    {{< nextlink href="synthetics/guide/authentication-protocols/" >}}API およびマルチステップ API テストで認証を使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/browser-tests-totp/" >}}ブラウザテストでの多要素認証 (MFA) に時間ベースのワンタイムパスワード (TOTP) を使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/browser-tests-passkeys/" >}}ブラウザテストでパスキー (FIDO2 (Fast Identity Online 2)) を使用する{{< /nextlink >}}
    {{< nextlink href="synthetics/guide/mobile-test-auth-tokens/" >}}モバイルアプリケーションテストで認証トークンを注入し、自動更新する{{< /nextlink >}}
{{< /whatsnext >}}