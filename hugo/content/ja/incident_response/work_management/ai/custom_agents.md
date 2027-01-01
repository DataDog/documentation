---
aliases:
- /ja/incident_response/case_management/ai/custom_agents/
description: Bits Agent Builder で構築されたカスタムエージェントを使用して、Datadog の Work Management ワークフローを自動化する方法を学びます。
further_reading:
- link: /actions/agents/
  tag: ドキュメント
  text: Bits Agent Builder
- link: /actions/actions_catalog/
  tag: ドキュメント
  text: Action Catalog
title: AI Agents
---
{{< site-region region="gov" >}}
<div class="alert alert-danger">Work Management の AI 機能は、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/claude-agents-in-work-management/" btn_hidden="false" header="Claude と Work Management の統合プレビューへの参加">}} 作業項目を Claude が管理するエージェントに割り当てます。フォームに記入して、アクセスをリクエストします。{{< /callout >}}

## 概要 {#overview}

Work Management は [Bits Agent Builder][1] と統合されており、手動による作業項目の作成、トリアージ、解決から自動化へと移行できます。作業項目をカスタムエージェントに割り当てて、さまざまなワークフローをサポートします。

## カスタム Datadog エージェントの作成 {#create-custom-datadog-agents}

[Bits Agent Builder][1] を使用して、作業項目のトリアージと解決が可能なカスタムエージェントを作成します。エージェントは、[Action Catalog][2] にあるあらゆるアクション(作業項目の作成、更新、解決など)を実行できます。Work Management で使用するために構築できるエージェントの例を次に示します。

- **課題トリアージャー**: 受信した作業項目に構造とコンテキストを追加し、担当者が手動で準備することなく対応できるようにします。
- **セキュリティシグナルアグリゲーター**: 関連するセキュリティシグナルを 1 つの統合された調査作業項目にまとめ、分析のサイロ化を防ぎます。
- **機能実装者**: 機能リクエストの仕様書からドラフト PR(プルリクエスト)を作成し、改善をより迅速にリリースできるようにします。
- **IT アクセスリクエスト自動化ツール**: 作業項目の詳細を確認し、不足している情報を提出者に求め、必要な承認を管理者に自動的にリクエストします。
- **サポートの初動対応担当者**: サポートチケットへの初回返信案を作成し、調査プロセスを開始することで、平均解決時間 (MTTR) の短縮を支援します。

## Work Management でのカスタムエージェントの使用 {#using-custom-agents-in-work-management}

作業項目の [**Agent Assignee**](エージェント担当者) フィールドを使用して、Bits Agent Builder のエージェントを作業項目に手動または自動で割り当てます。

### 手動割り当て{#manual-assignment}

作業項目で、[**Agent Assignee**] フィールドのドロップダウンからエージェントを選択します。

### 自動割り当て{#automated-assignment}

[作業項目の自動化ルール][3] を使用して、作業項目をエージェントに自動的に割り当てます: 

1. **[Work Management > Settings][4]**(Work Management > 設定) に移動します。
1. 自動化ルールを作成するプロジェクトを選択します。
1. [**Automation Rules**](自動化ルール) を選択します。
1. [**New Rule**](新しいルール) をクリックします。
1. ルールを実行するトリガーを定義します。
1. [**Assign Agent**](エージェントの割り当て) を選択し、一致する作業項目を割り当てるカスタムエージェントを選択します。
1. ルールを有効にして名前を付けます。

**注**: エージェントは、そのエージェントを作業項目に割り当てたユーザーの権限を使用して実行されます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/agents/
[2]: /ja/actions/actions_catalog/
[3]: /ja/incident_response/work_management/automation_rules/
[4]: https://app.datadoghq.com/work/settings