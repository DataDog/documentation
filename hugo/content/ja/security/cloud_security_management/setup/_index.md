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
- link: /security/cloud_security_management/setup/supported_deployment_types
  tag: ドキュメント
  text: サポートされるデプロイメントタイプ
- link: /security/guide/aws_fargate_config_guide
  tag: ドキュメント
  text: Datadog Security を使用するための AWS Fargate 構成ガイド
- link: /security/cloud_security_management/guide/agent_variables/
  tag: ガイド
  text: Cloud Security Agent 変数
title: Cloud Security のセットアップ
---
## 概要 {#overview}

Cloud Security を開始するには、以下を確認してください。

- [Agentless スキャンを有効にする](#enable-agentless-scanning)
- [追加カバレッジのために Agent をデプロイする](#deploy-the-agent-for-additional-coverage)
- [その他の機能を有効にする](#enable-additional-features)
  - [CI/CD におけるコンテナイメージスキャン](#container-image-scanning-in-cicd)
  - [AWS CloudTrail ログ](#aws-cloudtrail-logs)
  - [クラウドインテグレーションを使用してデプロイする](#deploy-using-cloud-integrations)
- [Cloud Security を無効にする](#disable-cloud-security)
- [参考資料](#further-reading)

## Agentless スキャンを有効にする{#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless スキャンは、選択したサイト ({{< region-param key="dd_site_name" >}}) では利用できません。</div>
{{< /site-region >}}

Cloud Security を開始する最も簡単な方法は、[Agentless スキャンを有効にする][1]ことです。Agentless スキャンは、AWS、Azure、Google Cloud のインフラストラクチャー全体で最も広範なカバレッジを提供し、個々のリソースに何もインストールせずに、すべてのホスト、実行中のコンテナ、その他のサポート対象ワークロードをスキャンします。

Agentless スキャナーは、自身のクラウドアカウントで実行するか (セルフホスト)、Datadog に実行させることができます (Datadog がホスト、AWS 向けのプレビュー版)。オプションを比較するには、[スキャナーの実行場所を選択する][10]を参照してください。Agentless スキャンの詳細については、[Cloud Security Agentless スキャン][2]を参照してください。

## より詳細なコンテキストを得るために Agent をデプロイする {#deploy-the-agent-for-deeper-context}

Agentless スキャンはクラウドインフラストラクチャー全体をカバーしますが、重要なホストに Datadog Agent をデプロイすることで、ランタイムの脆弱性の優先順位付け、リアルタイムの更新、ホストベンチマークなどのより詳細なセキュリティコンテキストが追加されます。次のテーブルは、Agent ベースのデプロイによって得られる改善点を示しています。詳細については、[Agent での Cloud Security の設定][3]を参照してください。

<table>
  <thead>
    <tr>
      <th>機能</th>
      <th>Agentless</th>
      <th>Agentless &#43; Agent ベースのデプロイメント</th>
      <th>Agent ベースのデプロイメント</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security アイデンティティリスク</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security の誤構成</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">ホストベンチマーク</a></td>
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
    <td>{{< X >}}<br />ランタイムコンテキストあり</td>
    <td>{{< X >}}<br />ランタイムコンテキストあり</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">脆弱性の更新頻度</td>
    <td>12 時間</td>
    <td>リアルタイム</td>
    <td>リアルタイム</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security 受信トレイ</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />より正確なインサイトを提供</td>
    <td>{{< X >}}<br />より正確なインサイトを提供</td>
  </tr>
</table>

## その他の機能を有効にする {#enable-additional-features}

### CI/CD におけるコンテナイメージスキャン {#container-image-scanning-in-cicd}

本番環境にデプロイする前に、CI/CD パイプラインでコンテナイメージをスキャンして脆弱性を検出します。Datadog Security CLI は CI ジョブ内で直接実行されるため、スキャンが実行されるタイミングや方法を制御できます。詳細については、[CI/CD におけるコンテナイメージスキャン][9]を参照してください。

### AWS CloudTrail ログ {#aws-cloudtrail-logs}

AWS CloudTrail ログを使用して、[Cloud Security アイデンティティリスク][6]の利点を最大化します。クラウドのリソース使用状況に関するより深いインサイトを得て、プロビジョニングされた権限と実際に使用されている権限の間に大きな乖離があるユーザーやロールを特定します。詳細については、[Cloud Security 向けの AWS CloudTrail ログの設定][4]を参照してください。

### クラウドインテグレーションを使用してデプロイする {#deploy-using-cloud-integrations}

AWS、Azure、Google Cloud、および OCI リソースのリソーススキャンを有効にすることで、コンプライアンスセキュリティカバレッジを監視し、IAM ベースの攻撃からクラウドインフラストラクチャーを保護します。詳細については、[Cloud Integrations を使用した Cloud Security のデプロイ][7]を参照してください。

## Cloud Security を無効にする {#disable-cloud-security}

Cloud Security を無効にする方法については、以下を参照してください。

- [Cloud Security Vulnerabilities を無効にする][8]

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /ja/security/cloud_security_management/agentless_scanning
[3]: /ja/security/cloud_security_management/setup/agent
[4]: /ja/security/cloud_security_management/setup/cloudtrail_logs
[6]: /ja/security/cloud_security_management/identity_risks
[7]: /ja/security/cloud_security_management/setup/cloud_accounts
[8]: /ja/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /ja/security/cloud_security_management/setup/ci_cd
[10]: /ja/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run