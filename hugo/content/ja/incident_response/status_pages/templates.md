---
description: 再利用可能な通知タイトル、メッセージ、影響を受けるコンポーネントを保存して、ステータスページの通知をより迅速に公開します。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: Datadog Status Pages
title: 通知テンプレート
---
テンプレートを使用すると、定期的なメンテナンス作業や既知のサービス障害など、繰り返し公開する機能低下通知やメンテナンス期間の事前設定された文言を保存できます。通知を公開する際、テンプレートを選択することで、通知タイトル、ステータスごとのメッセージ、影響を受けるコンポーネントを毎回入力する代わりに事前入力できます。

## テンプレートを作成する {#create-a-template}

1. ステータスページで [**Settings**](設定) をクリックし、[**Templates**](テンプレート) タブを選択します。
1. [**Degradation Templates**](機能低下テンプレート) または [**Maintenance Templates**](メンテナンステンプレート) セクションで、[**Add Template**](テンプレートを追加) をクリックします。
1. 以下の詳細を入力します。

   | フィールド | 説明 |
   | ---- | ---- |
   | **[Template name](テンプレート名)** | テンプレートを選択する際に識別するための内部名。公開されたステータスページには表示されません。|
   | **[Notice Title](通知タイトル)** | テンプレート使用時に事前入力されるデフォルトのタイトル。|
   | **[Messages](メッセージ)** | 通知の各ステータスに対応するメッセージ。機能低下テンプレートは、[**Investigating**](調査中)、[**Identified**](特定済み)、[**Monitoring**](監視中)、[**Resolved**](解決済み) に対応しています。メンテナンステンプレートは、[**Scheduled**](予定)、[**In Progress**](進行中)、[**Completed**](完了) に対応しています。|
   | **[Components](コンポーネント)** | テンプレート使用時に事前選択されるコンポーネント。機能低下テンプレートの場合、各コンポーネントの初期ステータスも設定できます。|

1. [**Save**](保存) をクリックします。

{{< img src="incident_response/status_pages/create_degradation_template.png" alt="タイトル、テンプレート変数を使用したステータスごとのメッセージ、影響を受けるコンポーネントを含む機能低下テンプレートの作成" style="width:100%;" >}}

## テンプレート変数を挿入{#insert-template-variables}

テンプレートメッセージに変数を挿入すると、テンプレートが通知に適用されたときに Datadog がその変数を解決します。変数に応じて、Datadog は値を自動的に入力するか、公開するユーザーに値の入力を求めます。メッセージフィールドの横にある [**Message Variables**](メッセージ変数) パネルには、使用可能な変数が一覧表示されます。

| 変数| 説明|
| ---- | ---- |
| `{{date}}` | Prompts the publisher to select a date and time when the template is applied. |
| `{{components_impacted}}` | 通知で選択されたコンポーネントのリストを自動的に入力します。|

変数を挿入するには、`{{` をメッセージフィールドに入力してリストから変数を選択するか、[**Message Variables**] パネルの変数をクリックしてカーソル位置に挿入します。

## 通知にテンプレートを適用する{#apply-a-template-to-a-notice}

[**Publish Notice**](通知を公開) モーダルで、[**Template**](テンプレート) ドロップダウンからテンプレートを選択すると、通知のタイトル、メッセージ、コンポーネントが事前入力されます。

テンプレートを適用すると通知のフィールドが自動入力されますが、これらは編集可能です。編集内容を破棄して元のテンプレートの内容に戻すには、[**Reset Values**](値をリセット) をクリックします。

{{< img src="incident_response/status_pages/apply_template_to_notice.png" alt="テンプレートが適用され、通知のタイトル、メッセージ、影響を受けるコンポーネントが事前入力された [Publish Notice] モーダル" style="width:60%;" >}}

## 詳細はこちら{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}