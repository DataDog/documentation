---
aliases:
- /ja/security/cloud_security_management/setup/supported_deployment_types/
title: Cloud Security の対象範囲とデータ収集方法
---
{{< partial name="security-platform/CSW-billing-note.html" >}}

Cloud Security は、本番環境およびデプロイ前にセキュリティの問題を発見し、修正するのに役立ちます。1 つ以上のデータ収集方法を選択し、対象範囲の表を使用して各機能がサポートする内容を比較します。

## データ収集方法 {#data-collection-methods}

### エージェントレス {#agentless}

- [クラウドアカウントを接続][1]して、Misconfigurations と Identity Risks を有効にします。
- [Agentless Scanning を有効化][2]して、サポート対象の本番環境内の脆弱性を発見します。

### Unified Datadog Agent {#unified-datadog-agent}

- [Unified Datadog Agent をデプロイ][3]して、ホスト、Docker、Kubernetes 環境からセキュリティコンテキストを収集します。

### レジストリ、リポジトリ、および CI/CD 統合 {#registry-repository-and-cicd-integrations}

- [レジストリ][4]または[CI/CD パイプライン][5]内のコンテナイメージをスキャンします。
- IaC チェック、コードの場所、および修復のために[リポジトリ][6]を接続します。

## 機能別の本番環境の対象範囲 {#production-coverage-by-capability}

| 環境   | Misconfigurations                         | Identity Risks     | 脆弱性                         |
|---------------|-------------------------------------------|--------------------|-----------------------------------------|
| クラウドアカウント | クラウドリソースのチェック                     | クラウドインテグレーション | 該当なし                          |
| ホスト         | サポート対象ホストでの Agent によるホストベンチマーク  | 該当なし     | サポート対象ホストおよびホストイメージ         |
| Docker        | Docker ホストでの Agent によるベンチマーク          | 該当なし     | コンテナイメージ                        |
| Kubernetes    | Agent によるベンチマークおよびクラウドリソースのチェック | 該当なし    | クラスターホストおよびコンテナイメージ      |
| サーバーレス    | クラウドリソースのチェック                     | 該当なし     | サポート対象の関数およびコンテナイメージ |

- クラウドリソースのチェックには、クラウドインテグレーションを使用します。Misconfigurations は、AWS、Azure、Google Cloud、OCI で利用できます。ホストベンチマークには Agent が必要で、プラットフォームの要件については[Agent のセットアップガイド][3]を参照します。
- Identity Risks はクラウドインテグレーションを使用し、AWS、Azure、Google Cloud で利用できます。
- 脆弱性のカバレッジは、環境および収集方法によって異なります。Agentless Scanning は、サポート対象の AWS、Azure、Google Cloud のアセットを対象とし、サポート対象のオンプレミスホストには Agent を使用します。[Cloud Security Vulnerabilities の互換性][10]および[Agentless Scanning の互換性][11]を参照します。

## 本番環境に移行する前に問題を特定して修正する {#find-and-fix-issues-before-production}

| 作業場所     | Datadog がサポートするもの                                                                                                           | 主要製品およびドキュメント                                          |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| コンテナレジストリ | Amazon ECR および Google Artifact Registry に保存されているイメージをスキャンします。その他のサポートされているレジストリでは、実行中またはキャッシュされたイメージが必要です。                                                                       | [Agentless Scanning container image registries][4]                         |
| CI/CD パイプライン     | デプロイ前にコンテナイメージをスキャンし、検出結果を対応する Dockerfile と、問題を引き起こしたコミットに関連付けます。                   | [Container Image Scanning in CI/CD][5]                                     |
| リポジトリ         | マージ前に IaC チェックを実行し、修復のために Cloud Security の検出結果を IaC リポジトリ、ファイル、行、コードオーナーに対応付けます。| [Code Security][8]、[source-code integration][6]、および[IaC remediation][9] |

これらの方法を組み合わせ、デプロイ前にスキャンし、本番環境ではエージェントレス方式または Agent のデプロイによって問題を検出できます。

## 詳細な互換性 {#detailed-compatibility}

プロバイダー、オペレーティングシステム、レジストリ、プラットフォーム、実装の詳細については、以下のページを参照します。

{{< whatsnext desc="セットアップ手順および互換性の詳細については、以下を参照します。" >}}
   {{< nextlink href="/security/cloud_security_management/setup/cloud_integrations/" >}}クラウドインテグレーション{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agentless_scanning/compatibility/" >}}Agentless Scanning の互換性{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agent/" >}}Unified Datadog Agent への Cloud Security のデプロイ{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/ci_cd/" >}}CI/CD におけるコンテナイメージスキャン{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ja/security/cloud_security_management/setup/cloud_integrations/
[2]: /ja/security/cloud_security_management/setup/agentless_scanning/enable/
[3]: /ja/security/cloud_security_management/setup/agent/
[4]: /ja/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[5]: /ja/security/cloud_security_management/setup/ci_cd/
[6]: /ja/security/cloud_security_management/code_locations/
[8]: /ja/security/code_security/
[9]: /ja/security/cloud_security_management/setup/iac_remediation/
[10]: /ja/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility/
[11]: /ja/security/cloud_security_management/setup/agentless_scanning/compatibility/