---
aliases:
- /ja/synthetics/guide/synthetic-test-monitors/
description: Synthetic テストのモニターを作成・管理して、Web テストや API テストが失敗したりパフォーマンスが低下したりした際に通知を受け取ります。
further_reading:
- link: /monitors/manage/
  tag: ドキュメント
  text: モニターの管理方法について学ぶ
- link: /synthetics/notifications/
  tag: ドキュメント
  text: Synthetic Monitoring の通知について詳しく学ぶ
title: Synthetic モニター
---
## 概要 {#overview}

Synthetic テストを作成すると、Datadog は自動的に関連するモニターを作成します。Synthetic テストモニターがアラートを発したときに通知を設定できます。

## Synthetic テストモニターを作成する {#create-a-synthetic-test-monitor}

<div class="alert alert-info"><strong>Synthetic テストモニター</strong>は、アプリケーションの <a href="https://app.datadoghq.com/synthetics/tests">Synthetic Monitoring</a> セクション内でのみ作成できます。一般的な [<a href="https://app.datadoghq.com/monitors">Monitors</a>](モニター)ページは、メトリクス、ログ、プロセスなどに基づく他の種類のモニターを作成するために使用されます。</div>

新規または既存の Synthetic テストの {{< ui >}}Monitor{{< /ui >}} セクションでモニターを作成し、Synthetic Monitoring テストが失敗したときに通知を送信します。モニターは作成した Synthetic テストに関連付けられ、Synthetic テストの構成で設定されたアラート条件にリンクされます。モニターの属性変数やタグ変数を使用するには、[メトリクスモニター][1] を作成します。

Synthetic Monitoring のモニターメッセージは、以下で構成されています。

- {{< ui >}}Title{{< /ui >}}: モニターの名前。
- {{< ui >}}Custom message{{< /ui >}}: モニター作成時に記述する任意のテキスト。
- {{< ui >}}Auto-appended summary{{< /ui >}}: 失敗した実行地点、エラーメッセージ、テストへのリンクが含まれます。
- {{< ui >}}Footer{{< /ui >}}: 最後に失敗したテスト実行の詳細が含まれます。</br><br>

{{< img src="synthetics/guide/synthetics_test_monitors/configure_the_monitor_for_this_test_2.png" alt="Synthetic テストでのモニターの作成" style="width:90%;">}}

## Synthetic モニターの表示と管理 {#view-and-manage-synthetic-monitors}

- モニター名をカスタマイズして、[{{< ui >}}Manage Monitors{{< /ui >}}][2] ページで検索できるようにします。Synthetic テストモニターを見つけるには、検索バーで `type:synthetics` を使用してフィルタリングします。モニターの [条件付き変数][3] を使用して、テストの状態に応じて通知メッセージを調整できます。

- Synthetic テストモニターは、メール、Slack、Pagerduty、Microsoft Teams などの通知チャネルと統合されます。詳細については、[通知][4] を参照してください。

- 複数の通知レイヤーがある場合(たとえば、Synthetic テストのアラートが長引くほど多くのチームに通知する場合)、Datadog では Synthetic モニターで [再通知][5] を有効にすることを推奨します。

## 自動的に追加されるタグ {#automatically-added-tags}

追加するカスタムタグに加えて、Datadog はテストの構成に基づいて、Synthetic テストモニターに以下のタグを追加します。これらのタグを使用して、[{{< ui >}}Manage Monitors{{< /ui >}}][2] ページまたは Synthetic Monitoring テストリストで検索およびフィルタリングします。

| タグキー             | 利用可能な値                                                                 | タグが表す内容                                                                                                    |
|----------------------|-----------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| `check_type`         | `api`、`browser`、`api-ssl`、`api-dns`、`api-tcp`、`api-icmp`、`api-grpc`、`api-udp`、`api-websocket`、`api-multi`、`mobile` | テストタイプ、および該当する場合はそのサブタイプ。`http` サブタイプは、簡潔にするために `api` テストでは省略されます。        |
| `check_status`       | `live`、`paused`                                                                   | テストがアクティブか一時停止中か。                                                                              |
| `probe_dc`           | `aws:us-east-1`、`aws:eu-west-1`、およびその他の管理対象またはプライベートロケーション          | テストが実行されるロケーション。マルチロケーションテストには、割り当てられた各ロケーションに対して 1 つの `probe_dc` タグがあります。         |
| `ci_execution_rule`  | `blocking`、`non_blocking`                                                         | テストの CI/CD 実行ルール。このタグは、テストが CI/CD パイプラインの品質ゲートとして使用されると追加されます。             |

