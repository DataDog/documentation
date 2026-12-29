---
description: フォームを作成して入力を収集し、回答を分析し、自動化をトリガーします。
further_reading:
- link: https://www.datadoghq.com/blog/datadog-forms
  tag: ブログ
  text: Datadog Forms を使用して、エンジニアリング組織全体でフィードバックを行動に変える
- link: https://www.datadoghq.com/blog/datadog-forms-sheets-developer-feedback/
  tag: ブログ
  text: Datadog Forms と Sheets を使用して、開発者のフィードバックをオペレーションに関するインサイトに変える
title: フォーム
---
## 概要 {#overview}

Datadog Forms を使用すると、Datadog 内で入力を収集し、回答を分析して、自動化をトリガーできます。フォームとその回答は組織全体で共有できるため、チームでデータを収集、分析できます。

フォームの活用方法の例:
- 定義済みのテンプレートからサービスを構築する。
- Internal Developer Portal (IDP) でエンジニアリングに関するフィードバックを調査する。
- 従業員のフォーム回答から直接、セキュリティ、プラットフォーム、または IT チーム向けのサービスおよび [作業項目][1] を作成する。

## フォームの作成 {#create-a-form}

[[Forms][2]] ページで、[{{< ui >}}New Form{{< /ui >}}] (新規フォーム) をクリックします。[**Build a form with Bits Chat**] (Bits Chat でフォームを作成) ページが開き、プロンプトフィールドが表示されます。

1. 作成するフォームの詳細を入力します。フィールドに順番に表示されるプロンプトの例を使用する場合は、[**Tab**] キーを押します。フィールドの下に示されている推奨プロンプトを使用する場合は、そのプロンプトをクリックします。続けて、プロンプトを送信します。
1. フォームが [Bits Chat][3] を備えたフォームエディターで直接開きます。ここでフォームの内容に変更を加えて改善できます。
1. [{{< ui >}}Publish{{< /ui >}}] (公開) または [{{< ui >}}Publish Changes{{< /ui >}}] (変更を公開) をクリックして、回答者がフォームを利用できるようにします。

