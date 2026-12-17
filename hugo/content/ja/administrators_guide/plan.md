---
description: Datadog のインストールを成功させるための計画を立てます。
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: ドキュメント
  text: Unified Service Tagging の開始方法
- link: /getting_started/tracing/
  tag: ドキュメント
  text: APM トレーシングの開始方法
title: Datadog のインストールを計画する
---
## 概要 {#overview}

新しいソフトウェアのインストールを計画する際は、その機能、目的、タイムライン、チーム、設計パターンを理解することが重要です。計画フェーズでは、Datadog の基本を学び、最も重要な目的を定義し、ベストプラクティスを理解し、Datadog のインストールを最適化する方法を特定します。

## 設計 {#design}

### スコープ設定の演習 {#scoping-exercise}

Datadog をインストールする上で、明確な目標を設定することが不可欠です。しかし、現実の世界では、最初から必要なものをすべて予測することは不可能です。プロダクトエンジニアはロールアウトを繰り返し、システムオペレーターは変更を管理することで、リスクを制御しています。大規模な Datadog のインストールを実装する際には、標準的なプロジェクト管理手法を活用すると効果的です。そのプロセスの一環として、含めるべき特定の Datadog 要素があります。

**推奨事項:**   
早い段階で組織に関する調査情報の収集と集約を始めます。エコシステム、アプリケーション言語、データストレージ、ネットワーク、インフラストラクチャの包括的なビューを作成します。

調査フォームのサンプルは以下のようになります。

```
Application name:  
  Language:  
     Frameworks:  
  Model layer:  
  View layer: 
  Controller layer:  
  Infra type:  
  Operating systems:
```

## 一般的なベストプラクティス {#general-best-practices}

スコープ設定の演習を完了して、使用しているテクノロジーの種類を把握し、それらを Datadog のコア製品に対応付け始めます。

### リソースのタグ付け {#resource-tagging}

Datadog は、マシンデータと実行中のアプリケーションおよびその物理的な記述子を関連付けるためのツールです。タイプに関係なく、個々のデータと他のデータを相互参照できます。ホスト名、クラウドリージョン、オペレーティングシステムのバージョン、IP は、自動的に適用されるリソース属性のほんの一部です。さらに、Datadog では `cost-code`、`AppName`、`environment`、`version` などのカスタムタグを生成できます。

Datadog の強みは、統一された用語体系を維持・管理できることと、組み込みのデータ機能を備えていることです。[Unified Service Tagging][1] では、Datadog プラットフォームのすべての機能にわたってテレメトリを関連付けるために、予約済みタグを使用します。

タグは `key:value` ペアまたは単純な値です。これらのタグにより、アプリケーションのパフォーマンスデータやインフラストラクチャのメトリクスをさまざまな切り口で分析できます。Datadog での監視を開始する前に、Datadog がインテグレーションを通じてタグを自動的にインポートできるよう、プラットフォームが提供するタグ付け機能を活用します。次の表は、`key:value` ペアがどのように機能するか、またタグが自動的に追加されるか手動で追加されるかを示しています。

| タグ                  | キー            | 値         |  追加方法     |
|----------------------|----------------|---------------| ---------------|
| env:staging     | env            | staging  | automatic
| component_type:database | component_type | database      | manual
| region:us-west-1 | region | us-west-1      | automatic


このトピックについて学ぶには、[Getting started with tagging][2]ガイドから始めるのがおすすめです。その他の主なポイントをいくつか紹介します。

- サービスとは、単一のアプリケーションフットプリント、つまり独立してデプロイ可能なものとして定義されます。
- タグの値は一貫している必要があります。例えば、「Production」と「Prod」は異なります。
- コードバージョンなどの動的なタグの信頼できる情報源（ソース・オブ・トゥルース）を定義してください。

**推奨事項**:  

- できるだけ早い段階で [Datadog Unified Service Tagging][2] を理解し、タグ付けスキームを策定します。
- インフラストラクチャを収集したタグと整合させ、可能な限りタグ付けプロセスを自動化します(例: Kubernetes ラベルを通じて、CI パイプラインの git ハッシュ値をバージョンタグとして使用します)。これによりデータが統合され、[サービスに所有者を割り当てる][72] ことで有益なアラートを作成したり、サービスのメトリクス、ログ、トレース間を切り替えたりできるようになります。

