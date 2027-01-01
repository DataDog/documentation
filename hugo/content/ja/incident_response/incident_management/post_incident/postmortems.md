---
description: ポストモーテムを作成・管理して、インシデントを記録し、継続的な改善を推進します。
further_reading:
- link: /incident_response/incident_management/setup_and_configuration/templates
  tag: ドキュメント
  text: ポストモーテムテンプレートの設定
- link: /incident_response/incident_management/setup_and_configuration/variables
  tag: ドキュメント
  text: インシデント変数のリファレンス
- link: /incident_response/incident_management/post_incident/follow-ups
  tag: ドキュメント
  text: インシデントのフォローアップタスクの管理
- link: /notebooks/
  tag: ドキュメント
  text: Datadog Notebooks
title: インシデントポストモーテム
---
## 概要 {#overview}

ポストモーテムは、インシデント中に何が起こったのか、なぜ起こったのか、そして再発を防ぐためにどのような措置を講じるべきかを記録する構造化されたドキュメントです。インシデント後にポストモーテムを作成すると、チームは次のことができます: 

- 将来の参照用に根本原因と影響を記録する
- 修復作業に対する説明責任を促進する
- 組織的な知識を構築し、将来のインシデントの発生頻度と深刻度を軽減する

Datadog は、定義したテンプレートを使用して、ポストモーテムにインシデントデータを自動的に入力します。ポストモーテムは、[Datadog Notebooks][1]、[Notion][8]、[Confluence][2]、または [Google Drive][3] に生成できます。Datadog Notebooks として生成されたポストモーテムは、[Post-Incident](インシデント後) タブに直接埋め込まれるため、インシデントの画面を離れずに、ステータスとオーナーを確認、編集、追跡できます。

## 権限 {#permissions}

- ポストモーテムを生成するには、**Incidents Write** 権限が必要です。
- Datadog Notebooks で生成されたポストモーテムを表示するには、**Notebooks Read** 権限が必要です。

<div class="alert alert-danger">プライベートインシデントの場合、Datadog Notebooks で生成されたポストモーテムには、プライベートインシデントへのアクセス権の有無にかかわらず、Notebooks の読み取り権限を持つすべてのユーザーがアクセスできます。機密データを含むインシデントのポストモーテムを生成する際は、この点を考慮してください。</div>

## ポストモーテムの生成 {#generate-a-postmortem}

{{< img src="/incident_response/incident_management/post_incident/postmortems/post_incident_tab_generate_postmortem.png" alt="[Generate Postmortem](ポストモーテムを生成) ボタン、テンプレートのプレビュー、[Follow-Ups](フォローアップ) サイドバーが表示されている [Post-Incident] タブ。" style="width:100%;" >}}

インシデントが解決した後、インシデントの [**Post-Incident**] タブからポストモーテムを生成できます。

ポストモーテムを生成するには、以下の手順に従います。

1. インシデントを開き、[**Post-Incident**] タブに移動します。
1. ポストモーテムテンプレートを選択します。
1. [**Generate Postmortem**] をクリックします。Datadog は、テンプレートで設定された宛先にポストモーテムを作成し、インシデントにリンクします。

### Workflow Automation によるポストモーテムの生成 {#generate-a-postmortem-with-workflow-automation}

[**Generate postmortem**] アクションを使用して、[ワークフロー][5] からポストモーテムを生成することもできます。このアクションは、インシデントとポストモーテムテンプレートを受け取り、生成されたポストモーテムをそのインシデントに添付します。この方法を使用して、インシデントが解決された後など、自動化されたインシデント後のプロセスの一部としてポストモーテムを作成します。