これらのタグはテストを編集すると自動的に更新されるため、テストのロケーション移動、一時停止、CI/CD 構成の変更が行われても、検索の正確性が維持されます。`tag` ファセットを使用し、`key:value` のペア全体を引用符で囲んでタグを検索します。例: 

- `type:synthetics tag:"check_status:live"` は、すべてのアクティブな Synthetic テストモニターを検索します。
- `type:synthetics tag:("probe_dc:aws:us-east-1" AND "probe_dc:aws:ap-northeast-1")`両方のロケーションから実行されているテストを検索します。
- `type:synthetics tag:"ci_execution_rule:blocking"`失敗した場合に CI/CD パイプラインをブロックするように構成されたテストを検索します。

### モニター通知を調整する {#tailor-monitor-notifications}

インシデント管理戦略に応じて、Synthetic テストがアラートを発した際に複数のチームを関与させたい場合があります。最初のアラート以降のアラートでのみチーム B に通知するには、チーム B への通知を `{{#is_renotify}}` and `{{/is_renotify}`.[条件付き変数][3] を使用して、モニターの属性に応じて通知メッセージの内容をさらに細かく設定します。

{{< img src="synthetics/guide/synthetics_test_monitors/renotification_toggle_2.png" alt="アラート状態のモニターの再通知間隔の選択" style="width:90%;">}}

再通知を有効にするには、{{< ui >}}Enable renotification{{< /ui >}} を切り替えて、ドロップダウンメニューから時間間隔を選択します。

Synthetic Monitoring の通知がテスト結果を評価し、アラートをトリガーする方法の詳細については、[Understanding Synthetic Monitor Alerting][7] を参照してください。

## 拡張通知 {#enhanced-notifications}

Synthetic モニターを活用し、情報を充実させることで、Synthetic Monitoring テストが失敗した際に、より詳細な通知を送信できます。以下の機能が利用可能です。

事前入力されたモニターメッセージ
: 事前入力されたモニターメッセージは、Synthetic テストのアラートを作成する際の、構造化されたひな形となります。各メッセージには、テストメタデータを含む標準化されたタイトル、概要、フッターが含まれており、アラートを一目で理解しやすくなっています。

テンプレート変数
: テンプレート変数を使用すると、テスト固有のデータをモニター通知に動的に挿入できます。これらの変数は、`synthetics.attributes`オブジェクトから取得されます。

高度な使用方法
: 高度な使用方法には、テストからより深い知見を引き出す手法や、handlebars テンプレートを使用して複雑なメッセージを構成する手法が含まれます。

条件付きアラート
: 条件付きアラートを使用すると、特定のテスト結果や失敗条件に基づいて、モニター通知の内容を変更できます。

詳細については、[Synthetic Monitoring notifications][6] を参照してください。

## Bits Investigation を開始する {#launch-a-bits-investigation}

Synthetic Browser テストまたは API テストモニターがアラート状態になったときに、[Bits Investigation][8] を開始して根本原因を特定できます。Bits Investigation は、テスト結果、トレース、ログ、メトリクスを分析して根本原因を明らかにし、失敗がリグレッションか設定ミスかを示します。Synthetic モニターのアラートを自動的にトリアージおよび調査するには、それらのモニターを監視する [Autonomous Ops スコープを作成](/bits_ai/bits_autonomous_operations/#create-a-scope)します。

## ベストプラクティス {#best-practices}

- メッセージの欠落を防ぐため、必ずデフォルトの `@notification` (条件外)を含めてください。
- 復旧のために一貫したルーティングが必要となる PagerDuty などのページングツールでは、複雑なロジックの使用を避けてください。
- 条件付きロジックを使用して、アラートテキストの上書き、優先度の変更、またはチーム間での通知の分割を行います。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/types/metric/
[2]: /ja/monitors/manage/
[3]: /ja/monitors/notify/variables/?tab=is_alert#conditional-variables
[4]: /ja/monitors/notify/#notification-recipients
[5]: /ja/monitors/notify/#renotify
[6]: /ja/synthetics/notifications
[7]: /ja/synthetics/guide/how-synthetics-monitors-trigger-alerts/
[8]: /ja/bits_ai/bits_investigation/investigate_issues/