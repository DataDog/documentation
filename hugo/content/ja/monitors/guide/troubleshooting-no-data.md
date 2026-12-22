---
description: モニター評価における No Data の問題の診断と解決
further_reading:
- link: /monitors/configuration/
  tag: ドキュメント
  text: モニターの構成
- link: /monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
  tag: ドキュメント
  text: メトリクスモニターの「データなし」アラートの調整
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知
title: モニターにおける「データなし」のトラブルシューティング
---
## 概要 {#overview}

モニターに`No Data`が表示される場合や、期待どおりに評価されない場合は、確認すべき構成設定やデータの特性がいくつかあります。このガイドは、モニター評価における`No Data`の問題を診断および解決するのに役立ちます。具体的には以下の通りです。
- [予期しない「データなし」モニターの原因のトラブルシューティング](#troubleshooting-unexpected-no-data-monitors)。
- [「データなし」でアラートが*発生しない*モニターのトラブルシューティング](#troubleshooting-missing-no-data-alerts)。

最も一般的な 3 つの問題を確認するため、[主要な構成設定](#key-configuration-settings)から始めます。

## 主要な構成設定{#key-configuration-settings}

モニターに `No Data` と表示されているものの、データがあるはずの場合は、まずこれら 3 つの設定を確認します。

評価ウィンドウ (アラート期間)
: {{< ui >}}Evaluation Details{{< /ui >}}にあるこの設定では、モニターがクエリの評価に使用する期間を指定します。ウィンドウが小さすぎると、十分なデータポイントを取得できない可能性があります。

評価の遅延 / 新規グループの遅延
: {{< ui >}}Advanced Options{{< /ui >}}にあるこの設定では、モニターがデータを評価するまでの遅延時間を指定します。これは、クラウドプロバイダーのメトリクスなど、遅延を伴って報告されるメトリクスにとって非常に重要です。
  - **AWS およびクローラーベースのメトリクス**: 15 分 (900 秒) 以上の遅延を推奨します。
  - スパースデータの処理に関する詳細は、[New Group Delay][1]を参照してください。

データの評価期間全体を必須にする
: {{< ui >}}Advanced Options{{< /ui >}}にあるこの設定では、アラートを出す前に評価期間全体のデータを必須とするかどうかを指定します。
  - {{< ui >}}Do not require{{< /ui >}}: モニターは一部のデータで評価します (データがまばらなメトリクスに推奨)。
  - {{< ui >}}Require{{< /ui >}}: モニターは評価期間全体のデータが揃うまで待機します。

{{< img src="/monitors/guide/troubleshooting_no_data/key_configuration_ui.png" alt="モニター設定 UI (ユーザーインターフェイス) における主要な構成設定" style="width:80%;" >}}

## 予期しないNo Dataモニターのトラブルシューティング{#troubleshooting-unexpected-no-data-monitors}

データがあるはずなのにモニターが`No Data`を表示している理由を特定するために、以下のセクションを使用してください。

{{% collapse-content title="メトリクスをグラフ化してもデータが表示されない" level="h3" %}}

#### 根本原因{#root-cause}
メトリクスをグラフ化すると、モニターに`No Data`と表示されます。データが存在しないため、データは表示されません。

#### データが存在するか確認する{#verify-whether-data-exists}
1. メトリクス（AWSメトリクスやカスタムメトリクスなど）を特定します。
2. ノートブックまたはダッシュボードでグラフ化します。
3. グラフの期間をモニターと同じ時間枠に設定します。
4. データポイントが表示されるか確認します。

#### （グループが見つかりません）とNo Dataの違いを理解する{#understanding-no-groups-found-vs-no-data}
これらは似ていますが、`(no groups found)`はマルチアラートモニター（タグでグループ化されたもの）に固有のものです。これはモニターに評価対象のアクティブなエンティティがないことを示す一方、`No Data`はメトリクス自体が空であることを指し、モニターの **If data is missing** 設定によって制御されます。

`(no groups found)`通常、次のような場合に発生します。

- 新規セットアップ: モニターは作成以来、どのグループのデータも受信していません。
- 期限切れ: 以前はアクティブだったグループがデータの送信を停止し、モニターのメモリから削除されました。保持期間はモニターの種類によって異なります。カスタム保持をサポートするマルチアラートモニターの場合、{{< ui >}}Remove the non-reporting group after{{< /ui >}}オプションで変更できます。詳細については、[グループの保持時間][3]を参照してください。

{{% /collapse-content %}}

{{% collapse-content title="データがまばらであるか、遅延している" level="h3" %}}

#### 根本原因{#root-cause-1}
データは存在しますが、常に表示されるとは限らず、到着が遅れることもあります。

#### データの頻度を確認する{#verify-data-frequency}
1. 評価期間の 2-3 倍の期間でメトリクスをグラフ化します。
   - 例: 評価ウィンドウが 5 分の場合、過去 15 分間をグラフ化します。
2. データポイント間の空白や報告間隔のばらつきがないか確認します。これらは、メトリクスのデータがまばらか、到着が遅れていることを示す兆候です。

#### 考えられる解決策 {#possible-solutions}
- [メトリクスモニターの高度なオプション][6]で、{{< ui >}}Do not require a full window of data for evaluation{{< /ui >}}設定を有効にします。
- 評価ウィンドウを拡大して、より多くのデータポイントを取得します。
- データの取り込み遅延を考慮して、評価遅延を追加します。
- `avg`、`min`、`max`のような集計の場合は、より長い期間を検討します。

これらの変更を適用する方法については、[メトリクスモニターの「データなし」アラートの調整][2]を参照してください。

{{% /collapse-content %}}

{{% collapse-content title="ロールアップを使用したクエリで「データなし」と表示される" level="h3" %}}

#### 根本原因 {#root-cause-2}
データが存在するにもかかわらず、モニターには `No Data` と表示されます。クエリに [`rollup`][7] 関数が含まれている場合、それが `No Data` の原因となっている可能性があります。

#### 発生理由 {#why-this-happens}
ロールアップは、メトリクスデータをバケットに集計します。モニターに少なくとも1つの完全なバケットがない場合、`No Data` が報告されます。さらに、ロールアップ間隔はモニタークエリの開始時刻や終了時刻ではなく、UNIX時刻に合わせて設定されます。モニターが少量のデータサンプルしか含まない不完全なロールアップ間隔を評価すると、`No Data` という結果になることがあります。

例えば、モニターのロールアップが 4 分、評価ウィンドウが 20 分の場合、4 分ごとに 1 つのデータポイントが生成され、ウィンドウ内のデータポイントは最大 5 つになります。{{< ui >}}Require Full Window{{< /ui >}} オプションが有効になっている場合、ウィンドウが完全に埋まっていないため、評価結果が「データなし」になることがあります。

#### 解決策 {#solution}
<div class="alert alert-tip">長期間にわたる1つの集計値を監視する場合や、データがまばらなメトリクス（通常は24時間以上）を監視する場合を除き、Datadogではモニタークエリでロールアップを使用しないことを推奨しています。ロールアップの詳細については、<a href="/dashboards/functions/rollup/#rollups-in-monitors">モニターでのロールアップ</a>を参照してください。</div>

モニタークエリでロールアップを使用する場合は、ロールアップ期間以上の評価遅延を追加します。これにより、モニターは評価対象のデータバケットを少なくとも1つ確保できます。例えば、1 時間のロールアップには 3600 秒の評価遅延が必要です。

{{% /collapse-content %}}

{{% collapse-content title="タグに N/A 値が含まれる" level="h3" %}}

#### 根本原因{#root-cause-3}
モニターには `No Data` と表示されますが、ダッシュボードにはデータが存在します。メトリクスに、モニターのグループ化に使用されているタグが1つ以上不足しています。

#### 発生理由 {#why-this-happens-1}
メトリクスにモニタークエリのグループ化タグが1つ以上不足している場合、DatadogはそのタグにN/Aを割り当てます。ダッシュボードでは N/A 値が自動的に表示されますが、モニターは AND ロジックを使用するため、指定されたすべてのタグがメトリクスに存在する必要があります。必要なタグのいずれかがN/Aの場合、モニターは`No Data`と報告します。例えば、`env:production`によってスコープ設定されたクエリは、`env`タグがN/Aであるメトリクスには一致しません。

#### N/A タグ値の特定 {#identify-na-tag-values}
N/A タグ値が原因でモニターに [No Data](データなし) が発生していることを確認します:
1. モニタークエリを使用してノートブックまたはダッシュボードを作成します。
2. N/A タグ値を持つグループを探します。

#### 解決策 {#solution-1}
モニタークエリで指定したすべてのタグがメトリクスデータに存在することを確認します。いずれかのタグが欠落している (N/A と表示される) 場合は、メトリクスの送信を更新して必要なすべてのタグを含めるか、常に利用可能なタグのみを使用してグループ化またはスコープ設定するようにモニタークエリを調整します。

{{% /collapse-content %}}

{{% collapse-content title="履歴データが不十分 (異常検知モニターと予測モニター)" level="h3" %}}

#### 根本原因 {#root-cause-4}
標準的なモニターとは異なり、異常検知モニターと予測モニターは評価のために履歴データに依存します。十分な履歴データがない場合、結果を生成できず、モニターは `No Data` と報告します。

#### 発生理由 {#why-this-happens-2}
- 異常検知モニターがベースラインを確立するには、少なくとも 3 周期 (日次や週次などの繰り返しサイクル) の履歴データが必要です。
- 予測モニターに必要な履歴データの量は、予測期間の長さによって異なります。

クエリにロールアップが含まれている場合は、[ロールアップを含むクエリで [No Data] が表示される](#query-with-a-rollup-shows-no-data)を参照します。

#### 解決策 {#solution-2}
メトリクスにさらにデータが蓄積されるまで待ちます。

{{% /collapse-content %}}

{{% collapse-content title="NaN 値を含む算術演算" level="h3" %}}

#### 根本原因 {#root-cause-5}
算術式内のいずれかのクエリが NaN を返す場合、モニターは `No Data` と報告します。

#### 発生理由 {#why-this-happens-3}
算術式のいずれかの部分が NaN (非数。ゼロ除算を試みた場合などに発生します) の場合、式全体が NaN となり、評価されません。例:
- 式: `a + b`。
- `a` が NaN の場合、`a + b` も NaN になります。
- モニターは評価されません。

<div class="alert alert-info">例外として、次を使用するクエリは、 <code>as_count()</code> 欠損値に対して NaN ではなく 0 を返します。詳細については、<a href="/monitors/guide/as-count-in-monitor-evaluations/">as_count() のドキュメント</a>を参照します。</div>

#### NaN を返すクエリの特定 {#identify-the-nan-query}
算術式の各部分を個別にグラフ化し、どのクエリが NaN を返しているかを確認します:
1. ノートブックまたはダッシュボードを作成します。
2. 算術式の各部分を個別にグラフ化します。
3. どのクエリが NaN を返すかを特定します。
4. 少なくとも 1 つのクエリが `No Data` の基準を満たしている場合、モニターは期待どおりに動作しました。

{{% /collapse-content %}}

## [No Data] アラートが届かない場合のトラブルシューティング {#troubleshooting-missing-no-data-alerts}

`No Data` アラートを予期しているのに受信しない場合は、必要な設定が行われていることを確認します:
1. {{< ui >}}If data is missing{{< /ui >}} は {{< ui >}}Show NO DATA and notify{{< /ui >}} に設定されている必要があります。
    {{< img src="/monitors/guide/troubleshooting_no_data/enabling_no_data_notifications.png" alt="モニター設定での [No Data] 通知の有効化" style="width:90%;" >}}
2. {{< ui >}}Notification message{{< /ui >}} は次のいずれかの条件を満たす必要があります:
   - すべての状態変更に適用する (条件ブロックなし)、または
   - 次の `{{#is_no_data}}` テンプレート変数を含める。
   ```
   {{#is_no_data}}
   データなし:{{monitor.name}} からのデータ報告が停止しました。
   データパイプラインを確認し、メトリクスが期待どおりに報告されていることを確認します。
   {{/is_no_data}}
   ```

### Additional settings to check 
If your monitor still isn't alerting as expected, verify the following:
  - Set the `No Data` timeframe to at least 2x the evaluation window.
  - Remove conditional blocks that exclude `No Data` from the notification message, or add the `{{#is_no_data}}` テンプレート変数。
  - モニター設定で {{< ui >}}No Data notification{{< /ui >}} が有効になっていることを確認します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/configuration/#new-group-delay
[2]: /ja/monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
[3]: /ja/monitors/configuration/?tab=thresholdalert#group-retention-time
[6]: /ja/monitors/types/metric/?tab=threshold#advanced-alert-conditions
[7]: /ja/dashboards/functions/rollup/