---
description: Datadog の Internal Developer Portal は、ライブテレメトリ、メタデータ、セルフサービスワークフローを統合し、ソフトウェアデリバリーの標準化と開発者エクスペリエンスの最適化を実現します。
disable_toc: false
further_reading:
- link: getting_started/internal_developer_portal/
  tag: ドキュメント
  text: Internal Developer Portal の利用開始方法
- link: https://www.datadoghq.com/blog/platform-engineering-metrics/
  tag: ブログ
  text: プラットフォームエンジニアリングチームの成功指標
- link: https://www.datadoghq.com/blog/datadog-forms
  tag: ブログ
  text: Datadog Forms を使用したエンジニアリング組織全体でのフィードバックの活用
- link: https://www.datadoghq.com/blog/software-catalog
  tag: ブログ
  text: Catalog を使用して開発者エクスペリエンスとコラボレーションを向上させる
- link: https://www.datadoghq.com/blog/service-scorecards
  tag: ブログ
  text: Service Scorecards を使用してサービスのオブザーバビリティに関するベストプラクティスを優先し、推進する
- link: https://www.datadoghq.com/blog/software-catalog-self-service-actions
  tag: ブログ
  text: Datadog Catalog の Self-Service Actions でエンジニアリングチームの自律的な作業を支援する
- link: https://www.datadoghq.com/blog/how-datadog-manages-internal-deployments/
  tag: ブログ
  text: Datadog のインフラストラクチャチームが Service Catalog と CI/CD Visibility を使用して内部デプロイを管理する方法
- link: https://www.datadoghq.com/blog/internal-developer-portal/
  tag: ブログ
  text: Datadog IDP による迅速で確実なソフトウェアのリリース
- link: https://www.datadoghq.com/blog/datadog-backstage-plugin/
  tag: ブログ
  text: Backstage カタログを Datadog IDP と同期する
- link: https://www.datadoghq.com/blog/idp-campaigns/
  tag: ブログ
  text: IDP Campaigns で大規模なエンジニアリングイニシアチブを調整する
- link: https://app.datadoghq.com/idp/get-started
  tag: アプリ
  text: Datadog での IDP の確認
title: Internal Developer Portal
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog サイト</a> では Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="tracing/internal_developer_portal/scrolling_the_catalog.mp4" alt="Internal Developer Portal の Catalog ページをスクロールし、サービスをクリックして、親サービスと子サービスが表示された依存関係グラフを表示する動画" video=true >}}

## 概要 {#overview}

IDP の作成は、[プラットフォームエンジニアリング][7] のベストプラクティスにおいて重要な要素です。Datadog の Internal Developer Portal (IDP) は、ライブテレメトリ、メタデータ、セルフサービスワークフローを統合し、ソフトウェアデリバリーを標準化・加速して開発者エクスペリエンスを最適化するフルマネージドソリューションです。

- ライブテレメトリを活用する [Catalog][1] は、すべてのサービスと環境をリアルタイムでインベントリ化し、各エントリに所有者と運用状況に関する説明用のメタデータを付与します。
- [Self-Service Actions][2] と [Scorecards][3] は、プラットフォームポリシーをワンクリックで実行できるタスクに変換し、すべての変更がオブザーバビリティ、セキュリティ、本番環境の基準を満たすようにします。
- 組み込みの [Engineering Reports][4] により、プラットフォームエンジニアやリーダーは、ソフトウェアの品質、標準の採用状況、開発者エクスペリエンスをリアルタイムで把握でき、ギャップの特定やデータに基づく意思決定が容易になります。

IDP を初めて利用する場合は、セットアップと基本的な使い方を説明する [スタートガイド][5] から始めます。

{{< callout url="https://www.datadoghq.com/product-preview/?product=internal-developer-portal-idp" header="近日公開予定の機能の早期アクセスに登録してください。" >}}
{{< /callout >}}

## 一般的なユースケース {#common-use-cases}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/internal_developer_portal/use_cases/dev_onboarding" >}}開発者のオンボーディングを加速{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/use_cases/incident_response" >}}インシデント対応の改善{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/use_cases/dependency_management" >}}依存関係の管理とマッピング{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/use_cases/production_readiness" >}}本番環境での運用に向けた準備状況の評価{{< /nextlink >}}
{{< /whatsnext >}}

## 主な機能 {#main-features}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/internal_developer_portal/catalog" >}}Catalog によるオブザーバビリティ、オーナーシップ、エンジニアリング知識の一元管理{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/scorecards" >}}Scorecards によるエンジニアリングのベストプラクティスの大規模な推進{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/self_service_actions" >}}Self-Service Actions によるリリースの加速{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/eng_reports" >}}Engineering Reports による信頼性とスコアカード準拠状況の追跡{{< /nextlink >}}
    {{< nextlink href="/internal_developer_portal/external_provider_status" >}}External Provider Status による外部依存関係の監視{{< /nextlink >}}
{{< /whatsnext >}}

## チームとの連携 {#working-with-teams}

[Datadog Teams][6] を使用して、IDP でチームベースの機能を有効にします:

- Datadog でチームを追跡し、信頼できる外部の情報源と自動的に同期します 
- チームをサービスやその他のエンティティのオーナーとして割り当てます 
- チーム間の親子関係を設定するために [階層][8] を作成します
- IDP 全体 (Catalog、Scorecards、Engineering Reports など) でチームごとにビューをフィルタリングします

組織が GitHub でチーム構造を管理している場合は、GitHub Integration for Teams を使用して、GitHub チームを Datadog に自動的に同期します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/internal_developer_portal/catalog
[2]: /ja/internal_developer_portal/self_service_actions
[3]: /ja/internal_developer_portal/scorecards
[4]: /ja/internal_developer_portal/eng_reports
[5]: /ja/getting_started/internal_developer_portal/
[6]: /ja/account_management/teams/
[7]: https://www.datadoghq.com/knowledge-center/platform-engineering/
[8]: /ja/account_management/teams/manage/#team-hierarchies