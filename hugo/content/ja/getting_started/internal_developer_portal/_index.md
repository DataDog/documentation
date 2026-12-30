---
aliases:
- /ja/getting_started/service_catalog
- /ja/getting_started/software_catalog/
description: Catalog、Scorecards、Self Service Actions、およびエンジニアリングレポートを使用して、ソフトウェアのメタデータ、テレメトリ、ワークフローを統合します。
further_reading:
- link: https://app.datadoghq.com/idp/get-started
  tag: アプリ
  text: Datadog における IDP (Internal Developer Portal) の探索
- link: /internal_developer_portal
  tag: ドキュメント
  text: IDPドキュメント
- link: https://learn.datadoghq.com/courses/managing-software-catalog
  tag: ラーニングセンター
  text: Catalog によるサービスの管理
- link: https://www.datadoghq.com/blog/service-owner-knowledge-with-datadog-service-catalog/
  tag: ブログ
  text: Datadog Service Catalog でマイクロサービスのガバナンスを簡素化する
title: Internal Developer Portal の利用を開始する
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog site</a> では、Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="tracing/internal_developer_portal/scrolling_the_catalog.mp4" alt="Internal Developer Portal の Catalog ページをスクロールし、サービスをクリックして、親サービスと子サービスを示す依存関係グラフを表示する動画" video=true >}}

## 概要 {#overview}

Datadog の Internal Developer Portal (IDP) を使用すると、ソフトウェアのメタデータ、ライブテレメトリ、開発者のワークフローを単一のプラットフォームに統合できます。このガイドでは、IDP の各コアコンポーネントのセットアップ手順を説明します。

- [Catalog][1]: 所有者情報と運用メタデータが付加された、エンティティと環境のリアルタイムインベントリ。
- [Scorecards][2]: ルールに基づく評価によってエンジニアリングのベストプラクティスの導入状況を測定。
- [Self-Service Actions][3]: 開発者がワンクリックで標準化されたタスクを実行できるようにする機能。
- [Engineering Reports][4]: スタック全体の品質、信頼性、コンプライアンスのメトリクスを可視化。
- [Overview Pages][5]: 開発者やチームに、それぞれのエンティティ、課題、アクションアイテムに合わせてカスタマイズされたビューを提供。

ゼロから始める場合でも、Backstage や ServiceNow などの既存システムと統合する場合でも、このガイドを使用して IDP の利用を開始します。


## 前提条件 {#prerequisites}

まだ作成していない場合は、[Datadog アカウント][6]を作成します。

## ステップ 1: Catalog にデータを登録する {#step-1-populate-catalog}

IDP は、ソフトウェアアーキテクチャの主要な構成要素のリアルタイムインベントリである [Catalog][1] から始まります。Datadog では、これらをエンティティと呼び、個々のサービスや API、グループ化された Systems を表すことができます。

エンティティは以下から追加できます: 

- [APM, USM, and RUM][7]: アプリケーションのテレメトリに基づいて自動的に検出
- [手動定義][8]: [Datadog][9] で作成、または Terraform、Datadog API、GitHub インテグレーションなどのツールでインポート
- [サードパーティシステム][10]: ServiceNow や Backstage とのインテグレーションを通じて

まず基本的な定義でエンティティを登録し、次にメタデータを追加して、以下の所有者情報や運用上のコンテキストを付加します: 
- 所有権情報とチームの連絡先
- ドキュメント、ダッシュボード、ランブック
- デプロイパイプラインと構成リンク
- 統合サービスタグ付けによる本番環境の準備状況データ

次の例では、複数のサービスで構成されるアプリケーションを表す `system` エンティティを定義します。これには、表示名、所有権、連絡先、関連ドキュメント、統合、関連サービスコンポーネントなどのメタデータが含まれます。

{{< code-block lang="yaml" filename="entity.datadog.yaml" disable_copy="true" collapsible="true" >}}
apiVersion: v3
  kind: system
  metadata:
    name: myapp
    displayName: My App
    tags:
      - tag:value
    links:
      - name: shopping-cart runbook
        type: runbook
        url: https://runbook/shopping-cart
      - name: shopping-cart architecture
        provider: gdoc
        url: https://google.drive/shopping-cart-architecture
        type: doc
      - name: shopping-cart Wiki
        provider: wiki
        url: https://wiki/shopping-cart
        type: doc
      - name: shopping-cart source code
        provider: github
        url: http://github/shopping-cart
        type: repo
    contacts:
      - name: Support Slack
        type: slack
        contact: https://www.slack.com/archives/shopping-cart
    owner: myteam
    additionalOwners:
      - name: opsTeam
        type: operator
  integrations:
    pagerduty:
      serviceURL: https://www.pagerduty.com/service-directory/Pshopping-cart
  spec:
    components:
      - service:myservice
      - service:otherservice
{{< /code-block >}}

エンティティの追加やインポートの方法については [Catalog 設定ガイド][11]を読み、スキーマの詳細については [エンティティモデルリファレンス][12]を確認します。

