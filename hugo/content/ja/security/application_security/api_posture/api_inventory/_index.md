---
aliases:
- /ja/security/application_security/api-inventory/
description: API エンドポイントとサービスをカタログ化し、環境全体の API セキュリティリスクを評価します。
further_reading:
- link: https://www.datadoghq.com/blog/primary-risks-to-api-security/
  tag: ブログ
  text: API セキュリティの主なリスクの軽減
- link: https://www.datadoghq.com/blog/improve-api-authentication-detection-with-datadog/
  tag: ブログ
  text: Datadog で API 認証の検出を改善する
title: API インベントリ
---
[API Inventory][1] は、API Posture が環境全体で検出した API エンドポイントとサービスの継続的に更新されるカタログです。認証ステータス、パブリックへの公開状況、機密データのフロー、関連する検出結果など、各エンドポイントのセキュリティコンテキストが表示されます。

インベントリは、次の 2 つのエクスプローラーで構成されています。

- **[API Endpoints][2]**: [API Endpoints] エクスプローラーは、個々のエンドポイントをカタログ化し、シャドウ API (API 定義がなく、Amazon API Gateway からも検出されない文書化されていないエンドポイント) やオーファン API (トラフィックのない文書化されたエンドポイント) を可視化し、最もリスクの高いエンドポイントの優先順位付けを支援します。
- **[Services][3]**: [Services] エクスプローラーは、検出結果、脆弱性、ランタイムシグナルをサービスごとに集約するため、各サービスのリスクとセキュリティカバレッジを評価できます。

これらのエンドポイントの弱点、攻撃、または設定ミスを検出して対応するには、[API Findings][4] を使用します。[API Endpoints] エクスプローラーの各行には、[API Findings] で関連する検出結果を開くための検出結果チップが表示されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/appsec/inventory/apis
[2]: /ja/security/application_security/api_posture/api_inventory/api_endpoints/
[3]: /ja/security/application_security/api_posture/api_inventory/services/
[4]: /ja/security/application_security/api_posture/api_findings/