---
aliases:
- /ja/security/infrastructure_vulnerabilities/
- /ja/security/vulnerabilities/
further_reading:
- link: /containers/monitoring/container_images/#enable-sbom-collection
  tag: ドキュメント
  text: Cloud Security Vulnerabilities での SBOM 収集の有効化
- link: /security/cloud_security_management/setup/agent/
  tag: ドキュメント
  text: ホストの脆弱性検出の設定
- link: /containers/monitoring/container_images
  tag: ドキュメント
  text: コンテナイメージの表示
- link: /security/cloud_security_management/troubleshooting/vulnerabilities
  tag: ドキュメント
  text: Cloud Security Vulnerabilities のトラブルシューティング
- link: https://www.datadoghq.com/blog/datadog-container-image-view/
  tag: ブログ
  text: Datadog Container Monitoring のコンテナイメージによるトラブルシューティングワークフローの強化
- link: /security/cloud_security_management/setup/dockerfile_labels
  tag: ドキュメント
  text: コンテナイメージと Dockerfiles のリンク
title: Cloud Security Vulnerabilities
---
## 概要 {#overview}

Cloud Security Vulnerabilities は、CI/CD パイプラインから本番環境に至るまで、コンテナイメージ、ホスト、ホストイメージ、サーバーレス関数を継続的にスキャンして脆弱性を検出することで、セキュリティ体制の強化とコンプライアンスの達成を支援します。ランタイムの可観測性を活用することで、他の Datadog 製品に依存せず、日常のワークフローで悪用可能な脆弱性の優先順位付けと修正を単一のビューで行えます。

Cloud Security Vulnerabilities は、実行中のコンテナで使用されるイメージ、サポート対象のレジストリに保存されたイメージ、デプロイ前に CI/CD でスキャンされるイメージという 3 つのコンテキストでコンテナイメージをスキャンします。これらのコンテキストには、それぞれ異なるカバレッジがあります。データ収集方法を選ぶ前に、[Cloud Security のカバレッジとデータ収集方法][27]を参照します。

Cloud Security Vulnerabilities を使用すると、クラウドセキュリティ管理戦略を 1 か所で管理できます:

- CI/CD パイプラインから本番環境のリソースまで、脆弱性管理プログラムを作成する
- コンプライアンス監査(SOC2、PCI、HIPAA、CIS、FedRamp など)に合格する
- 新たな脆弱性(ゼロデイ CVE)を修正する

<div class="alert alert-info">アプリケーションライブラリの脆弱性管理については、<a href="/security/code_security/software_composition_analysis/">Software Composition Analysis</a>を参照してください。アプリケーションコードについては、<a href="/security/code_security/iast/">Code Security</a>を参照してください。ランタイム脅威検出については、<a href="/security/workload_protection/">Workload Protection</a>を参照してください。</div>

## 主な機能 {#key-capabilities}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless Scanning は、選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Agentless Scanning または Unified Datadog Agent による脆弱性データの収集
: 各リソースに Agent をインストールせずに、サポート対象の AWS、Azure、Google Cloud のアセットに対して [Agentless Scanning][11] を使用します。ホストとランタイムのコンテキストおよびリアルタイムの更新情報を提供する [Unified Datadog Agent][12] と組み合わせることもできます。

クラウドリソースのリアルタイムのインベントリ化
: インフラストラクチャにデプロイされたコンテナイメージ、ホスト、サーバーレス関数、すべてのパッケージをリアルタイムでインベントリ化し、SBOM (ソフトウェア部品表)をエクスポートします。

脆弱性を継続的に検出
: ホストやレジストリにある実行中のコンテナイメージ、ホスト、ホストイメージ、サーバーレス環境を対象に、最近の更新や新たに公開されたCVEをスキャンし、脆弱なコンテナイメージのレイヤーを特定します。

悪用可能な脆弱性のランタイムの可観測性を活用した優先順位付け
: CISA KEV、EPSS、公開されているエクスプロイトの有無に関する情報を取り入れ、CVSS に基づく Datadog のセキュリティスコアリングを活用します。ランタイムの可観測性により、本番環境、攻撃への露出、機密データの処理、特権アクセスを監視できます。

ガイド付き修復の活用
: 影響を受けるレイヤーを確認し、各イメージに応じた提案を受け取り、脆弱性のライフサイクル管理に沿って対応します。

自動化と統合の実装
: Jira チケットの作成を自動化し、SLA を実装します。Datadog のパブリック API を使用して、脆弱性、カバレッジ、SBOM をエクスポートします。

レポートの確認
: ダッシュボードで脆弱性データを表示および監視します。

## デプロイ方法 {#deployment-methods}

Cloud Security Vulnerabilities を使い始め、次の方法で数分以内にインフラストラクチャをカバーできます:
- [Agentless Scanning][11]
- [Unified Datadog Agent][12]
- [CI/CD Container Image Scanning][21]

