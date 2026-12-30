---
aliases:
- /ja/bits_ai/bits_ai_dev_agent/automations/
description: スケジュールに従って、または Datadog のシグナルに応答してセッションを実行する Bits Code オートメーションを作成します。
disable_toc: false
further_reading:
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Code
title: オートメーション
---
## 概要 {#overview}
新しい Code Security の検出結果や定期的なスケジュールなどのトリガーが発火したときに、Bits Code が [セッション][1] を開始するオートメーションを作成します。Bits Code は、結果をプルリクエスト、マージリクエスト、または Slack 通知として配信します。これらのセッションは、カスタムプロンプトからオートメーションを作成した場合でも、Datadog が提供するテンプレートから作成した場合でも、[AI Credits][8] を消費します。それらのセッションでのフォローアップのやり取りも、AI Credits を消費します。

{{< img src="bits_ai/dev_agent/automations/list.png" alt="[Automate with Bits](Bits による自動化) というタイトルの下に、[Name](名前)、[Author](作成者)、[Last Run](最終実行) などの列を持つ 4 行のテーブルがあります。" style="width:100%;" >}}

Bits Codeオートメーションを使用すると、次のことができます。

- 各セッションを手動で開始することなく、スケジュールに従ってコード修正を生成する
- 新しい APM Recommendation、不安定なテスト、Code Security の検出結果など、他の Datadog 製品からのシグナルに Bits Code を応答させる
- 生成されたコード変更をプルリクエストまたはマージリクエストに直接ルーティングするか、Slack でチームに通知する