次の図は、環境を構築する際に、3つの予約済みタグがどのように見えるかを示しています。

{{< img src="/administrators_guide/unified_service_tagging_diagram.png" alt="3 つの予約済みタグ(Service、Env、Version)を使用した Unified Service Tagging の図" style="width:90%;">}}

### アクセス制御{#access-control}

アーキテクチャ設計レベルでは、Datadog 内のアクセス制御には、組織構造と [ロールベースのアクセス制御(RBAC)][4] という 2 つの主要な領域があります。

#### RBAC {#rbac}

Datadog のロールベースのアクセス制御は、既存の SAML 認証サービスに接続できます。SAML グループマッピングは、Datadog のデフォルトロールおよびチームオブジェクトに対して構築できます。Datadog には 3 つのデフォルトロールが用意されており、自社の AD/LDAP ロールの複雑さに合わせてカスタマイズできます。また、ユーザーの操作とシステムタスクを分離するため、[API and App Key][7] の所有など、非対話的な用途に [サービスアカウント][6] を設定することもできます。きめ細かな権限設定により、必要なアクセス権と保護を適用できます。 

追加のレイヤーとして、[Teams][8] を使用すると、ユーザーが参加したり追加されたりできる、柔軟で非公式なアドホックグループを設定できます。Teams 機能は、Datadog のすべての製品で利用可能です。

#### マルチ組織構造 {#multi-organizational-structure}

大規模な Datadog のお客様は、複数の Datadog インストール環境をお持ちの場合がよくあります。これは通常、マネージドサービスプロバイダーが、顧客同士が互いのデータにアクセスできないようにするために使用されます。場合によっては、単一企業内での完全な分離が必要になることもあります。このトポロジーに対応するため、[複数の組織アカウント][5]を管理できます。例えば、技術的には完全に分離したまま、親レベルで合計使用量を表示できます。子組織は、単一の親組織アカウントから管理する必要があります。

**推奨事項:** 

- Datadog ユーザーロールを構築するための具体的な計画を策定します。   
- API キー管理にはサービスアカウントを活用します。
- ダッシュボード、サービス、モニター、インシデントなどのリソースをユーザーグループに関連付けるため、Teams の利用を検討します。

## 製品のベストプラクティス {#product-best-practices}

### APM {#apm}

APM は Unified Service Tagging の適用を前提としています。これらのタグは運用上の体験において極めて重要であり、テレメトリデータ間の相関付けにも役立ちます。これが、Datadog が検出した任意の Java プロセスの所有者を特定する仕組みです。 
通常、デフォルトの APM 設定はほとんどのユースケースで十分ですが、例えばサンプリングレートを変更したり、その他の APM 設定をカスタマイズしたりする場合は、以下のガイドラインに従います。  

**推奨事項:**  
- インスツルメンテーションを行うサービスを特定し、それらがホストベース、コンテナ化、またはサーバーレスのいずれであるかを判断します。
- 使用する言語や実行環境に応じて、Datadog でサービスをインスツルメンテーションするために利用可能な方法を決定します。これらの方法には、ワンステップのものから手動の[インスツルメンテーション][75]まであります。
- [取り込み制御][9] のドキュメントを確認します。 
- [Remote Configuration][10] を使用してサンプリングレートを構成し、Agent を再起動することなく、組織のトレース取り込みをニーズに合わせてスケーリングします。詳細については、[サンプリングレートのユースケース][11]を参照します。 
- [統合サービスタグ付け][12]が適用されていることを確認し、[スパンタグのセマンティクス][13]を確認します。
- [推定されたサービス依存関係][51]を有効にして、スパン属性からサービス名を自動検出できるようにします。

### ログ管理 {#log-management}

ログ管理機能を使用すると、チームでインフラストラクチャの問題を診断および修正できます。[Logging without Limits™][14]を使用すると、調整可能なログ収集パターンを作成し、ログデータから情報を抽出してカスタムメトリクスに変換できます。また、ログをインデックス化しなくても、ログ内の重大なエラーに関するアラートを受け取ることができます。

{{< img src="/administrators_guide/logging_without_limits.png" alt="Logging without Limits の図" style="width:90%;">}}

Datadog のログインデックスアーキテクチャは、大規模なスキャンや集計クエリの処理に最適化された、分散型の時系列カラムナーストアです。Datadog のログアーキテクチャの詳細については、[Introducing Husky][47] および [Husky Deep Dive][48] を参照します。

