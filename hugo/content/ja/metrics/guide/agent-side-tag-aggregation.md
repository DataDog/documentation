---
description: Datadog Agentでタグをフィルタリングし、カスタムメトリクスを再集計することで、取り込み前にカスタムメトリクスのボリュームを削減します。
further_reading:
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクスの詳細はこちら
- link: /metrics/guide/agent-filtering-for-custom-metrics/
  tag: ドキュメント
  text: カスタムメトリクスのエージェント側フィルタリング
- link: /metrics/guide/tag-indexing-rules/
  tag: ドキュメント
  text: タグインデックス作成ルール
- link: /metrics/metrics-without-limits/
  tag: ドキュメント
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
title: Agent 側のタグ集計
---
{{< callout url="#" header="false" btn_hidden="true" >}}
Agent 側のタグ集計はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

Agent 側のタグ集計により、カスタムメトリクスのボリュームを削減できます。Datadog Agent で不要なタグをフィルタリングし、選択したカスタムメトリクスを再集計してから Datadog に送信します。

## 前提条件 {#prerequisites}

Agent 側のタグ集計ルールの作成と更新には、[`metric_tags_write`][3] RBAC 権限が必要です。すべてのユーザーが既存のタグ集計ルールを表示できます。

Agent 側のタグ集計ルールを作成する前に、以下のセクションで説明する手順を完了します。

Agent で使用する API キーの 1. [Remote Configuration を有効にします](#enable-remote-configuration)。
2. [Agent Data Plane を有効にします](#enable-the-agent-data-plane)。

Agent 側のタグ集計は、Agent バージョン 7.80.0 以降でサポートされています。Datadog では、Agent Data Plane が既存の Agent 設定オプションとの幅広い後方互換性を備えたバージョン 7.81.0 以降を推奨しています。Windows と macOS では、Agent バージョン 7.85.0 以降を使用します。

### Remote Configuration の有効化 {#enable-remote-configuration}

組織と Agent で使用する API キーの両方で Remote Configuration を有効にする必要があります。Remote Configuration のセキュリティモデルについて詳しくは、[Remote Configuration セキュリティホワイトペーパー][4]を参照してください。

詳細な手順は、[Remote Configuration のドキュメント][5]で確認できます。手順は以下の通りです。

1. [`org_management`][6] 権限を持つユーザーが、組織の Remote Configuration を有効にします。
2. [`api_keys_write`][7] 権限を持つユーザーが、Agent で使用する API キーの Remote Configuration 機能を有効にします。
3. API キーの Remote Configuration を有効にした後、Agent を再起動します。API キーの機能変更は、Agent の再起動後にのみ有効になります。

### Agent Data Plane の有効化 {#enable-the-agent-data-plane}

Agent をバージョン 7.80.0 以降(7.81.0 以降を推奨、Windows と macOS では 7.85.0 以降)にアップグレードし、Agent Data Plane を有効にします。Agent 側のタグ集計には、Agent のプロセスとコンテナの合計リソース使用量を削減する高性能なデータパイプライン、[Agent Data Plane][11]が必要です。

Agent Data Plane が有効な場合: 

- Kubernetes 環境では、新しい `agent-data-plane` コンテナが実行されます。
- Linux 環境では、新しい `agent-data-plane` systemd サービスとプロセスが実行されます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator バージョン 1.27.0 以降では、`DatadogAgent` CRD に以下を追加します。

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true # enable the Agent Data Plane feature
  override:
    nodeAgent:
      image:
        tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Helm チャートのバージョン 3.202.5 以降では、`values.yaml` に以下を追加します。

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
  dogstatsd:
    enabled: true # enable the Agent Data Plane feature
agents:
  image:
    tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "ホスト (Linux、Windows、macOS)" %}}