## 前提条件 {#prerequisites}
Bits Code オートメーションをセットアップするには、以下の各条件が満たされている必要があります。
- Datadog で [`Bits Code Write` (`bits_dev_write`) 権限][6] を持っていること。
- Bits Code の [セットアップ][2] が完了していること。
- オートメーションで [Slack 通知を出力](#slack-message-output)する場合は、[Slack インテグレーション][4] をセットアップしていること。

## オートメーションを作成 {#create-an-automation}
[カスタムオートメーションを作成](#create-a-custom-automation)するか、[Datadog が提供するオートメーションテンプレートを使用](#create-an-automation-from-a-template)できます。

{{< img src="bits_ai/dev_agent/automations/custom_prompt_creation_form.png" alt="[Automate with Bits] というタイトルの下に、[Custom Prompt](カスタムプロンプト) や [Every week on](毎週の実行曜日) などのフィールドがあるフォームが表示されます。" style="width:100%;" >}}

デフォルトでは、新しく作成されたオートメーションは{{< ui >}}Active{{< /ui >}}ステータスになり、{{< ui >}}My Automations{{< /ui >}}リストに表示されます。

### カスタムオートメーションを作成{#create-a-custom-automation}
カスタム Bits Code オートメーションを作成するには:
1. Datadog で、{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][3] に移動します。
1. {{< ui >}}New Automation{{< /ui >}}をクリックします。
1. {{< ui >}}Automation name{{< /ui >}}フィールドに、オートメーションのわかりやすい名前を入力します。
1. {{< ui >}}Trigger{{< /ui >}}セクションで、[トリガー](#triggers)を設定します。
1. {{< ui >}}Output{{< /ui >}}セクションで、1つ以上の[出力](#outputs)を設定します。
1. {{< ui >}}Create Automation{{< /ui >}}または{{< ui >}}Create & run now{{< /ui >}}をクリックします。

### テンプレートからオートメーションを作成{#create-an-automation-from-a-template}
Datadog が提供するオートメーションテンプレートは、{{< ui >}}Automation Templates{{< /ui >}} セクションにあります。以下が含まれる場合があります。

- {{< ui >}}Create PRs based on APM Recommendations{{< /ui >}}: 特定のサービスに対する APM Recommendations に基づいて、プルリクエストまたはマージリクエストを生成します。
- {{< ui >}}Fix frequent errors for a repo{{< /ui >}}: [{{< ui >}}Custom Prompt{{< /ui >}}](#custom-prompt-trigger) トリガーを使用して、Bits Code に過去 24 時間のログをスキャンさせ、最も頻繁に発生しているエラーを見つけて、修正を含むプルリクエストまたはマージリクエストを開くよう指示します。

テンプレートタイルをクリックすると、新しいオートメーションフォームに移動します。オートメーションを作成する前に、[出力](#outputs)を設定する必要があります。

## Triggers {#triggers}
トリガーは、オートメーションがいつ実行されるか、および Bits Code が何に対して動作するかを定義します。トリガーは最大3つのコンポーネントで構成されます。

- [製品の検出結果](#product-finding-trigger): Error Tracking の問題など、Datadog 内のシグナル
- [カスタムプロンプト](#custom-prompt-trigger): 選択したリポジトリに対して何を行うかを Bits Code に指示する自由形式の命令
- [スケジュール](#schedule-trigger): 毎日や特定の曜日など、繰り返される時間間隔

{{< ui >}}Add Trigger{{< /ui >}}をクリックしてコンポーネントを追加します。製品の検出結果とスケジュール、カスタムプロンプトとスケジュールを組み合わせたり、製品の検出結果を単独で使用したりできます。

特定の期間（例：`5 runs per Week`）にオートメーションが作成できるBits Codeセッションの数を制限するには、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Set max runs{{< /ui >}}をクリックします。1 回のオートメーションの実行で複数のセッションが生成される場合があります。この設定を使用して、オートメーションが生成するプルリクエスト、マージリクエスト、または Slack 通知の件数を制御します。

### 製品の検出結果トリガー{#product-finding-trigger}
製品の検出結果トリガーは、他の Datadog 製品(Error Tracking や Code Security など)で新しい問題が発生した際に、オートメーションを実行します。製品の検出結果トリガーは単独で使用して新しい検出結果があるたびにオートメーションを実行することも、[スケジュール](#schedule-trigger)と {{< ui >}}New findings within{{< /ui >}} フィールドで指定するルックバックウィンドウを組み合わせて使用することもできます。

<div class="alert alert-info">製品の検出結果トリガーを単独で使用して新しい検出結果に即座に対処するのは一般的ですが、スケジュールやルックバックウィンドウと組み合わせることで、特定の時間帯のみ新しい検出結果を監視できるようになります。例えば、毎週水曜日にデプロイを行う場合、APM Recommendations トリガーを毎週木曜日に実行し、過去 24 時間を対象とするように設定するとよいでしょう。</div>

製品の検出結果トリガーを設定する際、製品ごとに異なる追加フィルターを構成できます。例：
  - {{< ui >}}Flaky Tests{{< /ui >}}は、{{< ui >}}Repository{{< /ui >}}、{{< ui >}}Branch{{< /ui >}}（デフォルトはリポジトリのデフォルトブランチ）、および{{< ui >}}Status{{< /ui >}}によるフィルタリングをサポートしています。
  - {{< ui >}}Code Security (SAST){{< /ui >}}は、{{< ui >}}Repository{{< /ui >}}、{{< ui >}}Severity{{< /ui >}}、{{< ui >}}Rule to remediate{{< /ui >}}によるフィルタリングと、{{< ui >}}Filter out findings identified as false positives by Bits AI{{< /ui >}}するためのトグルをサポートしています。

<div class="alert alert-warning">オートメーションをトリガーする各検出結果には、それぞれ専用のセッションと、関連するプルリクエストまたはマージリクエストが必要です。複数の検出結果を1つのセッションで修正することはできません。</div>

### カスタムプロンプトトリガー {#custom-prompt-trigger}
カスタムプロンプトは、自動化が実行されるたびに、選択したリポジトリに対して何をすべきかをBits Codeに自由形式のテキストで指示します。依存関係の更新やドキュメントの更新など、特定の Datadog シグナルに関連付けられていない定期的なメンテナンス作業には、カスタムプロンプトを使用します。

### スケジュールトリガー {#schedule-trigger}
スケジュールトリガーは、オートメーションがいつ実行されるかを制御します。[製品の検出結果](#product-finding-trigger)または [カスタムプロンプト](#custom-prompt-trigger)と組み合わせて使用できます。スケジュールを設定する際は、以下から選択できます。
  - {{< ui >}}Every…{{< /ui >}}: プリセットの間隔を選択します（例：`Every day at 09:00 am`）。
  - {{< ui >}}Custom Schedule{{< /ui >}}: 特定の曜日と時刻を選択します（例：`Mo, We, Fr at 03:00 pm`）。

## 出力 {#outputs}
出力は、[セッション][1]が完了した後にBits Codeが何を行うかを定義します。オートメーションには、[プルリクエストまたはマージリクエストの作成](#pull-or-merge-request-output)や [Slack 通知の生成](#slack-message-output)など、1 つ以上の出力を設定できます。

### プルリクエストまたはマージリクエストの出力 {#pull-or-merge-request-output}
オートメーションを次のように構成できます。
- {{< ui >}}Create a PR or MR{{< /ui >}}: 提案された変更を含むプルリクエストまたはマージリクエストを作成する
- {{< ui >}}Draft a PR or MR{{< /ui >}}: 提案された変更を含むドラフトのプルリクエストまたはマージリクエストを作成する

Datadog 管理者は、[Bits Code settings][7] の {{< ui >}}Create pull and merge requests as Bits Code{{< /ui >}} 設定で、プルリクエストまたはマージリクエストの作成者を設定できます。この設定が有効な場合、ソースコード管理プロバイダーの Bits Code 連携 ID (例: `datadog[bot]` GitHub App アカウント) が作成者となります。無効な場合、セッション作成者が連携したソースコード管理アカウントが作成者となります。

### Slack メッセージ出力 {#slack-message-output}
[セッション][1] とコードの変更を要約した Slack メッセージを送信するように、オートメーションを設定できます。Slack 出力に加えてプルリクエストまたはマージリクエストの出力を使用する場合、Bits Code は Slack メッセージにプルリクエストまたはマージリクエストへのリンクを含めます。

Slack メッセージ出力を追加すると、Bits Code はデフォルトで、影響を受けるサービス用に [Catalog][5] で設定されたチャンネルにメッセージを送信します。[Catalog] でチャンネルが設定されていない場合に使用する、フォールバック用の Slack チャンネルを設定できます。

## Confluence へのアクセス{#confluence-access}
オートメーションに Confluence ツールを付与すると、Bits Code はセッション中に Confluence ページを操作できるようになります。オートメーションに Confluence ツールを追加し、その設定を開きます。設定には、{{< ui >}}Read/Search all Confluence pages{{< /ui >}}オプションと、書き込みアクセスを制御する{{< ui >}}Edit{{< /ui >}}セクションが含まれています。

Bits Code が Confluence に書き込めるようにするには、Datadog 管理者が [Bits Code settings][7] の {{< ui >}}Integrations{{< /ui >}} セクションで Confluence アカウントを選択する必要があります。このアカウントは、[Confluence integration][9] で Bits AI に対して接続され、有効になっている必要もあります。アカウントが選択されるまで、書き込みのトグルをオンにすることはできません。オートメーションは、ユーザー自身の Confluence ID ではなく、このアカウントの権限を使用して Confluence に書き込みます。

{{< ui >}}Edit{{< /ui >}}セクションで、{{< ui >}}Space{{< /ui >}}フィールドを使用して1つ以上のConfluenceスペース、または{{< ui >}}Any space{{< /ui >}}を選択します。スペースを選択するだけでは、書き込みアクセス権は付与されません。許可する各操作のトグルをオンにします。{{< ui >}}Any space{{< /ui >}}を選択した場合を含め、両方のトグルはデフォルトでオフになっています。
- {{< ui >}}Create pages{{< /ui >}}: 許可されたスペースで、同じスペース内の既存ページの下、または親ページが指定されていない場合はスペースのルートに、新しいページを公開します。
- {{< ui >}}Update pages{{< /ui >}}: 許可されたスペース内の既存のページのタイトルと本文を置き換えます。Bits Code はページの内容全体を読み取ってこの操作を行うため、このトグルをオンにすると、許可されたスペース内のページの内容全体を Bits Code が読み取れるようになります。

ページを更新する際、Bits Code は同じスペース内の別のページの下にページを移動することもできます。新しい親ページが指定されていない場合、そのページは現在の親ページを保持します。Bits Code では、ページを別のスペースや、そのページ自身の下に移動することはできません。Bits Code はページの明示的な制限を編集しないため、ページを移動すると継承される権限が変更される可能性があります。Bits Code では、ページを削除したり、ページの権限を変更したりすることはできません。

ページタイトルの上限は 255 バイト、ページ本文の上限は 256 KiB です。作成および更新操作には、デフォルトで組織ごとに 1 時間あたり 30 操作というレート制限が適用されます。Bits Code がページを読み取った後に他の誰かがそのページを変更した場合、Bits Code の更新は失敗し、その変更を上書きすることはありません。

## オートメーションの管理 {#manage-automations}
[{{< ui >}}Automations{{< /ui >}}][3] の {{< ui >}}My Automations{{< /ui >}} タブで、自分が作成したオートメーションを表示します。組織内の誰かが作成したオートメーションを表示するには、{{< ui >}}All{{< /ui >}} に切り替えます。

どのオートメーションでも一時停止または再開できますが、編集または削除できるのは自分が作成したオートメーションのみです。

## 関連資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_code/#sessions
[2]: /ja/bits_ai/bits_code/setup/
[3]: https://app.datadoghq.com/code/automations
[4]: /ja/integrations/slack/
[5]: /ja/internal_developer_portal/catalog/
[6]: /ja/account_management/rbac/permissions/#bits-ai
[7]: https://app.datadoghq.com/code/settings
[8]: /ja/account_management/billing/ai_credits/
[9]: /ja/integrations/confluence/