---
description: ワークフロー、アプリ、アクションカタログから Slack アクションを実行し、Slack 実行ポリシーを使用してプライベート Slack
  チャンネルへのアクセスを制御します。
disable_toc: false
further_reading:
- link: /integrations/slack/
  tag: ドキュメント
  text: Slack インテグレーション
- link: /integrations/guide/slack-actions/
  tag: ドキュメント
  text: Slack アクション
- link: /actions/execution_policies/
  tag: ドキュメント
  text: 実行ポリシー
- link: /actions/workflows/access_and_auth/
  tag: ドキュメント
  text: ワークフローのアクセスと認証
- link: /actions/connections/
  tag: ドキュメント
  text: 接続
title: アクションで Slack を使用する
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Slack 実行ポリシーは、お客様の <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).このサイトでは、Slack アクションをプライベートチャンネルに対して実行できません。</div>
{{< /site-region >}}

## 概要 {#overview}

Slack アクションを使用すると、メッセージの送信、チャンネル履歴の読み取り、チャンネルの管理などを行うことができます。Slack アクションは、[Workflow Automation][1]、[App Builder][2]、および [Action Catalog][3] で利用できます。

- **パブリックチャンネル**: Slack アクションは追加設定なしで機能します。
- **プライベートチャンネル**: 管理者が **Slack 実行ポリシー**を使用してアクセスを承認します。ポリシーには、対象となるアクション、ワークスペース、チャンネル、および適用されるユーザーが指定されます。

Slack アクションは、プライベートアクションランナーではなく、Datadog クラウドで実行されます。Slack 実行ポリシーは、プライベートアクションと同じ許可/拒否モデルを使用しますが、Agents の代わりに Slack ワークスペースとチャンネルを選択します。ポリシーの構成と評価方法については、[Execution Policies][4] を参照してください。

## 認証 {#authentication}

Slack アクションは [Slack インテグレーションタイル][5] の認証情報を使用するため、個別の接続を作成する必要はありません。

Slack 実行ポリシーは、アクションの認証方法を変更するものではありません。Slack 実行ポリシーは、どのユーザーがどのプライベートチャンネルでどのアクションを実行できるかを制御します。

## 前提条件 {#prerequisites}

- Slack ワークスペースにインストールされた [Slack インテグレーション][5]。
- アクションのターゲットとなる各プライベートチャンネルに招待された Datadog アプリ。チャンネルで`/invite @Datadog`を実行します。詳細については、[通知を受信できる Slack チャンネルの設定][9] を参照してください。
- Slack 実行ポリシーを作成、更新、または削除するには、: **Execution Groups Write** (`execution_groups_write`) 権限が必要です。デフォルトの **Datadog Admin** ロールには、この権限が含まれています。他のユーザーにこの権限を付与するには、[カスタムロール][6] に追加します。

## Slack 実行ポリシーの仕組み {#how-slack-execution-policies-work}

Slack アクションが実行されると、以下の処理が行われます。

1. Datadog は対象のワークスペースとチャンネルを特定し、そのチャンネルの現在の名前を確認します。
2. チャンネルがパブリックの場合、アクションが実行されます。Datadog はポリシーを確認しません。
3. チャンネルがプライベートの場合、Datadog はそのアクション、ワークスペース、およびチャンネル名に対する Slack 実行ポリシーを評価します。ワークフローでは、Datadog はワークフローの [**Run as**][8] ID に対してポリシーを確認します。それ以外の場合は、アクションを実行するユーザーに対してポリシーを確認します。
4. アクションは、ポリシーが許可し、かつどのポリシーも拒否していない場合にのみ実行されます。

評価は次の2つのルールに従います。

- **デフォルトで拒否**: アクションを明示的に許可するポリシーがない場合、そのアクションは拒否されます。
- **許可より拒否を優先**: 一致するポリシーのいずれかがアクションを拒否している場合、他のポリシーが許可していても、そのアクションは拒否されます。