ログプラットフォームは、複数のログストレージ層で構成できます。それぞれについて、以下のユースケースがあります。
|  | 取得されるデータ | 保持期間 | Datadog への取得 | コスト要因 |
| :---- | :---- | :---- | :---- | :---- |
| 無視 | いいえ | なし | なし | 該当なし |
| [取り込み][15] | ログからメトリクスへの変換 | LiveTail で 15 分間 | なし | データ量 |
| [アーカイブ][16] | 再ハイドレーション時 | 無期限 | 低速 | データ量 |
| [ログの転送][17] | ログからメトリクスへの変換 | 転送先によって決定 | なし | データ量 |
| [インデックス][18] | はい | 3,7,15,30 日間 | 即時 | データ量とメッセージ数 |
| [Flex Logs][19] | はい\* | [ストレージ階層][74]  | 高速 | 取得データ量 |

\* Flex Logs 機能には、モニター/アラートおよび Watchdog は含まれません。ただし、ログがインデックス化される前(standard または flex のいずれか)に、取り込みストリーム上でログからメトリクスへの変換を実行し、それらのメトリクスをモニターで使用できます。トレースなどの他のテレメトリとの相関関係もサポートされています。

これらの基本機能を使用すると、以下のようないくつかのユースケースでログを取り込み、監視できます。

ログ形式の正規化  
: 日付/時刻、値の置換、および参照ルックアップの一元管理。

グローバルな機密データおよび個人識別情報 (PII) の管理
: 個人識別情報 (PII) と機密データは、機密データスキャナー (SDS) によって最初に除去されます。

ルーティングと転送 
: ログをインデックス、アーカイブ、または転送先に送信するための一元化された UI。 

費用対効果の高い価値の獲得 
: 柔軟なログフィールド定義と、大量の低価値ログからの有用な情報の抽出。 

グローバルログアーカイブ 
: 包括的なログアーカイバ。 

グローバル SIEM 
: すべてのログは、取り込み時に前処理としてセキュリティチェックを受けます。

**推奨事項:**  
- Datadog のログ URL 取り込みエンドポイントに直接送信するか、Fluentbit、Syslog、Logstash などのツールから送信するか、ログを Datadog に送信する方法を決定します。
- ログ取り込みプランを微調整し、ログ管理のベストプラクティスを確認します。
- [Logging without Limits][14]™ を理解し、ログが最も多く記録されているサービスの状態を把握し、大量のログ記録パターンを観察し、ログパターンの除外フィルターを作成します。
- [ログアーカイブ][16]を設定します。

### Real User Monitoring {#real-user-monitoring}

Real User MonitoringおよびSession Replayは、サービスやアプリケーションのエンドユーザーの体験に関する詳細な洞察を提供します。価値の高いセッションを持つアプリケーションにRUMをインストールし、そのデータを活用して有意義な変更を行ってください。Session Replayは、ユーザーが観測した問題をトラブルシューティングする際に非常に役立つ視覚的な表現を提供します。実際の顧客体験を追跡できます。これは本番環境において最も価値があります。   

**推奨事項:** 

- 追跡対象となる、ビジネスにとって重要なウェブサイト、モバイルアプリケーションの画面、ユーザーアクション、フロントエンドコードを特定します。
- RUM と Session Replay を本番環境および本番に近い環境にデプロイします。
- [フロントエンドエラーを破棄][21]します。 
- [RUM サンプリングレート][22]を設定します。

### Synthetic Monitoring {#synthetic-monitoring}

Synthetic Monitoring は、ブラウザアプリケーション、モバイルアプリ、API のテストを含む、包括的な合成テストスイートです。合成テストの結果は、それが生成したアプリケーションの動作にリンクさせることができ、そこからデータベース、メッセージキュー、ダウンストリームサービスへと追跡できます。 

**推奨事項:**

- ビジネスの中心となる API エンドポイントとユーザージャーニーを特定し、それらを頻繁にテストします。
- テストするビジネストランザクションのロードマップを作成します。
- [APM および RUM][49] と組み合わせて Synthetic Monitoring を使用します。
- [Synthetic Monitoring の利用量に関する考慮事項][23]を確認します。
- [サブテスト][24]を使用して、テストのメンテナンスを削減します。
- テストを実施する場所は、目的を踏まえて選びます。お客様が実際に存在する場所からテストを行います。    
- SSL 証明書の有効期限や基本的な稼働状況を監視するには、[HTTP Check][25] または [TCP check][50] を使用します。 

