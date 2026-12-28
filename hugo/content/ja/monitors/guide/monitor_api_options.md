---
description: 一般的な設定、権限、異常アラート、メトリクスアラートなど、モニター API の設定オプションに関する包括的なリファレンス
title: モニター API オプション
---
このガイドでは、[Monitors API][7] を使用してモニターを設定する際に利用可能なオプションについて説明します。対象となるオプションは次のとおりです: 
- すべてのモニタータイプに共通。
- 編集権限を制御。
- メトリクス、異常、ログ、サービスチェック、Synthetic テストモニターなど、特定のモニタータイプにのみ適用。

## 共通オプション{#common-options}

`silenced`
: **非推奨**: v1 のダウンタイムのみを反映します。代わりに [Downtimes API][6] を使用します。<br>
**デフォルト**: `null`<br>
スコープからタイムスタンプへの辞書です。無期限にミュートするには `null` を指定します。

  **例**: `{'*': null}` はすべてをミュートします。`{'role:db': 1412798116}` はそのタイムスタンプまで `role:db` をミュートします。

`new_host_delay`
: **非推奨**: 代わりに `new_group_delay` を使用します。<br>
**デフォルト**: `300`<br>
モニター結果を評価する前にホストの起動を待機する時間（秒単位）。

`new_group_delay`
: **デフォルト**: `60`<br>
新しいアプリケーションやコンテナが起動する時間を確保するため、新しいグループのアラートを通知するまでの時間(秒単位)。負ではない整数。起動時に CPU 使用率が急上昇するコンテナなど、新しく作成されたグループ化の値に対するアラートを防ぎます。

`notify_no_data`
: **デフォルト**: `false`<br>
データが報告されなくなったときにモニターが通知するかどうかを示すブール値。

`no_data_timeframe`
: **デフォルト**: `null`<br>
データが報告されなくなってからモニターが通知するまでの時間（分単位）。<br>
推奨: クエリアラートの場合はモニターの時間枠の 2 倍、サービスチェックの場合は 2 分。

`timeout_h`
: **デフォルト**: `null`<br>
トリガーされた状態のモニターが、データがない状態で自動解決するまでの時間(時間単位)。<br>
範囲: 0-24。

`renotify_interval`
: **デフォルト**: `null`<br>
未解決の場合に、最後の通知からモニターが再通知するまでの時間（分単位）。

`renotify_statuses`
: **デフォルト**: `null`<br>
再通知をトリガーするステータス。`renotify_interval` が設定されている場合、デフォルトは `alert` および `no data` です。

`renotify_occurrences`
: **デフォルト**: `null`<br>
`renotify_interval` で送信する再通知の回数。<br>
`renotify_interval` が必要です。

`escalation_message`
: **デフォルト**: `null`<br>
再通知に含めるメッセージ。`@username` をサポートします。<br>
`renotify_interval` が必要です。

`notify_audit`
: **デフォルト**: `false`<br>
タグ付けされたユーザーにモニターの変更が通知されるかどうかを示すブール値です。

`notify_by`
: **デフォルト**: `null`<br>
グループ化されたモニターのアラートの粒度を制御するタグ。クエリのグループ化タグのサブセットである必要があります。`["*"]` に設定すると、単純なアラートとして通知されます。

`notification_preset_name`
: **デフォルト**: `show_all`<br>
クエリや通知先ハンドルなど、通知に表示される追加コンテンツの量を制御します。`show_all`、`hide_query`、`hide_handles`、`hide_all`、`hide_query_and_handles`、`show_only_snapshot`、`hide_handles_and_footer`のいずれか。

`include_tags`
: **デフォルト**: `true`<br>
通知のタイトルにトリガーとなったタグを含めるかどうかを示すブール値です。<br>
**例**: `true` は `[Triggered on {host:h1}] Monitor Title` になり、`false` は `[Triggered] Monitor Title` になります。

`evaluation_delay`
: **デフォルト**: `null`<br>
評価を遅延させる時間（秒単位）。AWS CloudWatch などのバックフィルされたデータソースに役立ちます。ほとんどのモニタータイプで使用できますが、バーンレートアラート以外の SLO モニターではサポートされていません。

## 権限オプション{#permissions-options}

`restricted_roles`
: モニターの編集を許可されたロールの UUID を列挙した配列。モニターの編集には、モニター設定の更新、モニターの削除、および任意の期間のモニターのミュートが含まれます。[Roles API][1] からロールの UUID を取得します。

**注**: [Restriction Policies][5] を使用すると、ロールに加えて、[Teams][4] やユーザーに基づいてモニターの権限を設定することもできます。モニターの権限を制限する方法の詳細については、[専用ガイド][2] を参照します。

## モニタータイプ別のオプション {#options-by-monitor-type}

{{% collapse-content title="異常オプション" level="h3" %}}

_これらのオプションは異常検知モニターにのみ適用され、他のモニタータイプでは無視されます。_

