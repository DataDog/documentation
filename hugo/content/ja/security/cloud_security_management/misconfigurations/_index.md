---
algolia:
  tags:
  - cspm
aliases:
- /ja/security_platform/cspm/
- /ja/security/cspm/#glossary
- /ja/security/cspm/
- /ja/security/misconfigurations/
title: Cloud Security Misconfigurations
---
Cloud Security Misconfigurations を使用すると、クラウドリソースの現在と過去のセキュリティ態勢の評価と可視化、監査証拠の収集の自動化、組織を攻撃に対して脆弱にする構成ミスの修復が容易になります。構成ミスに起因するセキュリティ上の弱点を継続的に検出することで、チームは業界標準への準拠を確保しながらリスクを軽減できます。

Misconfigurations は、[クラウドインテグレーション][16]を使用してクラウドリソースを評価し、[Unified Datadog Agent][18]を使用してサポート対象のホストベンチマークを実行します。Misconfigurations は、サポート対象の資産にある脆弱性を検出する Agentless Scanning とは別の機能です。これらのデータ収集方法を比較するには、[クラウドセキュリティの対象範囲とデータ収集方法][17]を参照してください。

## クラウドリソース全体の構成ミスを検出する {#detect-misconfigurations-across-your-cloud-resources}

Datadog の[すぐに使えるコンプライアンスルール](#maintain-compliance-with-industry-frameworks-and-benchmarks)を使用し、すべてのクラウドリソースの構成ミスを検出、優先順位付け、修復することで、セキュリティ態勢を強化し、継続的なコンプライアンスを実現します。

[[Overview page]][1](概要ページ)で、セキュリティ態勢の全体像を確認します。[[Misconfigurations Findings page]][2](構成ミスの検出結果ページ)で、構成ミスの詳細を調査し、過去の構成を分析します。

Cloud Security Misconfigurations は、リソースを 15 分から 4 時間の間隔(種類によって異なります)で評価します。Datadog はスキャンが完了するとすぐに新しい構成ミスの検出結果を生成し、過去 15 か月間のすべての構成ミスの完全な履歴を保存するため、調査や監査の際に利用できます。

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Cloud Security Misconfigurations の検出結果ページ" width="100%">}}

## 業界のフレームワークやベンチマークへのコンプライアンスを維持する {#maintain-compliance-with-industry-frameworks-and-benchmarks}

Cloud Security Misconfigurations には、セキュリティ専門家のチームが管理する 1,000 以上のすぐに使えるコンプライアンスルールが用意されています。これらのルールは、PCI (Payment Card Industry) や SOC2 (Service Organization Control 2) などのコンプライアンスフレームワークを含む、コンプライアンス基準や業界ベンチマークの管理策と要件に対応しています。

[コンプライアンスレポートを表示][3]して、コンプライアンスフレームワークの各管理策に対してどの程度対応できているかを確認します。レポートには、構成ミスの検査で不合格となった件数が最も多いリソース、検査に合格したリソースと不合格となったリソースの数の詳細な内訳、重大度の高いルールで不合格となった件数の上位 3 件などが含まれます。

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="Cloud Security Misconfigurations のコンプライアンスフレームワーク" width="100%">}}

## すぐに使える検出ルールとカスタム検出ルールを管理する {#manage-out-of-the-box-and-custom-detection-rules}

[すぐに使える検出ルール][4]は、最も重要なリスクを明らかにし、すぐに対策を講じられるようにします。Datadog は新しいデフォルトルールを継続的に開発しており、これらはアカウントに自動的にインポートされます。各ルールによる環境のスキャン方法を定義して[ルールをカスタマイズ][5]したり、[カスタムルールを作成][6]したり、[構成ミスの検査に不合格となった場合のリアルタイム通知を設定](#set-up-real-time-notifications)したりできます。

{{< img src="security/cspm/detection_rules.png" alt="Cloud Security Misconfigurations の検出ルール" width="100%">}}

## リアルタイム通知を設定する {#set-up-real-time-notifications}

環境内で新しい構成ミスが検出されたときに[リアルタイム通知を送信][7]すると、チームはリスクを軽減するための措置を講じられます。通知は [Slack、メール、PagerDuty、Webhook など][8]に送信できます。

テンプレート変数と Markdown を使用して、[通知メッセージをカスタマイズ][9]します。既存の通知ルールを編集、無効化、削除したり、新しいルールを作成して、重大度やルールタイプに基づいて通知がトリガーされるタイミングのカスタムロジックを定義したりできます。

## 構成ミスを確認して修復する {#review-and-remediate-misconfigurations}

[[Misconfigurations Findings page]][10]を使用して詳細を調査し、構成、リソースに適用されたコンプライアンスルール、リソースの所有者や環境内の場所に関する追加情報を示すタグなど、リソースの詳細情報を確認します。構成ミスがビジネスのユースケースに合わない場合や許容済みのリスクである場合は、無期限を含む任意の期間、[構成ミスをミュート][13]できます。

構成ミスを修復するには、以下の操作ができます: 
- [チケットを作成][15]してチームに割り当てる
- [Workflow Automation][14]を使用して、人の介入の有無にかかわらず、自動修復ワークフローを作成する
- サポート対象の Terraform リソースの場合: 
  - 構成ミスがあるファイルと行を特定し、コードオーナーを確認する
  - 根本的な構成ミスを修復するコード変更を含むプルリクエストを GitHub で生成する

## 利用開始 {#get-started}

{{< learning-center-callout header="Learning Center で「Detect, Prioritize, and Remediate Cloud Security Risks with Datadog Cloud Security」を試します。" btn_title="今すぐ登録" btn_url="https://learn.datadoghq.com/courses/csm-misconfigurations">}}
  Datadog Learning Center には、このトピックについて学べる実践的なコースが多数用意されています。無料で登録し、Cloud Security Misconfigurations を使用してクラウド環境を保護する方法を学びます。
{{< /learning-center-callout >}}

{{< whatsnext >}}
  {{< nextlink href="/security/cloud_security_management/setup">}}セットアップと構成を完了する{{< /nextlink >}}
  {{< nextlink href="/getting_started/security/cloud_security_management">}}Cloud Security 入門{{< /nextlink >}}
  {{< nextlink href="/account_management/rbac/permissions/#cloud-security-platform">}}Cloud Security Misconfigurations に関する Datadog のロール権限{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-cloud">}}Cloud Security Misconfigurations 向けのすぐに使えるクラウド検出ルール{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-infra">}}Cloud Security Misconfigurations 向けのすぐに使えるインフラストラクチャ検出ルール{{< /nextlink >}}
  {{< nextlink href="/security/cloud_security_management/misconfigurations/findings">}} 構成ミスについて詳しく見る{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-azure-with-datadog/">}} Azure 環境のセキュリティとコンプライアンスの態勢を監視する{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-gcp-with-datadog/">}} Google Cloud 環境のコンプライアンスとセキュリティの態勢を改善する{{< /nextlink >}}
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
[16]: /ja/security/cloud_security_management/setup/cloud_integrations/
[17]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/
[18]: /ja/security/cloud_security_management/setup/agent/