デフォルトポリシーでは、すべてのプライベートチャンネルで一連の古い Slack アクションが許可されています。[デフォルトの Slack 実行ポリシー](#default-slack-execution-policy)を参照してください。

## ポリシー構造{#policy-structure}

Slack 実行ポリシーは、以下のコンポーネントで構成される単一の許可または拒否ルールです。

適用結果
: **[Allow](許可)** または **[Deny](拒否)**。新しいポリシーはデフォルトで **[Allow]** に設定されます。

アクション
: ポリシーが対象とする Slack アクション。特定のアクションを選択するか、**[Select all](すべて選択)** で対象となるすべての Slack アクション (後から追加されたアクションを含む) を選択するか、**[Select all read-only](読み取り専用をすべて選択)** を選択します。チャンネルを対象とする Slack アクションのみがポリシーの対象となります。

ワークスペース
: ポリシーが適用される Slack ワークスペース。1 つ以上のワークスペース、または **[All workspaces](すべてのワークスペース)** を選択します。ワークスペースが指定されていないポリシーは非アクティブです。

チャンネル
: このポリシーが適用されるプライベートチャンネルを、チャンネル名またはパターンで指定します。空のままにすると、選択したワークスペース内のすべてのプライベートチャンネルにポリシーが適用されます。[チャンネル](#channels)を参照してください。

アクセス権
: ポリシーの表示や編集が可能なユーザー、およびポリシーの適用対象となるユーザー。[アクセス権](#access)を参照してください。

{{% collapse-content title="チャンネル" level="h3" id="channels" %}}

Slack 実行ポリシーは、プライベートチャンネルにのみ適用されます。チャンネルセレクターは、アクションの実行時にチャンネルの現在の**名前**と照合されます。チャンネル名が変更された場合、ワークフローが ID でチャンネルを参照していても、ポリシーは新しい名前と照合されます。

- 正確なチャンネル名を入力します (例: `incident-response`)。
- 任意の文字列に一致させるには `*` を使用します (例: `incident-*`)。`*`のみがワイルドカードとして使用できます。その他の文字はすべて、そのまま一致するものとして扱われます。
- 選択したワークスペース内のすべてのプライベートチャンネルに一致させるには、**[Channels](チャンネル)** を空のままにします。

Slack ユーザーとのダイレクトメッセージを対象にするには、そのユーザーの Slack メンバー ID を入力します (例: `U0123ABCDEF`)。

セレクターには以下のルールが適用されます: 

- 一致判定では大文字と小文字が区別されます。Slack のチャンネル名は小文字であるため、小文字のセレクターを使用します。Slack のメンバー ID は大文字です。
- セレクターには、英数字、`_`、`.`、`-`、`*`を含めることができます。先頭に `#` を含めないでください。
- 各セレクターは最大 80 文字までです。1 つのポリシーには最大 100 個のセレクターを設定できます。

{{% /collapse-content %}}

{{% collapse-content title="アクセス権" level="h3" id="access" %}}

Slack 実行ポリシーには、誰がポリシーを表示・管理できるか、また誰にポリシーが適用されるかを制御する **[Access](アクセス権)** 設定があります。**Execution Groups Write** 権限によって、誰がポリシーを管理できるかが決まります。アクセス権によって、各ユーザーがどのポリシーを表示、編集できるか、またどのポリシーの適用対象となるかが決まります。

Slack 実行ポリシーは認証情報を保存しません。アクセス権は認可のみを制御します。

| [Access level](アクセスレベル) | 表示可能 | 編集可能 | ポリシーの適用対象となる |
|---|:---:|:---:|:---:|
| **[Viewer](閲覧者)** | はい | いいえ | いいえ |
| **[Resolver](リゾルバー)** | はい | いいえ | はい |
| **[Editor](編集者)** | はい | はい | はい |

プライベートチャンネルで Slack アクションを実行するには、ユーザーには、そのアクションとチャンネルを対象とする [**Allow**](許可) ポリシーに対して、少なくとも [**Resolver**](リゾルバー) アクセス権が必要です。[**Viewer**](閲覧者) はポリシーを表示できますが、そのポリシーによって権限が付与されたり制限されたりすることはありません。

Slack 実行ポリシーを作成すると、作成者は [Editor] となり、組織内の他の全員には [Viewer] アクセス権が付与されます。アクセス権を変更するまで、ポリシーは作成者のみに適用されます。他のユーザーにも適用するには、[**Edit access**](アクセス権の編集) をクリックし、ユーザー、チーム、または組織に [**Resolver**] または [**Editor**] アクセス権を付与します。

{{% /collapse-content %}}

## Slack 実行ポリシーの作成 {#create-a-slack-execution-policy}

1. [**Actions > Execution Policies**][7] に移動し、[**Create Execution Policy**](実行ポリシーを作成) をクリックします。
2. [**Name**](名前) (例: `read-incident-channels`) を入力するか、自動生成された名前を使用します。
3. [**Effect**](効果) を [**Allow**] または [**Deny**](拒否) に設定します。
4. [**Actions**](アクション) で、**Slack** を [**Integration**](連携) として選択し、含めるアクションを選択します。詳細については、[ポリシー構造](#policy-structure)を参照してください。
5. [**Workspaces**](ワークスペース) で、1 つ以上の Slack ワークスペース、または [**All workspaces**](すべてのワークスペース) を選択します。
6. [**Channels**](チャンネル) で、チャンネル名またはパターン (`incident-*` など) を入力するか、フィールドを空のままにしてすべてのプライベートチャンネルを対象にします。詳細については、[チャンネル](#channels)を参照してください。
7. [**Access**](アクセス権) で [**Edit access**] をクリックし、ポリシーの適用対象となるユーザーまたはチームに [**Resolver**] アクセス権を付与します。詳細については、[アクセス権](#access)を参照してください。
8. [**Create**](作成) をクリックします。

[Execution Policies](実行ポリシー) ページで Slack ポリシーのみを表示するには、[**Integration**] ファセットで **Slack** を選択します。

## プライベートチャンネルでの Slack アクションの実行 {#run-slack-actions-on-private-channels}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Slack 実行ポリシーは、ご利用の <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).このサイトでは、Slack アクションをプライベートチャンネルで実行できません。</div>
{{< /site-region >}}

### Action Catalog から{#from-the-action-catalog}

1. [Action Catalog][3] で、[**Conversations history**](会話履歴) などの対象となる Slack アクションを検索してクリックします。
2. [**Workspace**](ワークスペース) を選択し、[**Channel**](チャンネル) にプライベートチャンネル名または ID を入力します。Slack 実行ポリシーで、そのチャンネルに対するこのアクションの実行が許可されている必要があります。
3. [**Run**](実行) をクリックします。出力は [**Run results**](実行結果) の下に表示されます。

### ワークフロー内{#in-a-workflow}

ワークフローの所有者のみが、ワークフローの実行ポリシーを有効にできます。

1. 所有するワークフローを開きます。
1. 歯車 ([Settings](設定)) アイコンをクリックし、[**Edit permissions**](権限を編集) をクリックします。
1. [**Execution Policies**] で、[**Enable actions to run using Execution Policies**](実行ポリシーを使用したアクションの実行を有効にする) をオンにします。
1. [**Save**](保存) をクリックします。

Slack ステップから実行ポリシーをオンにすることもできます。実行ポリシーがオフの場合、プライベートチャンネルを対象とする Slack ステップには、「**プライベート Slack チャンネルを対象にするには実行ポリシーを有効にしてください**」というメッセージが表示されます。ワークフローの所有者であれば、[**Enable**](有効にする) をクリックします。それ以外の場合は、ワークフローの所有者に連絡してください。

実行ポリシーがオフの場合、ワークフロー内の Slack ステップが操作できるのはパブリックチャンネルだけです。例外として、[デフォルトの Slack 実行ポリシー](#default-slack-execution-policy)の対象となるアクションがあります。

実行ポリシーは、誰がアクションの出力を表示できるかを制御するものではありません。ワークフローの実行を表示できるユーザーは誰でも、その Slack ステップが返すプライベートチャンネルのコンテンツを表示できます。プライベートチャンネルから読み取るワークフローへのアクセスを制限してください。

<div class="alert alert-warning">ワークフローが所有者として実行される場合、その編集者は所有者のポリシーで許可されている任意のプライベートチャンネルで Slack アクションを実行できます。これを制限するには、ワークフローの [<a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a>](実行者) ID を [<strong>Initiator</strong>](開始者) または [<strong>Service Account</strong>](サービスアカウント) に設定します。</div>

## デフォルトの Slack 実行ポリシー {#default-slack-execution-policy}

Slack 実行ポリシーが利用可能になる前は、一部の Slack アクションはプライベートチャンネルにアクセスできました。それらを引き続き利用できるように、組織には **Datadog Default Slack Policy** という名前のデフォルトポリシーが用意されています。このポリシーにより、すべてのワークスペースのすべてのプライベートチャンネルで、以下のアクションが許可されます: 

- [Send message](メッセージを送信)
- [Make a decision](意思決定)
- [Send block kit message](Block Kit メッセージを送信)
- [Prompt user with modal](モーダルでユーザーに入力を求める)
- [Set channel topic](チャンネルトピックを設定)
- [Archive channel](チャンネルをアーカイブ)
- [Add Datadog App to channel](Datadog App をチャンネルに追加)
- [Add reactions](リアクションを追加)
- [Get reactions](リアクションを取得)

組織内の全員がデフォルトポリシーに対して [**Resolver**] アクセス権を持つため、すべてのユーザーに適用されます。これらのアクションは、ワークフローの実行ポリシーがオフの場合でも、ワークフロー、アプリ、Action Catalog でプライベートチャンネルに対して機能します。

これらのアクションをプライベートチャンネルで制限するには、デフォルトポリシーを編集するか、[**Deny**] ポリシーを作成します。[**Execution Groups Write**](実行グループの書き込み) 権限を持つユーザーは、デフォルトポリシーを編集または削除できます。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/workflows/
[2]: /ja/actions/app_builder/
[3]: /ja/actions/actions_catalog/
[4]: /ja/actions/execution_policies/
[5]: /ja/integrations/slack/
[6]: /ja/account_management/rbac/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=slack
[8]: /ja/actions/workflows/access_and_auth/#workflow-identity
[9]: /ja/integrations/slack/#configure-which-slack-channels-can-receive-notifications