## ステップ 2: Scorecards でエンティティの品質を評価する {#step-2-evaluate-entity-quality-with-scorecards}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog site</a> では、Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Scorecards を使用して、エンティティが組織の基準を満たしているかどうかを評価します。Scorecards では、以下を測定できます: 
- 監視カバレッジ
- 本番環境への準備状況
- セキュリティ体制
- 社内ツールの導入状況
- 所有権とドキュメント

Datadog Scorecards には、オブザーバビリティの実践、所有者のタグ付け、本番環境への準備状況のチェックポイントに関する 10 個の標準ルールが含まれています。ルールを重要度に応じて、レベル 1 (基本的な期待事項)、レベル 2 (推奨される実践)、レベル 3 (高度な目標や目指すべき目標) にグループ化できます。

デフォルトのルールに加えて、社内基準を反映したカスタムルールを定義できます: 

1. [Scorecards ページ][13]に移動し、{{< ui >}}Create Rule{{< /ui >}} をクリックします。
1. ルール名、所属する Scorecards、説明、および担当チームを指定します。
1. 各エンティティについて、以下のいずれかの方法で `pass`、`fail`、または `skip` の結果を送信します: 
   - Datadog UI から手動で送信
   - Scorecards API を使用してプログラムから送信
   - [Workflow Automation][14] を使用して、スケジュールに従って結果を自動的に送信
1. [Scorecards ページ][13]で結果の概要を確認します。

Scorecards の設定とカスタムルールの詳細については、[Scorecards のドキュメント][2]を参照します。

## ステップ 3: Self-Service Actions を使用する {#step-3-use-self-service-actions}

Self-Service Actions を使用すると、UI または API から繰り返し実行するタスクを実行できます。たとえば、Self-Service Actions を使用して、以下を実行できます: 
- [Terraform で S3 バケットを作成する][16]
- [GitHub で新しいプロジェクトのひな形を作成する][17]
- [Kubernetes のデプロイを管理する][18]

アクションは、Terraform、GitHub Actions、社内スクリプトなどの自動化システムを使って実行できます。Self Service Actions は、ソースコード管理 (GitHub や GitLab など)、チケット管理とインシデント管理 (Jira、ServiceNow、PagerDuty など)、チャット (Slack や Microsoft Teams など)、クラウドプロバイダー (AWS、GCP、Azure など) を含む各種ツール向けに、1000+ 個以上の構築済みインテグレーションを提供します。HTTP リクエストとプライベートアクションランナーを使用して、プライベートリソースを含むその他のあらゆるエンドポイントに接続できます。

まず Datadog の Self-Service Actions [Blueprint Library][19] で、ユースケースに合わせてカスタマイズできるサンプルアプリを確認します。

開発者のワークフローの自動化を開始するには、[Self-Service Actions のドキュメント][3]を参照します。

## ステップ 4: レポートでエンジニアリングの健全性を監視する {#step-4-monitor-engineering-health-with-reports}

Engineering Reports では、以下の項目を一目で確認できます: 
- すべてのチームにおける Scorecards のパフォーマンス
- SLO とインシデントのパフォーマンスに基づく組織全体の信頼性の傾向
- ソフトウェア開発のベロシティと安定性

Datadog アプリで [Engineering Reports][20] を確認します。これらのレポートは自動的に生成され、リアルタイムで更新されます。

利用可能なレポートや設定オプションの詳細については、[Engineering Reports のドキュメント][4]を参照します。

## ステップ 5: Overview Pages でパーソナライズされたインサイトを得る {#step-5-use-overview-pages-for-personalized-insights}

Overview Pages には、個々の開発者やチームに合わせた概要レベルのメトリクスとアクションアイテムが表示されます。

まず [開発者概要ページ][21]で、以下の項目を確認します: 
- 自分の未解決の Jira チケットと GitHub の PR
- チームの Monitors、Incidents、SLO、Scorecards
- アクティブな課題、エラー、Watchdog アラート

設定やカスタマイズのヒントについては、[Overview Pages のドキュメント][22]を参照します。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/internal_developer_portal/catalog/
[2]: /ja/internal_developer_portal/scorecards/
[3]: /ja/internal_developer_portal/self_service_actions
[4]: /ja/internal_developer_portal/eng_reports
[5]: /ja/internal_developer_portal/overview_pages
[6]: https://www.datadoghq.com/
[7]: /ja/internal_developer_portal/catalog/set_up/discover_entities/
[8]: /ja/internal_developer_portal/catalog/set_up/create_entities/
[9]: https://app.datadoghq.com/software
[10]: /ja/internal_developer_portal/catalog/set_up/import_entities/
[11]: /ja/internal_developer_portal/catalog/set_up/
[12]: /ja/internal_developer_portal/catalog/entity_model/native_entities/
[13]: https://app.datadoghq.com/software/scorecards
[14]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[16]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=create-new-s3-bucket&viewMode=templatePreview
[17]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=scaffold-github&viewMode=templatePreview
[18]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=manage-kubernetes-deployments&viewMode=templatePreview
[19]: https://app.datadoghq.com/software/self-service-actions
[20]: https://app.datadoghq.com/idp/reports
[21]: https://app.datadoghq.com/idp/overview/developer
[22]: /ja/internal_developer_portal/overview_pages/