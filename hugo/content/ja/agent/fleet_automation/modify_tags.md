---
description: Fleet Automation を使用して、Agent のタグをリモートで大規模に追加、削除、置換します。
further_reading:
- link: /getting_started/tagging
  tag: ドキュメント
  text: タグの使用開始
title: タグの変更
---
[Fleet Automation][1] を使用すると、Agent の [タグ][2] をリモートで追加、削除、置換できます。ホストまたはタグで対象の Agent を選択し、タグの変更を指定して、Fleet Automation がフリート全体に変更を適用する前にデプロイをプレビューします。

## 前提条件 {#prerequisites}

- Agent バージョン 7.82 以降。Agent をアップグレードするには、[Agent のアップグレード][4] を参照します。
- Linux VM (インストールスクリプトまたは Ansible Datadog Role でインストール) または Windows VM。
- [Remote Configuration][3] が組織と Agent が使用する API キーの両方で有効になっていること。どちらもデフォルトで有効になっています。

## 複数の Agent のタグの変更 {#modify-tags-across-multiple-agents}

各ホストで Agent の設定を手動で編集せずに、多数の Agent のタグを一度に変更し、フリート全体のタグ付けを修正、標準化します。

デプロイに複数のタグルールがある場合、Fleet Automation はそれらを上から順に適用します。後のルールは、前のルールの結果に対して操作を実行できます。たとえば、{{< ui >}}Replace Tags{{< /ui >}} ルールでは、{{< ui >}}Add Tags{{< /ui >}} が追加したタグや、それより前の {{< ui >}}Replace Tags{{< /ui >}} ルールが変更したタグを変更できます。

1. Fleet Automation で、[{{< ui >}}Configuration{{< /ui >}}][1] タブを開き、{{< ui >}}Modify Tags{{< /ui >}} を選択します。
1. 設定の適用範囲を対象の Agent に限定します。ホスト情報またはタグでフィルタリングして、特定のグループをターゲットにします。
1. 追加、削除、または置換するタグを選択します: 

    - {{< ui >}}Add Tags{{< /ui >}}: `managed_by:fleet` のように、追加するタグを入力します。複数のタグを区切るにはスペースを使用します。
    - {{< ui >}}Remove Tags{{< /ui >}}: 削除するタグを入力します。入力すると、ドロップダウンにタグの候補が表示されます。複数のタグを区切るにはスペースを使用します。
    - {{< ui >}}Replace Tags{{< /ui >}}: {{< ui >}}Old tag{{< /ui >}} フィールドに既存のタグを指定し、置換後の {{< ui >}}New tag{{< /ui >}} を入力します。

      デフォルトでは、古いタグはプレーンテキストとして照合されます。代わりに正規表現を使ってタグを照合するには、{{< ui >}}.*{{< /ui >}} ボタンをクリックします。

      正規表現では、`(...)` または `(?<name>...)` を使用してキャプチャグループを定義し、{{< ui >}}New tag{{< /ui >}} フィールドで `${index}` または `${name}` を使用してそれらを参照します。たとえば、値を保持したまま `team:` タグの名前を `owner:` に変更するには、古いタグに `team:(.*)`、新しいタグに `owner:${1}` を入力します。

    {{< img src="agent/fleet_automation/fa_modify_tags.png" alt="Fleet Automation の [Modify Tags](タグの変更) ステップで、追加するタグと、env:p.* を env:prod に置き換える正規表現ルールを指定した状態。" style="width:100%;" >}}

    <div class="alert alert-tip">To check how your changes affect a specific Agent, preview its configuration diff in the <strong>Configuration Summary</strong> panel.</div>

1. デプロイ計画を確認します。Fleet Automation は影響を受ける各 Agent の設定差分を生成するため、変更内容を正確に確認できます。
1. {{< ui >}}Deploy Configuration{{< /ui >}} をクリックしてデプロイを開始します。[Deployments (デプロイ)][5] ページで進捗状況を追跡します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /ja/getting_started/tagging/
[3]: /ja/agent/guide/setup_remote_config
[4]: /ja/agent/fleet_automation/upgrade_agents/
[5]: https://app.datadoghq.com/fleet/deployments