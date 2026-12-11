---
description: Datadog Agent でタグをフィルタリングし、カスタムメトリクスを再集計することで、取り込み前にカスタムメトリクスのボリュームを削減します。
further_reading:
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクスの詳細
- link: /metrics/guide/agent-filtering-for-custom-metrics/
  tag: ドキュメント
  text: カスタムメトリクスのエージェント側フィルタリング
- link: /metrics/guide/tag-indexing-rules/
  tag: ドキュメント
  text: タグインデックスルール
- link: /metrics/metrics-without-limits/
  tag: ドキュメント
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
title: エージェント側のタグ集約
---
{{< callout url="#" header="false" btn_hidden="true" >}}
エージェント側のタグ集約はプレビュー版です。
アクセスをリクエストするには、<a href="https://www.datadoghq.com/support/">Datadog Support</a> またはカスタマーサクセスマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

エージェント側のタグ集約により、カスタムメトリクスのボリュームを削減できます。不要なタグをフィルタリングし、選択したカスタムメトリクスを Datadog Agent で再集計してから、それらのメトリクスを Datadog に送信します。

## 前提条件 {#prerequisites}

エージェント側のタグ集約ルールの作成と更新には、[`metric_tags_write`][3] RBAC(ロールベースアクセス制御) 権限が必要です。すべてのユーザーが既存のタグ集計ルールを表示できます。

エージェント側のタグ集約ルールを作成する前に、以下のセクションで説明されている手順を完了します。

