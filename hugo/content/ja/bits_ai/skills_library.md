---
description: Bits AI や外部の AI エージェントに、組織固有のドメイン知識や指示を提供する再利用可能なスキルを作成します。
further_reading:
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: /actions/agents/
  tag: ドキュメント
  text: Bits Agent Builder
- link: /mcp_server/
  tag: ドキュメント
  text: Datadog MCP Server
title: Skills Library
---
## 概要 {#overview}

Skills Library を使用して、AI エージェント向けの再利用可能なドメイン知識と指示を定義します。スキルを使用すると、プロンプトごとに同じ情報を繰り返す必要がなくなり、エージェントにタスク固有のコンテキストを与えることができます。

例えば、組織のインシデント対応プロセス、サービスオーナーシップの慣習、または調査の要約に関する要件を記述するスキルを作成します。

スキルは、[Bits Chat][1]、[Bits Agent Builder][2]、Slack 用 Datadog アプリ、および [Datadog MCP Server][3] を通じて接続する Claude Code、Codex、Cursor などの外部エージェントと連携します。

## スキルの作成 {#create-a-skill}

Skills Library で直接スキルを作成するか、Bits Chat に作成を依頼します。

### Skills Library でのスキルの作成 {#create-a-skill-in-the-skills-library}

1. Datadog で [{{< ui >}}Skills Library{{< /ui >}}][4] を開きます。
2. スキルを作成するか、既存の `SKILL.md` ファイルをインポートします。
3. 名前とスキル ID を入力します。スキル ID は、そのスキルを呼び出すためのスラッシュコマンドです。例えば、ID が `my-skill` のスキルは `/my-skill` で呼び出されます。スキルを作成した後にスキル ID を変更することはできません。
4. エージェントが従うべきドメイン知識と指示を追加します。
5. スキルの公開範囲を選択します。
    [- **Private**](プライベート): スキルを非公開にします。
    [- **Shared**](共有): Datadog 組織内の全員とスキルを共有します。
6. スキルを保存します。

焦点を絞った指示を使用し、スキルにわかりやすい名前を付けます。明確な名前を付けることで、スキルが見つけやすくなり、スラッシュコマンドで呼び出しやすくなります。

### Bits Chat でのスキルの作成 {#create-a-skill-with-bits-chat}

Bits Chat にスキルの作成を依頼します。

```text
Create a new Skills Library skill
```

既存の Bits Chat の会話の内容からスキルを作成するには、次のように入力します。

```text
Turn this conversation into a skill
```

Slack のスレッドからスキルを作成することもできます。スレッド内で次のように入力します。

```text
@Datadog turn this conversation into a skill
```

## スキルの編集 {#edit-a-skill}

