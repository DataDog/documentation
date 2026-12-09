---
algolia:
  tags:
  - cspm
aliases:
- /ja/security_platform/cspm/
- /ja/security/cspm/#glossary
- /ja/security/cspm/
- /ja/security/misconfigurations/
title: Cloud Security の誤構成
---
Cloud Security の誤構成を使用すると、クラウドリソースの現在および過去のセキュリティ体制の評価と可視化、監査証拠収集の自動化、組織を攻撃に対して脆弱にする誤構成の修正が容易になります。誤構成に起因するセキュリティ上の弱点を継続的に検出することで、チームは業界標準への準拠を確保しながらリスクを軽減できます。

## クラウドリソース全体の誤構成を検出する {#detect-misconfigurations-across-your-cloud-resources}

Datadog の[すぐに使えるコンプライアンスルール](#maintain-compliance-with-industry-frameworks-and-benchmarks)を使用して、すべてのクラウドリソースの誤構成を検出、優先順位付け、修正することで、セキュリティ体制を強化し、継続的なコンプライアンスを達成します。

[概要ページ][1]で、セキュリティ体制の全体像を確認します。[誤構成の検出結果ページ][2]を使用して、誤構成の詳細を調査し、過去の構成を分析します。

Cloud Security の誤構成は、リソースを 15 分から 4 時間の間隔 (タイプによって異なる) で評価します。Datadog はスキャンが完了するとすぐに新たな誤構成を生成し、過去 15 か月間のすべての誤構成の完全な履歴を保存するため、調査や監査の際に利用できます。

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Cloud Security の誤構成の検出結果ページ" width="100%">}}

## 業界フレームワークおよびベンチマークへのコンプライアンスを維持する {#maintain-compliance-with-industry-frameworks-and-benchmarks}

Cloud Security の誤構成には、セキュリティ専門家チームによって維持されている 1,000 以上のすぐに使えるコンプライアンスルールが付属しています。これらのルールは、PCI や SOC2 コンプライアンスフレームワークなどのコンプライアンス基準や業界ベンチマーク内のコントロールおよび要件にマッピングされています。

[コンプライアンスレポートを表示][3]して、コンプライアンスフレームワークの各コントロールに対してどの程度対応できているかを確認します。レポートには、誤構成のチェックで不合格となった項目が最も多いリソース、誤構成のチェックに合格または不合格となったリソース数の詳細な内訳、重大度の高いルールの不合格件数の上位 3 件などの情報が含まれています。

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="Cloud Security の誤構成のコンプライアンスフレームワーク" width="100%">}}

## すぐに使える検出ルールとカスタム検出ルールを管理する {#manage-out-of-the-box-and-custom-detection-rules}

[すぐに使える検出ルール][4]によって最も重要なリスクが明らかになるため、すぐに修復に着手できます。Datadog は継続的に新しいデフォルトルールを開発しており、それらは自動的にアカウントにインポートされます。[ルールをカスタマイズ][5]して各ルールが環境をスキャンする方法を定義したり、[カスタムルールを作成][6]したり、[誤構成が検出された際のリアルタイム通知を設定](#set-up-real-time-notifications)したりできます。

{{< img src="security/cspm/detection_rules.png" alt="Cloud Security の誤構成の検出ルール" width="100%">}}

## リアルタイム通知を設定する {#set-up-real-time-notifications}

環境内で新しい誤構成が検出されたときに[リアルタイム通知を送信][7]することで、チームはリスクを軽減するための対策を講じることができます。通知は、[Slack、メール、PagerDuty、Webhook など][8]に送信できます。

テンプレート変数と Markdown を使用して、[通知メッセージをカスタマイズ][9]します。既存の通知ルールを編集、無効化、削除したり、新しいルールを作成したりして、重大度やルールタイプに基づいて通知がトリガーされるタイミングのカスタムロジックを定義できます。

## 誤構成を確認して修正する {#review-and-remediate-misconfigurations}

[誤構成の検出結果ページ][10]を使用して、リソースの構成、リソースに適用されたコンプライアンスルール、リソースの所有者や環境内での場所に関する追加情報を示すタグなど、リソースの詳細を調査します。誤構成がビジネスのユースケースに合わない場合や、許容可能なリスクである場合は、[誤構成をミュート][13]する期間を無期限に設定できます。

誤構成を修正するために、次のことが可能です。
- [チケットを作成][15]してチームに割り当てる
- [Workflow Automation][14] を使用して、自動化された修復ワークフローを作成する (人の介入の有無を問わない)
- サポートされている Terraform リソースの場合:
  - 誤構成が含まれているファイルと行を特定し、コードの所有者を識別する
  - 根本的な誤構成を修正するコード変更を含むプルリクエストを GitHub で生成する

## 開始する {#get-started}

{{< learning-center-callout header="ラーニングセンターで、Datadog Cloud Security を使用してクラウドセキュリティリスクを検出、優先順位付け、および修復する方法をお試しください" btn_title="今すぐ登録" btn_url="https://learn.datadoghq.com/courses/csm-misconfigurations">}}
  Datadog 学習センターには、このトピックについて学ぶための実践演習コースが多数用意されています。無料で登録し、Cloud Security の誤構成を使用してクラウド環境を保護する方法をご覧ください。
{{< /learning-center-callout >}}

{{< whatsnext >}}
  {{< nextlink href="/security/cloud_security_management/setup">}}セットアップと構成を完了する{{< /nextlink >}}
  {{< nextlink href="/getting_started/security/cloud_security_management">}}Cloud Security の概要{{< /nextlink >}}
  {{< nextlink href="/account_management/rbac/permissions/#cloud-security-platform">}}Cloud Security の誤構成に対する Datadog ロールの権限{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-cloud">}}Cloud Security の誤構成のすぐに使えるクラウド検出ルール{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-infra">}}Cloud Security の誤構成のすぐに使えるインフラストラクチャー検出ルール{{< /nextlink >}}
  {{< nextlink href="/security/cloud_security_management/misconfigurations/findings">}} 誤構成についての詳細はこちら{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-azure-with-datadog/">}} Azure 環境のセキュリティおよびコンプライアンス体制を監視する{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-gcp-with-datadog/">}} Google Cloud 環境のコンプライアンスおよびセキュリティ体制を改善する{{< /nextlink >}}
{{< /whatsnext >}}

[1]: https://app.datadoghq.com/security/csm
[2]: https://app.datadoghq.com/security/compliance
[3]: /ja/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[4]: /ja/security/default_rules/#cat-posture-management-cloud
[5]: /ja/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks#view-your-compliance-posture
[6]: /ja/security/cloud_security_management/misconfigurations/custom_rules
[7]: /ja/security/notifications/
[8]: /ja/security/notifications/#notification-channels
[9]: /ja/security/notifications/#detection-rule-notifications
[10]: /ja/security/cloud_security_management/misconfigurations/findings
[13]: /ja/security/cloud_security_management/review_remediate/mute_issues
[14]: /ja/security/cloud_security_management/review_remediate/workflows/
[15]: /ja/security/ticketing_integrations