`threshold_windows`
: `recovery_window`と`trigger_window`を含む辞書。

  - `recovery_window`: アラートが復旧するまでに、異常なメトリクスが正常な状態を維持する必要がある期間。
  - `trigger_window`: アラートがトリガーされるまでに、メトリクスが異常な状態を維持する必要がある期間。

  **例**: `{'threshold_windows': {'recovery_window': 'last_15m', 'trigger_window': 'last_15m'}}`

{{% /collapse-content %}}

{{% collapse-content title="メトリクスアラートオプション" level="h3" %}}

_これらのオプションは、メトリクスアラートにのみ適用されます。_

`thresholds`
: しきい値タイプごとのしきい値の辞書。メトリクスアラートには、: *critical* と *warning* の 2 つのしきい値タイプがあります。*Critical* はクエリ内で定義されますが、このオプションで指定することもできます。*Warning* しきい値は、thresholds オプションを使用してのみ指定できます。モニターで [復旧しきい値][3] を使用するには、属性 `critical_recovery` と `warning_recovery` を使用します。

  **例**: `{'critical': 90, 'warning': 80,  'critical_recovery': 70, 'warning_recovery': 50}`

`require_full_window`
: **デフォルト**: `false`<br>
このモニターの評価前に、ウィンドウ全体のデータが必要かどうかを示すブール値。Datadog は、スパースなメトリクスには `false` を設定することを推奨します。設定しないと、一部の評価がスキップされます。

{{% /collapse-content %}}

{{% collapse-content title="サービスチェックのオプション" level="h3" %}}

_これらのオプションは、サービスチェックにのみ適用され、他のモニタータイプでは無視されます。_

`thresholds`
: ステータス別のしきい値の辞書。サービスチェックには複数のしきい値を設定できるため、クエリ内で直接定義することはできません。

  **例**: `{'ok': 1, 'critical': 1, 'warning': 1}`

{{% /collapse-content %}}

{{% collapse-content title="ログアラートオプション" level="h3" %}}

_これらのオプションは、ログアラートにのみ適用されます。_

`aggregation`
: `type`、`metric`、および`groupBy`の辞書。

  **例**: `{"metric": "count","type": "count","groupBy": "core_service"}`

  - `type`: サポートされるタイプは 3 つです: `count`、`cardinality`、`avg`。
  - `metric`: `cardinality` の場合は、ファセットの名前を使用します。`avg` の場合は、メトリクスの名前を使用します。`count` の場合は、メトリクスとして `count` を指定します。
  - `groupBy`: グループ化の基準とするファセットの名前。

`enable_logs_sample`
: **デフォルト**: `false`<br>
通知メッセージにサンプルや値を追加するためのブール値。

{{% /collapse-content %}}

{{% collapse-content title="Synthetic テストモニターのオプション" level="h3" %}}

_これらのオプションは、Synthetic テストモニターにのみ適用されます。_

`min_failure_duration`
: **デフォルト**: `0`<br>
アラートを送信するまでに、テストの失敗状態が継続する必要がある時間 (s)。最大値: `7200`。

`min_location_failed`
: **デフォルト**: `1`<br>
アラートを送信する前に、`min_failure_duration` ウィンドウ内で同時に失敗状態である必要があるテストロケーションの最小数。高度なアラートルールの一部として `min_failure_duration` とともに使用します。

{{% /collapse-content %}}

{{% collapse-content title="APM Trace Analytics、Audit Trail、CI、Error Tracking、Event、Logs、RUM モニターのオプション" level="h3" %}}

_これらのオプションは、このセクションのタイトルに記載されているモニタータイプにのみ適用されます。_

`thresholds`
: しきい値タイプ別のしきい値の辞書: `critical`、`warning`、`critical_recovery`、および`warning_recovery`。*Critical* はクエリ内で定義されますが、このオプションで指定することもできます。モニターに [復旧しきい値][3] を使用するには、`critical_recovery` と `warning_recovery` を設定します。

  **Example**: `{'critical': 100, 'warning': 80, 'critical_recovery': 70, 'warning_recovery': 50}`

`group_retention_duration`
: データが欠落しているグループがモニターの状態から除外されるまでの期間。最小値: 1 h。最大値: 72 h。

  **値の例**: `60m`、`1h`、`2d`。

`on_missing_data`
: 評価でデータポイントが返されない場合のグループまたはモニターの動作を制御します。デフォルトの動作はクエリタイプによって異なり、カウントクエリを使用するモニターは、データポイントが返されない評価を `0` として扱ってしきい値条件と比較し、ゲージ、メジャー、レートなどの別のクエリタイプを使用するモニターは、最後に確認されたステータスを表示します。`default`、`show_no_data`、`show_and_notify_no_data`、または `resolve` のいずれか。

`enable_samples`
: モニターがトリガーされたときにサンプルリストを送信するかどうかを示すブール値。CI Test モニターと CI Pipeline モニターでのみ使用できます。

{{% /collapse-content %}}

[1]: /ja/api/latest/roles/
[2]: /ja/monitors/guide/how-to-set-up-rbac-for-monitors/
[3]: /ja/monitors/guide/recovery-thresholds/
[4]: /ja/account_management/teams/
[5]: /ja/api/latest/restriction-policies/
[6]: /ja/api/latest/downtimes/
[7]: /ja/api/latest/monitors/