共有スキルおよび作成したプライベートスキルを編集できます。編集には MCP Write 権限が必要です。詳細については、[権限](#permissions)セクションを参照します。

1. Datadog で [{{< ui >}}Skills Library{{< /ui >}}][4] を開きます。
2. スキルを選択し、詳細ページを開きます。
3. スキルの名前、説明、タグ、または指示を更新します。
4. {{< ui >}}Save Changes{{< /ui >}}をクリックします。

スキルの作成者は、詳細ページで公開範囲を [**Private**] と [**Shared**] の間で切り替えることもできます。

スキルへの参照やスラッシュコマンドが引き続き機能するよう、スキル ID は作成後に変更できません。別の ID を使用するには、[スキルを複製](#clone-a-skill)するか、新しく作成します。

Bits Chat は、作成したプライベートスキルを更新できます。共有スキルを編集するには、Skills Library を使用します。

## スキルの複製{#clone-a-skill}

スキルを複製して、そのプライベートコピーを作成します。たとえば、スキルを複製して別のスキル ID を割り当てたり、元のスキルを変更せずに共有スキルをカスタマイズしたりできます。

1. Datadog で [{{< ui >}}Skills Library{{< /ui >}}][4] を開きます。
2. スキルを選択し、詳細ページを開きます。
3. 歯車アイコンをクリックし、{{< ui >}}Clone{{< /ui >}}を選択します。
4. コピーの名前とスキル ID を入力します。デフォルトでは、コピーの名前には元の名前の末尾に `(copy)` を追加したもの、スキル ID には元のスキル ID の末尾に `-copy` を追加したものが使用されます。
5. {{< ui >}}Clone{{< /ui >}}をクリックします。

コピーは、作成したプライベートスキルとして開かれます。組織と共有するには、公開範囲を [**Shared**] に変更します。

## 権限{#permissions}

Skills Library を使用するには、ロールに以下の権限が必要です。

| アクション| 必要な権限|
|--------|----------------------|
| スキルの表示| **MCP Read** |
| スキルの作成、編集、複製、削除| **MCP Read**および**MCP Write** |
| [**Enable for you** | **] の変更MCP Read** |
| [**Enable for your organization** | **] の変更MCP Read** および **Bits Settings Org Write** または **Org Management** | のいずれか

{{< ui >}}Datadog Standard Role{{< /ui >}} を持つユーザーには、デフォルトで **MCP Read** および **MCP Write** が付与されており、これには [**Enable for you**] を変更する権限が含まれます。{{< ui >}}Datadog Admin Role{{< /ui >}} を持つユーザーは、[**Enable for your organization**] も変更できます。カスタムロールの場合は、[ロールを更新][5] して必要な権限を追加します。

スキルの公開範囲によって、誰がそのスキルにアクセスできるかも制御されます。

[- **Private**] スキルは、作成者のみが閲覧できます。作成者のみが、それらを編集または削除できます。
[- **Shared**] スキルは、組織内の全員が閲覧できます。必要な権限を持つユーザーであれば誰でも、それらを編集または削除できます。
- スキルの作成者のみが、その公開範囲を変更できます。

## スキル設定の構成 {#configure-skill-settings}

[{{< ui >}}Skills Library{{< /ui >}}][4] を開き、スキルを選択します。可用性設定を使用して、どの製品からそのスキルを検出できるかを制御します。

| 設定 | 製品 |
|---------|----------|
[| **Enable for you** | ] Bits Chat、Slack 用 Datadog アプリ、および Datadog MCP Server を通じて接続する外部エージェントで、そのスキルを自分自身が利用できるようにします。作成したスキルは、デフォルトで自分用に有効化されます。その他のスキルは、有効化するまで無効になっています。|
[| **Enable for your organization** | ] 共有スキルを、Bits AI SRE の調査、Bits Code、およびサービスアカウントを使用して Datadog に認証する外部エージェントで利用できるようにします。共有スキルは、デフォルトでは組織に対して無効になっています。|

個人設定と組織設定は独立しています。一方の設定を変更しても、もう一方の設定は変更されません。プライベートスキルには、[**Enable for you**] の設定のみがあります。

## Bits Chat でのスキルの使用 {#use-a-skill-in-bits-chat}

スキルを Bits Chat で使用できるようにするには、次の操作を行います。

1. [{{< ui >}}Skills Library{{< /ui >}}][4] を開き、スキルを選択します。
2. {{< ui >}}Enable for you{{< /ui >}}をオンにします。

スキルを有効にすると、そのスキルがリクエストに関連する場合、Bits Chat は自動的にそれを使用します。

会話でスラッシュコマンドを入力して、スキルを明示的に呼び出します。

```text
/my-skill
```

スキルを呼び出した後、同じメッセージ内に詳細なコンテキストを含めたり、会話を続けたりすることができます。

## Bits Agent Builder でスキルを使用する{#use-a-skill-in-bits-agent-builder}

エージェントの設定で、エージェントに必要な各スキルを選択します。エージェントは選択されたスキルを自動的に読み込みます。

エージェントの設定でスキルを選択すると、[**Enable for you**](自分用に有効化) の設定に関係なく、そのスキルをエージェントで使用できます。

会話中にスキルを明示的に呼び出すには、そのスラッシュコマンドを入力します: 

```text
/my-skill
```

エージェントの作成とテストの詳細については、[Bits Agent Builder][2] を参照してください。

## Slack でスキルを使用する{#use-a-skill-in-slack}

Slack でスキルを呼び出す前に、スキルの詳細ページで [**Enable for you**] をオンにします。

Datadog の Slack アプリを接続した後、`@Datadog` をメンションし、スキルのスラッシュコマンドを追加します: 

```text
@Datadog /my-skill
```

コマンドの後に、タスク固有の詳細を追加します。

## 外部エージェントでスキルを使用する {#use-skills-with-an-external-agent}

Datadog MCP Server に接続する外部 AI エージェントは、Skills Library からスキルを検出して読み込むことができます。

Datadog MCP Server は、以下のツールを提供します。

- `list_datadog_skills()`: エージェントが利用可能なスキルを一覧表示します。
- `load_datadog_skill()`: 選択したスキルをエージェントのコンテキストに読み込みます。

一般的な外部エージェントのワークフローは以下の通りです。

1. エージェントを Datadog MCP Server に接続します。
2. `list_datadog_skills()` または MCP Resources を使用して、利用可能なスキルを検出します。
3. `load_datadog_skill()`を使用して、タスクに必要なスキルを読み込みます。
4. 読み込まれた指示と知識を使用して、タスクを完了するようエージェントに依頼します。

接続手順については、[Datadog MCP Server][3] のドキュメントを参照してください。

## 利用できる環境 {#availability}

Skills Library は、Bits Chat、Bits Agent Builder、Slack、および Datadog MCP Server を通じて接続する外部エージェントで利用できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/
[2]: /ja/actions/agents/
[3]: /ja/mcp_server/
[4]: https://app.datadoghq.com/actions/skills
[5]: /ja/account_management/rbac/?tab=datadogapplication#update-a-role