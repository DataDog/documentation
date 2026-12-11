---
description: カスタマイズ可能な変数付きコンテキストリンクを使用して、ダッシュボードウィジェットを Datadog ページやサードパーティ製アプリケーションに接続します。
further_reading:
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: ブログ
  text: Datadog で効果的なエグゼクティブダッシュボードを設計する
- link: /dashboards/widgets
  tag: ドキュメント
  text: ダッシュボードウィジェットリスト
- link: /metrics/units
  tag: ドキュメント
  text: メトリクス単位
title: コンテキストリンク
---
## 概要 {#overview}

ダッシュボードは複数のソースからデータを収集し、そのデータを可視化して表示します。

ダッシュボードを[モニター通知][1]に添付したり、スクリーンボードとして使用して主要な技術指標やビジネス指標を監視したり、[ランブック][2]で参照して追加のコンテキストを提供したりできます。ダッシュボードを使用すると、プラットフォームの現在の状態やインタラクションのスナップショットを確認できるため、問題を早期に発見し、専用ページでより詳細に分析できます。

以下の動画では、ユーザーが Web アプリケーションの概要ダッシュボードを確認する様子を紹介しています。ユーザーは技術メトリクスの急上昇を特定し、詳細を確認するためにズームインし、対応するホストダッシュボードにアクセスして考えられる根本原因を調査します。

{{< img src="dashboards/guide/context_links/overview.mp4" alt="コンテキストリンクを使用して問題の根本原因を特定する、ダッシュボードのメトリクスグラフからのトラブルシューティングワークフロー" video="true" style="width:80%;" >}}

このガイドでは、ダッシュボードの**コンテキストリンク**を紹介し、以下の内容を説明します。