複数のデプロイ方法を組み合わせることもできます。すでに導入済みの場所では Unified Datadog Agent を、それ以外では Agentless Scanning を使用し、CI/CD スキャンによって本番環境に移行する前に脆弱性を検出します。

有効にすると、Datadog はリソースの継続的なスキャンを開始し、1 時間以内に [{{< ui >}}Cloud Security Vulnerabilities Findings{{< /ui >}} page][1] で優先順位を付けた脆弱性を報告し始めます。

開始するソリューションを決めるには、次の表を使用します:
| 機能                                   | Agentless                                     | Unified Datadog Agent          |
|-------------------------------------------|-----------------------------------------------|--------------------------------|
| インフラストラクチャ全体へのデプロイ時間 | 数分                                       | 数時間から数週間                 |
| 脆弱性の優先順位付け              | はい                                           | はい（ランタイムコンテキストあり）      |
| 脆弱性スキャンの頻度          | 12時間                                      | リアルタイム                      |

| 脆弱性検出範囲 | Agentless                                                                                                                                                    | Unified Datadog Agent          |
|-------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------|
| ホストとホストイメージ           | OS パッケージとアプリパッケージ(イメージにマッピング)                                                                                                                | OS パッケージ                    |
| コンテナイメージ               | OS パッケージとアプリパッケージ(イメージにマッピング)                                                                                                                | OS パッケージ                    |
| クラウドプロバイダー                | AWS、Azure、GCP                                                                                                                                              | AWS、Azure、GCP、オンプレミスなど |
| オペレーティングシステム              | Linux、Windows                                                                                                                                               | Linux、Windows                 |
| サーバーレス                    | AWS Lambda、Amazon ECS Fargate、Azure Functions、Azure Container Apps、Azure Container Instances、GCP Cloud Run、GCP Cloud Functions                         | 該当なし                 |
| コンテナレジストリ          | Amazon ECR と Google Artifact Registry (実行中および保存時)、Azure Container Registry、Docker Hub、GitHub Container Registry、Microsoft Container Registry、Kubernetes レジストリ(認証済みプルのみ)。詳細については、[コンテナイメージレジストリ][24]を参照します | 該当なし |

互換性の詳細については、[Cloud Security Vulnerabilities のホストとコンテナの互換性][13]を参照します。サポートが必要な場合は、[トラブルシューティングガイド][14]を参照するか、[Datadog サポート][26]にお問い合わせください。

## 悪用可能な脆弱性の継続的な検出、優先順位付け、修正 {#continuously-detect-prioritize-and-remediate-exploitable-vulnerabilities}
[{{< ui >}}Cloud Security Vulnerabilities Findings{{< /ui >}} ページ][1]では、フィルタリング機能とグループ化機能を使用して、コンテナイメージ、ホストイメージ、実行中のホスト、サーバーレス関数全体で検出された脆弱性を調査できます。

Datadog Severity Score を使用して、悪用可能な脆弱性から優先的に対処します。このスコアでは、基本の CVSS スコアに、機密データ、環境の機密性、攻撃への露出、エクスプロイトの有無、脅威インテリジェンスソースなどのリスク要因を組み合わせます。

修正プログラムが利用可能な脆弱性については、{{< ui >}}Findings{{< /ui >}} ページで、Dev チームと Ops チームが問題をより迅速かつ効果的に解決するためのガイド付き修正手順を提供します。また、脆弱性のトリアージ、ミュート、コメント、割り当てを行って、そのライフサイクルを管理することもできます。

<div class="alert alert-info">[Vulnerabilities Findings](脆弱性の検出結果) ページでエクスプローラーの設定を再利用するには、ページの完全な URL をブックマークします。検索クエリとファセットの選択内容は URL に保持されます。</div>

{{< img src="security/vulnerabilities/csm-vm-explorer-actionability-2.png" alt="脆弱性と、その修正のためにユーザーが実行できるアクションを表示する Cloud Security の [Vulnerabilities Findings] ページ" width="100%">}}

[{{< ui >}}Container Images{{< /ui >}}][7]では、イメージ内で見つかった脆弱性を特定のレイヤーまで追跡できるため、セキュリティリスクをより迅速に特定して修正できます。

{{< img src="infrastructure/containerimages/image_layer_vulnerabilities.png" alt="イメージの各レイヤーに関連付けられた脆弱性のリスト" width="100%">}}

パブリックベースイメージからビルドされた非フラット化のシングルステージコンテナイメージの場合、Datadog はベースイメージを自動的に識別し、そこから継承された脆弱性と、イメージによって追加されたパッケージに起因する脆弱性を区別します。脆弱性の発生元を特定できる場合、Datadog はベースイメージ名とダイジェストを表示し、アプリケーションコードの変更ではなくベースイメージの更新が必要な場合を示します。[ベースイメージから継承された脆弱性を表示][23]。

