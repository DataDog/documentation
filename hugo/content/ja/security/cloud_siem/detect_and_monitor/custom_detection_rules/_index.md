---
aliases:
- /ja/security_platform/detection_rules/cloud_siem
- /ja/security_platform/detection_rules/security_monitoring
- /ja/security_platform/detection_rules/create_a_new_rule
- /ja/security_platform/cloud_siem/log_detection_rules/
- /ja/cloud_siem/detection_rules/security_monitoring/
- /ja/security/detection_rules/cloud_siem/
- /ja/security/detection_rules/security_monitoring
- /ja/security/detection_rules/create_a_new_rule
- /ja/security/cloud_siem/log_detection_rules/
- /ja/security/cloud_siem/detection_rules/
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
  tag: ドキュメント
  text: カスタム検出ルールを作成する
- link: /cloud_siem/default_rules/
  tag: ドキュメント
  text: デフォルトの Cloud SIEM 検出ルールを設定する
- link: /cloud_siem/explorer/
  tag: ドキュメント
  text: セキュリティシグナルエクスプローラーについて学ぶ
- link: https://www.datadoghq.com/blog/detect-unauthorized-third-parties-aws/
  tag: ブログ
  text: AWS アカウント内の不正な第三者を検出する
- link: https://www.datadoghq.com/blog/anomaly-detection-rules-datadog/
  tag: ブログ
  text: 異常検出ルールでセキュリティの脅威を検出する
- link: /security/notifications/variables/
  tag: ドキュメント
  text: セキュリティ通知変数について
- link: https://www.datadoghq.com/blog/monitor-cloudflare-zero-trust/
  tag: ブログ
  text: Datadog Cloud SIEM で Cloudflare Zero Trust を監視する
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: ブログ
  text: Datadog Cloud SIEM で 1Password を監視する
- link: https://www.datadoghq.com/blog/content-anomaly-detection-cloud-siem/
  tag: ブログ
  text: Cloud SIEM のコンテンツ異常検出を使用して、スパイクや新しい値だけでなく、それ以外の異常も検出する
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: ラーニングセンター
  text: カスタム Cloud SIEM 検出ルールを作成する
title: カスタム検出ルール
type: documentation
---
## 概要 {#overview}

すぐに使える検出ルールは脅威シナリオの大半をカバーしていますが、特定のユースケースに合わせてカスタム検出ルールを作成することもできます。作成可能なルールの種類と、その作成手順については、[Create a Custom Rule][1] を参照してください。

## Reference Table に基づいてログをフィルタリング {#filter-logs-based-on-reference-tables}

<div class="alert alert-warning">1,000,000 行を超える Reference Table は、イベントのフィルタリングには使用できません。Reference Table の作成および管理方法の詳細については、<a href="https://docs.datadoghq.com/integrations/guide/reference-tables/">Reference Table でカスタムメタデータを追加する</a>を参照してください。</div>

Reference Table を使用すると、メタデータとログを組み合わせることができ、アプリケーションの問題を解決するための詳細な情報が得られます。ルールのクエリを定義する際、Reference Table に基づくクエリフィルターを追加して、ルックアップクエリを実行できます。この機能の作成および管理の詳細については、[Reference Tables][2] ガイドを参照してください。

次の例では、製品情報を含む Reference Table を使用して、ログのフィルタリングとエンリッチメントを行います:

{{< img src="/security/security_monitoring/detection_rules/filter-by-reference-table.png" alt="Reference Table の検索オプションが強調表示されたログ検出ルールクエリエディタ" style="width:100%;" >}}

## ユニットテスト {#unit-testing}

ユニットテストを使用して、サンプルログに対してルールをテストし、検出ルールが期待どおりに機能していることを確認します。これは、まだ発生していないイベントの検出ルールを作成する場合など、そのイベントの実際のログがない場合に役立ちます。例: `login_attempt` フィールドを持つログがあり、`login_attempt:failed` を含むログを検出したいものの、`login_attempt:success` を含むログしかありません。ルールをテストするには、`login_attempt:success` を含むログをコピーし、`login_attempt` フィールドを `failed` に変更して、サンプルログを作成できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[2]: /ja/integrations/guide/reference-tables/