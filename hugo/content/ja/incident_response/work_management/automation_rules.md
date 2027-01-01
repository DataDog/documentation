---
aliases:
- /ja/service_management/case_management/automation_rules/
- /ja/incident_response/case_management/automation_rules/
further_reading:
- link: /incident_response/work_management
  tag: ドキュメント
  text: Work Management の詳細
- link: https://www.datadoghq.com/blog/work-management/
  tag: ブログ
  text: Datadog Work Managementで人間とAIエージェントによる作業を一元管理する
title: 作業アイテムの自動化ルール
---
## 概要 {#overview}

作業アイテムの自動化ルールは、特定の条件が満たされたときにアクションを自動的にトリガーすることでインシデント管理ワークフローを効率化し、チームが対応プロセスを標準化できるようにします。

4 つの主要なトリガーに基づいて自動化されたアクションを定義できます: 
- **作業アイテムの作成** - 新しい作業アイテムをオンコールのチームメンバーに自動的に割り当てます
- **ステータスの変更** - 作業アイテムの状態が変化した際にフォローアップアクションをトリガーします
- **属性の変更** - 優先度などの作業アイテムのプロパティが変更された際に即座に対応します
- **作業アイテムの承認** - 作業アイテムが承認または却下された際にワークフローをトリガーします

これらの機能により、手作業を削減しながら対応時間を短縮できます。チームは作業アイテムの管理ではなく問題解決に集中でき、コンプライアンスと可視性を確保するための完全な監査透明性を備えた一貫した作業アイテム処理が可能になります。

## 自動化ルールの設定 {#configuring-automation-rules}

自動化ルールを設定するには: 
1. **[[Work Management > Settings][1]](Work Management > 設定)**に移動します。
1. 自動化ルールを作成するプロジェクトを選択します。
1. [**Automation Rules**](自動化ルール)を選択します。
1. [**Create rule**](ルールを作成)をクリックします。

設定に以下を追加します: 

1. **トリガーの定義** - 自動化ルールを実行するタイミングを選択します: 
    1. 作業アイテムの作成時
    1. 作業アイテムのステータスが変更されたとき
    1. 作業アイテムの属性が追加または削除されたとき
    1. 作業アイテムが承認または却下されたとき
1. **アクションの選択** - ルールが実行されたときに行う動作を選択します: 
    [- **Trigger workflow**](ワークフローをトリガー) - [Workflow Automation][2] を使用して、以下のようなアクションを自動化します: 
        - チームメンバーへの作業アイテムの割り当て
        - コメントの追加
        - 解決済みの作業アイテムのクローズ
    [- **Assign agent**](エージェントを割り当て) - 作業アイテムを [カスタムエージェント][3] や [Bits Code][4] などのエージェントに割り当てます。
    [- **Route to Jira**](Jira にルーティング)、[**Route to ServiceNow**](ServiceNow にルーティング)、または [**Route to Linear**](Linear にルーティング) - 連携テンプレートからサードパーティのチケットを作成します。詳細については、[Notifications and Integrations](通知と連携) ページの [[Third party tickets][5]](サードパーティのチケット) セクションを参照してください。
1. **ルールの有効化と名前付け** - ルールにわかりやすい名前を設定し、有効にするか無効にするかを選択します。


## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/work/settings
[2]: /ja/actions/workflows/
[3]: /ja/incident_response/work_management/ai/custom_agents/
[4]: /ja/bits_ai/bits_code/
[5]: /ja/incident_response/work_management/notifications_integrations/#third-party-tickets