Linux では Agent バージョン 7.80.0 以降(7.81.0 以降を推奨)、Windows と macOS では 7.85.0 以降を使用し、`datadog.yaml` に以下を追加します。

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 仕組み {#how-it-works}

タグ集計は Agent によってローカルで実行されますが、ルールは Datadog UI で一元管理されます。これにより、チームはタグ集計の動作を 1 か所で設定、表示、更新でき、対象の Agent は取り込み前にそれらのルールを適用します。

Agent 側のタグ集計用に設定された各カスタムメトリクスで保持または削除されるタグは、そのメトリクスのタグ構成によって決まります。この構成は、[タグインデックス作成ルール][1]と、メトリクスごとの [Metrics without Limits™][2] タグオーバーライドに基づいて決まります。

## ルールの適用方法 {#how-rules-are-applied}

Agent 側のタグ集計ルールは、以下のすべての要件を満たす Agent によってのみ適用されます。

- Agent バージョン 7.80.0 以降(Windows と macOS では 7.85.0 以降)
- Remote Configuration が有効になっていること
- Agent Data Plane が有効になっていること

7.80.0 より前の Agent、7.85.0 より前の Windows と macOS の Agent、Remote Configuration が無効な Agent、Agent Data Plane が無効な Agent は、Agent 側のタグ集計ルールを適用しません。

ルールの更新は通常、約 1 分で対象の Agent にデプロイされますが、最大 2 分かかる場合があります。

タグインデックス作成ルールまたはメトリクスごとのタグオーバーライドによってカスタムメトリクスのタグ構成が変更されると、そのカスタムメトリクスを含む Agent 側のタグ集計ルールが自動的に更新されます。これらの更新には最大 30 分かかる場合があります。

## タグの処理方法 {#how-tags-are-handled}

Agent 側のタグ集計では、メトリクスが Datadog に送信される前にタグを除外できます。ただし、`host` タグやホストレベルのタグは削除できません。

タグが削除されると、Agent は取り込み前に該当するメトリクスポイントを再集計します。これにより、Datadog に送信される一意のタグの組み合わせが減り、取り込まれるカスタムメトリクスのボリュームを削減できます。

### DogStatsD のカウントとレートの動作 {#dogstatsd-count-and-rate-behavior}

DogStatsD のカウントメトリクスまたはレートメトリクスが Agent 側のタグ集計用に設定されている場合、`sum by` 以外の集計を使用するクエリは異なる結果を返すことがあります。

これは、Agent がタグの削除後に、カウントメトリクスとレートメトリクスに対して `sum` を使用してメトリクスポイントを再集計するためです。`sum by` 以外の集計(`avg by` など)に依存するクエリは、Agent 側のタグ集計では以前と同じように動作しない可能性があります。この動作の詳細については、以下の[例](#example-query-impact-on-count-and-rate-metrics)を参照してください。

## Agent 側のタグ集計ルールの作成 {#create-agent-side-tag-aggregation-rules}

Remote Configuration と Agent Data Plane を有効にした後、Datadog UI から Agent 側のタグ集計を設定できます。

ルールを作成するには: 

1. [Metrics Catalog][8] に移動します。
2. Agent 側のタグ集計を行うカスタムメトリクスを 1 つ以上選択します。

タグ集計ルールは [Metric Settings][10] ページで確認でき、そこから直接作成や編集もできます。

## プレビューの制限事項 {#preview-limitations}

初期プレビューリリースには、以下の制限事項があります。

- Agent 側のタグ集計用に設定できるメトリクス名は最大 500 個です。
- DogStatsDの分布メトリクス、およびDogStatsDのカウントメトリクスとレートメトリクスのみがサポートされています。
- API を通じた Agent 側のタグ集計ルールの管理はサポートされていません。

Agent 側のタグ集計ルールが設定されている場合、Agent Data Plane のリソース使用量は、CPU で最大 10%、常駐セットサイズ(RSS)で最大 25%増加する可能性があります。これらの制限は、プレビュー期間中の Agent のリソース使用量への影響を最小限に抑えるためのものです。

## 例: カウントおよびレートメトリクスに対するクエリの影響 {#example-query-impact-on-count-and-rate-metrics}

### 設定例 {#example-setup}

2 つのカウントメトリクスとレートメトリクスが、同じ値とタグで出力されます(10 秒ごとに `1` ずつ増加し、一方は `org:1`、もう一方は `org:2` のタグ付きで出力されます)。

- 両方とも同じ Tag Indexing または Metrics without Limits™ のルールで構成されており、このルールでは `org` タグキーを除外します。
- 一方はタグ集計用に構成されていますが、もう一方はタグ集計用に構成されていません。

### クエリ結果 {#query-results}

次の表では、タグ集計が無効な場合と有効な場合に、Agent が 2 つのカウントメトリクスとレートメトリクスをどのように処理するかを比較します。

|                                          | タグ集計が無効                                   | タグ集計が有効     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` タグ                                | Agent が保持                                          | Agent が除外        |
| Datadog に送信されるポイント (10 秒ごと)  | 2 (値 `1` と `org:1`、値 `1` と `org:2`)      | 1 (値 `2`、`org` タグなし) |
| `sum by {*}` 結果                      | `2`                                                        | `2`                         |
| `avg by {*}` 結果                      | `1`                                                        | `2`                         |

タグ集計が無効な場合、Agent は `org` タグを保持し、2 つのポイントを送信します。Tag Indexing と Metrics without Limits™ は、`org` タグがインデックス作成から除外された場合でも、`avg by` 結果を保持します。

タグ集計が有効な場合、Agent は `org` タグを除外し、`sum` を使用して 2 つのポイントを 1 つに再集計します。これにより、取り込まれるカーディナリティとボリュームは削減されますが、`avg by` 結果が変更されます。

Agent が実行する `sum` 集計では、`sum by` を使用するクエリの結果が保持されます。このクエリは、カウントメトリクスとレートメトリクスに対して最も一般的で有用です。これは、`avg by` を使用するクエリや、`min by` や `max by` などの他の集計を使用するクエリの結果は保持しません。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/guide/tag-indexing-rules/
[2]: /ja/metrics/metrics-without-limits/
[3]: /ja/account_management/rbac/permissions/#metrics
[4]: https://trust.datadoghq.com/?itemUid=dd962673-065c-4c86-83e6-21dcdbe26435&source=search
[5]: /ja/remote_configuration/#enable-remote-configuration
[6]: /ja/account_management/rbac/permissions/#access-management
[7]: /ja/account_management/rbac/permissions/#api-and-application-keys
[8]: https://app.datadoghq.com/metric/catalog
[10]: https://app.datadoghq.com/metric/settings
[11]: /ja/agent/configuration/agent-data-plane/