---
description: Bits Maintenance が、キャンペーンとプランを使って Kubernetes クラスター全体にオープンソースソフトウェアのアップグレードを決められた順序で段階的に展開する方法を学びます。
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: ドキュメント
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: ドキュメント
  text: Bits Maintenance のセットアップ
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: ドキュメント
  text: Bits Maintenance のアップグレード手順とメモリ
- link: /containers/monitoring/
  tag: ドキュメント
  text: Container Monitoring
title: キャンペーンとプラン
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="プレビューへの参加" >}}
Bits Maintenance はプレビュー版です。このフォームを使用してアクセスをリクエストします。
{{< /callout >}}

[Bits Maintenance][1] は、アップグレードをキャンペーンとプランに整理します。[キャンペーン](#campaigns)は、アップグレードを段階的に実行します。各ステージには、ソフトウェアプロジェクトの 1 つ以上の [インストール](#installations)が含まれ、各インストールには独自の [プラン](#plans)があります。プランは、チームの [アップグレード手順][7] を使用し、Bits がそのインストールをアップグレードするために実行する手順を列挙します。

## キャンペーン {#campaigns}

Bits Maintenance は、ソフトウェアプロジェクトの複数の [インストール](#installations)をフリート全体に決められた順序のステージで展開するため、キャンペーンを作成します。

キャンペーンは、多くのクラスターにわたる1つのソフトウェアプロジェクト、または1つのクラスター上の複数のソフトウェアプロジェクトをアップグレードできます。

{{< img src="bits_ai/maintenance/campaigns.png" alt="Argo CD、cert-manager、ExternalDNS の推奨アップグレードと、Bits のアクティビティおよびステージの進捗状況を含むアクティブなキャンペーンのリストを表示する Bits Maintenance の [Campaigns](キャンペーン) ページ" style="width:100%;" >}}

### インストール {#installations}

インストールとは、Kubernetes クラスターにデプロイされたサポート対象ソフトウェアプロジェクトの 1 つのインスタンスです。Bits Maintenance は、そのインスタンスを構成するワークロードをまとめて追跡します。例えば、1 つの `cert-manager` Helm リリースによってデプロイされたコントローラー、Webhook、認証局 (CA) インジェクターは、1 つのインストールとしてカウントされます。

### プロジェクトキャンペーンとクラスターキャンペーン {#project-campaigns-vs-cluster-campaigns}

キャンペーンには、プロジェクトキャンペーンとクラスターキャンペーンの2種類があります。各タイプは、キャンペーンの開始点を示します:

- **プロジェクトキャンペーン**: まずソフトウェアプロジェクトを選択し、すべてのクラスターまたは選択したクラスターでそのインストールをアップグレードします。
    - プロジェクトキャンペーンでは、開発クラスター、ステージング、本番環境の順など、[ロールアウト順序][3] を定義できます。
- **クラスターキャンペーン**: まずクラスターを選択し、そのクラスター上のすべてのソフトウェアプロジェクトまたは選択したソフトウェアプロジェクトをアップグレードします。

### キャンペーンの作成 {#create-a-campaign}

Datadog でキャンペーンを作成するには:
1. [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Campaigns{{< /ui >}}][5] に移動します。
1. {{< ui >}}Create Campaign{{< /ui>}}をクリックします。
1. [キャンペーンタイプ](#project-campaigns-vs-cluster-campaigns)を選択します: {{< ui >}}Project{{< /ui>}} または {{< ui >}}Cluster{{< /ui>}}。
1. 必須項目を入力し、{{< ui >}}Create Campaign{{< /ui>}}をクリックします。

## プラン{#plans}

プランは、ソフトウェアプロジェクトの1つの[インストール](#installations)のアップグレードについて記述したものです。各プランには複数のステップがあります。一般的なプランのステップには、事前チェック、ソーク、プルリクエストのマージゲート、事後チェックなどがあります。Bits は、プランの作成時に [アップグレード手順][7] を使用し、組織固有の作業方法に合わせてプランを調整します。

[運用プロファイル][4] によって、Bits がプランを実行する前に承認を必要とするかどうかが決まります。

インタラクティブなワークフロー図でプランのステップを表示できます:

{{< img src="bits_ai/maintenance/plan_steps.png" alt="AWS Load Balancer Controller を 2.17.1 から 3.4.3 にアップグレードする Bits Maintenance のプランの [Steps](ステップ) タブに表示された、事前チェック、コードとしてのインフラストラクチャ (IaC) のプルリクエスト、マージゲート、ソークを含むステップのワークフロー図" style="width:100%;" >}}

プランが承認待ちの間は、[カスタムステップ](#custom-steps)を追加したり、事前チェックと事後チェック以外のステップを削除したりできます。

### カスタムステップ{#custom-steps}

カスタムステップには、次の種類があります:
- **ヒューマン**: プランを続行する前に、担当者がアクションを実行する必要があります。
- **ワークフロー**: [Datadog ワークフロー][2] を実行し、完了するまで待機してからプランを続行します。

Datadog は作成した各カスタムステップを保存するため、他のプランで再利用できます。

プランにカスタムステップを追加するには:
1. [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Plans{{< /ui>}}][6] に移動します。
1. 承認待ちのプランを選択します。
1. {{< ui >}}Revise Plan{{< /ui>}}をクリックします。
1. インタラクティブなワークフロー図で、矢印の上にカーソルを合わせ、{{< ui >}}Insert custom step{{< /ui>}}をクリックします。
1. チームがすでに作成したカスタムステップを追加するか、新しいステップを作成します:
    - 既存のカスタムステップを追加するには、それを選択してから{{< ui >}}Add Step{{< /ui>}}をクリックします。
    - カスタムステップを作成するには:
        1. {{< ui >}}Create Custom Step{{< /ui>}}をクリックします。
        1. {{< ui >}}Human{{< /ui>}}または{{< ui >}}Workflow{{< /ui>}}を選択し、各フィールドに入力します。
        1. {{< ui >}}Create and Add Step{{< /ui>}}をクリックします。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_maintenance/
[2]: /ja/actions/workflows/
[3]: /ja/bits_ai/bits_maintenance/setup/#step-5-optional-create-a-rollout-order
[4]: /ja/bits_ai/bits_maintenance/setup/#step-4-recommended-create-an-operational-profile
[5]: https://app.datadoghq.com/bits-ai/maintenance/campaigns
[6]: https://app.datadoghq.com/bits-ai/maintenance/plans
[7]: /ja/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions