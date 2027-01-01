---
description: Datadog Agent でタグをフィルタリングし、カスタムメトリクスを再集計することで、取り込み前にカスタムメトリクスのボリュームを削減します。
further_reading:
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクスの詳細
- link: /metrics/guide/filtering-for-custom-metrics/
  tag: ドキュメント
  text: カスタムメトリクスのフィルタリング
- link: /metrics/guide/tag-indexing-rules/
  tag: ドキュメント
  text: タグインデックスルール
- link: /metrics/metrics-without-limits/
  tag: ドキュメント
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
title: エージェント側タグ集計
---
{{< callout url="#" header="false" btn_hidden="true" >}}
エージェント側タグ集計はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

エージェント側タグ集計を使用すると、カスタムメトリクスのボリュームを削減できます。不要なタグをフィルタリングし、選択したカスタムメトリクスを Datadog に送信する前に Datadog Agent で再集計します。

## 前提条件 {#prerequisites}

エージェント側タグ集計ルールの作成と更新には、[`metric_tags_write`][3] RBAC(ロールベースアクセス制御)権限が必要です。すべてのユーザーが既存のタグ集計ルールを表示できます。

エージェント側タグ集計ルールを作成する前に、以下のセクションに記載された手順を完了します。

1. [Agent で使用する API キーの Remote Configuration を有効にする](#enable-remote-configuration)。
2. [Agent Data Plane を有効にする](#enable-the-agent-data-plane)。

エージェント側タグ集計は、Agent バージョン 7.80.0 以降でサポートされています。Datadog では、Agent Data Plane が既存の Agent 設定オプションとの幅広い後方互換性を備えたバージョン 7.81.0 以降の使用を推奨しています。Windows および macOS では、Agent バージョン 7.85.0 以降を使用します。

### Remote Configuration を有効にする {#enable-remote-configuration}

組織と Agent で使用する API キーの両方で Remote Configuration を有効にする必要があります。Remote Configuration のセキュリティモデルの詳細については、[Remote Configuration セキュリティホワイトペーパー][4]を参照してください。

詳細な手順は、[Remote Configuration のドキュメント][5]で確認できます。手順は以下の通りです。

1. [`org_management`][6] 権限を使用して、組織の Remote Configuration を有効にします。
2. [`api_keys_write`][7] 権限を使用して、Agent で使用する API キーの Remote Configuration 機能を有効にします。
3. API キーで Remote Configuration を有効にした後、Agent を再起動します。API キーの機能変更は、Agent の再起動後にのみ有効になります。

### Agent Data Plane を有効にする {#enable-the-agent-data-plane}

Agent をバージョン 7.80.0 以降(7.81.0 以降を推奨、Windows および macOS では 7.85.0 以降)にアップグレードし、Agent Data Plane を有効にします。エージェント側タグ集計には、Agent のプロセスとコンテナを合わせたリソース使用量を削減する高性能データパイプライン、[Agent Data Plane][11]が必要です。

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

Linux では Agent バージョン 7.80.0 以降(7.81.0 以降を推奨)、Windows および macOS では 7.85.0 以降を使用し、`datadog.yaml` に以下を追加します。

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 仕組み {#how-it-works}

タグ集計は Agent によってローカルで実行されますが、ルールは Datadog UI で一元管理されます。これにより、チームはタグ集計の動作を一元的に設定、確認、更新でき、対象となる Agent は取り込み前にそれらのルールを適用します。

エージェント側タグ集計用に構成された各カスタムメトリクスについて、保持または削除されるタグは、そのメトリクスのタグ構成によって決まります。この構成は、[タグインデックスルール][1]およびメトリクスごとの [Metrics without Limits™][2] タグオーバーライドに基づいて決まります。

## ルールの適用方法 {#how-rules-are-applied}

エージェント側タグ集計ルールは、以下のすべての要件を満たす Agent によってのみ適用されます。

- Agent バージョン 7.80.0 以降(Windows および macOS では 7.85.0 以降)
- Remote Configuration が有効になっていること
- Agent Data Plane が有効になっていること

7.80.0 より前の Agent、7.85.0 より前の Windows および macOS の Agent、Remote Configuration が有効になっていない Agent、および Agent Data Plane が有効になっていない Agent は、エージェント側タグ集計ルールを適用しません。

ルールの更新は通常、約 1 分で対象の Agent にデプロイされますが、最大 2 分かかる場合があります。

タグインデックスルールまたはメトリクスごとのタグオーバーライドを通じてカスタムメトリクスのタグ構成が変更されると、そのカスタムメトリクスを含むエージェント側タグ集計ルールが自動的に更新されます。これらの更新には最大 30 分かかる場合があります。

## タグの処理方法 {#how-tags-are-handled}

エージェント側タグ集計では、メトリクスが Datadog に送信される前にタグをフィルタリングして除外できます。ただし、`host` タグやホストレベルのタグは削除できません。

タグが削除されると、Agent は取り込み前に一致するメトリクスポイントを再集計します。これにより、Datadog に送信される一意のタグの組み合わせ数が減り、取り込まれるカスタムメトリクスのボリュームを削減できます。

### DogStatsD の count および rate の動作 {#dogstatsd-count-and-rate-behavior}

DogStatsD の count メトリクスまたは rate メトリクスにエージェント側タグ集計が設定されている場合、`sum by` 以外の集計を使用するクエリは異なる結果を返すことがあります。

これは、Agent がタグを削除した後に、count メトリクスと rate メトリクスに `sum` を使用してメトリクスポイントを再集計するためです。`sum by` 以外の集計(`avg by` など)に依存するクエリは、エージェント側タグ集計を使用すると以前と同じようには動作しなくなる可能性があります。この動作の詳細については、以下の[例](#example-query-impact-on-count-and-rate-metrics)を参照してください。

## エージェント側タグ集計ルールの作成 {#create-agent-side-tag-aggregation-rules}

Remote Configuration と Agent Data Plane を有効にした後、Datadog UI からエージェント側タグ集計を設定できます。

ルールを作成するには: 

1. [Metrics Catalog](メトリクスカタログ)に移動します。
2. エージェント側タグ集計の対象とするカスタムメトリクスを 1 つ以上選択します。

タグ集計ルールは [Metric Settings](メトリクス設定)ページで確認でき、そこから直接作成や編集もできます。

## プレビューの制限事項 {#preview-limitations}

初期プレビューリリースには、以下の制限事項があります。

- エージェント側タグ集計用に設定できるメトリクス名は最大 500 個です。
- DogStatsD の distribution メトリクス、および DogStatsD の count メトリクスと rate メトリクスのみがサポートされています。
- エージェント側タグ集計ルールの API はプレビュー版です。API を通じてルールの作成、一覧表示、取得、更新、削除を行うことができます。詳細については、[タグ集計ルールの API リファレンス][12]を参照してください。

エージェント側タグ集計ルールが設定されている場合、Agent Data Plane のリソース使用量は、CPU で最大 10%、常駐セットサイズ(RSS)で最大 25%増加する可能性があります。これらの制限は、Preview 期間中に Agent のリソース使用量への影響を最小限に抑えるためのものです。

## 例: count メトリクスと rate メトリクスに対するクエリの影響 {#example-query-impact-on-count-and-rate-metrics}

### 設定例 {#example-setup}

同じ値とタグを持つ count メトリクスと rate メトリクスの 2 つが送信されます(10 秒ごとに `1` の増分が、`org:1` 付きと `org:2` 付きでそれぞれ 1 回ずつ送信されます)。

- 両方に、`org` タグキーを除外する同じ Tag Indexing または Metrics without Limits™ ルールが設定されています。
- 一方はタグ集約用に設定され、もう一方は設定されていません。

### クエリ結果 {#query-results}

次の表では、タグ集約が無効な場合と有効な場合に、Agent がカウントメトリクスとレートメトリクスの 2 つをどのように処理するかを比較します。

|                                          | タグ集約が無効                                   | タグ集約が有効     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` タグ                                | Agent が保持                                          | Agent が破棄        |
| Datadog に送信されるポイント (10 秒ごと)  | 2 (値 `1` と `org:1`、値 `1` と `org:2`)      | 1 (値 `2`、`org` タグなし) |
| `sum by {*}` 結果                      | `2`                                                        | `2`                         |
| `avg by {*}` 結果                      | `1`                                                        | `2`                         |

タグ集約が無効な場合、Agent は `org` タグを保持し、2 つのポイントを送信します。Tag Indexing および Metrics without Limits™ は、`org` タグがインデックス作成から除外された場合でも、`avg by` の結果を保持します。

タグ集約が有効な場合、Agent は `org` タグを破棄し、`sum` を使用して 2 つのポイントを 1 つに再集約します。これにより、取り込まれるデータのカーディナリティと量は削減されますが、`avg by` の結果が変わります。

Agent による `sum` 集約では、カウントメトリクスとレートメトリクスで最も一般的かつ有用な `sum by` を使用するクエリの結果が保持されます。`avg by` や、`min by` および `max by` などの他の集約を使用するクエリの結果は保持されません。

## 関連情報 {#further-reading}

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
[12]: /ja/api/latest/metrics/#create-a-tag-aggregation-rule