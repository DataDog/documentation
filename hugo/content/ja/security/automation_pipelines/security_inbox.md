---
aliases:
- /ja/security/vulnerability_pipeline/security_inbox
further_reading:
- link: /security/security_inbox
  tag: ドキュメント
  text: Security Inbox
- link: /security/automation_pipelines
  tag: ドキュメント
  text: Automation Pipelines
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: security-workload-security
  name: Workload Protection
  url: /security/workload_protection/
title: Add to Security Inbox Rules
---
{{< product-availability >}}

インボックスルールを設定して Security Inbox を効果的に管理し、最も関連性の高いセキュリティ問題のみが強調表示されるようにします。条件をカスタマイズすることで、重大な懸念事項に集中し、主要なリスクに優先順位を付け、コンプライアンスをサポートし、見過ごされがちな問題に注意を向けることができます。

## デフォルトのインボックスルール {#default-inbox-rules}

Datadog は、Datadog セキュリティリサーチチームが作成したデフォルトのインボックスルールを提供しており、これらのルールによって [Security Inbox][3] に検出結果が自動的に追加されます。これらのルールは、一般的な環境で実際のリスクとなる可能性が最も高い検出結果を対象としています。

デフォルトのルールは、[[Findings Automation][2]](検出結果の自動化) ページで独自のルールと並んで表示されます。組織のトリアージ方法と一致しない場合はデフォルトのルールを無効にすることができ、デフォルトでカバーされていないケースに対応するために独自のルールを追加することもできます。

## インボックスルールの作成 {#create-an-inbox-rule}

1. Datadog で、**[Security](セキュリティ)** > **[Settings](設定)** > [[Findings Automation][2]] の順に移動します。**[Add a New Rule](新規ルールを追加)** をクリックし、**[Add to Security Inbox](Security Inbox に追加)** を選択します。[Create a New Rule](新規ルールの作成) ページが開きます。
1. **[Rule name](ルール名)** に、ルールの内容がわかる名前を入力します。たとえば「Cloud Infrastructure Anomaly Warnings」と入力します。
1. 以下のフィールドにルール条件を追加します。
    - **[Any of these types](次のいずれかのタイプ)**: ルールでチェックする検出結果のタイプ。利用可能なタイプは以下の通りです。
      - [Runtime Code Vulnerability](ランタイムコードの脆弱性)
      - [Static Code Vulnerability](静的コードの脆弱性)
      - [Library Vulnerability](ライブラリの脆弱性)
      - [Secrets (Code)](シークレット (コード))
      - [Infrastructure as Code](コードとしてのインフラストラクチャー)
      - [Container Image Vulnerability](コンテナイメージの脆弱性)
      - [Host Vulnerability](ホストの脆弱性)
      - [Misconfiguration](設定ミス)
      - [Attack Path](攻撃パス)
      - [Identity Risk](アイデンティティリスク)
      - [API Security](API セキュリティ)
      - [Workload Activity](ワークロードアクティビティ)
    - **[Any of these tags or attributes](次のいずれかのタグまたは属性)**: ルールを適用するために一致する必要があるリソースタグまたは属性。
1. ルールに重大度の条件を追加するには、**[Add Severity](重大度を追加)** をクリックします。
1. **[Save](保存)** をクリックします。このルールは新しい検出結果に直ちに適用され、既存の検出結果については 1 時間以内にチェックが開始されます。

[API][4] または [`datadog_security_findings_inbox_rule`][5] Terraform リソースを使用して、インボックスルールを作成することもできます。

## ルールの照合順序 {#rule-matching-order}

Datadog は、検出結果を特定すると、その検出結果を一連のインボックスルールと照らし合わせて評価します。最初のルールから順に確認し、一致するものがあれば、Datadog はその検出結果を Security Inbox に追加し、それ以降の評価を停止します。一致するものがない場合、Datadogは次のルールに進みます。このプロセスは、一致が見つかるか、すべてのルールを確認しても一致が見つからないまま終わるまで続きます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/security/configuration/findings-automation?opened-sections=add_to_inbox
[3]: /ja/security/security_inbox/
[4]: /ja/api/latest/security-monitoring/create-an-inbox-rule/
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/security_findings_inbox_rule