エージェントで使用する API(アプリケーションプログラミングインターフェース) キーに対して、1. [Remote Configuration を有効にします](#enable-remote-configuration)。
2. [Agent Data Plane を有効にします](#enable-the-agent-data-plane)。

エージェント側のタグ集約は、エージェントバージョン 7.80.0 以降でサポートされています。Datadog では、Agent Data Plane が既存のエージェント構成オプションとの広範な下位互換性を備えたバージョン 7.81.0 以降を推奨しています。Windows および macOS では、エージェントバージョン 7.85.0 以降を使用します。

### Remote Configuration の有効化 {#enable-remote-configuration}

Remote Configuration は、組織およびエージェントが使用する API キーに対して有効にする必要があります。Remote Configuration のセキュリティモデルの詳細については、[Remote Configuration のセキュリティホワイトペーパー][4]を参照してください。

包括的な手順は、[Remote Configuration のドキュメント][5]で確認できます。手順は以下の通りです。

1. [`org_management`][6] 権限を使用して、組織の Remote Configuration を有効にします。
2. [`api_keys_write`][7] 権限を使用して、エージェントが使用する API キーの Remote Configuration 機能を有効にします。
3. API キーで Remote Configuration を有効にした後、エージェントを再起動します。API キーの機能変更は、エージェントの再起動後にのみ有効になります。

### Agent Data Plane の有効化 {#enable-the-agent-data-plane}

エージェントをバージョン 7.80.0 以降(7.81.0 以降を推奨、Windows および macOS では 7.85.0 以降)にアップグレードし、Agent Data Plane を有効にします。エージェント側のタグ集約には、エージェントのプロセスとコンテナの合計リソース使用量を削減する高性能データパイプラインである [Agent Data Plane][11] が必要です。

Agent Data Plane が有効な場合:

- Kubernetes 環境では、新しい `agent-data-plane` コンテナが実行されます。
- Linux 環境では、新しい `agent-data-plane` systemd サービスとプロセスが実行されます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator バージョン 1.27.0 以降では、`DatadogAgent` CRD(カスタムリソース定義) に以下を追加します:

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

Helm チャートバージョン 3.202.5 以降では、`values.yaml` に以下を追加します:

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

Linux ではエージェントバージョン 7.80.0 以降(7.81.0 以降を推奨)、Windows および macOS では 7.85.0 以降で、`datadog.yaml` に以下を追加します:

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 仕組み {#how-it-works}

タグ集約はエージェントによってローカルで実行されますが、ルールは Datadog UI(ユーザーインターフェース) で一元管理されます。これにより、チームはタグ集約の動作を 1 か所で設定、確認、更新でき、対象のエージェントは取り込み前にそれらのルールを適用します。

エージェント側のタグ集約用に構成された各カスタムメトリクスについて、保持または削除されるタグは、そのメトリクスのタグ構成によって決定されます。この構成は、[タグインデックスルール][1]と、メトリクスごとの [Metrics without Limits™][2] タグオーバーライドに基づいて決定されます。

## ルールの適用方法 {#how-rules-are-applied}

エージェント側のタグ集約ルールは、以下のすべての要件を満たすエージェントによってのみ適用されます。

- エージェントバージョン 7.80.0 以降(Windows および macOS では 7.85.0 以降)
- Remote Configuration が有効になっていること
- Agent Data Plane が有効になっていること

7.80.0 より前のエージェント、7.85.0 より前の Windows および macOS のエージェント、Remote Configuration が有効になっていないエージェント、および Agent Data Plane が有効になっていないエージェントは、エージェント側のタグ集約ルールを適用しません。

ルールの更新は通常、約 1 min で対象のエージェントにデプロイされますが、最大 2 min かかる場合があります。

タグインデックスルールまたはメトリクスごとのタグオーバーライドを通じてカスタムメトリクスのタグ構成が変更されると、そのカスタムメトリクスを含むエージェント側のタグ集約ルールが自動的に更新されます。これらの更新には最大 30 min かかる場合があります。

## タグの処理方法 {#how-tags-are-handled}

エージェント側のタグ集約により、メトリクスが Datadog に送信される前にタグをフィルタリングして除外できます。ただし、`host` タグやホストレベルのタグを削除することはできません。

タグが削除されると、エージェントは取り込み前に一致するメトリクスポイントを再集計します。これにより、Datadog に送信される一意のタグの組み合わせ数が減り、取り込まれるカスタムメトリクスの量を削減できます。

### DogStatsD のカウントおよびレートの動作 {#dogstatsd-count-and-rate-behavior}

DogStatsD のカウントメトリクスまたはレートメトリクスがエージェント側のタグ集約用に構成されている場合、`sum by` 以外の集計を使用するクエリは異なる結果を返すことがあります。

これは、エージェントがタグを削除した後、カウントメトリクスとレートメトリクスに対して `sum` を使用してメトリクスポイントを再集計するためです。`sum by` 以外の集計(`avg by` など)に依存するクエリは、エージェント側のタグ集約では同じように動作しなくなる可能性があります。この動作の詳細については、以下の [例](#example-query-impact-on-count-and-rate-metrics) を参照してください。

## エージェント側のタグ集約ルールの作成 {#create-agent-side-tag-aggregation-rules}

Remote Configuration と Agent Data Plane を有効にした後、Datadog UI からエージェント側のタグ集約を構成できます。

ルールを作成するには、次の手順に従います。

1. [Metrics Catalog][8](メトリクスカタログ)に移動します。
2. エージェント側のタグ集約用に、1 つ以上のカスタムメトリクスを選択します。

タグ集約ルールは [Metric Settings][10](メトリクス設定) ページで確認でき、そこから直接作成や編集もできます。

## プレビューの制限事項 {#preview-limitations}

初期プレビューリリースには、以下の制限事項があります。

- エージェント側のタグ集約用に構成できるメトリクス名は最大 500 個です。
- DogStatsD の分布メトリクス、および DogStatsD のカウントメトリクスとレートメトリクスのみがサポートされています。
- API を通じたエージェント側のタグ集約ルールの管理はサポートされていません。

エージェント側のタグ集約ルールが構成されている場合、Agent Data Plane の CPU(中央処理装置) 使用率が最大 10%、常駐セットサイズ(RSS)が最大 25% 増加する可能性があります。これらの制限は、Preview 中に Agent のリソース使用量に与える影響を最小限に抑えることを目的としています。

## 例: カウントメトリクスとレートメトリクスに対するクエリの影響 {#example-query-impact-on-count-and-rate-metrics}

### 設定例 {#example-setup}

同じ値とタグを持つ 2 つのカウントメトリクスとレートメトリクスが送信されます(`1` の増分が 10 秒ごとに送信され、一方には `org:1`、もう一方には `org:2` が付きます):

- 両方に、`org` タグキーを除外する同じ Tag Indexing または Metrics without Limits™ のルールが設定されています。
- 一方はタグ集計用に構成され、もう一方は構成されていません。

### クエリ結果 {#query-results}

次の表は、タグ集計が無効な場合と有効な場合に Agent が 2 つのカウントメトリクスとレートメトリクスをどのように処理するかを比較したものです:

|                                          | タグ集計が無効                                   | タグ集計が有効     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` タグ                                | Agent が保持                                          | Agent が破棄        |
| Datadog に送信されるポイント(10 秒ごと)  | 2 (値 `1` と `org:1`、値 `1` と `org:2`)      | 1 (値 `2`、`org` タグなし) |
| `sum by {*}` 結果                      | `2`                                                        | `2`                         |
| `avg by {*}` 結果                      | `1`                                                        | `2`                         |

タグ集計が無効な場合、Agent は `org` タグを保持し、2 つのポイントを送信します。Tag Indexing と Metrics without Limits™ は、`org` タグがインデックス作成から除外された場合でも、`avg by` の結果を保持します。

タグ集計が有効な場合、Agent は `org` タグを破棄し、`sum` を使用して 2 つのポイントを 1 つに再集計します。これにより、取り込まれるカーディナリティとボリュームは削減されますが、`avg by` 結果が変更されます。

Agent が実行する `sum` 集計は、`sum by` を使用するクエリの結果を保持します。これらは、カウントメトリクスとレートメトリクスに対する最も一般的で有用なクエリです。これは、`avg by` や、`min by` および `max by` などの他の集計を使用するクエリの結果は保持しません。

## 詳細情報 {#further-reading}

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