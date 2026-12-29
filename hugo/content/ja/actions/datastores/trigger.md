---
aliases:
- /ja/actions/datastore/trigger
description: データストアのレコードが作成または更新されたとき、あるいはステータスが変更されたときにワークフローを自動的にトリガーすることで、手作業を削減します。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/datadog-datastore/
  tag: ブログ
  text: Datastore を使用して自動化されたワークフローとアプリを強化する
- link: https://www.datadoghq.com/blog/datadog-automation-rules/
  tag: ブログ
  text: Datadogの自動化ルールでデータ変更に対応する
title: 自動化ルール
---
このページでは、データストアの自動化ルールの使用方法と監査方法について説明します。自動化ルールを使用すると、レコードが作成、更新、または削除されたときに自動的にトリガーされるワークフローをデータストアに追加できます。

## 自動化ルールを使用する{#use-automation-rules}

### 新しい自動化ルールを作成する{#create-a-new-automation-rule}

新しい自動化ルールを作成するには: 
1. [Datastores page][1](データストアページ) に移動します。
1. データストアを選択します。
1. {{< ui >}}Automation Rules{{< /ui >}}をクリックし、{{< ui >}}\+ New Automation Rule{{< /ui >}}をクリックします。
1. 新しい自動化ルールを設定します: 
    1. 新しいエントリが追加されたとき、値が変更されたとき、またはエントリが削除されたときにルールをトリガーするかどうかを選択します。
    1. イベントが発生したときにトリガーされるワークフローを選択します。
    1. ルールに名前を付けます。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

### 自動化ルールを編集する{#edit-an-automation-rule}

自動化ルールを編集するには: 
1. [Datastores page][1] に移動します。
1. データストアを選択します。
1. {{< ui >}}Automation Rules{{< /ui >}}をクリックし、{{< ui >}}\+ New Automation Rule{{< /ui >}}をクリックします。
1. {{< ui >}}Edit{{< /ui >}}の{{< img src="icons/pencil.png" inline="true" style="width:14px;">}} アイコンをクリックします。
1. 変更を行います。
1. {{< ui >}}Save Changes{{< /ui >}}をクリックします。

### 自動化ルールを削除する{#delete-an-automation-rule}

自動化ルールを削除するには: 
1. [Datastores page][1] に移動します。
1. データストアを選択します。
1. {{< ui >}}Automation Rules{{< /ui >}}をクリックし、{{< ui >}}\+ New Automation Rule{{< /ui >}}をクリックします。
1. {{< ui >}}Delete{{< /ui >}}の{{< img src="icons/delete.png" inline="true" style="width:14px;">}} アイコンをクリックします。
1. 確認を求められたら、削除を確定します。

## 自動化ルールの監査{#audit-automation-rules}

### 監査ログについて{#about-audit-logs}

データストアに加えた変更は、構成済みの自動化ルールのいずれかに一致するかどうかによって評価されます。ルールが評価されるたびに、そのイベントのログが作成されます。これらのログを表示して、トラブルシューティングに役立てることができます。

下のスクリーンショットでは、新しいエントリの追加、エントリの変更、エントリの削除が行われた際に実行された自動化ルールに対して、監査ログが作成されています。各実行で、ルールの一致、ワークフロー実行の開始、ワークフロー実行の結果について、それぞれ 1 つずつ、計 3 つのログが生成されます。

{{< img src="/actions/datastore/datastore-automation-audit-2.png" alt="データストアの監査ログの例" style="width:100%;" >}}

### 監査ログを表示 {#view-audit-logs}

自動化ルールを監査するには: 
1. [Datastores page][1] に移動します。
1. データストアを選択します。
1. {{< ui >}}Automation Rules{{< /ui >}}をクリックします。
1. {{< ui >}}Audit Logs{{< /ui >}}をクリックします。
1. 左側のドロップダウンメニューをクリックして、自動化ルールで絞り込みます。
1. 右側のドロップダウンメニューをクリックして、特定の日付範囲で結果を絞り込みます。
1. リストを並べ替えるには、{{< ui >}}DATE{{< /ui >}}または{{< ui >}}RULES{{< /ui >}}をクリックします。
1. 詳細を確認するには、ログをクリックします。アイテムキーのログには、自動化ルールをトリガーしたエントリが表示されます。ワークフロー実行のログには、ワークフローの設定へのリンクが表示されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/actions/datastores