## インテグレーション {#integrations}

Datadogの {{< translate key="integration_count" >}}+ インテグレーションを使用して、インフラストラクチャのすべてのメトリクスとログを統合し、オブザーバビリティシステム全体に関する洞察を得ることができます。SaaS ベースまたは Agent ベースのインテグレーションは、Datadog 内で監視するためのメトリクスを収集します。ホストベースのインテグレーションは `conf.d` ディレクトリにある yaml ファイルで設定され、コンテナベースのインテグレーションはアノテーションやラベルなどのメタデータで設定されます。

Datadogにはさまざまな種類のインテグレーションがあり、ここに記載されている順序は、Datadogが推奨するインストール順序です。

| カテゴリ                                      | 説明                                                                                                                                                                                                                                   |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| クラウドテクノロジー ([AWS][52]、[Google Cloud][53]、[Azure][54])  | これらのインテグレーションは、プロビジョニングされた認証情報を使用して、監視エンドポイントからメトリクスをスクレイピングします。必要なテレメトリのみを取り込むように、これらを微調整します。                                                                                                 |
| インシデント対応 ([Slack][55]、[Jira][56]、[PagerDuty][57])     | これらのインテグレーションは、イベント発生時に通知を送信し、効率的なアラートシステムを構築するために不可欠です。                                                                                                                         |
| インフラストラクチャ ([オーケストレーション][58]、[オペレーティングシステム][59]、[ネットワーク][60]) | これらのインテグレーションは、インフラストラクチャを監視するための基盤コンポーネントとして機能し、メトリクスとログの両方を収集します。                                                                                                              |
| データレイヤー ([データストア][61]、[メッセージキュー][62])      | これらのインテグレーションは通常、データベース内部のメトリクステーブルをクエリするため、データベース管理者が Agent にアクセス権を付与する必要があります。                                                                                             |
| 開発 ([自動化][63]、[言語][64]、[ソース管理][65]) | これらのインテグレーションはメトリクスを Datadog に送信するため、連携先での設定が必要です。メトリクスの送信に DogStatsD が必要な場合があります。                                                                                                              |
| セキュリティとコンプライアンス ([Okta][66])   | これらのインテグレーションを使用すると、自社の基準への準拠を確認できます。                                                                                                    |

**推奨事項**:

