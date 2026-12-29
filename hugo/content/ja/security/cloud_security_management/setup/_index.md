---
aliases:
- /ja/security_platform/cloud_workload_security/getting_started
- /ja/security/cloud_workload_security/getting_started
- /ja/security/cloud_workload_security/setup
- /ja/security/threats/setup
- /ja/security_platform/cspm/getting_started
- /ja/security/cspm/getting_started
- /ja/security/cspm/setup
- /ja/security/misconfigurations/setup
- /ja/security/vulnerabilities/setup
- /ja/security/infrastructure_vulnerabilities/setup/
- /ja/security/cloud_security_management/setup/csm_enterprise
- /ja/security/cloud_security_management/setup/csm_cloud_workload_security
- /ja/security/cloud_security_management/setup/csm_pro
further_reading:
- link: /security/cloud_security_management/setup/coverage_data_collection_methods
  tag: ドキュメント
  text: Cloud Security のカバレッジとデータ収集方法
- link: /security/guide/aws_fargate_config_guide
  tag: ドキュメント
  text: Datadog Security 向け AWS Fargate 構成ガイド
- link: /security/cloud_security_management/guide/agent_variables/
  tag: ガイド
  text: Cloud Security エージェント変数
title: Cloud Security のセットアップ
---
## 概要 {#overview}

Cloud Security の利用開始に関する情報は、以下のリソースを参照してください。

- [カバレッジと収集方法を選択する](#choose-a-coverage-and-collection-method)
- [Agentless Scanning を有効にする](#enable-agentless-scanning)ことで、各リソースに Agent を配置せずに、サポート対象の脆弱性を検出できます
- [Unified Datadog Agent をデプロイする](#deploy-the-agent-for-deeper-context)ことで、ホストおよびランタイムのコンテキストを取得できます
- [クラウドインテグレーションを使用してデプロイする](#deploy-using-cloud-integrations)ことで、クラウド構成および ID の評価を行えます
デプロイ前に- [CI/CD でコンテナイメージをスキャンする](#container-image-scanning-in-cicd)
- [AWS CloudTrail Logs を有効にする](#aws-cloudtrail-logs)ことで、Identity Risks に関する追加のコンテキストを取得できます
- [Cloud Security を無効にする](#disable-cloud-security)
- [関連資料](#further-reading)

## カバレッジと収集方法を選択する {#choose-a-coverage-and-collection-method}

Cloud Security では、3 つのデータ収集方法を使用します。複数の方法を組み合わせて使用することも可能です。

- **Unified Datadog Agent** は、ホストおよびランタイムのコンテキストを収集します。これには、Host Agent、Cluster Agent、および serverless Agent のデプロイメントが含まれます。
- **Agentless** には、クラウド構成と ID の評価に使用するクラウドインテグレーションと、AWS、Azure、GCP でサポート対象の脆弱性を検出する Agentless Scanning が含まれます。
- **レジストリ、リポジトリ、および CI/CD インテグレーション** は、サポート対象のレジストリまたは CI/CD パイプライン内のコンテナイメージをスキャンし、検出結果をソースコードに関連付けます。

機能およびデータ収集方法別のカバレッジを比較するには、[Cloud Security Coverage and Data Collection Methods][10] を参照してください。

## Agentless Scanning を有効にする {#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless Scanning は、選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

サポート対象の AWS、Azure、GCP アセット全体で脆弱性の検出を開始するには、まず [Agentless Scanning を有効にします][1]。スキャン対象の各リソースに Datadog Agent をインストールする必要はありませんが、カバレッジはプロバイダー、アセットタイプ、およびプラットフォームによって異なります。これは、クラウドインテグレーション、CI/CD でのイメージスキャン、または Workload Protection によるランタイム脅威検知の代わりにはなりません。

Agentless スキャナーは、お客様自身のクラウドアカウントで実行することも (セルフホスト)、Datadog に実行させることもできます (Datadog ホスト、AWS 向け Preview)。オプションの比較については、[スキャナーの実行場所を選択する][11] を参照してください。Agentless Scanning の詳細については、[Cloud Security Agentless Scanning][2] を参照してください。

## より詳細なコンテキストのためにAgentをデプロイする {#deploy-the-agent-for-deeper-context}

より詳細なセキュリティコンテキスト、リアルタイムの脆弱性更新、ホストベンチマーク、またはランタイム脅威検知が必要な場合は、重要なホストおよびワークロードに Unified Datadog Agent をデプロイします。以下の表は、クラウドインテグレーション、Agentless Scanning、および Agent のデプロイメントによるカバレッジを比較したものです。詳細については、[Setting up Cloud Security on the Agent][3] を参照してください。

<table>
  <thead>
    <tr>
      <th>機能</th>
      <th>Agentless</th>
      <th>Agentless &#43; Agentベースのデプロイメント</th>
      <th>Agentベースのデプロイメント</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security Identity Risks</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security Misconfigurations</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">ホストのベンチマーク</a></td>
    <td></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/vulnerabilities">Cloud Security Vulnerabilities</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">脆弱性の優先順位付け</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />ランタイムコンテキストを考慮</td>
    <td>{{< X >}}<br />ランタイムコンテキストを考慮</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">脆弱性の更新頻度</td>
    <td>12時間</td>
    <td>リアルタイム</td>
    <td>リアルタイム</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security Inbox</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />より正確なインサイトを活用</td>
    <td>{{< X >}}<br />より正確なインサイトを活用</td>
  </tr>
</table>

## 追加機能を有効にする {#enable-additional-features}

### CI/CD でのコンテナイメージスキャン {#container-image-scanning-in-cicd}

CI/CD パイプラインでコンテナイメージをスキャンし、本番環境にデプロイする前に脆弱性を検出します。Datadog Security CLI は CI ジョブ内で直接実行されるため、スキャンの実行タイミングや方法を制御できます。詳細については、[CI/CD でのコンテナイメージスキャン][9] を参照してください。

### AWS CloudTrail Logs {#aws-cloudtrail-logs}

AWS CloudTrail Logs を使用して、[Cloud Security Identity Risks][6] のメリットを最大化します。クラウドのリソース使用状況をより深く把握し、プロビジョニングされた権限と実際に使用されている権限との間に大きな乖離があるユーザーやロールを特定します。詳細については、[Cloud Security 向け AWS CloudTrail Logs の設定][4] を参照してください。

### クラウドインテグレーションを使用してデプロイする {#deploy-using-cloud-integrations}

AWS、Azure、Google Cloud、OCI のリソーススキャンを有効にすることで、コンプライアンスに関するセキュリティカバレッジを監視し、IAM ベースの攻撃からクラウドインフラストラクチャを保護します。詳細については、[クラウドインテグレーションを使用した Cloud Security のデプロイ][7] を参照してください。

## Cloud Security を無効にする {#disable-cloud-security}

Cloud Security を無効にする方法については、以下を参照してください。

- [Disable Cloud Security Vulnerabilities][8]

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /ja/security/cloud_security_management/setup/agentless_scanning
[3]: /ja/security/cloud_security_management/setup/agent
[4]: /ja/security/cloud_security_management/setup/cloudtrail_logs
[6]: /ja/security/cloud_security_management/identity_risks
[7]: /ja/security/cloud_security_management/setup/cloud_integrations
[8]: /ja/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /ja/security/cloud_security_management/setup/ci_cd
[10]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/
[11]: /ja/security/cloud_security_management/setup/agentless_scanning/#choose-where-scanners-run