1. [コンテキストリンクの仕組みと、ニーズに合わせて調整する方法](#introduction-to-context-links)。
2. [コンテキストリンク設定のユースケース例](#example-use-cases)。

## コンテキストリンクの概要 {#introduction-to-context-links}

コンテキストリンクは、ダッシュボードウィジェットと Datadog 内の他のページ、およびワークフローに統合されたサードパーティ製アプリケーションをつなぎます。

ダッシュボードの[編集権限][3]を持つユーザーは、リンクリストでどのリンクにアクセスできるかを設定できます。

### デフォルトのコンテキストリンク {#default-context-links}
 
 {{< img src="dashboards/guide/context_links/default-links.png" alt="デフォルトのリンク" style="width:75%;" >}}

デフォルトでは、ウィジェットメニューにはホスト、[トレース][4]、[ログ][5]へのリンクと、ウィジェットのデータソースに対応するリンクが表示されます。たとえば、ウィジェットが [RUM データ][7] を使用している場合、メニューには [**RUM Explorer**](RUM エクスプローラー)[6] へのリンクが表示されます。{{< ui >}}More Related Data Actions{{< /ui >}}をクリックすると、ドロップダウンメニューで追加のリンクを確認できます。

ウィジェットには、以下のページへのリンクが含まれています。

| リンク           | 説明                                                                           |
|----------------|---------------------------------------------------------------------------------------|
| {{< ui >}}Hosts{{< /ui >}}          | 系列が複数のホストで構成されている場合、[Host Map][8]にリンクします。系列が1つのホストで構成されている場合、[Host Dashboard][9]にリンクします。|
| {{< ui >}}Containers{{< /ui >}}    | [Live Container][10] ページへのリンク。                                               |
| {{< ui >}}Processeses{{< /ui >}}    | [Live Process][11]ページへのリンク。                                                |
| {{< ui >}}APM Traces{{< /ui >}}     | [Trace Explorer][12]へのリンクを含む基になるトレースを表示するサイドパネルを開きます。|
| {{< ui >}}RUM Events{{< /ui >}}    | [RUM Explorer][13]へのリンク。                                                     |
| {{< ui >}}Profiles{{< /ui >}}       | APM [Profile Explorer][14] へのリンク。                                             |
| {{< ui >}}Logs{{< /ui >}}           | [Log Explorer][15]へのリンクを含む基になるログを表示するサイドパネルを開きます。   |

該当する場合、コンテキストリンクには以下が埋め込まれます。

* ウィジェットのフィルターとテンプレート変数 (存在する場合)、およびグループ化されたクエリの場合はユーザーがクリックした系列を組み合わせた **フィルター**。
* **時間範囲**。時系列ウィジェットおよびヒートマップウィジェットの場合、時間範囲はデータポイントの時間バケットに対応します。その他のウィジェットの場合、時間範囲はウィジェットの全時間範囲となります。


### コンテキストリンクのカスタマイズ {#customize-context-links}

[汎用ウィジェット][16]の編集モードに入り、{{< ui >}}Context Links{{< /ui >}}セクションにアクセスします。独自のコンテキストリンクの作成、デフォルトリンクの上書き、リンクの優先表示や非表示を行うことができます。

{{< img src="dashboards/guide/context_links/edit-links.png" alt="リンクの編集" style="width:75%;" >}}

カスタムリンクを定義したりデフォルトのリンクを上書きしたりするには、{{< ui >}}Label{{< /ui >}}フィールドにリンク名を、{{< ui >}}URL{{< /ui >}}フィールドにリンクパスを指定します。{{< ui >}}\+ Add URL Parameter{{< /ui >}}をクリックして、キーと値のヘルパーを使用します。


#### コンテキストリンク変数 {#context-links-variables}

{{< img src="dashboards/guide/context_links/custom-link.png" alt="URL 内の URL パラメータにキーと値のペアを設定" style="width:75%;" >}}

コンテキストリンクで使用可能な変数タイプは以下の通りです。

* **時間範囲変数** `{{timestamp_start}}` and `{{timestamp_end}}`.これらの変数は、ウィジェットの時間範囲に対応しています。
* **クエリ変数** (`{{@MerchantTier}}` and `上記の例では {{@MerchantTier.value}}`)。これらの変数はグループ化されたクエリを持つウィジェット用であり、ユーザーがクリックした特定のグループを識別します。
* **ダッシュボードテンプレート変数** (`{{$env}}` and `上記の例では {{$env.value}}`)。これらの変数は、ユーザーがクリックしたときにテンプレート変数に使用されている現在の値を識別します。
* **`{{tags}}`**、上記のすべての変数のデフォルトの組み合わせです。

` との間で選択する必要がある場合、{{something}}` and `{{something.value}}`:

* `{{something}}` returns the value prefixed by its key. For example, `env:prod`.
* `{{something.value}}` returns the raw value. For example, `prod`.
* [複数の変数を構成するための使用例](#configure-multiple-variables)を参照してください。


この例では、{{< ui >}}View in Acme{{< /ui >}}をクリックすると、リンク先の`https://prod.acme.io/search?what=basic&when=1643021787564`に移動します。

{{< img src="dashboards/guide/context_links/view-in-acme.png" alt="Acmeへのコンテキストリンクの例" style="width:60%;" >}}

コンテキストリンク:

* `を置き換えます{{env.value}}` with `prod`
* `を置き換えます{{@MerchantTier.value}}` with `basic`
* そして`を置き換えます{{timestamp_end}}` with `1643021787564`.


#### コピー＆ペーストによるコンテキストリンクの初期設定 {#bootstrap-context-link-with-copy-paste}

{{< img src="dashboards/guide/context_links/override-link.mp4" alt="コピー＆ペーストで構成をブートストラップするためのリンク" video="true" style="width:75%;" >}}

多種多様なパラメータをエンコードする複雑なコンテキストリンクの場合、URL 全体を {{< ui >}}URL{{</ ui >}} フィールドにコピー＆ペーストして構成を初期設定し、そこから変数を調整する方が便利な場合があります。


#### URL エンコード {#url-encoding}

{{< img src="dashboards/guide/context_links/url-encoding.png" alt="URL とキーと値のペアのパラメータのスクリーンショット" style="width:75%;" >}}

Datadog はコンテキストリンク内の URL エンコードを処理します。

上記の例には、クエリパラメータ `status:error source:nginx を含むリンクが表示されています。 {{@shopist.webstore.merchant.tier}}`. Here, `{{@shopist.webstore.merchant.tier}}` is interpreted as `@shopist.webstore.merchant.tier:basic`. The full query parameter is then translated into `&query=status%3Aerror%20source%3Anginx%20%40shopist.webstore.merchant.tier%3Abasic`。


## 使用例{#example-use-cases}

このセクションでは、コンテキストリンクを活用してダッシュボードをワークフローに統合する方法を示す例を紹介します。

### カスタマーサポートソリューションへのダッシュボードのリンク{#dashboards-links-to-a-customer-support-solution}

以下の例では、ダッシュボード上のユーザーから、対応する Zendesk のユーザーページへのリンクを作成する方法を説明します。

#### コンテキスト {#context}

Datadog を使用して、販売サイトを監視しています。カスタマーサポートチームは、[Frontend][17]チームと[Security][18]チームが設定したダッシュボードを使用して、最もエンゲージメントの高い顧客や、問題を抱えている顧客を積極的に特定し、必要に応じて連絡を取ることができます。

このトラブルシューティングのワークフローを加速させるために、カスタマーサポートチームは、ダッシュボードと Zendesk などのサポートソリューションとの直接的な接続を求めています。

#### アプローチ {#approach}

Datadog でプラットフォーム全体のログインユーザーを追跡する主な ID は、一部のダッシュボードウィジェットに表示されるファセットであるユーザーのメールアドレスです。

{{< img src="dashboards/guide/context_links/zendesk_query.png" alt="Zendesk クエリ" style="width:90%;">}}

ユーザーを検索するための一般的な Zendesk リンクは `https://acme.zendesk.com/agent/search/1?type=user&q=email%3Ashane%40doe.com` で、ユーザーのメールアドレスが検索パラメーターになります。

URL に変数を追加すると、テンプレート化されたリンクは `https://acme.zendesk.com/agent/search/1?type=user&q=email:` となります。{{@usr.email.value}}`.

{{< img src="dashboards/guide/context_links/zendesk_link.png" alt="Zendesk ユーザーページコンテキストリンク" style="width:80%;">}}

#### 結果 {#result}

カスタマーサポートチームのダッシュボードウィジェットには、適切なコンテキストでカスタマーサポートプラットフォームに移動できるコンテキストリンクが含まれています。

{{< img src="dashboards/guide/context_links/zendesk_interaction.png" alt="Zendesk ユーザーページコンテキストリンク" style="width:80%;">}}

{{< ui >}}Zendesk User Page{{< /ui >}} リンクをクリックすると、Zendesk の該当ユーザーページに移動します。

{{< img src="dashboards/guide/context_links/zendesk_result.png" alt="Zendesk の結果" style="width:80%;">}}

### AWS Console へのダッシュボードリンク {#dashboard-links-to-the-aws-console}

以下の例では、ダッシュボードウィジェット内のホストから、AWS Console の対応する Amazon EC2 インスタンスページへのリンクを作成する方法を説明します。

#### コンテキスト {#context-1}

プラットフォームは [Amazon EC2][19] インスタンス上で稼働しており、スケールアップとスケールダウンの手順はほとんど手動です。

Datadog でインフラストラクチャの主要な健全性メトリクスを集約したダッシュボードを使用しています。

この運用ワークフローを迅速化するため、たとえば `t2.micro` から `t2.large` にアップグレードする際に、このダッシュボードから [AWS Console][20] に直接アクセスできるようにしたいと考えています。

#### アプローチ {#approach-1}

一般的な Amazon EC2 インスタンスの概要リンクは `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId=i-04b737b9f8bf94a94` で、以下を確認できます。

* `eu-west-3`: サブドメインおよび URL パラメーターとして表示されるデータセンターリージョン。
* `i-04b737b9f8bf94a94`: ハッシュパラメーターとして表示されるホスト ID。

プラットフォームが 1 つのリージョンでのみ稼働している場合は、ホスト ID をコンテキストリンクテンプレートに挿入し、`https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId={{host.value}}`.

プラットフォームが複数のリージョンで稼働している場合、ウィジェットの設定は次の条件によって異なります。

* リージョンがクエリ集計の一部である場合(たとえば、下のスクリーンショットのように)、テンプレート化されたリンクは `https://{{region.value}}.console.aws.amazon.com/ec2/v2/home?region={{region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` は **クエリ** 変数です。

{{< img src="dashboards/guide/context_links/ec2_query.png" alt="Amazon EC2 クエリ" style="width:90%;" >}}

* リージョンがクエリ集計の一部である場合(たとえば、下のスクリーンショットのように)、テンプレート化されたリンクは `https://{{$region.value}}.console.aws.amazon.com/ec2/v2/home?region={{$region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` は **テンプレート** 変数です。

{{< img src="dashboards/guide/context_links/ec2_query2.png" alt="Amazon EC2 クエリ" style="width:90%;" >}}

#### 結果 {#result-1}

ダッシュボードウィジェットには、AWS Console で該当するホストを表示するためのリンクが含まれています。

{{< img src="dashboards/guide/context_links/ec2_interaction.png" alt="Amazon EC2 クエリコンテキストリンク" style="width:90%;" >}}

{{< ui >}}Amazon EC2 Instance Summary{{< /ui >}} リンクをクリックすると、AWS Console の Amazon EC2 インスタンスページに移動します。

{{< img src="dashboards/guide/context_links/ec2_result.png" alt="Amazon EC2 クエリ結果" style="width:70%;" >}}

### Datadog の保存されたビューおよびリマップされた属性へのダッシュボードリンク {#dashboard-links-to-saved-views-and-remapped-attributes-in-datadog}

次の例では、ダッシュボードウィジェット内の RUM(リアルユーザーモニタリング) イベントから対応するログへのリンクを作成する方法を説明します。

#### コンテキスト {#context-2}

Datadog を使用して企業の Web サイトを監視しています。[RUM][17] を使用してユーザーの行動を理解し、[Logs][21] を使用して、より技術的な観点から [API Gateways の監視][22] を行うことができます。

フロントエンドエンジニアは通常、概要レベルの RUM インサイトを含むダッシュボードを使用します。API Gateways チームは Log Explorer で [Saved View][23] を管理しています。このビューは、フロントエンド監視チームが自分たちに関連する情報を監視するために使用する、目的に合わせて調整された表示です。

{{< img src="dashboards/guide/context_links/logs-saved-view_result.jpg" alt="Logs の Saved View の結果" style="width:90%;" >}}

このトラブルシューティングのワークフローを迅速化するために、フロントエンド監視チームは、ダッシュボードの現在のコンテキストを引き継いで Saved View にアクセスしたいと考えています。

#### Saved Views へのアプローチ {#approach-to-saved-views}

[Saved Views][23] は、Log Explorer のデフォルトのクエリ、視覚化、設定オプションを定義します。一般的な Saved View のリンクは `https://app.datadoghq.com/logs?saved_view=305130` で、内部では Log Explorer の URL をエンコードしています。

Saved View のショートリンクにパラメーターを追加すると、遷移先の Log Explorer の URL にある任意のパラメーターを上書きできます。

たとえば、`https://app.datadoghq.com/logs?saved_view=305130&query=@source:nginx @network.client.ip:123.123.12.1` を使用すると、Saved View を最初に開いた場合と同様に [Log Explorer][15] に移動しますが、デフォルトのクエリフィルターは `@source:nginx @network.client.ip:123.123.12.1` に置き換えられます。

#### 属性のリマッピングへのアプローチ {#approach-to-remapping-attributes}

Web サイトでの閲覧が匿名で行われる場合、IP アドレスをユーザー識別の代用として使用できます。

RUM イベントの `@session.ip` 属性を、ログの `@network.client.ip` 属性と対応付けたいと考えています。これら 2 つの属性は通常、意味が異なるため名前も異なりますが、認証ログという文脈では両者を同一のものとして扱えます。

これを行うには、`@network.client.ip` に基づくフィルターに `@session.ip` を挿入し、適切なフィルター `@network.client.ip:{{@session.ip.value}}`.

{{< img src="dashboards/guide/context_links/logs-saved-view_query.png" alt="保存されたビューの検索クエリの例" style="width:70%;">}}

特定の国についてセッション IP ごとのインサイトを表示する RUM ダッシュボードウィジェットでは、次のリンク設定を使用します。

{{< img src="dashboards/guide/context_links/logs-saved-view_link.png" alt="Saved View の URL 設定例" style="width:70%;">}}

#### 結果 {#result-2}

API Gateways チームが受信ログの最新の変更に合わせて Saved View を更新すると、コンテキストリンクも最新の状態に保たれます。

IP アドレスをリマップすると、RUM イベントと対応するログを結び付けるコンテキストリンクが作成されます。

### 複数の変数の設定 {#configure-multiple-variables}

次の例では、コンテキストリンククエリで複数の変数と条件を設定する方法を説明します。

#### コンテキスト {#context-3}

特定のログや条件を調査するためにコンテキストリンクを追加します。
- 同じコンテキストを持つ複数のタグ値があります(例: `env:production OR env:prod`)。
- 複数の条件でログを絞り込みたいと考えています(例: `env:prod AND service:backend`)

#### アプローチ {#approach-2}

トラブルシューティングを行うテンプレート変数を選択すると、コンテキストリンクの設定がそれらのテンプレート変数を取り込み、クエリに挿入します。**注**: 構文と括弧の付け方はクエリに影響します。

たとえば、`service:backend` AND (`env:production` OR `env:prod`) を含むコンテキストリンクを設定する場合は、次の設定を使用します。

```
service:backend (env:{{$env.value}})
```

#### 結果 {#result-3}

括弧により、`(env:{{$env.value}})` to `(env:*)`が変換され、コンテキストリンクのクエリに複数の変数を指定できるようになります。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/monitors/notify/
[2]: /ja/notebooks/
[3]: /ja/dashboards/configure/#permissions
[4]: https://app.datadoghq.com/apm/traces/
[5]: https://app.datadoghq.com/logs
[6]: https://app.datadoghq.com/rum/explorer/
[7]: /ja/real_user_monitoring/setup/data_collected/
[8]: /ja/infrastructure/hostmap/#overview
[9]: /ja/getting_started/dashboards/#explore-out-of-the-box-dashboards
[10]: /ja/infrastructure/livecontainers/
[11]: /ja/infrastructure/process/?tab=linuxwindows
[12]: /ja/tracing/trace_explorer/?tab=listview
[13]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[14]: /ja/profiler/profile_visualizations/
[15]: /ja/logs/explorer/
[16]: /ja/dashboards/widgets/
[17]: /ja/real_user_monitoring/
[18]: /ja/security/cloud_siem/
[19]: /ja/integrations/amazon_ec2/
[20]: https://aws.amazon.com/console/
[21]: /ja/logs/
[22]: /ja/integrations/#cat-log-collection
[23]: /ja/logs/explorer/saved_views/