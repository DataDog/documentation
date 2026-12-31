---
aliases:
- /ja/security/agentless_scanning
- /ja/security/cloud_security_management/agentless_scanning
further_reading:
- link: /security/vulnerabilities
  tag: ドキュメント
  text: Cloud Security Vulnerabilities についての詳細
- link: /security/sensitive_data_scanner/setup/cloud_storage
  tag: ドキュメント
  text: クラウドストレージ用に Sensitive Data Scanner をセットアップする
- link: /security/cloud_security_management/setup/agentless_scanning/update
  tag: ドキュメント
  text: Agentless スキャンの更新
- link: /security/cloud_security_management/troubleshooting/agentless_scanning
  tag: ドキュメント
  text: Agentless スキャンのトラブルシューティング
title: Cloud Security Agentless スキャン
---
## 概要 {#overview}

Agentless スキャンは、Datadog Agent をインストールすることなく、AWS、Azure、Google Cloud のインフラストラクチャーに存在する脆弱性を可視化します。Datadog は、クラウドリソースの完全な可視性を得るための最初のステップとして Agentless スキャンを有効にし、その後、より深いセキュリティとオブザーバビリティのコンテキストを得るためにコアアセットに Datadog Agent をインストールすることを推奨しています。

Agentless スキャナーは、次の 2 つの方法のいずれかで実行できます。

- **Datadog ホスト型 (SaaS)**: Datadog がスキャナーを実行し、お客様が Datadog にアカウントをスキャンする権限を付与します。AWS のみをサポートします。
- **セルフホスト型**: スキャナーはお客様自身のクラウドアカウント内で実行されます。

どちらのモードも同じスキャンエンジンを使用し、同じ検出結果を生成します。

<div class="alert alert-info">Agentless スキャンは、Cloud Security Vulnerabilities と Misconfigurations の両方が有効な状態で Datadog Agent が実行されているホストをスキップします。Agent がインストールされているその他のホストについては、Agentless スキャンは Agent がカバーしていない機能のみを対象とします。<a href="/security/cloud_security_management/troubleshooting/agentless_scanning#hosts-with-the-datadog-agent-are-not-scanned">トラブルシューティング</a>を参照してください。</div>

## スキャナーの実行場所を選択 {#choose-where-scanners-run}

{{< callout url="https://www.datadoghq.com/product-preview/agentless-saas-mode/" header="Datadog ホスト型 (SaaS) Agentless スキャンはプレビュー版です" respect-site-support="false" >}}
Datadog ホスト型スキャンは AWS アカウントのみをサポートします。
{{< /callout >}}

