---
description: 目的の Agent 構成を一度定義し、Fleet Automation の構成ポリシーを使用してフリートをその構成に準拠させ続けます。
further_reading:
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: /agent/fleet_automation/configure_agents/
  tag: ドキュメント
  text: Agent の構成
- link: /agent/fleet_automation/modify_tags/
  tag: ドキュメント
  text: タグの変更
title: 構成ポリシー
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
構成ポリシーはプレビュー版です。アクセスをリクエストするには、カスタマーサクセスマネージャーまたは <a href="/help/">Datadog Support</a> にお問い合わせください。
{{< /callout >}}

目的の Agent 構成を一度定義し、すべての Agent、またはホスト情報やタグで絞り込んだ一部の Agent に適用します。Fleet Automation はスケジュールに従ってポリシーを再適用し、ポリシーから逸脱した Agent を報告します。

## 構成ポリシーとは{#what-is-a-configuration-policy}

Fleet Automation の {{< ui >}}Configuration{{< /ui >}} タブで変更すると、Fleet Automation はその変更を 1 回限りのデプロイとして適用し、その後ホスト上で行われた変更は修正しません。_構成ポリシー_を使用して目的の構成を定義し、それを維持します。Fleet Automation は、後から適用範囲に加わる Agent を含め、対象の Agent にポリシーを 1 時間ごとに再適用します。

ポリシーは各 Agent の既存のローカル構成に追加されます。ポリシー設定がローカル設定と競合する場合、ポリシー設定が優先されます。

## 前提条件 {#prerequisites}

- [Remote Configuration][6] が、組織と Agent が使用する API キーの両方で有効になっていること。両方ともデフォルトで有効になっています。
- Agent バージョン 7.86.0 以降。Agent をアップグレードするには、[Agent のアップグレード][8]を参照します。
- Linux VM (インストールスクリプトまたは Ansible Datadog Role でインストール)または Windows VM。
- `Agent Configuration Management`権限。

構成ポリシーは Kubernetes 内の Agent をサポートしていません。

## 構成ポリシーの作成 {#create-a-configuration-policy}

1. Fleet Automation で [{{< ui >}}Configuration{{< /ui >}}][1] タブに移動し、{{< ui >}}Configuration Policies{{< /ui >}} セクションの {{< ui >}}Create Policy{{< /ui >}} をクリックします。
1. ポリシー名と、必要に応じて説明を入力します。
1. 構成の適用範囲を対象の Agent に設定します。ホスト情報またはタグで絞り込み、特定のグループを対象にします。適用範囲を追加しない場合、ポリシーは対象となるすべての Agent に適用されます。
1. 1 つ以上の構成タイプを選択します。選択した各タイプによって、ワークフローに独自のステップが追加されます。各タイプのガイダンスについては、以下を参照してください。

    - {{< ui >}}Datadog Products{{< /ui >}}: [Agent の構成][2]
    - {{< ui >}}Agent Integrations{{< /ui >}}: [Agent インテグレーションの構成][3]
    - {{< ui >}}Custom Logs{{< /ui >}}: [カスタムログの構成][4]
    - {{< ui >}}Modify Tags{{< /ui >}}: [タグの変更][5]

1. すべての構成を設定したら、ポリシーを確認します。{{< ui >}}Policy status{{< /ui >}}を選択します:

    - {{< ui >}}Enabled{{< /ui >}}: 一致する Agent に直ちにデプロイし、その後、新たに対象となった Agent や構成がポリシーから逸脱した Agent がないか 1 時間ごとに確認します。{{< ui >}}Save and Enable{{< /ui >}}をクリックします。
    - {{< ui >}}Disabled{{< /ui >}}: デプロイせずにポリシーを保存します。{{< ui >}}Save as Disabled{{< /ui >}}をクリックします。後でポリシーを有効にするには、ポリシー一覧の {{< ui >}}Enable Policy{{< /ui >}} を使用します。

## ポリシーの表示 {#view-policies}

Fleet Automation の [{{< ui >}}Configuration{{< /ui >}}][1] タブで、すべての構成ポリシーを表示します。

{{< img src="agent/fleet_automation/configuration_policies_list.png" alt="5 つのポリシーが表示された Fleet Automation の構成ポリシー一覧。各ポリシーには、ステータス、名前、最終実行時刻、構成内容の概要、および対象の Agent 数と対象を指定するタグを示す適用範囲が表示されます。4 つのポリシーが有効で、1 つが無効になっています。" style="width:100%;" >}}

ポリシーを有効化、無効化、編集、複製、削除するには、ポリシー名の右側にある 3 点メニューをクリックします。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /ja/agent/fleet_automation/configure_agents/
[3]: /ja/agent/fleet_automation/configure_integrations/
[4]: /ja/agent/fleet_automation/configure_logs/
[5]: /ja/agent/fleet_automation/modify_tags/
[6]: /ja/agent/guide/setup_remote_config
[8]: /ja/agent/fleet_automation/upgrade_agents/