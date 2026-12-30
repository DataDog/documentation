---
description: テレメトリルールを使用して、メトリクス、ログ、スパン、イベント、RUM データのタグ、インデックス作成、その他の特性を管理します。
further_reading:
- link: /api/latest/tag-rules/
  tag: ドキュメント
  text: タグの可視性と強制ルールAPI
- link: /account_management/governance_console/
  tag: ドキュメント
  text: Governance Console
- link: /account_management/governance_console/controls
  tag: ドキュメント
  text: Governance Console のコントロール
- link: /metrics/guide/tag-indexing-rules/
  tag: ドキュメント
  text: タグのインデックス作成ルール
title: テレメトリルール
---
{{< site-region region="gov" >}}
<div class="alert alert-warning">テレメトリルールは、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

Governance Console のテレメトリルールを使用して、メトリクス、ログ、スパン、イベント、RUM データのタグ、インデックス作成、データ量を管理します。テレメトリルールは、タグ付けの標準化、取り込み量とインデックス作成量の管理、未使用または冗長なテレメトリによるコストの削減に役立ちます。

## 前提条件 {#prerequisites}

テレメトリルールを表示するには、`telemetry_rules_read`権限が必要です。ルールを作成、編集、または削除するには、`telemetry_rules_create`権限が必要です。ルールでフィルタリングを有効にする、またはフィルタリングが有効なルールを編集または削除するには、`telemetry_rules_activate`権限も必要です。

## テレメトリルールのタイプ {#telemetry-rule-types}

