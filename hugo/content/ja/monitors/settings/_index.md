---
description: '[Monitor Settings](モニター設定) ページで、組織設定、タグポリシー、通知ルールを設定し、削除されたモニターを管理します。'
further_reading:
- link: /monitors/
  tag: ドキュメント
  text: モニターの作成
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知
- link: /monitors/notify/notification_rules/
  tag: ドキュメント
  text: モニター通知ルール
- link: https://www.datadoghq.com/blog/how-to-audit-and-clean-up-monitors/
  tag: ブログ
  text: モニターを効率的に監査およびクリーンアップする方法
- link: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
  tag: ブログ
  text: モニターにタグを付けるためのベストプラクティス
- link: https://www.datadoghq.com/blog/monitor-notification-rules/
  tag: ブログ
  text: Datadog モニター通知ルールを使用してモニターアラートをルーティングする方法
title: '[Monitor Settings]'
---
## 概要 {#overview}

[Monitor Settings ページ][1]では、次の項目にアクセスして管理できます。

* [組織設定](#organization-settings)
* [タグポリシー](#tag-policies)
* [通知ルール](#notification-rules)
* [削除されたモニター](#deleted-monitors)
* [自動化とエージェント](#automation--agents)


## 組織設定 {#organization-settings}

### モニターのタイムゾーン設定 {#monitors-time-zone-preference}

`Org Management`権限を持つユーザーは、モニターアラート通知内のアラートグラフスナップショットで使用されるタイムゾーンをカスタマイズできます。

{{< img src="monitors/settings/monitors-time-zone-preference.png" alt="モニターのタイムゾーン設定" style="width:70%;" >}}

この設定は組織全体の設定であるため、**すべて**のモニターアラート通知に適用されます。

## タグポリシー {#tag-policies}

モニタータグポリシーを使用すると、Datadog モニターのタグとタグ値にデータ検証を適用できます。これにより、トリアージや処理のために、アラートが適切なダウンストリームシステムやワークフローに確実に送信されるようになります。

<div class="alert alert-danger">設定後、タグポリシーは <strong>すべて</strong>の Datadog モニターに適用されます</div>

- 新しいモニターを作成するには、組織のタグポリシーに従う必要があります。
- 組織のタグポリシーに違反している既存のモニターは、引き続きアラートや通知を送信しますが、他の設定を変更する前にタグポリシーに合わせて更新する必要があります。

### モニタータグポリシーの設定 {#configure-monitor-tag-policies}

1. [{{< ui >}}Monitors Settings{{< /ui >}}][1]ページに移動します。
2. {{< ui >}}Tag policies{{< /ui >}}タブを開きます。タグポリシーを通じて適用されるデータ検証ルールには、次の3つがあります。
    - 値の指定が必須のタグ
    - タグのみ必須
    - 値の指定が必須の任意タグ
3. 緑色のチェックマークをクリックして、ポリシーを保存します。

{{< img src="/monitors/settings/tag_policies.png" alt="モニター設定のタグポリシーページ" style="width:100%;" >}}

### 値の指定が必須のタグ {#require-tags-with-mandatory-values}

必須タグを適用するには、{{< ui >}}Required{{< /ui >}} チェックボックスを選択し、タグキーと値の両方を指定します。この例では、モニターには `cost_center` タグが必須となります。値は `cc1`、`cc2`、または `cc3` に設定する必要があります。

{{< img src="monitors/settings/monitor_tag_enforcement_key_and_value.png" alt="必須値を持つ必須タグのタグポリシーを表示しているモニター設定ページ" >}}

### タグのみ必須 {#require-tags-only}

タグを必須にしながら、ユーザーが独自の値を指定できるようにすることも可能です。この例では、モニターに `product_id` タグが必須となっています。値はユーザーが指定した任意のものにできます。

{{< img src="monitors/settings/monitor_tag_enforcement_key_only.png" alt="タグのみが必須であるタグポリシーを表示しているモニター設定ページ" >}}

### 値の指定が必須の任意タグ {#optional-tag-with-mandatory-values}

タグをオプションにしつつ、そのタグを持つモニターに特定の値を要求するには、{{< ui >}}Values{{< /ui >}} フィールドにタグの値を入力します。この例では、`env` タグはオプションです。ただし、モニターがこのタグを使用する場合、値は `dev`、`staging`、または `prod` に設定する必要があります。

{{< img src="monitors/settings/monitor_tag_enforcement_optional_key_with_values.png" alt="必須値を持つオプションタグのタグポリシーを表示しているモニター設定ページ" >}}

### 権限{#permissions}

モニタータグポリシーを設定するには、`MONITOR_CONFIG_POLICY_WRITE_PERMISSION` 権限を持つロールが割り当てられている必要があります。

詳細については、[ロールベースのアクセス制御][2]と[ロールの権限][3]を参照してください。

## 通知ルール{#notification-rules}

通知ルールは、モニターの通知をより効果的にルーティングする方法を提供します。モニター通知ルールを使用すると、モニターに関連付けられたタグに基づいてアラートをルーティングするルールを作成でき、アラートに関する連絡の管理で繰り返し行う作業を減らせます。

モニター通知ルールの作成と管理については、[モニター通知ルール][4]を参照してください。


## 削除されたモニター{#deleted-monitors}

<div class="alert alert-warning">削除された Synthetic モニターは復旧できず、復元することもできません。</div>

モニターは7日間保持された後、完全に削除されます。最近削除された Datadog モニターを復元するには: 
1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][1]ページに移動します。
1. {{< ui >}}Deleted Monitors{{< /ui >}}タブを開きます。
1. 復元するモニターを選択します。
1. テーブル上部にある{{< ui >}}Restore{{< /ui >}}ボタンをクリックします。

{{< img src="monitors/settings/recently_deleted.png" alt="削除されたモニターを復元" style="width:100%;">}}

## 自動化とエージェント {#automation-agents}

{{< ui >}}Automation & Agents{{< /ui >}}タブでは、Baseline Monitors (プレビュー) を有効にすると、Datadog が APM サービスのエラー率、レイテンシー、トラフィックのモニターを作成・調整できます。Baseline Monitors を設定するには、[Baseline Monitors][5]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings
[2]: /ja/account_management/rbac/
[3]: /ja/account_management/rbac/permissions/
[4]: /ja/monitors/notify/notification_rules/
[5]: /ja/monitors/baseline_monitors/