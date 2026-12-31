---
further_reading:
- link: https://trust.datadoghq.com/
  tag: Datadog Trust Center
  text: Datadog の Security 体制について理解し、Security 関連のドキュメントを確認してください
title: PCI DSS Compliance
---
## 概要 {#overview}

PCI DSS（Payment Card Industry Data Security Standard）には、すべての加盟店、サービスプロバイダー、金融機関に対する厳格な監視要件とデータ Security 要件が定められています。これらの要件を満たすため、組織は多くの場合、監視およびComplianceの目的で、PCI規制対象データ（カード会員データなど）と規制対象外のデータを異なるアプリケーションに分離しています。

**DatadogのツールとポリシーはPCI v4.0.1に準拠しています**。Datadog の環境の全スコープと、関連する PCI-DSS の管理策に基づくお客様の責任との関係を理解するには、[Datadog Trust Center][1] から「Customer Responsibility Matrix（顧客責任マトリックス）」および「Attestation of Compliance（AoC：準拠証明書）」をダウンロードしてください。

Datadog の Attestation of Compliance（AoC）は、サービスプロバイダーとして Connected PCI environment を維持するために導入しているツールとポリシーを反映しています。Datadog プラットフォームは、Connected PCI environment としてカード会員データ環境（CDE）への接続をサポートしますが、カード会員データ（CHD）を保存、処理、送信する CDE 自体としては機能しません。
CHDがDatadogプラットフォームに入らないようにすることは、お客様の責任となります。

## PCI Compliance のための推奨ツール {#recommended-tools-for-pci-compliance}

PCI Complianceの維持を支援するため、**Datadogは以下のツールとプロセスの使用を強く推奨します**。
- [**Sensitive Data Scanner**][2]: 機密性の高いカード会員データを検出、分類、マスキングします
- [**Audit Trail**][3]: 長期保存およびアーカイブのために、詳細な監査イベントを最大90日間検索および分析します
- [**File Integrity Monitoring**][4]: 主要なファイルやディレクトリへの変更を監視します
- [**Cloud Security**][5]: 業界ベンチマークやその他の管理要件への準拠状況を追跡します

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://trust.datadoghq.com/?itemUid=53e1508c-665e-45a8-9ce0-03fdf9ae1efb&source=click
[2]: /ja/security/sensitive_data_scanner/
[3]: /ja/account_management/audit_trail/
[4]: /ja/security/workload_protection/
[5]: /ja/security/cloud_security_management/#track-your-organizations-health