さらに Datadog のあらゆる場所で、Bits Chat にフォームの作成を依頼できます。Datadog MCP Server に接続された AI コーディングアシスタントを使用することもできます。[MCP を使用したフォームの作成と管理](#create-and-manage-forms-with-mcp)を参照してください。

別の方法でフォームを開始するには、[**Get started in other ways**] (その他の方法で開始) の下にある、以下のいずれかのオプションを選択します。オプションを選択するとフォームエディターが開き、そこでフォームの名前の指定やコンポーネントの追加または編集を行うことができます。

{{< tabs >}}
{{% tab "ブループリント" %}}
ブループリントは一般的なユースケース向けのスターターフォームであり、質問サンプルが事前に読み込まれています。一部のブループリントには、事前に構成された自動化が組み込まれています。利用可能なブループリントには、Developer Experience Survey、IDP Feedback、Work Management Service Request、Report an Incident、Bug Report、On-Call Escalation、Post-Incident Review などがあります。

1. [{{< ui >}}View Blueprints{{< /ui >}}] (ブループリント) を選択して、利用可能なテンプレートを参照します。
1. ブループリントを選択します。フォームエディターが開き、ブループリントのフィールドと (含まれている場合は) その自動化が表示されます。
1. フォームをさらにカスタマイズするには、[フォームのコンポーネント][4]を参照してください。
1. [{{< ui >}}Publish{{< /ui >}}] または [{{< ui >}}Publish Changes{{< /ui >}}] をクリックして、回答者がフォームを利用できるようにします。


[4]: /ja/actions/forms/components/
{{% /tab %}}

{{% tab "インポート" %}}
PDF または JSON ファイルから既存のフォームをインポートできます。

1. [{{< ui >}}Import a form{{< /ui >}}] (フォームをインポート) を選択します。インポートダイアログが開きます。
1. ソースを選択し、プロンプトに従います。フォームエディターが開き、インポートされたフィールドが表示されます。
1. フォームをさらにカスタマイズするには、[フォームのコンポーネント][4]を参照してください。
1. [{{< ui >}}Publish{{< /ui >}}] または [{{< ui >}}Publish Changes{{< /ui >}}] をクリックして、回答者がフォームを利用できるようにします。


[4]: /ja/actions/forms/components/
{{% /tab %}}

{{% tab "ゼロから開始する" %}}
1. [{{< ui >}}Start from scratch{{< /ui >}}] (ゼロから開始する) を選択します。フォームエディターで空のフォームが開きます。
1. コンポーネントを追加するには、[{{< ui >}}Add Component{{< /ui >}}] (コンポーネントを追加) をクリックするか、[{{< ui >}}Fields{{< /ui >}}] (フィールド) パネルでプラス **+** アイコンをクリックします。すべてのコンポーネントタイプとそのオプションのリストについては、[フォームのコンポーネント][4]を参照してください。
1. [{{< ui >}}Publish{{< /ui >}}] または [{{< ui >}}Publish Changes{{< /ui >}}] をクリックして、回答者がフォームを利用できるようにします。

[4]: /ja/actions/forms/components/
{{% /tab %}}
{{< /tabs >}}

フォームをプレビューまたは共有するには、次のようにします。
1. [{{< ui >}}Preview{{< /ui >}}] (プレビュー) をクリックして、回答者に表示されるフォームを確認します。
1. [{{< ui >}}Share{{< /ui >}}] (共有) をクリックして、フォームのリンクをコピーするか、共有オプションを構成します。

## 開始ページと終了ページのカスタマイズ {#customize-start-and-end-pages}

フォームには、最初の質問の前に表示される開始ページと、回答者がフォームを送信した後に表示される終了ページを含めることができます。両方のページのタイトルとメッセージをカスタマイズします。デフォルトでは、フォームには開始ページは含まれず、終了ページには一般的な完了メッセージが表示されます。

開始ページまたは終了ページを追加またはカスタマイズするには、次のようにします。
1. [[Forms][2]] ページでフォームをクリックし、エディターでフォームを開きます。
1. [{{< ui >}}Pages{{< /ui >}}] (ページ) パネルで、[{{< ui >}}Start Page{{< /ui >}}] (ページを開始) または [{{< ui >}}End Page{{< /ui >}}] (ページを終了) をクリックします。開始ページがない場合は、プラス **+** アイコンをクリックして追加します。
1. タイトルとメッセージを編集します。
1. [{{< ui >}}Publish{{< /ui >}}] または [{{< ui >}}Publish Changes{{< /ui >}}] をクリックして変更を適用します。

## フォーム設定 {#form-settings}

[[Forms][2]] ページでフォームをクリックし、エディターでフォームを開きます。以下の設定にアクセスするため、エディターのヘッダーで、歯車 <i class="icon-cog-2"></i> アイコンをクリックします。

| 設定 | 説明 |
|---------|-------------|
| Accepting Responses (回答の受け入れ) | フォームを有効または無効に設定します。無効にすると、フォームは新しい回答を受け付けません。特定の日にフォームを自動的に終了するために、終了日を設定することもできます。公開済みのフォームでのみ利用可能です。|
| Anonymous Responses (匿名回答) | 有効にすると、回答者のメールアドレスは保存されません。|
| Manage Permissions (権限の管理) | フォームを表示、編集できるユーザーと、送信された回答を表示できるユーザーを構成します。[アクセスの管理](#manage-access)を参照してください。|
| Clone Form (フォームの複製) | フォームのコピーを作成します。|
| Import Form (フォームのインポート) | PDF または JSON ファイルから現在のフォームにフィールドをインポートします。|
| フォームのエクスポート (JSON) | フォームを JSON ファイルとしてダウンロードします。|

回答の管理の詳細については、[フォームの回答][5]を参照してください。

## フォームの共有 {#share-a-form}

フォームの共有を構成するには、次のようにします
1. [[Forms][2]] ページでフォームをクリックします。
1. [{{< ui >}}Share{{< /ui >}}] をクリックします。

利用可能な共有オプションは次のとおりです。

{{% collapse-content title="Share within Datadog (Datadog 内で共有)" level="h3" expanded=false %}}
Datadog オーガニゼーション内のユーザーやチームとフォームを共有します。

個々のユーザーやチームを受信者として追加します。[{{< ui >}}Notify added teammates{{< /ui >}}] (追加したチームメートに通知) を有効にして通知を送信し、必要に応じてカスタムメッセージを追加します。チームには構成済みの Slack チャンネルまたはメールで通知し、個々のユーザーにはメールで通知します。

[{{< ui >}}Add to Dashboard{{< /ui >}}] (ダッシュボードに追加) で、ドロップダウンを使用してフォームを既存のダッシュボードに追加するか、ダッシュボードを作成します。

[Self-Service Actions][6] カタログにフォームを表示するには、[{{< ui >}}Add to IDP Self-Service Actions{{< /ui >}}] (IDP Self-Service Actions に追加) トグルを有効にします。これは、オーガニゼーション内のほかのメンバーがツールを見つけて利用できるように、プラットフォームチームやインフラストラクチャーチームがツールを公開する中央の場所です。
{{% /collapse-content %}}

{{% collapse-content title="外部ユーザーとの共有" level="h3" expanded=false %}}
Datadog オーガニゼーション外のユーザーとフォームを共有します。各共有オプションのアクセス有効期限を構成し、設定や有効期限が異なる複数の共有構成を作成できます。

利用可能なオプションは次のとおりです。

- **Specific individuals (特定の個人)**: メールアドレスで受信者を追加します。たとえば、`alice@example.com` や `bob@example.com` などです。
- **Company domain (会社ドメイン)**: 特定のメールドメイン内のすべてのユーザーと共有します。例: `*@yourcompany.com`。
- **Anyone with a link (リンクを知っている全員)**: メールアドレスの確認後に誰でもフォームにアクセスできるリンクを生成します。
{{% /collapse-content %}}

{{% collapse-content title="Slack で共有する" level="h3" expanded=false %}}
フォームを Slack チャンネルに投稿すると、チームが Slack から直接回答できるようになります。

Slack でフォームを共有するには、次のようにします。
1. Slack チャンネルに Datadog アプリを招待します。セットアップの手順については、[Slack インテグレーション][7]を参照してください。
1. チャンネルで `/dd` を実行し、[{{< ui >}}Share a Form{{< /ui >}}] (フォームを共有) を選択します。
1. 名前でフォームを検索し、選択します。
1. [{{< ui >}}Send to Channel{{< /ui >}}] (チャンネルに送信) をクリックします。

Datadog アプリが含まれるチャンネルに、`https://app.datadoghq.com/forms/<FORM_ID>` のようなフォームリンクを貼り付けることもできます。Datadog はリンクを展開してフォームカードを表示します。

Datadog は、フォームのタイトルと説明を含むカードを投稿します。回答者は [{{< ui >}}Fill Out{{< /ui >}}] (入力) をクリックして Slack モーダルでフォームに入力するか、[{{< ui >}}Open in Datadog{{< /ui >}}] (Datadog で開く) をクリックしてブラウザでフォームに入力します。

{{< img src="/actions/forms/slack_form_link.png" alt="Slack で展開されたフォームリンク。フォームのタイトル、回答タイプ、[Fill Out] (入力) ボタン、[Open in Datadog] (Datadog で開く) ボタンが表示されています。" style="width:90%;" >}}

**注**: フォームの共有はダイレクトメッセージではサポートされていません。

#### Datadog で入力する必要があるフォーム {#forms-that-must-be-completed-in-datadog}

すべてのフィールドを Slack モーダルで表示できるわけではありません。以下は Slack では利用できません。

- ランキングコンポーネント
- [動的オプション][8]を使用するドロップダウン
- [条件付きフィールド][9]
- 選択項目数の制限 (最小または最大) があるチェックボックスコンポーネント

影響を受けるのが任意フィールドのみの場合でも、Slack でフォームに入力できますが、Datadog に [`Some fields aren't available in Slack and won't appear in the fill-out modal.`] (一部のフィールドは Slack では使用できず、入力モーダルに表示されません) という警告が示されます。これらのフィールドはモーダルには表示されません。

**必須**フィールドが影響を受ける場合、またはフォームが大きすぎて Slack モーダルに収まらない場合、そのフォームは Slack では入力できません。Datadog から [{{< ui >}}Share Anyway{{< /ui >}}] (共有を続行) することを確認するよう要求され、[{{< ui >}}Open in Datadog{{< /ui >}}] (Datadog で開く) のみが表示されるカードを投稿します。

回答の受け付けを終了したフォームは共有できません。
{{% /collapse-content %}}

外部共有を一時停止または削除するには、[{{< ui >}}Share{{< /ui >}}] をクリックし、次に [{{< ui >}}Edit{{< /ui >}}] (編集) をクリックして、[{{< ui >}}Pause Sharing{{< /ui >}}] (共有を一時停止) または [{{< ui >}}Delete Sharing{{< /ui >}}] (共有を削除) を選択します。

共有リンクのフィールドにデータを事前に入力して、回答者が入力を開始するときにあらかじめ回答が入力された状態にするには、[フォームフィールドの事前入力][10]を参照してください。

## ダッシュボードへのフォームの追加{#add-a-form-to-a-dashboard}

フォームエディターからダッシュボードにフォームを追加するには、次のようにします。
1. [[Forms][2]] ページでフォームをクリックし、エディターでフォームを開きます。
1. [{{< ui >}}Share{{< /ui >}}] ドロップダウンをクリックし、[{{< ui >}}Share within Datadog{{< /ui >}}] (Datadog と共有) を選択します。
1. [{{< ui >}}Add to Dashboard{{< /ui >}}] (ダッシュボードに追加) で、既存のダッシュボードを選択するか、新規に作成してから [{{< ui >}}Add{{< /ui >}}] (追加) をクリックします。

ダッシュボードで直接フォームをダッシュボードに追加することもできます。
1. [ダッシュボード][11]に移動します。
1. [**Add Widgets**] (ウィジェットを追加) をクリックしてサイドパネルを開きます。
1. [**Apps**] (アプリ) タブをクリックします。
1. [**Form Widget**] (フォームウィジェット) を選択します。
1. フォームを選択して [{{< ui >}}Save{{< /ui >}}] (保存) をクリックします。

## 自動化の追加{#add-automation}

フォームの作成後に、フォームの送信時に自動的にトリガーされる[アクション][12]または[ワークフローブループリント][13]を追加できます。
1. [[Forms][2]] ページでフォームをクリックします。
1. フォームの上部にある [{{< ui >}}Automation{{< /ui >}}] (自動化) を選択します。
1. アクションまたはブループリントを選択します。
1. アクションまたはブループリントがワークフローキャンバスで開き、[編集][14]できます。
1. [{{< ui >}}Create{{< /ui >}}] (作成) をクリックします。

**注**: フォームによってトリガーされる自動化は、[Workflow Automation][15] の下に表示されます。

## MCP を使用したフォームの作成と管理{#create-and-manage-forms-with-mcp}

外部 AI エージェントを [Datadog MCP Server][16] に接続して、フォームとその回答を作成、更新、公開、および読み取ります。[MCP Server に接続][17]する際に、`forms` ツールセット (または `all`) を有効にします。Datadog のどこからでも [Bits Chat][18] にフォームの作成を依頼することもできます。利用可能なツールのリストについては、Datadog MCP Server ツールリファレンスの [Forms][19] を参照してください。

## アクセスの管理{#manage-access}

デフォルトでは、フォームにアクセスできるのはそのフォームの作成者のみです。フォームの権限を変更するには、次のようにします。
1. [[Forms][2]] ページでフォームをクリックし、エディターでフォームを開きます。
1. エディターヘッダーで歯車 <i class="icon-cog-2"></i> アイコンをクリックします。
1. [{{< ui >}}Manage Permissions{{< /ui >}}] (権限の管理) をクリックします。モーダルが開き、2 つのセクションが表示されます。
   - **Form Access (フォームアクセス)**: フォームを表示および編集できるユーザーを制御します。
   - **Response Access (回答アクセス)**: 送信された回答を表示できるユーザーを制御します。このセクションは、フォームが最初の送信を受け取った後にのみ利用可能になります。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/work_management/
[2]: https://app.datadoghq.com/forms
[3]: /ja/bits_ai/bits_chat/
[4]: /ja/actions/forms/components/
[5]: /ja/actions/forms/responses/
[6]: /ja/internal_developer_portal/self_service_actions/
[7]: /ja/integrations/slack/
[8]: /ja/actions/forms/components/#dynamic-dropdown-options
[9]: /ja/actions/forms/components/#conditional-fields
[10]: /ja/actions/forms/guide/prefill/
[11]: /ja/dashboards/
[12]: https://app.datadoghq.com/actions/action-catalog/
[13]: https://app.datadoghq.com/workflow/blueprints
[14]: /ja/actions/workflows/build/#build-a-workflow-with-the-workflow-builder
[15]: https://app.datadoghq.com/workflow
[16]: /ja/mcp_server/
[17]: /ja/mcp_server/setup/#toolsets
[18]: /ja/bits_ai/bits_chat/
[19]: /ja/mcp_server/tools/#forms