- 開発プロセスの可能な限り早い段階で、プロジェクトのメトリクスの収集を開始します。
- インストールされた Agent では、システムおよび NTP のインテグレーションが自動的に稼働し、ホスト上でサポートされるテクノロジーを自動検出できます。(この機能を使用するには [Live processes](#live-processes) を有効にする必要があります)
- 上記のリストから、監視したいものを選択できます。監視したいサービスにインテグレーションがない場合は、[Live processes](#live-processes)、[Universal Services Monitoring][68]、[プロセスインテグレーション][69]、または [カスタムチェック][70]を検討します。 

## 追加リソース{#additional-resources}

APM、RUM、Synthetic Monitoring、Log Management を使用して、重要な成果を上げ、ベストプラクティスを採用しました。インストールフェーズを計画する際に重要な追加リソースを以下に示します。

### Live processes {#live-processes}

[Live processes][26] を使用して、実行中のすべてのプロセスを一元的に表示します。たとえば、実行中の Apache プロセスの PID レベルの情報を確認すると、一時的な問題の把握とトラブルシューティングに役立ちます。さらに、特定のホストやアベイラビリティーゾーンで実行されているプロセス、または特定のワークロードを実行しているプロセスを検索することもできます。この機能を活用するには、ホスト、コンテナ、または Amazon ECS Fargate インスタンスで live processes を[設定][27]します。

### 可用性、レイテンシー、SSL の有効期限 {#availability-latency-and-ssl-expiration}

Web サーバーの運用は、ポートのネットワーク可用性、SSL 証明書の有効性、および低レイテンシーに依存します。[HTTP_Check][25] をインストールしてローカルまたはリモートの HTTP エンドポイントを監視し、不正な応答コード (404 など) を検出し、Synthetic API テストを使用して有効期限が迫っている [SSL 証明書][71] を特定します。

### Cloud Network Monitoring{#cloud-network-monitoring}

Web サーバーは、ほぼ常にネットワークファブリックを介して他のサービスと相互接続されており、パケットロスが発生しやすく、再送が必要になる場合があります。Datadog の [ネットワークインテグレーション][28] を使用して [Cloud Network Monitoring][29] を有効にすると、サービス間、コンテナ間、アベイラビリティーゾーン間、およびインフラストラクチャのその他のタグ別のネットワークトラフィックを可視化できます。

## プラットフォームサービス {#platform-services}

Datadog のインフラストラクチャ監視には、環境の可観測性を最大化するために使用できる追加製品が付属しています。

### Catalog {#catalog}

[Catalog][30] はサービスの概要を提供し、最近デプロイされたサービス、しばらくデプロイされていないサービス、最も多くのエラーを報告しているサービス、進行中のインシデントがあるサービスなどを表示します。

Catalog は、可観測性の設定がどこまで適用されているかを評価するのにも役立ちます。展開を続ける中で、各サービスの {{< ui >}}Setup Guidance{{< /ui >}} タブを確認し、想定どおりに構成されていることを確認できます。

{{< img src="/administrators_guide/software_catalog_2.png" alt="Catalog のホーム画面" style="width:90%;">}}

cron ジョブやライブラリなど、すぐに監視する予定のないコンポーネントを追加して、システム全体の包括的なビューを作成し、Datadog の展開の次のフェーズに先立って、これらのコンポーネントの担当チームメンバーを指定できます。

[エンドポイントリスト][33] を参照して、API エンドポイントの分類、パフォーマンスと信頼性の監視、および所有権の管理を行います。

### Resource Catalog {#resource-catalog}

[Resource Catalog][46] を使用して、メタデータ、所有権、構成、アセット間の関係、現在のセキュリティリスクなどの主要なリソース情報を表示します。Resource Catalog は、すべてのインフラストラクチャリソースの中心的なハブです。Resource Catalog は、インフラストラクチャのコンプライアンスを可視化し、適切なタグ付けを促進し、セキュリティの脆弱性を特定することでアプリケーションのリスクを軽減し、エンジニアリングリーダーにセキュリティ対策の全体像を提供し、記録保持や監査のためにリソースをエクスポートできるようにします。

Resource Catalog は、以下を含むさまざまな場面で使用できます: 

- リソースのチーム所有権を把握し、整理すべき孤立したリソースを見つける。
- 非推奨のバージョンを実行しているリソースのアップグレードを計画する。
- 構成情報やその他のメタデータにアクセスし、インシデント対応を迅速化する。
- 構成ミスや脆弱性を見つけて解決し、セキュリティ体制を維持する。

### Event Management {#event-management}

追加設定なしで、[Event management][31] はサードパーティのイベントステータス、Agent やインストール済みのインテグレーションから生成されたイベントを表示できます。Datadog Event Management は、アラートや変更イベントなどのサードパーティイベントを一元管理します。Datadog は、モニターや Error Tracking を含むさまざまな製品からイベントを自動的に作成します。Event Management を使用して、イベントクエリに基づいたモニターアラートや通知を送信することもできます。

### Error Tracking {#error-tracking}

Datadog の [Error Tracking][32] を使用して、エラーが発生した場所を確認します。Error Tracking は、APM、Log Management、Real User Monitoring からエラーを取り込み、問題のデバッグを迅速化できます。

### Fleet Automation {#fleet-automation}

[Fleet Automation][34] を使用して、すべての Datadog Agents を一元的に管理します。Fleet Automation は、アップグレードが必要な Agents を特定し、サポートにフレアを送信し、API キーの無効化やローテーションを支援します。

{{< img src="/administrators_guide/fleet_automation.png" alt="Fleet Management のホーム画面" style="width:90%;">}}

### Remote Configuration {#remote-configuration}

Datadog の [Remote Configuration][35] (デフォルトで有効) を使用して、インフラストラクチャにデプロイされた Datadog コンポーネント (Agents、SDKs、Observability Pipelines Worker など) の動作をリモートで構成および変更します。詳細については、[サポートされている製品と機能][36] を参照します。

### Notebooks {#notebooks}

Datadog の [Notebooks][37] を使用して、チームメンバーと情報を共有し、トラブルシューティングの調査やインシデント対応を支援します。

## データ収集の最適化 {#optimizing-data-collection}

Datadog は環境内の多くのデータを収集するため、収集ポイントの数を制限し、ガードレールを設けることが重要です。このセクションでは、テレメトリ収集を制御する仕組みを学び、組織のニーズをルールとして明文化する方法について説明します。

### インフラストラクチャ {#infrastructure}

Datadog は、ハイパーバイザーマネージャー (Hyper-V、vSphere、PCF)、コンテナスケジューラ (Kubernetes、Rancher、Docker)、パブリッククラウドプロバイダー (AWS、Azure、GCP) の監視 API と連携します。これらの環境内のリソース (pods、VMs、EC2s、ALBs、AzureSQL、GCP blobs) を[自動検出][38]するためのプラットフォームです。監視対象のリソース数は課金に影響するため、制限することが重要です。

**推奨事項**:  

[AWS][39] および [GCP][44] のリソース収集を有効にして、リソースのインベントリ、コスト、セキュリティに関するインサイトを表示します。さらに、[Azure リソース][40] および [コンテナ化された][45] 環境のメトリクス収集を制限します。

## サービス階層 {#service-tiers}

計画フェーズでは、オブザーバビリティの対象がすべて同じように重要とは限らないことに気づくかもしれません。ミッションクリティカルなものもあれば、そうでないものもあります。そのため、監視範囲のレベルや Datadog で監視する環境について、パターンを策定しておくと便利です。例えば、本番環境はあらゆるレベルで監視するかもしれませんが、同じアプリケーションの開発インスタンスには、開発者向けのツールしか導入しないかもしれません。

**推奨事項**:

- サービス階層の暫定案を早い段階で作成します。最初は正確である必要はありませんが、導入規模が拡大するにつれて役立つようになります。

### ソフトウェア開発ライフサイクル {#software-development-lifecycle}

インストールパターンのマッピングを開始するには、[スコーピング演習](#scoping-exercise)で収集した情報と [Datadog 101][73] トレーニングを組み合わせて、行動計画を策定します。以下の例を検討し、組織のニーズに合わせて修正します。この例では、SDLC(ソフトウェア開発ライフサイクル) 環境(開発、QA(品質保証)、ステージング、本番)の観点からインストールパターンを概説しており、組織の基準や状況に合わせてカスタマイズできます。自社の Datadog ユーザーの間で、「標準的な Datadog インストール」の意味について認識を合わせます。

|  | 開発 | QA | ステージング | 本番 |
| :---- | :---- | :---- | :---- | :---- |
| **APM** | 拒否/許可 | 許可 | 許可 | 許可 |
| **Synthetic Monitoring** | 拒否 | 拒否/許可 | 許可 | 許可 |
| **Log Management** | 許可 | 許可 | 許可 | 許可 |
| **RUM** | 拒否 | 拒否/許可 |  許可 | 許可 |
| **DBM** | 拒否/許可 | 拒否/許可 | 許可 | 許可 |
| **Live Processes** | 拒否 | 拒否/許可 | 許可 | 許可 |
|  |  |  |  |  |

**推奨事項** :
すべてのツールがすべての業務に適しているわけではありません。Datadog の製品ユースケースを評価し、組織のニーズと照らし合わせます。SDLC の各段階、アプリケーションの重要性、および各 Datadog 製品の目的を考慮します。

## まとめ{#summary}

Datadog をインストールするための現実的な計画を立てることが重要です。このセクションでは、計画とベストプラクティスのフェーズについて学び、Datadog の導入を成功させるための基盤を整えました。知識ベースとチームメンバーを特定して集め、インストールモデルを策定し、最適化を計画して、主要製品のベストプラクティスを一覧にまとめました。これらの基盤によって、Datadog インストールの次のフェーズである「構築」と「実行」に備えられます。 

## 次のステップ{#next-steps}

[構築][41] フェーズでは、Datadog 自体の構築に重点を置き、環境を反復的に改善し、社内のサポート体制を確立して本番環境に備えることで、詳細な展開方法を策定します。


## 参考文献{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}



[1]: /ja/getting_started/tagging/unified_service_tagging/
[2]: /ja/getting_started/tagging/
[3]: /ja/getting_started/tagging/unified_service_tagging
[4]: /ja/account_management/rbac/?tab=datadogapplication
[5]: /ja/account_management/multi_organization/
[6]: /ja/account_management/org_settings/service_accounts/
[7]: /ja/account_management/api-app-keys/
[8]: /ja/account_management/teams/
[9]: /ja/tracing/trace_pipeline/ingestion_controls/
[10]: /ja/tracing/trace_pipeline/ingestion_controls/#managing-ingestion-for-all-services-at-the-agent-level
[11]: /ja/tracing/guide/ingestion_sampling_use_cases/
[12]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[13]: /ja/tracing/trace_collection/tracing_naming_convention/
[14]: /ja/logs/guide/getting-started-lwl/
[15]: /ja/logs/log_configuration/logs_to_metrics/
[16]: /ja/logs/log_configuration/archives/?tab=awss3
[17]: /ja/logs/log_configuration/forwarding_custom_destinations/?tab=http
[18]: /ja/logs/log_configuration/indexes
[19]: /ja/logs/log_configuration/flex_logs/
[20]: /ja/logs/guide/best-practices-for-log-management/
[21]: /ja/real_user_monitoring/guide/enrich-and-control-rum-data/?tab=event
[22]: /ja/real_user_monitoring/guide/best-practices-for-rum-sampling/
[23]: https://www.datadoghq.com/pricing/?product=synthetic-testing--monitoring#synthetic-testing--monitoring-common-questions
[24]: /ja/synthetics/browser_tests/advanced_options/#subtests
[25]: /ja/integrations/http_check/
[26]: /ja/infrastructure/process/?tab=linuxwindows
[27]: /ja/infrastructure/process/?tab=linuxwindows\#installation
[28]: /ja/integrations/network/
[29]: /ja/network_monitoring/cloud_network_monitoring/
[30]: /ja/internal_developer_portal/catalog/
[31]: /ja/events/
[32]: /ja/error_tracking/
[33]: /ja/internal_developer_portal/catalog/endpoints/
[34]: /ja/agent/fleet_automation/
[35]: /ja/remote_configuration
[36]: /ja/remote_configuration#supported-products-and-features
[37]: /ja/notebooks/
[38]: /ja/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[39]: /ja/account_management/billing/aws/#aws-resource-exclusion
[40]: /ja/integrations/guide/azure-native-integration/#metrics-and-logs
[41]: /ja/administrators_guide/build
[42]: https://drive.google.com/file/d/1yUuz6fUFkFagNi0cYkpyDa7b2sQLHKD6/view
[43]: /ja/integrations/ping/
[44]: /ja/integrations/google_cloud_platform/?tab=project#resource-changes-collection
[45]: /ja/containers/guide/container-discovery-management/?tab=datadogoperator
[46]: /ja/infrastructure/resource_catalog/
[47]: https://www.datadoghq.com/blog/engineering/introducing-husky/
[48]: https://www.datadoghq.com/blog/engineering/husky-deep-dive/
[49]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[50]: /ja/integrations/tcp_check/?tab=host#data-collected
[51]: /ja/tracing/services/inferred_services
[52]: /ja/integrations/amazon_web_services/
[53]: /ja/integrations/google_cloud_platform/
[54]: /ja/integrations/azure/
[55]: /ja/integrations/slack/?tab=datadogforslack
[56]: /ja/integrations/jira/
[57]: /ja/integrations/pagerduty/
[58]: /ja/integrations/#cat-orchestration
[59]: /ja/integrations/#cat-os-system
[60]: /ja/integrations/network/
[61]: /ja/integrations/#cat-data-stores
[62]: /ja/integrations/#cat-message-queues
[63]: /ja/integrations/#cat-automation
[64]: /ja/integrations/#cat-languages
[65]: /ja/integrations/#cat-source-control
[66]: /ja/integrations/okta/
[68]: /ja/universal_service_monitoring/
[69]: /ja/integrations/process/
[70]: /ja/extend/custom_checks/#should-you-write-a-custom-agent-check-or-an-integration
[71]: /ja/synthetics/api_tests/ssl_tests/
[72]: /ja/internal_developer_portal/catalog/entity_model/
[73]: https://learn.datadoghq.com/courses/dd-101-sre
[74]: /ja/logs/log_configuration/flex_logs/#configure-storage-tiers
[75]: /ja/tracing/trace_collection/