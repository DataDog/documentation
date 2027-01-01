---
aliases:
- /ja/llm_observability/evaluations/sensitive_data_scanner
- /ja/llm_observability/configure/evaluations/sensitive_data_scanner
- /ja/llm_observability/evaluations/managed_evaluations/security_and_safety_evaluations/
- /ja/llm_observability/configure/evaluations/managed_evaluations/security_and_safety_evaluations/
description: LLM アプリケーション向けのマネージドエバリュエーターの設定方法を学びます。
further_reading:
- link: /llm_observability/quickstart/terms/
  tag: ドキュメント
  text: Agent Observability の用語と概念について学びます
- link: /llm_observability/setup
  tag: ドキュメント
  text: Agent Observability のセットアップ方法を学びます
title: Sensitive Data Scanner
---
このチェックにより、機密情報が適切かつ安全に取り扱われることが保証され、データ漏洩や不正アクセスのリスクが軽減されます。

{{< img src="llm_observability/evaluations/sensitive_data_scanning_4.png" alt="Agent Observability の Sensitive Data Scanner によって検出されたセキュリティと安全性の評価" style="width:100%;" >}}

| 評価ステージ | 評価方法 | 評価定義 |
|---|---|---|
| 入力と出力で評価 | Sensitive Data Scanner | Agent Observability は、[Sensitive Data Scanner][1] を使用して、すべての LLM アプリケーションのプロンプトと応答のペアに含まれる機密情報をスキャンし、特定してマスキングします。これには、個人情報、財務データ、医療記録、その他プライバシーやセキュリティ上の懸念から保護が必要なあらゆるデータが含まれます。 |

[1]: /ja/security/sensitive_data_scanner/