<div class="alert alert-warning">ポストモーテムテンプレートで使用できる AI 生成変数 (例:  <code>{{incident.ai_summary}}</code>は、[<strong>Post-Incident</strong>] タブから生成されたポストモーテムに対してのみ入力されます。[<strong>Generate postmortem</strong>] ワークフローアクションで生成されたポストモーテムでは、これらの変数は空になります。AI 生成コンテンツを含めるには、[<strong>Post-Incident</strong>] タブからポストモーテムを生成します。</div>

ポストモーテムテンプレートで使用可能な変数の全リストについては、[Templates][4] および [Incident variables][6] を参照してください。

## ポストモーテムの表示と編集 {#view-and-edit-a-postmortem}

宛先に応じてポストモーテムを表示・編集します: 

- **Datadog Notebooks**: [**Post-Incident**] タブに埋め込まれています。Datadog を離れずに閲覧・編集できます。カーソルマーカーを使用して、複数のユーザーが同時に編集できます。インラインコメントを追加します。変更内容は、基盤となるノートブックに反映されます。
- **Notion**: Notion で編集します ([**Post-Incident**] タブのリンクをクリックして、Notion ワークスペースを開きます)。
- **Confluence**: Confluence で編集します ([**Post-Incident**] タブのリンクをクリックして、Confluence ワークスペースを開きます)。
- **Google Drive**: Google Docs で編集します ([**Post-Incident**] タブのリンクをクリックして Google Docs を開きます)。

{{< youtube id="AKbC6Uy1EzU" title="Datadog を使用した Notion での AI 活用型インシデントポストモーテムの生成" >}}
<br/>

## タイムスタンプから日付チップへの変換 {#convert-timestamps-to-date-chips}

ポストモーテムでは、`Jul 23, 4:30 pm UTC` のように、時刻がプレーンテキストとして記録されることがよくあります。このテキストを [日付チップ][7] に変換すると、各読者のタイムゾーンに合わせて時刻が表示されます。

ポストモーテム内の時刻は、対応者によって異なるタイムゾーンで記録されることがよくあります。変換することで、それらを統一できます。各時刻にタイムゾーンが記載されていれば、ドラフト作成中に手動で時刻を標準化する必要はありません。

このオプションは、[**Postmortem**](ポストモーテム) タイプのノートブックで使用できます。

ポストモーテム内のタイムスタンプを変換するには: 

1. ポストモーテムノートブックを開きます。
1. 右上のケバブメニューをクリックし、[**Convert timestamps**](タイムスタンプを変換) を選択します。
1. 検出されたタイムスタンプを確認します。各エントリには、元のテキストと変換後の時刻が表示されます。タイムスタンプに明示的なオフセットがない場合、Datadogは変換を実行するユーザーのタイムゾーンで解釈します。年がない場合、Datadogは年を推測します。
1. プレーンテキストのままにするタイムスタンプのチェックボックスをオフにします。
1. [**Convert**](変換) をクリックします。

{{< img src="/incident_response/incident_management/post_incident/postmortems/convert_timestamps.png" alt="[Convert timestamps] ダイアログには、検出されたタイムスタンプがチェックボックス付きで一覧表示され、それぞれの変換後の時刻も表示されます。" style="width:80%;" >}}

**注**: Datadog は、インシデントタイムライン内のイベントへのリンクなど、リンクの一部である日時テキストは変換しません。日付チップをリンクにすることはできません。

## ポストモーテムのステータスとオーナー {#postmortem-status-and-owner}

ポストモーテムには、完了状況を追跡し、責任の所在を明確にするための2つのフィールドがあります。

| フィールド | 説明 | デフォルト |
|---|---|---|
| **[Status](ステータス)** | ポストモーテムの現在の完了状態です。| [Draft](下書き) |
| **[Owner](オーナー)** | ポストモーテムの完了を担当するユーザーです。| ポストモーテムを生成したユーザー |

ポストモーテムのステータス値は以下の通りです。

| ステータス | 説明 |
|---|---|
| **[Draft]** | ポストモーテムは作成中です。|
| **[In Review](レビュー中)** | ポストモーテムはレビューの準備ができています。|
| **[Completed](完了)** | ポストモーテムは完成しています。|

ポストモーテムのオーナーは、Datadog 組織内の任意のユーザーに再割り当てできます。オーナーは、インシデントの対応チームに Incident Commander や Responder と並んで表示されるシステムロールです。

## ポストモーテムテンプレートの設定 {#configure-postmortem-templates}

保存場所やテンプレート変数を含むポストモーテムテンプレートの作成や管理については、[[Templates]][4](テンプレート) を参照してください。

## 既存のポストモーテムの添付 {#attach-an-existing-postmortem}

インシデントのポストモーテムが Datadog 外にすでに存在する場合、またはインシデントが開かれる前に作成された場合は、新しいものを作成せずに [**Post-Incident**](インシデント後) タブから直接リンクできます。リンクするポストモーテムには、Datadog Notebook、Confluence ページ、Google Doc、その他の外部ドキュメントなど、任意の URL を指定できます。

既存のポストモーテムを添付するには、[**Post-Incident**] タブを開き、[**Attach existing post-mortem**](既存のポストモーテムを添付) オプションを使用してリンクを追加します。

## ポストモーテムの削除 {#remove-a-postmortem}

インシデントからポストモーテムを削除するには、[**Post-Incident**] タブを開き、ポストモーテムのエントリを見つけて、削除オプションを選択します。リンクを削除しても、元のドキュメントは削除されません。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/notebooks/
[2]: /ja/integrations/confluence/
[3]: /ja/integrations/google_drive/
[4]: /ja/incident_response/incident_management/setup_and_configuration/templates
[5]: /ja/actions/workflows/
[6]: /ja/incident_response/incident_management/setup_and_configuration/variables/#incident-variables
[7]: /ja/notebooks/#smart-chips
[8]: /ja/integrations/notion/