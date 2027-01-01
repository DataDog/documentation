---
aliases:
- /ja/service_management/app_builder/embedded_apps
description: 公開されたアプリをダッシュボードに埋め込み、テンプレート変数や時間枠と同期させることで、動的でコンテキストに応じたアクションを実行できます。
disable_toc: false
further_reading:
- link: https://app.datadoghq.com/actions/action-catalog/
  tag: App
  text: Action Catalog
title: App Builder アプリの埋め込み
---
Datadog App Builder アプリをダッシュボードに埋め込むと、リソースに対して直接アクションを実行でき、関連するすべてのデータとコンテキストをすぐに利用できます。アプリをダッシュボードの時間枠やテンプレート変数とリンクさせることで、アプリのアクションのスコープを動的に設定でき、環境内で必要なスコープのアクションを実行できるようになります。

<div class="alert alert-info">このページでは、Datadog のローコードのドラッグアンドドロップエディターで構築する App Builder アプリの埋め込みについて説明します。React と TypeScript を使用してローカルでコードとして記述する <a href="/actions/datadog_apps/">Datadog Apps</a> で構築されたアプリを埋め込む方法については、<a href="/actions/datadog_apps/embed_apps/">アプリの埋め込み</a>を参照してください。</div>

## ダッシュボードにアプリを追加する {#add-apps-to-your-dashboard}

以前に公開したアプリをダッシュボードに追加するには、以下の手順を実行します。

1. アプリを追加するダッシュボードを開きます。
1. {{< ui >}}Add Widgets{{< /ui >}}をクリックして、ウィジェットトレイを開きます。
1. {{< ui >}}Apps{{< /ui >}}タブを選択し、{{< ui >}}App{{< /ui >}}ウィジェットをダッシュボードにドラッグします。
1. [App Editor](アプリエディター) モーダルでアプリを選択し、タイトルを入力します。

{{< ui >}}Apps{{< /ui >}} タブには、[**Created by Datadog**](Datadog が作成) セクションもあり、AWS や Azure のリソース管理、PagerDuty や LaunchDarkly の構成など、一般的なタスクにすぐに使えるアプリが用意されています。これらのアプリのいずれかをダッシュボードにドラッグすると、自分で構築することなく、すぐに使えるアプリを追加できます。

## アプリとダッシュボードのテンプレート変数および時間枠の同期 {#sync-your-app-with-dashboard-template-and-time-frame-variables}

クエリやアプリ要素内でテンプレート式をサポートしている場所であればどこでも、アプリをテンプレート変数にリンクできます。また、アプリをダッシュボードで選択されている時間枠にリンクすることもできます。

ダッシュボードでテンプレート変数や時間枠の値を変更すると、リンクされたアプリ要素が自動的に更新されます。例えば、テンプレート変数のドロップダウンを使用するか、グラフから直接 `instance_id` の値を選択すると、`instance_id` の値がアプリのフィルターに追加されます。これにより、その特定のインスタンスに対してアクションを実行できます: 

{{< img src="actions/app_builder/embedded_apps/template_variables.mp4" alt="グラフからテンプレート変数の値を選択する" video="true">}}


### テンプレート変数の例 {#template-variable-examples}

利用可能なすべてのテンプレート変数を選択コンポーネントの選択肢に設定するには、選択コンポーネントの {{< ui >}}Options{{< /ui >}} フィールドに次のテンプレート式を追加します。

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.map(tvar => tvar.name )}
{{< /code-block >}}

特定のテンプレート変数の利用可能なすべての値を一覧表示するには、次のテンプレート式を使用します。

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.availableValues}
{{< /code-block >}}

選択コンポーネントを使用する際に利用可能なすべての値を一覧表示するには、次のテンプレート式を使用します。

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.availableValues.map(availableValue => {return {label: availableValue, value:availableValue}})}
{{< /code-block >}}

テンプレート変数の選択された値を取得するには、次のテンプレート式を使用します。

- 単一選択のテンプレート変数の場合: 
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.value}
{{< /code-block >}}
- 複数選択のテンプレート変数の場合: 
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.values}
{{< /code-block >}}

### 時間枠の例 {#time-frame-examples}

時間枠の開始値を取得するには、次のテンプレート式を使用します。

- 数値のタイムスタンプの場合: 
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.timeframe?.start}
{{< /code-block >}}
- 書式を設定した日時の場合: 
   {{< code-block lang="json" disable_copy="false">}}
${new Date(global?.dashboard?.timeframe?.start).toLocaleString()}
{{< /code-block >}}

時間枠の終了値を取得するには、次のテンプレート式を使用します。

- 数値のタイムスタンプの場合: 
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.timeframe?.end}
{{< /code-block >}}
- 書式を設定した日時の場合: 
   {{< code-block lang="json" disable_copy="false">}}
${new Date(global?.dashboard?.timeframe?.end).toLocaleString()}
{{< /code-block >}}

日付範囲ピッカーコンポーネントの値をダッシュボードの時間枠に設定するボタンを追加するには、次の手順を実行します。

1. アプリに日付範囲ピッカーコンポーネントを追加し、名前を "dateRangePicker0" にします。
1. アプリにボタンを追加します。
1. {{< ui >}}Events{{< /ui >}}の下で、次の値を入力します。
    - {{< ui >}}Event{{< /ui >}}: {{< ui >}}click{{< /ui >}}
    - {{< ui >}}Reaction{{< /ui >}}: {{< ui >}}Set Component State{{< /ui >}}
    - {{< ui >}}Component{{< /ui >}}: {{< ui >}}dateRangePicker0{{< /ui >}}
    - {{< ui >}}State Function{{< /ui >}}: {{< ui >}}setValue{{< /ui >}}
    - {{< ui >}}Value{{< /ui >}}: `${global?.dashboard?.timeframe}`
1. アプリを保存して公開します。

## カタログにアプリを追加 {#add-apps-to-catalog}

公開したアプリを [Catalog][3] の [Self-Service Actions][2] ダッシュボードに追加し、開発者がインフラストラクチャのプロビジョニング、サービスのひな形の作成、問題の修正などを一元的に行えるようにします。

Self-Service Actions に追加するには、まずアプリが公開され、権限が定義されていることを確認します。次に、{{< ui >}}Add to Self-Service Actions{{< /ui >}}をクリックします。

{{< img src="tracing/software_catalog/self-service-ui.png" alt="Self-Service Actions" style="width:100%;" >}}

追加後は、Catalog でアプリを表示して使用できます。

{{< img src="tracing/software_catalog/self-service-publish.png" alt="Self-Service Actions に公開" style="width:100%;" >}}


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>質問やフィードバックはありますか。[Datadog Community Slack][1] の **#app-builder** チャンネルに参加してください。

[1]: https://chat.datadoghq.com/
[2]: https://app.datadoghq.com/software/self-service
[3]: https://app.datadoghq.com/software