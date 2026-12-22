---
algolia:
  tags:
  - cd gates
aliases:
- /ja/deployment_gates/explore
description: ロールアウト中にモニターと Watchdog Faulty Deployment Detection を評価することでデプロイのインシデントを削減し、リグレッションが検出された場合にパイプラインでリリースを停止できるようにします。
further_reading:
- link: /deployment_gates/setup
  tag: ドキュメント
  text: デプロイメントゲートをセットアップする
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: ブログ
  text: デプロイメントゲートを使用して、インシデントを検知し、問題のあるデプロイメントを自動的に一時停止します。
- link: continuous_delivery
  tag: ドキュメント
  text: Continuous Delivery Visibility の概要
- link: continuous_delivery/deployments
  tag: ドキュメント
  text: CD Visibility のセットアップ方法
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: ブログ
  text: Datadog デプロイメントゲートを使用して、インシデントを検知し、問題のあるデプロイメントを自動的に一時停止する
title: デプロイメントゲート
---
デプロイメントゲートは、デプロイメントステージ間の自動チェックポイントです。本番環境へのロールアウト中、ゲートは Datadog がすでに収集しているシグナルを使用してサービスの健全性をチェックします。[ルール](#rules)が不合格と判定されると、ゲートは不合格の判定結果を返すため、パイプラインでロールアウトを一時停止できます。これにより、エラーやその他の問題がより広範なユーザーベースに影響を与えるのを防ぐことができます。

ゲートが失敗すると、[{{< ui >}}Evaluations{{< /ui >}}][5] ページに、デプロイされたバージョン、失敗したルール、および各ルールが失敗した理由が表示されます。関連するトレースをたどって、問題の調査を開始できます。

{{< img src="/deployment_gates/evaluations_rule_failure.png" alt="失敗したモニタールールの評価を示すサイドパネルが表示された、デプロイメントゲートの評価ページ" style="width:100%" >}}

セットアップの手順については、[デプロイメントゲートをセットアップする][3]を参照してください。

## デプロイメントゲートの仕組み {#how-deployment-gates-work}

デプロイメントゲートは、1 つ以上の [ルール](#rules)を評価して、デプロイメントを続行するかどうかを決定します。これは、特定のサービスに対して、およびオプションで環境に対して定義されます。

ゲートの[評価](#evaluations)結果を受け取った後、デプロイメントパイプラインは、デプロイメントの停止やロールバックの実行など、次に何を行うかを決定します。

### ゲート構成の保存場所 {#where-gate-configurations-are-stored}

デプロイメントゲートの構成は、以下のいずれかになります。

- **インライン**: ゲートはデプロイメント構成とともにコード内で定義されます。ゲート構成は各評価リクエストとともに送信されます。Datadog でのセットアップは不要です。
  - インラインゲートを作成するには、[インラインデプロイメントゲートをセットアップする][8]を参照してください。
- **事前構成済み**: ゲートが作成され、Datadog に保存されます。
  - 事前構成されたゲートを作成するには、[事前構成されたデプロイメントゲートをセットアップする][9]を参照してください。

## ルール {#rules}

ルールには、[モニタールール](#monitor-rules)と [Watchdog Faulty Deployment Detection ルール](#watchdog-faulty-deployment-detection-rules)の 2 種類があります。単一のゲートは、異なるタイプの複数のルールを組み合わせることができます。

各ルールは、最大 2 時間の構成可能な評価期間にわたって健全性インジケーターを監視します。

各ルールタイプの構成については、[インラインデプロイメントゲートをセットアップする][10]および[事前構成されたデプロイメントゲートをセットアップする][11]のルールセクションを参照してください。

### モニタールール {#monitor-rules}

モニタールールは、Datadog ですでに設定済みの 1 つ以上の[モニター][1]の状態をチェックします。[検索クエリ](#monitor-search-queries)または特定のモニターのリストを使用して、モニターを選択します。

評価対象のモニターのいずれかが評価期間中のいずれかの時点で `ALERT` または `NO_DATA` の状態になると、モニタールールは失敗します。評価対象が存在しない場合 (例: クエリに一致するモニターがない、または一致するすべてのモニターがミュートされている)、組織内に指定したモニター ID が存在しない場合、またはルールに 300 を超えるモニターが含まれている場合も失敗します。

{{% collapse-content title="モニター検索クエリ" level="h4" id="monitor-search-queries" %}}
モニター検索クエリは、[検索モニター構文][4]を使用します。静的タグ (`service:transaction-backend`)、モニターのクエリ内のタグ (`scope:"service:transaction-backend"`)、または[モニターのグループ化][6]タグ (`group:"service:transaction-backend"`) でフィルタリングできます。

<div class="alert alert-info">静的タグフィルター (例:  <code>env</code> または <code>team</code>) および <code>scope</code> フィルターは、評価対象のモニターを選択します。これには、それらのすべてのグループが含まれます。また、 <code>group</code> フィルターは評価を各モニター内の一致するグループに限定するため、ほかのグループのアラートがルールを失敗させることはありません。</div>

クエリの例:

- `env:prod service:transaction-backend`
- `env:prod (service:transaction-backend OR group:"service:transaction-backend" OR scope:"service:transaction-backend")`
- `tag:"use_deployment_gates" team:payment`
- `tag:"use_deployment_gates" AND (NOT group:("team:frontend"))`
{{% /collapse-content %}}

<br>

### Watchdog Faulty Deployment Detection ルール {#watchdog-faulty-deployment-detection-rules}

[Watchdog Faulty Deployment Detection][2] (FDD) ルールは、デプロイバージョンと同一サービスの以前のバージョンを比較します。分析によって、いずれかの[リソース][7]で新しいタイプのエラーやエラー率の著しい増加が検出された場合、ルールは失敗します。

FDD ルールは、[Unified Service Tagging][13] を通じて `version` タグを設定する、APM でインスツルメントされたサービスをサポートしています。`database` または `inferred service` とマークされたサービスはサポートされていません。分析をスコープするため、含めるリソースまたは除外するリソース (優先度の低いエンドポイントなど) をリストアップできます。

このルールは、[追加のプライマリタグ][12]の値ごとに個別の分析を実行し、さらに集計解析も実行します。1 つのプライマリタグの値のみを分析するには、評価リクエスト属性でそれを `primary_tag` として指定します。

## 評価 {#evaluations}

評価とは、特定のデプロイメントに対してゲートのルールを 1 回実行することです。パイプラインがゲート評価をリクエストすると、Datadog は直ちに評価 ID を返します。評価は最終的に `pass` または `fail` になります。

インラインおよび事前構成済みゲートの両方の評価が [{{< ui >}}Evaluations{{< /ui >}}][5] ページに表示されます。

### 評価モード {#evaluation-modes}

評価モードには、[ドライラン](#dry-run-mode)と[アクティブ](#active-mode)の 2 つのモードがあります。評価モードは、各ゲートおよび各ルールで個別に設定できます。モードによって、その判定がデプロイメントに影響を与えるかどうかが決まります。

#### ドライランモード {#dry-run-mode}

ドライランを使用すると、デプロイを通常どおり継続しながら、どのデプロイが一時停止されるか、またその理由を確認できます。

ドライランモードにおけるゲートの判定は [{{< ui >}}Evaluations{{< /ui >}}][5] に記録されますが、デプロイメントには影響しません。つまり、ドライランゲートは常に `pass` をパイプラインに返します。ドライランルールの判定は、関連付けられたゲートの判定にはカウントされません。

#### アクティブモード {#active-mode}

必須チェックが失敗したときにワークフローを一時停止させる準備ができたら、アクティブモードを使用します。

アクティブゲートは、実際の判定 (`pass` または `fail`) をパイプラインに返します。アクティブルールの判定は、関連付けられたゲートの判定にカウントされます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/
[2]: /ja/watchdog/faulty_deployment_detection/
[3]: /ja/deployment_gates/setup
[4]: /ja/monitors/manage/search/
[5]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[6]: /ja/monitors/manage/#triggered-monitors
[7]: /ja/tracing/services/resource_page/
[8]: /ja/deployment_gates/setup/inline
[9]: /ja/deployment_gates/setup/preconfigured
[10]: /ja/deployment_gates/setup/inline/#rules
[11]: /ja/deployment_gates/setup/preconfigured/#rules
[12]: /ja/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[13]: /ja/getting_started/tagging/unified_service_tagging/