| ルールタイプ | テレメトリタイプ | 適用場所 | 説明 |
|---|---|---|---|
| [Tag Visibility](#tag-visibility-rules) | メトリクス、ログ、スパン、イベント、RUM | 取り込み時 | テレメトリのタグと値が基準に準拠しているかどうかを判定します。|
| [Tag Enforcement](#tag-enforcement-rules) | メトリクス、ログ、スパン、イベント | 取り込み時 | タグの可視性ルールで、基準に準拠していないテレメトリを取り込み時に破棄するオプションです。|
| [タグのインデックス作成][1] | メトリクス | 取り込み時 | 指定されたメトリクスについて、インデックスを作成するカスタムメトリクスタグを決定します。|

## タグの可視性ルール {#tag-visibility-rules}

`team`、`service`、`env` などのタグは、テレメトリをその管理担当者や管理システムに紐付けます。Datadog はこれらのタグを使用して、使用量とコストを帰属させ、通知をルーティングし、クエリとアクセスの対象範囲を設定します。一貫したタグがないテレメトリは、所有者を特定したり、費用をチームに配賦したりすることが困難です。

タグの可視性ルールは、テレメトリのどれだけがタグ付け基準を満たしているかを測定し、どのサービスが満たしていないかを表示します。可視性ルールはテレメトリを変更したり削除したりしないため、基準を適用する前にタグ付けの漏れを見つけて修正できます。

### タグの可視性ルールの作成 {#create-a-tag-visibility-rule}

1. [Governance Console > Telemetry][2] に移動し、**[+ Create New Rule](新しいルールを作成)** をクリックします。
2. シグナルタイプ (**[Metrics](メトリクス)**、**[APM](アプリケーションパフォーマンスモニタリング)**、**[Logs](ログ)**、**[Events](イベント)**、または **[RUM](リアルユーザーモニタリング)**) と、ルールタイプの **[Tag Visibility and Enforcement](タグの可視性と強制)** を選択します。
3. スコープを選択します。**[All [Spans/Metrics/Logs/Events/RUM]](すべての対象データ)** を選択すると、選択したタイプのすべてのテレメトリにルールが適用されます。**[Selected [Spans/Metrics/Logs/Events/RUM]](選択した対象データ)** を選択してルールの対象を一部に絞り込み、タグクエリを入力します (例: `service:web-store` や `env:prod AND team:payments`)。Datadogのモニターやダッシュボードで使用されるものと同じクエリ構文がここでも適用されます。
4. タグキーを定義します。必須とするタグキーを入力します（例: `env` や `team`）。**[Tag key must be present](タグキーが必須)** を選択すると、そのキーがないテレメトリが非準拠としてフラグ付けされます。

   <div class="alert alert-info"><strong>[Tag key must be present]</strong> が選択されていない場合、ルールは指定されたタグキーをすでに持つテレメトリのみを評価します。キーがないテレメトリは評価されず、準拠しているものとしてカウントされます。</div>
5. タグ値を指定します。**[Allowed tag values](許可するタグ値)** を選択して許可リストを定義するか、**[Disallowed tag values](許可しないタグ値)** を選択して拒否リストを定義します。値をカンマ区切りのリストとして入力します。ワイルドカードを使用できます。たとえば、`us*` は `us-east-1` と `us-west-2` に一致します。タグキーを任意の値で必須にするには、**[Tag key must be present]** を選択し、**[Allowed tag values]** を選択して、`*` を入力します。
6. ルールに名前を付けます。ルールが何を要求するかを説明する名前を入力します。たとえば、*すべてのリソースにチームタグを必須にする*などです。

   <div class="alert alert-info">ルールを作成するまでは、<strong>[Filter data at ingest](取り込み時にデータをフィルタリング)</strong> を切り替えることはできません。</div>
7. **[Create Rule](ルールを作成)** をクリックします。

{{< img src="account_management/governance_console/telemetry_rules/creating_telemetry_rule.mp4" alt="Governance Console でのタグの可視性ルールの作成" video="true" style="width:100%;" >}}

### タグの可視性ルールへの準拠状況の確認 {#review-tag-visibility-rule-compliance}

タグの可視性ルールを作成すると、Datadog は一致するすべてのテレメトリについて準拠状況の追跡を開始します。ルールを開くと、以下を確認できます。

- **[Compliance score](準拠スコア)**: 選択した期間中にルールを満たす、対象範囲内のログ、スパン、イベント、RUM イベント、またはメトリクスポイントの割合です。スコアが 100% の場合、一致するすべてのテレメトリが準拠していることを意味します。スコアの推移がチャートで表示されます。このチャートはメトリクスでは利用できず、メトリクスの履歴は過去 8 時間に制限されます。
- **[Non-compliant telemetry](非準拠のテレメトリ)**: ルールに違反しているテレメトリの表で、サービスやリソースなどの詳細が含まれます。行をクリックすると、詳細が表示されます。利用可能な場合、Datadogは非準拠の件数が多いサービスとタグ値も表示します。

### 非準拠のテレメトリの修正 {#fix-non-compliant-telemetry}

非準拠のテレメトリを特定したら、Datadog で不足しているタグを追加するか、担当チームにデータソースでのタグ付けを修正するよう依頼できます。

- **タグエンリッチメントによるタグの追加**: [タグエンリッチメントルール][3] を使用して、コードの変更や再デプロイを行わずに、`team` などのタグを追加します。エンリッチメントでは、Catalog 内のサービスメタデータ、別のタグ、または固定値から値を取得できます。エンリッチメントによって追加されたタグは、コンプライアンスの対象としてカウントされます。
- **所有者への通知**: 非準拠のメトリクス、ログ、またはスパンを送信するチームに通知するには、ルールを開いて **[Add Notifications](通知を追加)** をクリックします。次に、**[Notify Service Owners](サービス所有者に通知)** をオンにします。Datadogは、最初に見つかった所有者に次の順序で通知します。
  1. `team` タグ内のチーム
  2. Catalog 内のサービス所有者
  3. テレメトリを送信した API キーの作成者

  通知先を設定するには、**[Manage notification settings](通知設定の管理)** をクリックして、[Governance Console のコントロール][4] にある **[Tag Rule Violations](タグルール違反)** コントロールを開きます。詳細については、[コントロールの使用][5] を参照します。

## タグ強制ルール {#tag-enforcement-rules}

タグ強制は、タグ可視性ルールのオプション機能です。強制が有効な場合、Datadog はルールに準拠していないテレメトリを取り込み時に破棄します。必要なタグが付いたテレメトリのみが Datadog で利用可能になるため、テレメトリは最初から所有者に紐付けられます。Datadog は、フィルタリングされたテレメトリを取り込み済みとして課金しますが、インデックスは作成しないため、インデックス作成コストが削減されます。

フィルタリングは、タグエンリッチメントおよび処理パイプラインの後、かつ Live Tail、メトリクス生成、インデックス作成、アーカイブの前に実行されます。

### フィルタリングを有効にする {#enable-filtering}

<div class="alert alert-warning">フィルタリングの設定を誤ると、データが完全に失われる可能性があります。フィルタリングされたテレメトリを復元することはできません。タグ可視性ルールを作成した後、フィルタリングを有効にするまで 5 分間待つ必要があります。</div>

フィルタリングを有効にするには:

1. タグ可視性ルールを開きます。
2. ルールの説明、コンプライアンススコア、および非準拠テレメトリを確認します。
3. [**Rule action**](ルールアクション) で、[**Filter data at ingest**](取り込み時にデータをフィルタリング) をオンにします。
4. 確認テキストを入力して送信します。

ルールは直ちに取り込み時に非準拠テレメトリのフィルタリングを開始します。フィルタリングされたテレメトリの量の推移を確認するには、ルールを開いてグラフを表示します。

{{< img src="account_management/governance_console/telemetry_rules/enforcing_telemetry_rule.mp4" alt="タグ可視性ルールの強制適用とフィルタリングされたテレメトリの表示" video="true" style="width:100%;" >}}

### チームにフィルタリングされた内容を表示する{#show-teams-what-was-filtered}

Datadog はフィルタリングされたテレメトリのサンプルとメトリクスを保持するため、チームはフィルタリングされた内容、それをフィルタリングしたルール、および送信元を確認できます。

**サンプル**: Datadog は、フィルタリングされたテレメトリのサンプルを [Audit Trail][6] に記録します。これらを表示するには、ルールを開いて [**Non-compliant telemetry**](非準拠テレメトリ) テーブルをスクロールするか、[**View in Audit Trail**](Audit Trail で表示) をクリックします。

**メトリクス**: Datadog は以下のメトリクスを公開しており、ダッシュボードやモニターで使用して、チームが状況を把握できるようにします。すべてのメトリクスには、テレメトリをフィルタリングしたルールの ID である `policy_id` がタグ付けされます。

{{< tabs >}}
{{% tab "ログ、スパン、およびイベント" %}}

`<TYPE>` を `logs`、`spans`、または `feed` (イベント) に置き換えます。

- `datadog.tag_policy.<TYPE>.blocked.count`: フィルタリングされたログ、スパン、またはイベントの数。
- `datadog.tag_policy.<TYPE>.blocked.owners`: フィルタリングされたログ、スパン、またはイベントの所有者。所有者が最初に検出されたときに所有者ごとに 1 つのポイントを送信し、`owner_type` (`team`、`service`、`api_key`、または `unattributed`) と `owner` でタグ付けします。

{{% /tab %}}
{{% tab "メトリクス" %}}

- `datadog.tag_policy.metrics.blocked.volume.by_metric.points`: `metric_name` と所有者を示す `team` または `service` でタグ付けされた、フィルタリング済みメトリクスポイントの数。
- `datadog.tag_policy.metrics.blocked.volume.by_metric.distributions`: 同じタグが付いた、フィルタリング済み分布メトリクスポイントの数。

ルールによってフィルタリングされた合計を求めるには、`metric_name`のすべての値を合算します。`team`全体で合計すると、1つのシリーズが複数のチームに属する可能性があるため、同じポイントが複数回カウントされる場合があります。

{{% /tab %}}
{{< /tabs >}}

## 制限事項 {#limitations}

- テレメトリタイプごとに最大 100 個のタグ可視性ルールを作成できます。
- 1 つのタグ可視性ルールで最大 30 個のタグ値を指定できます。

タグ付け戦略でより多くのルールやタグ値が必要な場合は、Datadog アカウントチームに連絡して上限の引き上げをリクエストしてください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/guide/tag-indexing-rules/
[2]: https://app.datadoghq.com/governance/telemetry
[3]: /ja/tracing/services/tag_enrichment/
[4]: https://app.datadoghq.com/governance/controls
[5]: /ja/account_management/governance_console/controls/#using-controls
[6]: /ja/account_management/audit_trail/