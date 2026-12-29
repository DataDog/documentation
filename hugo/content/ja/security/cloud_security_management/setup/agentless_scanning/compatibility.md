---
aliases:
- /ja/security/cloud_security_management/agentless_scanning/compatibility
title: エージェントレススキャニングの互換性
---
## 可用性 {#availability}

エージェントレススキャニングは、AWS、Azure、Google Cloud でサポートされています。Datadog ホスト型スキャニングは、AWS でのみサポートされています。詳細については、[スキャナーの実行場所を選択する][19] を参照します。

設定ミスおよび ID リスクの対象範囲については、[クラウドインテグレーション][20] を参照します。Cloud Security の全機能の概要については、[Cloud Security の対象範囲とデータ収集方法][21] を参照します。

エージェントレススキャニングは、OCI ではサポートされていません。以下の表は、各クラウドプロバイダーについてエージェントレススキャニングでサポートされているアセットとテクノロジーをまとめたものです。

| コンポーネント                                       | AWS                                                                                                                           | Azure                                                                                                                                                                             | Google Cloud                                                                                                                                                                                                                       |
|-------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| オペレーティングシステム                                | Linux; Windows Server 2016以降; Windows 10以降                                                                      | Linux; Windows Server 2016以降; Windows 10以降                                                                                                                          | Linux; Windows Server 2016以降; Windows 10以降                                                                                                                                                                  |
| ホストファイルシステム                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                            | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                                                        |
| パッケージマネージャー                                 | Deb (debian, ubuntu) <br> RPM (amazon-linux, fedora, redhat, centos) <br> APK (alpine)                                        | Deb (debian, ubuntu) <br> RPM (fedora, redhat, centos) <br> APK (alpine)                                                                                                          | Deb (debian, ubuntu) <br> RPM (fedora, redhat, centos) <br> APK (alpine)                                                                                                                                                  |
| 暗号化                                      | AWS </br> 暗号化なし </br> 暗号化あり - プラットフォーム管理キー (PMK) および顧客管理キー (CMK)                             | 暗号化あり - プラットフォーム管理キー (PMK): Azure Disk Storage のサーバー側暗号化、ホストでの暗号化 </br> **注**: 暗号化あり - 顧客管理キー (CMK) は**サポートされていません** | 暗号化あり - プラットフォーム管理キー (PMK): Persistent Disk の暗号化、Confidential VM </br> **注**: 暗号化あり - 顧客管理暗号化キー (CMEK) および顧客指定の暗号化キー (CSEK) は**サポートされていません** |
| コンテナランタイム                               | Docker、containerd </br> **注**: CRI-O は**サポートされていません**                                                                 | Docker、containerd </br> **注**: CRI-O は**サポートされていません**                                                                                                                     | Docker、containerd </br> **注**: CRI-O は**サポートされていません**                                                                                                                                                             |
| サーバーレス                                      | AWS Lambda <br> ECS 向け AWS Fargate                                                                                           | Azure Functions、Azure Container Apps、Azure Container Instances<br />**注**: 最新のエージェントレススキャナーが必要です。[エージェントレススキャンの更新][17] を参照します。                                    | Cloud Run、Cloud Functions                                                                                                                          |
| Kubernetes                                      | EC2 ノード上の EKS </br> Fargate 上の EKS </br> **注**: Fargate 上の EKS には [Datadog Cluster Agent][18] のインストールが必要です | VM、Virtual Machine Scale Sets (VMSS)、Azure Container Instances (ACI) 上の AKS </br> **注**: ACI 上の AKS には [Datadog Cluster Agent][18] のインストールが必要です | GKE Standard および GKE Autopilot </br> **注**: GKE Autopilot には [Datadog Cluster Agent][18] のインストールが必要です                                                              |
| アプリケーション言語 (ホストおよびコンテナ内) | Java、.Net、Python、Node.js、Go、Ruby、Rust、PHP、Swift、Dart、Elixir、Conan、Conda | Java、.Net、Python、Node.js、Go、Ruby、Rust、PHP、Swift、Dart、Elixir、Conan、Conda | Java、.Net、Python、Node.js、Go、Ruby、Rust、PHP、Swift、Dart、Elixir、Conan、Conda |
| コンテナレジストリ | Amazon ECR (パブリックおよびプライベート): 実行中のコンテナイメージと、最後にプッシュされた 1,000 個の保存中のイメージをスキャンします | ACR: 実行中のコンテナイメージのみをスキャンします<br />**注:** 保存中のレジストリイメージのスキャンはサポートされていません。リクエストするには、[Datadog サポート][16] にお問い合わせください   | Google Artifact Registry: 実行中のワークロードのイメージと、最後にプッシュされた 1,000 個の保存中のイメージをスキャンします<br />サポートされているレジストリの全リストについては、[コンテナイメージレジストリ](#container-image-registries)セクションを参照します                                                                                                                                        |
| ホストイメージ                                     | AMI                                                                                                                           | サポートされていません                                                                                                                                                                     | サポートされていません                                                                                                                                                                                                             |
| 機密データ (SDS)                            | S3                                                                                                                            | サポートされていません                                                                                                                                                                     | サポートされていません                                                                                                                                                                                                             |

**注**: AMI は、Datadog の AWS インテグレーションを使用するアカウントに保存されている必要があります。そうでない場合、Datadog は AMI の基盤となる Amazon Elastic Block Store (EBS) スナップショットを読み取れないため、AMI をスキャンしたり、その結果を報告したりできません。

## Linux ディストリビューション {#linux-distributions}

ホストおよびコンテナのスキャンでは、以下の Linux ディストリビューションがサポートされています。

| オペレーティングシステム         | サポートされているバージョン                                  | パッケージマネージャー | セキュリティアドバイザリ                                                                                       |
|--------------------------|-----------------------------------------------------|------------------|-----------------------------------------------------------------------------------------------------------|
| Alpine Linux             | 2.2-2.7, 3.0-3.19 (edge はサポートされていません)           | apk              | [https://secdb.alpinelinux.org/][1]                                                                       |
| Wolfi Linux              | N/A                                                 | apk              | [https://packages.wolfi.dev/os/security.json][2]                                                          |
| Chainguard               | N/A                                                 | apk              | [https://packages.cgr.dev/chainguard/security.json][3]                                                    |
| Red Hat Enterprise Linux | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] および [https://www.redhat.com/security/data/oval/v2/][5] |
| CentOS                   | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] および [https://www.redhat.com/security/data/oval/v2/][5] |
| AlmaLinux                | 8, 9                                                | dnf/yum/rpm      | [https://errata.almalinux.org/][6]                                                                        |
| Rocky Linux              | 8, 9                                                | dnf/yum/rpm      | [https://download.rockylinux.org/pub/rocky/][7]                                                           |
| Oracle Linux             | 5, 6, 7, 8                                          | dnf/yum/rpm      | [https://linux.oracle.com/security/oval/][8]                                                              |
| CBL-Mariner              | 1.0, 2.0                                            | dnf/yum/rpm      | [https://github.com/microsoft/CBL-MarinerVulnerabilityData/][9]                                           |
| Amazon Linux             | 1, 2, 2023                                          | dnf/yum/rpm      | [https://alas.aws.amazon.com/][10]                                                                        |
| openSUSE Leap            | 42, 15                                              | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| SUSE Linux Enterprise    | 11, 12, 15                                          | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| Photon OS                | 1.0, 2.0, 3.0, 4.0                                  | tdnf/yum/rpm     | [https://packages.vmware.com/photon/photon_cve_metadata/][12]                                             |
| Debian GNU/Linux         | 7, 8, 9, 10, 11, 12 (unstable/sid はサポート対象外) | apt/dpkg         | [https://security-tracker.debian.org/tracker/][13] および [https://www.debian.org/security/oval/][14]        |
| Ubuntu                   | Canonical がサポートするすべてのバージョン                 | apt/dpkg         | [https://ubuntu.com/security/cve][15]                                                                     |

## アプリケーションライブラリ {#application-libraries}

コンテナイメージ、Lambda 関数、およびホストで実行されているコンテナの脆弱性スキャンでは、以下のアプリケーション言語およびライブラリがサポートされています。

| 言語 | サポートされているパッケージマネージャー | サポートされているファイル                                                      |
|----------|---------------------------|----------------------------------------------------------------------|
| Ruby     | bundler                   | Gemfile.lock、gemspec                                                |
| .NET     | nuget                     | packages.lock.json、packages.config、.deps.json、*packages.props     |
| Go       | mod                       | Go でビルドされたバイナリ、go.mod                                         |
| Java     | Gradle、Maven             | pom.xml、*gradle.lockfile、JAR/WAR/PAR/EAR (pom.properties を含む)     |
| Node.js  | npm、pnpm、yarn           | package-lock.json、yarn.lock、pnpm-lock.yaml、package.json           |
| PHP      | composer                  | composer.lock                                                        |
| Python   | pip、poetry               | pipfile.lock、poetry.lock、egg パッケージ、wheel パッケージ、conda パッケージ |

## コンテナイメージレジストリ {#container-image-registries}

レジストリスキャンへの対応状況は、Datadog がレジストリにアクセスする方法によって異なります。一部のレジストリでは、Datadogが保存されているイメージを直接列挙してスキャンできます。その他のレジストリでは、ワークロードで既に実行中、またはスキャン対象ノードにキャッシュされているイメージをスキャンするために、認証済みのプルが必要です。

| レジストリ                                                                        | スキャンタイプ            | 備考                                                                                                                                                    |
|----------------------------------------------------------------------------------|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Amazon ECR (パブリックおよびプライベート)                                                   | 保存時および実行時  | 実行中のコンテナイメージ **および**保存されているイメージのうちプッシュ日時が新しい順の 1,000 件をスキャンします<br />**注記**: 保存されているイメージのスキャン数を増やすには、[Datadog Support][16] にお問い合わせください |
| Google Artifact Registry (GAR) (従来の Google Container Registry (`gcr.io`) ホスト名にプッシュされたイメージを含む) | 保存時および実行時  | 実行中のワークロード (Cloud Run、GKE) に関連付けられたイメージ **および**保存されているイメージのうちプッシュ日時が新しい順の 1,000 件をスキャンします                                           |
| Azure Container Registry (ACR)                                                    | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます<br />**注記**: 保存時のレジストリスキャンはサポートされていません。これをリクエストするには、[Datadog Support][16] にお問い合わせください。 |
| Docker Hub                                                                        | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます                                                                                 |
| GitHub Container Registry (GHCR)                                                  | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます                                                                                 |
| Quay (`quay.io`)                                                                  | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます                                                                                 |
| Microsoft Container Registry (MCR)                                                | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます                                                                                 |
| Kubernetes レジストリ (`registry.k8s.io`)                                           | 認証済みプル   | ワークロードで実行中、またはスキャン対象のノードにキャッシュされているイメージがスキャンされます                                                                                 |

**注記**: セルフホスト型レジストリはサポートされていません。

レジストリからのコンテナイメージスキャンは、以下を使用して Agentless をインストールした場合にのみサポートされます。
  - CloudFormation Integrations >= v2.0.8
  - Terraform Agentless Module v0.11.7 以上

## コンテナランタイム{#container-runtimes}

以下のコンテナランタイムがサポートされています。

- containerd: v1.5.6 以降
- Docker

**コンテナの監視に関する注記**: Agentless Scanning には、圧縮されていないコンテナイメージレイヤーが必要です。回避策として、containerd の設定ファイルで設定オプション `discard_unpacked_layers=false` を設定できます。

[1]: https://secdb.alpinelinux.org/
[2]: https://packages.wolfi.dev/os/security.json
[3]: https://packages.cgr.dev/chainguard/security.json
[4]: https://www.redhat.com/security/data/metrics/
[5]: https://www.redhat.com/security/data/oval/v2/
[6]: https://errata.almalinux.org/
[7]: https://download.rockylinux.org/pub/rocky/
[8]: https://linux.oracle.com/security/oval/
[9]: https://github.com/microsoft/CBL-MarinerVulnerabilityData/
[10]: https://alas.aws.amazon.com/
[11]: http://ftp.suse.com/pub/projects/security/cvrf/
[12]: https://packages.vmware.com/photon/photon_cve_metadata/
[13]: https://security-tracker.debian.org/tracker/
[14]: https://www.debian.org/security/oval/
[15]: https://ubuntu.com/security/cve
[16]: /ja/help
[17]: /ja/security/cloud_security_management/setup/agentless_scanning/update
[18]: /ja/containers/cluster_agent/setup/
[19]: /ja/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
[20]: /ja/security/cloud_security_management/setup/cloud_integrations/
[21]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/