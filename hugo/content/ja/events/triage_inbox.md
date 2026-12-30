---
aliases:
- /ja/service_management/events/triage_inbox/
further_reading:
- link: /events/ingest/
  tag: doc
  text: Datadog にイベントを送信する
- link: /events/correlation/
  tag: doc
  text: イベントの相関について詳しく学ぶ
- link: https://www.datadoghq.com/blog/datadog-event-management/
  tag: ブログ
  text: AIOps (Artificial Intelligence for IT Operations) を活用した Event Management によるアラートの集約、相関付け、対応の迅速化
site_support_id: correlation
title: Event Management Triage Inbox
---
## 概要 {#overview}

Datadog Event Management の [Triage Inbox][4] は、あらゆるソースからの関連イベントを対応可能な作業項目にまとめることで、インシデント対応を簡素化します。この一元化されたビューによりノイズが削減され、チームがより効果的にトリアージ、調査、共同作業を行えるようになります。カスタマイズ可能な保存済みビューを使用すると、優先度の高い作業項目に集中し、関連付けられたアラート、関連する変更、テレメトリをすべて 1 か所で確認できます。

## 作業項目のトリアージと調査 {#triaging-and-investigating-work-items}

作業項目のトリアージと調査は、受信した作業項目を並べ替え、フィルタリング、管理できる Triage Inbox から始まります。Datadog の内外を問わずチームメンバーと協力し、対応を調整します。そこから、必要に応じて作業項目の優先順位付け、割り当て、調査、エスカレーションを行い、迅速な解決を促進できます。

{{< img src="/events/triage_inbox/event_mgmt_inbox.mp4" alt="Event Management Inbox の優先度による並べ替え、ステータスと優先度の変更機能を強調表示" video=true >}}

## はじめに {#getting-started}

1. [{{< ui >}}Event Management{{< /ui >}} > {{< ui >}}Triage Inbox{{< /ui >}}][4] に移動します。
2. 左側のパネルからプロジェクトを選択し、{{< ui >}}Open{{< /ui >}}、{{< ui >}}In Progress{{< /ui >}}、{{< ui >}}Closed{{< /ui >}}、{{< ui >}}Archived{{< /ui >}}などのすぐに使えるステータスビューを表示します。
3. 表示設定アイコンを使用して、{{< ui >}}split view{{< /ui >}} (作業項目の詳細な調査用) または {{< ui >}}table view{{< /ui >}} (作業項目の一括レビューと列の設定用) を選択します。{{< ui >}}Sort By{{< /ui >}} ドロップダウンでインボックスの並び順をカスタマイズし、{{< ui >}}Priority{{< /ui >}}、{{< ui >}}Created at{{< /ui >}}、{{< ui >}}Last Updated{{< /ui >}} から選択します。{{< ui >}}Save{{< /ui >}} をクリックして、カスタマイズしたインボックスを後で再利用します。
5. トリアージ中に、作業項目カード上で直接、ステータス、優先度、および割り当てを更新します。
6. 左側の作業項目プロジェクトパネルと Datadog ナビゲーションバーを折りたたんで、画面スペースを最大化します。
7. 作業項目カードの **アラート**の件数にカーソルを合わせ、相関付けられたアラートをプレビューします。

## 次のステップ {#next-steps}

作業項目のトリアージと調査の方法を学んだら、これらのツールを使用してチームと [連携](#collaborate-and-integrate) し、根本原因に対して [アクションを実行](#take-action) し、対応を効率化します。

## 連携と統合 {#collaborate-and-integrate}

右側の分割ビューサイドパネルでは、以下の操作を実行できます。

- {{< ui >}}Tag and comment{{< /ui >}}: ユーザーをタグ付けしたりメモを追加したりして、作業項目のタイムラインでチームメイトと連携します。
- {{< ui >}}Send notifications{{< /ui >}}: Slack、Microsoft Teams、メール、またはウェブフックを使用して関係者に通知します。
- {{< ui >}}Escalate issues{{< /ui >}}: [Incident Management][1]、[On-Call][2]、[Workflow Automation][3]、またはサードパーティツールを使用して、インシデントをトリガーするか、オンコールの担当者を呼び出します。
- {{< ui >}}Sync with external tools{{< /ui >}}: Jira と ServiceNow のレコードを同期させ、外部の関係者が常に最新情報を把握できるようにします。

   {{< img src="/events/triage_inbox/event_mgmt_inbox_right_hand_panel.png" alt="Event Management Inbox の右側パネルで、[Escalate](エスカレーション) ドロップダウンを強調表示" style="width:100%;" >}}

## アクションを実行 {#take-action}

- {{< ui >}}Mark root cause{{< /ui >}}: 不具合のある変更など、関連するイベントを特定し、根本原因としてマークします。
- {{< ui >}}Run workflows{{< /ui >}}: 修復ランブックを手動で実行するか、[Work Item Automation Rules][5] を使用して条件付きでトリガーします。
- {{< ui >}}Merge work items{{< /ui >}}: 関連する作業項目を統合して、調査を効率化します。
- {{< ui >}}Split work items{{< /ui >}}: 個別の調査が必要なアラートを分離します。

**注**: 作業項目内のすべてのアラートが解決されると、システムは自動的にその作業項目をクローズします。作業項目を手動で解決済みとしてマークすることもできます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/incident_management/
[2]: /ja/incident_response/on-call/
[3]: /ja/actions/workflows/
[4]: https://app.datadoghq.com/event/correlation
[5]: /ja/incident_response/work_management/automation_rules/