## 本番環境の脆弱性をソースコードまで追跡 {#trace-production-vulnerabilities-to-source-code}

Datadog は、実行中のコンテナイメージで CVE(共通脆弱性識別子) を検出すると、その CVE を脆弱なパッケージを導入した Dockerfile およびコミットに直接リンクできます。これにより、本番環境のアラートとそれを引き起こしたコード変更とのギャップが埋まり、開発者は複数のレジストリにまたがってパッケージのバージョンを追跡するのではなく、ソースコードで問題を修正するために必要な情報を得られます。

このコードからクラウドへのマッピングを有効にするには、コンテナイメージにイメージソースメタデータを追加します。Datadog は、このメタデータを使用して [Container Image Vulnerabilities](コンテナイメージの脆弱性) パネルで Dockerfile をプレビューします。また、脆弱性のリポジトリ、コミット、ファイルパスも表示されます。メタデータは、次の 2 つの方法のいずれかで追加します: 

- **イメージソースラベル**: Datadog が [Cloud Security Setup](クラウドセキュリティの設定) ページから開くプルリクエストをマージします。ラベルは、Dockerfile 内またはビルド時に設定することもできます。[コンテナイメージと Dockerfile のリンク][22]を参照してください。
- **OCI イメージアノテーション**: イメージのビルド時にアノテーションを追加し、Datadog Security CLI でスキャンします。CI/CD コンテナイメージスキャンガイドの [Dockerfile と脆弱性のリンク][25]を参照してください。

## 自動化と Jira 統合 {#automation-and-jira-integration}
[{{< ui >}}security notification rules{{< /ui >}}][17]と[自動化パイプライン][20]を設定して、Cloud Security Vulnerabilities を日々のワークフローに組み込みます: 
- スコープ内の悪用可能な脆弱性が検出された際にアラートを受け取る
- Jira チケットを自動的に作成する
- 脆弱性を修正するための SLA(サービスレベル契約) を設定する

{{< img src="security/vulnerabilities/csm-notifications.png" alt="通知ルール設定画面" width="100%">}}

## 追跡とレポート {#tracking-and-reporting}
すぐに使える [{{< ui >}}Cloud Security Vulnerabilities{{< /ui >}} ダッシュボード][18]を使用して、進捗状況を追跡し、関係者に報告します。独自のニーズに合わせて、必要に応じて複製および変更します。

{{< img src="security/vulnerabilities/csm-vm-reporting.png" alt="Cloud Security Vulnerabilities ダッシュボード" width="100%">}}

## インフラストラクチャパッケージを探索 {#explore-infrastructure-packages}

[{{< ui >}}Infrastructure Packages Catalog{{< /ui >}}][19]は、インフラストラクチャにデプロイされたホスト、ホストイメージ、コンテナイメージ全体にわたるすべてのパッケージのリアルタイムインベントリを提供します。脆弱性や実行時のコンテキストが付加された SBOM(ソフトウェア部品表) を調査できるインターフェースを提供します。

影響を受けるパッケージのバージョンを検索し、それを使用しているすべてのリソースを特定することで、新たに発生した重大な脆弱性の影響を迅速に評価します。

{{< img src="security/vulnerabilities/csm_package_explorer_3.png" alt="脆弱性のコンテキストを含む、インフラストラクチャにデプロイされたパッケージのインベントリと、それらを使用するリソースへのピボット機能" width="100%">}}

[1]: https://app.datadoghq.com/security/csm/vm
[7]: https://app.datadoghq.com/container-images
[11]: /ja/security/cloud_security_management/setup/agentless_scanning/
[12]: /ja/security/cloud_security_management/setup/agent
[13]: /ja/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility
[14]: /ja/security/cloud_security_management/troubleshooting/vulnerabilities/
[17]: https://app.datadoghq.com/security/configuration/notification-rules
[18]: https://app.datadoghq.com/dash/integration/csm_vulnerabilities
[19]: https://app.datadoghq.com/security/catalog/libraries
[20]: /ja/security/automation_pipelines/
[21]: /ja/security/cloud_security_management/setup/ci_cd
[22]: /ja/security/cloud_security_management/setup/dockerfile_labels/
[23]: https://app.datadoghq.com/security/csm/vm?query=-%40risk.is_image_running%3Afalse%20%40status%3Aopen%20%40risk.has_exploit_available%3Atrue%20%40remediation.is_available%3Atrue%20%40severity%3A%28high%20OR%20critical%29%20%40vulnerability.is_inherited_from_base_image%3Atrue&group=none&order=desc&sort=score
[24]: /ja/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[25]: /ja/security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities
[26]: /ja/help/
[27]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}