| | Datadog ホスト型 (SaaS) | セルフホスト型 |
|---|---|---|
| スキャナーの実行場所 | Datadog のインフラストラクチャー内 | お客様のクラウドアカウント内 |
| デプロイするもの | 既存の Datadog インテグレーションロールにアタッチするマネージド IAM ポリシーと AWS が管理する `SecurityAudit` ポリシーCloudFormation スタックは、スタックのデプロイ中に Datadog API を呼び出す Lambda 関数も作成します。| スキャナーインスタンスとそのネットワーク。AWS の場合、これにはオートスケーリンググループ内の EC2 インスタンス、VPC、NAT ゲートウェイが含まれます |
| ディスクコンテンツの読み取り場所 | Datadog スキャン環境内 (Datadog サイトのリージョン内。[Datadog ホスト型のデータレジデンシー](#datadog-hosted-data-residency)を参照) | お客様のクラウドアカウント内 |
| サポートされているクラウドプロバイダー | AWS | AWS、Azure、Google Cloud |
| スキャナーの更新 | Datadog が自動的にスキャナーを更新します | お客様がスキャナーを更新します |
| クラウドプロバイダーのインフラストラクチャーコスト | なし | コンピューティングおよびネットワークコストがクラウドプロバイダーの請求書に表示されます |
| スキャンエンジンと検出結果 | 両モードで同一 | 両モードで同一 |
| スキャン頻度 | 12 時間ごと | 12 時間ごと |
| AWSリソースの対象範囲 | 両モードで同じ | 両モードで同じ |
| Amazon S3 向け Sensitive Data Scanner | サポート対象 | サポート対象 |
| オンデマンドスキャン | サポート対象外 | AWS向けにサポート |
| Datadogの請求 | 両モードで同じ | 両モードで同じ |

### Datadog ホスト型（SaaS）Agentless スキャンを使用する場合 {#when-to-use-datadog-hosted-saas-agentless-scanning}

以下のいずれかに該当する場合は、Datadogホスト型スキャンを使用してください。

- アカウント内でコンピューティングリソースやネットワークリソースをデプロイせずにスキャンを開始したい場合。
- スキャナーインスタンスの保守、更新、監視を行いたくない場合。
- 各リージョンでスキャナーを実行するためのインフラストラクチャーコストを回避したい場合。
- スキャナーを更新することなく、新しいリソースタイプが自動的にサポートされるようにしたい場合。

### セルフホスト型 Agentless スキャンを使用する場合 {#when-to-use-self-hosted-agentless-scanning}

以下のいずれかに該当する場合は、セルフホスト型スキャンを使用してください。

- AzureまたはGoogle Cloudのリソースをスキャンする必要がある場合。
- ディスクの内容を自身のクラウドアカウント内に保持することがポリシーで義務付けられている場合。
- どのリージョンまたはクラウドプロバイダーがデータを処理できるかがポリシーで制限されている場合。Datadog ホスト型スキャンは、Datadog サイトのリージョンでデータを処理します。これは、リソースのリージョンやクラウドプロバイダーと異なる場合があります。
- スキャナーのバージョンやスキャンスケジュールを直接管理したい場合。

### 両方のモードを使用する {#use-both-modes}

組織全体で1つのモードを選択するのではなく、AWSアカウントごとにモードを選択できます。例えば、ほとんどのアカウントでは Datadog ホスト型スキャンを使用し、ディスクの内容をクラウドアカウント内に保持する必要があるアカウントではセルフホスト型スキャナーを使用できます。

すでにセルフホスト型スキャナーを使用しているアカウントを切り替えるには、[セルフホスト型から Datadog ホスト型 (SaaS) Agentless スキャンへアカウントを移行する][17]を参照してください。

## Datadog ホスト型 (SaaS) Agentless スキャン {#datadog-hosted-scanning}

Datadog は、自社のインフラストラクチャーでスキャナーを実行します。このモードはプレビュー版であり、AWSのみをサポートしています。セットアップ手順については、[Agentless スキャンを有効にする][19]を参照してください。

### Datadog ホスト型スキャンの仕組み {#datadog-hosted-how-it-works}

1. Datadogは、クラウドプロバイダーのAPIを通じてお客様のリソースを検出します。このステップではメタデータのみを読み取ります。
2. Datadogは、お客様のAWSアカウント内で、スキャン対象の各ボリュームのスナップショットを作成します。スナップショットはお客様のアカウント内に保持されます。Datadog がスナップショットを Datadog の AWS アカウントと共有したり、そのアカウントにコピーしたりすることは一切ありません。
3. Datadog は、Amazon EBS direct APIs を使用して、HTTPS 経由でスナップショットのブロックを読み取ります。
4. Datadogは、スキャン用サンドボックスにブロックをブロックデバイスとして提示し、サンドボックスはパーティションを読み取り専用としてマウントします。
5. スキャナーはマウントされたファイルシステムを分析し、検出結果とSBOMをDatadogに送信します。
6. Datadogはスナップショットを削除し、サンドボックスを破棄します。

各スキャンは、独自のカーネルを持つ新しいハードウェア分離型 microVM で実行され、スキャン終了時に Datadog がその microVM を破棄します。Datadogがお客様のインスタンス上でコードを実行することは一切ありません。

### Datadogホスト型スキャンがDatadogに送信するデータ {#datadog-hosted-what-data-is-sent-to-datadog}

Datadog は、お客様のディスクの内容を自社のスキャン環境でオンデマンドに読み取りますが、そのコピーは**保持しません**。Datadogには、検出結果とSBOMのみが保存されます。

### Datadog ホスト型データレジデンシー {#datadog-hosted-data-residency}

スキャンは、リソースが存在するリージョンではなく、組織が使用している Datadog サイトのリージョンで実行されます。たとえば、組織が EU1 サイトを使用している場合、リソースがどの AWS リージョンにあるかに関係なく、Datadog は EU 内でリソースをスキャンします。

リソースが Datadog サイトとは異なるリージョンにある場合、スキャンには国境を越えたデータ転送が含まれる可能性があります。これらのアカウントのスキャンを有効にする前に、プライバシー要件を確認してください。データをご自身のクラウドアカウントまたはリージョンで処理する必要がある場合は、セルフホスト型スキャンを使用してください。

### Datadog ホスト型クラウドプロバイダーコスト {#datadog-hosted-cost}

クラウドプロバイダーの請求書にスキャナーのインフラストラクチャーのコストは発生せず、Datadog の追加コストもかかりません。

### Datadog ホスト型 Cloud Storage スキャン {#datadog-hosted-cloud-storage-scanning}

セットアップ中に、Amazon S3 バケットに対して [Sensitive Data Scanner][8] を有効にできます。Sensitive Data Scanner は、クラウドストレージ内の機密データをカタログ化および分類します。

Datadog ホスト型スキャンでは、Datadog はディスクの内容と同様に、スキャン環境で S3 バケットの内容を読み取ります。Datadog は、オブジェクトの内容や一致したデータを **保持しません**。一致するたびに、Datadog は場所 (バケット、オブジェクトパス、一致ルール、オブジェクト内の位置) のみを保存します。バケットにはディスクよりも機密データが多く含まれることが多いため、Sensitive Data Scanner を有効にする前にデータ処理要件を確認してください。

Sensitive Data Scanner はオプションです。これをオフにしても、脆弱性を検出するための Datadog ホスト型スキャンは引き続き使用できます。セットアップ後にオフにするには、次の手順を実行します。

- **CloudFormation**: Datadog で Sensitive Data Scanner をオフにします。手順については、「[Set up Sensitive Data Scanner][20]」を参照してください。
- **Terraform**: `datadog_agentless_scanning_aws_scan_options` リソースで `sensitive_data` を `false` に設定し、構成を適用します。

### Datadog ホスト型オンデマンドスキャン {#datadog-hosted-on-demand-scanning}

[On-Demand Scanning API][14] は、Datadog ホスト型スキャンでは利用できません。Datadog は 12 時間ごとにリソースを自動的にスキャンします。

## セルフホスト型 Agentless Scanning {#self-hosted-scanning}

スキャナーはユーザー自身のクラウドアカウント内で実行されます。セットアップ手順については、[Agentless Scanning の有効化][18]を参照してください。

### セルフホスト型スキャンの仕組み {#how-it-works}

セルフホスト型 Agentless Scanning の仕組みを下図に示します。

{{< img src="/security/agentless_scanning/how_agentless_works.png" alt="セルフホスト型 Agentless Scanning の仕組みを示す図" width="90%" >}}

<!-- TODO(DOCS-16346): Replace with side-by-side diagram of both modes when available. -->

1. Datadog は 12 時間間隔で自動スキャンをスケジュールし、[Remote Configuration][2] を介してスキャン対象のリソースを送信します。
   - [Cloud Security Evaluation Filters][15] が構成されている場合、Agentless スキャンはこれらのフィルターに従い、構成された基準に一致するリソースのみをスキャンします。
2. サーバーレス関数 (AWS Lambda など) の場合、スキャナーは関数のコードを取得します。
3. スキャナーは、実行中の VM インスタンスで使用されているボリュームのスナップショットを作成します。スナップショットまたは関数コードを使用して、スキャナーは SBOM (パッケージと依存関係のリスト) を生成します。
4. SBOM とホストメタデータが Datadog に送信されます。スナップショット、ディスクコンテンツ、コンテナイメージを含むその他すべてのデータはインフラストラクチャー内に残ります。スナップショットは削除されます。
5. Datadog は SBOM を使用してリソース内の既知の脆弱性を特定します。

このアーキテクチャにより、以下が提供されます。
- **データプライバシー**: ディスクの内容、コンテナイメージ、機密データは、クラウドアカウント内に残ります。パッケージメタデータ (SBOM) とホストメタデータのみが Datadog に送信されます。
- **データレジデンシー**: スナップショットとディスクの内容はクラウドアカウントの外に出ないため、データ主権要件への対応が容易になります。
- **コンプライアンス**: 監査担当者は、スキャンデータが境界内に残っていることを確認できます。

データプライバシーの詳細については、[セルフホスト型スキャンが Datadog に送信するデータ](#what-data-is-sent-to-datadog)を参照してください。

<div class="alert alert-info">
  <ul>
    <li>スキャナーはインフラストラクチャー内で独立した VM として動作し、既存のシステムやリソースへの影響を最小限に抑えます。</li>
    <li>AWS の場合、スキャナーインスタンスはワークロードに応じて自動的にスケーリングされます。スキャン対象のリソースがない場合、スキャナーはゼロまでスケーリングされ、クラウドプロバイダーのコストを最小限に抑えます。</li>
    <li>スキャナーは、機密情報や個人情報をインフラストラクチャー外に送信することなく、ホストからパッケージのリストを安全に収集します。</li>
    <li>スキャナーは、クラウドプロバイダー API の使用を制限してレート制限に達しないようにし、必要に応じて指数バックオフを使用します。</li>
    <li>スキャナーインスタンスは 24 時間ごとに自動的に入れ替えられ、常に最新のイメージで実行されます。</li>
  </ul>
</div>

### セルフホスト型スキャンが Datadog に送信するデータ {#what-data-is-sent-to-datadog}

データプライバシーを守るため、Datadog は分析用のディスクスナップショットを環境外にコピーする代わりに**クラウドアカウント内**に軽量スキャンインフラストラクチャーをデプロイします。Agentless スキャンはリソースのスナップショットを作成してローカルで分析し、分析の完了後にスナップショットを削除します。Datadog には、ホストメタデータと、パッケージおよび依存関係を一覧にしたソフトウェア部品表 (SBOM) のみが送信されます。生データ、ディスクの内容、およびコンテナイメージが環境外に出ることはありません。

Agentless スキャナーは、OWASP [cycloneDX][3] 形式を使用して、パッケージのリストを Datadog に送信します。機密情報や個人情報がインフラストラクチャー外に送信されることはありません。

スキャナーは以下を**送信しません**：
- システムおよびパッケージの構成
- 暗号化キーおよび証明書
- ログおよび監査証跡
- 機密性の高いビジネスデータ

### セルフホスト型スキャンにかかるクラウドプロバイダーの料金 {#cloud-service-provider-cost}

セルフホスト型スキャナーはクラウドアカウント内で実行されるため、コンピューティングコストとネットワークコストはクラウドプロバイダーからの請求に含まれます。

コストを削減するには、以下を実行します。
- ホストが 150 を超える各リージョンにスキャナーをデプロイします。リージョナルスキャナーを使用するとリージョン間のデータ転送を回避できるため、リモートリージョンからそれらのホストをスキャンするよりも費用対効果が高くなります。
- Terraform で[推奨される構成][13]を使用し、各リージョンに 1 つのスキャナーをデプロイします。
- 大規模なマルチリージョンデプロイメントの場合、デプロイメントトポロジーの選択方法のガイダンスに関する [Agentless スキャンのデプロイ][16]を参照してください。

### スキャナーアクセスの制限 {#restrict-scanner-access}

スキャナーインスタンスには、スナップショットの作成とコピー、およびボリュームの説明を行うための[権限][4]が必要です。Datadog では、スキャナーを安全に保つために以下のガイドラインに従うことを推奨しています。

- スキャナーインスタンスへのアクセスを管理者ユーザーに制限します。
- 最小権限の原則に従い、スキャナー権限をスキャンに必要な最小限に設定します。
- スキャナーと Datadog 間のすべてのデータ転送を HTTPS で暗号化します。
- 無人セキュリティ更新を有効にし、インスタンスを 24 時間ごとに自動的にローテーションします。
- スキャナーインスタンスへのインバウンドアクセスを許可しないでください (セキュリティグループで制限)。

### セルフホスト型 Cloud Storage スキャン {#cloud-storage-scanning}

デプロイ時またはセットアップ後に、Agentless スキャンのリソースに対して [Sensitive Data Scanner][8] を有効にできます。Sensitive Data Scanner は、クラウドストレージ内の機密データをカタログ化および分類します (Amazon S3 バケットなど)。Datadog に機密データを送信することなくご利用の環境内のデータストアとそのファイルのみを読み取ります。

### セルフホスト型オンデマンドスキャン {#on-demand-scanning}

デフォルトでは、Agentless Scanning は 12 時間ごとにリソースを自動的にスキャンします。AWS の場合、オンデマンドスキャン API を使用して、特定のリソース (ホスト、コンテナ、Lambda 関数、または S3 バケット) のスキャンをすぐに開始することもできます。詳細については、[オンデマンドスキャン API][14] のドキュメントを参照してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/setup/agentless_scanning#setup
[2]: /ja/remote_configuration
[3]: https://cyclonedx.org/
[4]: /ja/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=self_hosted#prerequisites
[5]: https://app.datadoghq.com/security/csm/vm
[6]: #terraform
[7]: mailto:success@datadoghq.com
[8]: /ja/security/sensitive_data_scanner
[9]: /ja/security/cloud_security_management
[10]: /ja/remote_configuration
[11]: /ja/security/sensitive_data_scanner/scanning_rules/library_rules/
[13]: /ja/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted
[14]: /ja/api/latest/agentless-scanning/#create-aws-on-demand-task
[15]: /ja/security/cloud_security_management/guide/resource_evaluation_filters
[16]: /ja/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted
[17]: /ja/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=datadog_hosted#move-an-account-from-self-hosted-to-datadog-hosted-scanning
[18]: /ja/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=self_hosted
[19]: /ja/security/cloud_security_management/setup/agentless_scanning/enable?agentless_scanner_hosting=datadog_hosted
[20]: /ja/security/sensitive_data_scanner/setup/