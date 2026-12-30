---
aliases:
- /ja/app_builder/queries
- /ja/service_management/app_builder/queries
description: UI コンポーネントとバックエンドのアクションを接続するクエリを使用して、Datadog API やインテグレーションから取得したデータをアプリに取り込みます。
disable_toc: false
further_reading:
- link: /actions/app_builder/build/
  tag: ドキュメント
  text: アプリの構築
title: クエリ
---
クエリとは、Datadog API やサポートされているインテグレーションから取得したデータをアプリに取り込むアクションです。他のクエリや UI コンポーネントから入力を受け取り、他のクエリや UI コンポーネントで使用するための出力を返します。

Datadog App 内の [Action Catalog][10] には、App Builder を使用してインフラストラクチャやインテグレーションに対するクエリとして実行できるアクションが用意されています。クラウドプロバイダー、SaaS ツール、Datadog アカウントでタスクを実行するアクションを連携させることで、エンドツーエンドのプロセスを調整および自動化できます。

クエリを追加するには、[Data] (データ) ({{< ui >}}{&nbsp;}{{< /ui >}}) アイコンをクリックして [Data] タブを開きます。プラス ({{< ui >}}\+{{< /ui >}}) をクリックし、[{{< ui >}}Actions{{< /ui >}}] を選択して「query」でアプリに追加するアクションを検索します。クエリアクションを追加すると、{{< ui >}}Actions{{< /ui >}} リストに表示されます。クエリを選択して構成します。

Bits AI を使用して、クエリの追加、構成、トリガーを行うこともできます。{{< ui >}}Build with AI{{< /ui >}} アイコン (**<i class="icon-bits-ai"></i>**) をクリックして開始します。

クエリは認証のために [Connections][5] に依存しています。App Builder は、[Workflow Automation][6] と接続を共有します。

## 実行設定 {#run-settings}

{{< ui >}}Run Settings{{< /ui >}} では、クエリの実行タイミングを指定します。オプションは2つあります。

- {{< ui >}}Auto{{< /ui >}}: アプリの読み込み時、およびクエリの引数が変更されるたびにクエリが実行されます。
- {{< ui >}}Manual{{< /ui >}}: アプリの別の部分からトリガーされたときにクエリが実行されます。例えば、ユーザーが UI ボタンコンポーネントをクリックしたときにのみクエリを実行したい場合は、手動トリガーを使用します。イベントトリガーの詳細については、[Events][11] を参照してください。

## 高度なクエリオプション {#advanced-query-options}

### デバウンス {#debounce}

デバウンスを設定すると、ユーザー入力ごとにクエリが1回だけトリガーされるようになります。デフォルトでは、デバウンスは `0` ms に設定されています。クエリが頻繁に呼び出されるのを防ぐには、デバウンスの値を増やします。クエリの {{< ui >}}Advanced{{< /ui >}} セクションでデバウンスを設定します。

### 条件付きクエリ {#conditional-queries}

クエリを実行する前に満たす必要のある条件を設定できます。クエリの条件を設定するには、クエリの {{< ui >}}Advanced{{< /ui >}} セクションにある {{< ui >}}Condition{{< /ui >}} フィールドに式を入力します。この条件が true と評価された場合にのみ、クエリを実行できます。例えば、`select0` という名前の UI コンポーネントが存在し、かつ空でない場合にのみ特定のクエリを実行したい場合は、次の式を使用します。

{{< code-block lang="js" >}}${select0.value && select0.value.length > 0}{{< /code-block >}}

### クエリ後の変換 {#post-query-transformation}

クエリ後の変換を実行して、クエリの出力を簡略化または変換します。クエリの {{< ui >}}Advanced{{< /ui >}} セクションにクエリ後の変換を追加します。

例えば、Slack の _List Channels_ アクションは、各チャンネルの ID と名前を含む辞書の配列を返します。ID を破棄して名前の配列のみを返すには、次のクエリ変換を追加します。

{{< code-block lang="js" collapsible="false" >}}
// Use `outputs` to reference the query's unformatted output.
// TODO: Apply transformations to the raw query output
arr = []
object = outputs.channels
for (var item in object) {
    arr.push(object[item].name);
}

return arr
{{< /code-block >}}

### クエリ後のフック {#post-query-hooks}

UI コンポーネントのイベントと同様に、クエリの実行後に反応がトリガーされるように設定できます。クエリ後のフックを使用すると、UI コンポーネントの状態の設定、モーダルの開閉、別のクエリのトリガー、さらにはカスタム JavaScript の実行まで行うことができます。例えば、[ECS Task Balancer][7] ブループリントの `scaleService` クエリでは、クエリ後のフックを使用して、そのクエリの実行後に `describeService` クエリを再実行しています。

クエリ後のフックでは [状態関数][12] を使用できます。

### エラー通知 {#error-notifications}

システムがエラーを返したときにユーザーにトースト (短い通知メッセージ) を表示するには、クエリの {{< ui >}}Advanced{{< /ui >}} セクションで {{< ui >}}Show Toast on Errors{{< /ui >}} を切り替えます。

### 確認プロンプト {#confirmation-prompts}

クエリを実行する前にユーザーに確認を求めるには、クエリの {{< ui >}}Advanced{{< /ui >}} セクションで {{< ui >}}Requires Confirmation{{< /ui >}} オプションを切り替えます。

### ポーリング間隔 {#polling-intervals}

ユーザーの画面でアプリが開いている間、クエリを一定の間隔で繰り返し実行するには、クエリの {{< ui >}}Advanced{{< /ui >}} セクションにある {{< ui >}}Polling interval{{< /ui >}} に間隔を ms で入力します。

**注**: クエリはバックグラウンドでは実行されません。誰かがアプリを開いている場合にのみ実行されます。

## モック出力 {#mocked-outputs}

エディターでアプリを構築またはテストしているときに、実際のクエリの実行を回避したい場合や、同じクエリを繰り返し実行したくない場合があります。{{< ui >}}Mocked outputs{{< /ui >}} を有効にしてクエリを実行すると、App Builder はクエリアクションを実行する代わりに、出力にモックデータを設定します。

以前のクエリ実行からモック出力を生成するか、手動で提供することができます。

### 以前の実行からの出力の生成 {#generate-outputs-from-previous-run}

以前のクエリ実行からモック出力データを生成するには、次の手順を実行します。

1. クエリを追加し、クエリの残りのパラメーターを入力します。
1. {{< ui >}}Run{{< /ui >}} をクリックして、クエリを 1 回実行します。
1. クエリの {{< ui >}}Mocked outputs{{< /ui >}} セクションで、{{< ui >}}Generate{{< /ui >}} タブをクリックします。
1. {{< ui >}}Generate from outputs{{< /ui >}} をクリックします。これにより、{{< ui >}}Use Mocked Outputs{{< /ui >}} が自動的にオンに切り替わります。<br>
    {{< ui >}}Run{{< /ui >}} ボタンの表示が {{< ui >}}Run (Mocked){{< /ui >}} に変わり、次にクエリを実行すると、出力にモックデータが設定されます。

### 出力の手動指定 {#provide-outputs-manually}

モック出力を手動で提供するには、以下の手順を実行します。

{{% collapse-content title="GUI の使用" level="p" %}}
1. クエリを追加し、クエリの残りのパラメーターを入力します。
1. クエリの {{< ui >}}Mocked outputs{{< /ui >}} セクションで、{{< ui >}}GUI{{< /ui >}} タブをクリックします。
1. GUI ビューに自動的に表示されるすべての必須フィールドに入力します。
1. 必要に応じて、フィールドを追加するには ({{< ui >}}\+{{< /ui >}}) をクリックします。ドロップダウンからキーを選択し、値を入力します。値としてオブジェクトまたは配列を入力する場合は、{{< ui >}}Enter value{{< /ui >}} フィールドの後にある {{< ui >}}{}{{< /ui >}} または {{< ui >}}[]{{< /ui >}} をそれぞれクリックします。
{{% /collapse-content %}}

{{% collapse-content title="JSON の使用" level="p" %}}
1. クエリを追加し、クエリの残りのパラメーターを入力します。
1. クエリの {{< ui >}}Mocked outputs{{< /ui >}} セクションで、{{< ui >}}JSON{{< /ui >}} タブをクリックします。
1. クエリの期待される出力形式と一致する JSON を貼り付けます。<br>
    期待される出力形式がわからない場合は、クエリを 1 回実行してから、クエリの {{< ui >}}Inspect Data{{< /ui >}} セクションにある `outputs` を参照します。
{{% /collapse-content %}}


## 操作の順序{#order-of-operations}

クエリを実行する際、App Builder は以下の手順を記載された順序で実行します。

1. クエリに {{< ui >}}Condition{{< /ui >}} 式があるかどうかを確認し、ある場合はその条件が満たされているかを確認します。条件が満たされていない場合、実行は停止します。
2. {{< ui >}}Inputs{{< /ui >}} 内の式を評価して、クエリの入力データを決定します。
3. {{< ui >}}Debounce{{< /ui >}} プロパティが設定されている場合、デバウンス値で定義された間隔だけ実行を遅延させます。この間にクエリ入力またはその依存関係が更新された場合、現在のクエリ実行は停止され、更新された入力を使用して最初から新しいクエリが開始されます。<br>
   **注**: デバウンス間隔内に複数のクエリリクエストが発生した場合、最後の実行リクエストを除くすべてのリクエストがキャンセルされます。
4. クエリを実行します。
5. 生のクエリレスポンスを `query.rawOutputs` に格納します。
6. クエリ後の変換を実行し、`query.outputs` にその結果を設定します。このプロセスはアプリデータのスナップショットを取得し、それをクエリ後の変換に渡します。<br>
   **注**: クエリ後の変換は、副作用のない純粋関数である必要があります。例えば、クエリ後の変換内で状態変数を更新しないでください。
7. クエリ出力からのデータに依存するアプリ内の式を計算します。
8. アプリの {{< ui >}}Events{{< /ui >}} からすべての {{< ui >}}Reactions{{< /ui >}} を、UI で定義された順序で実行します。これには、リアクションの実行全体で使用されるアプリのスナップショットを取得することが含まれます。各リアクションの実行前に新しいスナップショットが取得され、前のリアクションによって行われた変更は、後続のリアクションから参照可能になります。
9. {{< ui >}}Polling interval{{< /ui >}}が設定されている場合、指定されたミリ秒後にクエリが再実行されるようにスケジュールします。


## サンプルアプリ{#example-apps}

### ワークフローの結果をアプリに返す{#return-workflow-results-to-an-app}
App Builder のクエリは、Workflow Automation のワークフローをトリガーできます。アプリは、それらのワークフローの結果を使用できます。

このアプリには、ワークフローをトリガーするためのボタンが用意されています。ワークフローは Slack チャンネルに投票を送信し、ユーザーに 2 つの選択肢から 1 つを選ぶよう求めます。ユーザーが選択したオプションに基づいて、ワークフローは 2 種類の HTTP GET リクエストのいずれかを発行し、その結果返されたデータがアプリに表示されます。

{{< img src="actions/app_builder/workflow-trigger-from-app.mp4" alt="[Trigger Workflow](ワークフローをトリガー) をクリックすると、Slack でアンケートが実施され、猫または犬に関するランダムな豆知識が返されます。" video="true" width="70%">}}

{{% collapse-content title="アプリを構築する" level="h4" %}}

##### ワークフローの作成 {#create-workflow}

1. 新しいワークフローキャンバスで、{{< ui >}}Datadog Triggers{{< /ui >}} の下にある {{< ui >}}App{{< /ui >}} をクリックします。
1. {{< ui >}}App{{< /ui >}} トリガーステップの下で、プラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックし、[Make a decision](意思決定を行う) を検索して {{< ui >}}Make a decision{{< /ui >}} Slack アクションを選択します。
1. ワークスペースを選択し、アンケートを送信するチャンネルを選びます。
1. プロンプトテキストに「Cat fact or dog fact?」と入力します。そして、ボタンの選択肢を「Cat fact」と「Dog fact」に変更します。
1. キャンバス上の {{< ui >}}Make a decision{{< /ui >}} ステップの下で、{{< ui >}}Cat fact{{< /ui >}} の上にあるプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックし、{{< ui >}}Make request{{< /ui >}} HTTP アクションを追加します。
1. ステップ名を「Get cat fact」にします。{{< ui >}}Inputs{{< /ui >}} の下で、{{< ui >}}URL{{< /ui >}} には {{< ui >}}GET{{< /ui >}} を選択したままにし、URL `https://catfact.ninja/fact` を入力します。
1. キャンバス上の {{< ui >}}Make a decision{{< /ui >}} ステップの下で、{{< ui >}}Dog fact{{< /ui >}} の上にあるプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックします。同じ手順で {{< ui >}}Make request{{< /ui >}} HTTP アクションを追加しますが、今回はステップ名を「Get dog fact」にし、以下のパラメータを使用します。
    * {{< ui >}}URL{{< /ui >}}: `https://dogapi.dog/api/v2/facts`.
    * {{< ui >}}Request Headers{{< /ui >}}: `Content-Type` の `application/json`
1. 「Get cat fact」ステップの下にあるプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックします。[Function](関数) を検索し、{{< ui >}}Function{{< /ui >}} データ変換ステップを選択します。
1. 「Get dog fact」ステップの下にあるプラス ({{< ui >}}\+{{< /ui >}}) アイコンから JS Function ステップの上に表示されるドットまでドラッグして、この {{< ui >}}JS Function{{< /ui >}} ステップに接続します。
1. JS Function の {{< ui >}}Configure{{< /ui >}} の下で、{{< ui >}}Script{{< /ui >}} に以下のコードスニペットを使用します。
    ```javascript
    const catFact = $.Steps.Get_cat_fact?.body?.fact;
    const dogFactRaw = $.Steps.Get_dog_fact?.body;

    let dogFact;

    try {
        const parsedDogFact = JSON.parse(dogFactRaw);
        dogFact = parsedDogFact.data?.[0]?.attributes?.body;
    } catch {
        // Do nothing
    }

    return catFact != null ? catFact : dogFact;
    ```
1. ワークフローの概要で、{{< ui >}}Output Parameters{{< /ui >}} の下に、`output` という名前のパラメータを追加し、その値を `{{ Steps.Function.data }}` and the Data Type `string`.
1. ワークフローに「My AB Workflow」という名前を付け、保存して公開します。

##### アプリの作成 {#create-app}

App Builder をワークフローに接続するには、次の手順を実行します。

1. アプリで、[Data](データ) ({{< ui >}}{&nbsp;}{{< /ui >}}) アイコンをクリックし、プラス ({{< ui >}}\+{{< /ui >}}) をクリックして、{{< ui >}}Query{{< /ui >}} を選択します。
1. [Trigger Workflow] を検索し、{{< ui >}}Trigger Workflow{{< /ui >}} Datadog Workflow Automation 項目を選択します。
1. {{< ui >}}Run Settings{{< /ui >}} を [Manual](手動) に設定し、クエリに `triggerWorkflow0` という名前を付けます。
1. {{< ui >}}Inputs{{< /ui >}} の下の {{< ui >}}App Workflow{{< /ui >}} に、{{< ui >}}My AB Workflow{{< /ui >}} を選択します。
1. {{< ui >}}Run{{< /ui >}} をクリックしてワークフローを実行し、Slack チャンネルに移動して投票の質問に回答します。これにより、App Builder が表示するサンプルデータが得られます。
1. テキストコンポーネントを追加します。{{< ui >}}Content{{< /ui >}} の下に、式 `${triggerWorkflow0?.outputs?.workflowOutputs?.output}` を入力します。
1. ボタンコンポーネントを追加します。以下の値を使用します。
    * {{< ui >}}Label{{< /ui >}}: [Trigger Workflow]
    * {{< ui >}}Is Loading{{< /ui >}}: `${triggerWorkflow0.isLoading}` ({{< ui >}}</>{{< /ui >}} をクリックして式を入力します)
1. ボタンの {{< ui >}}Events{{< /ui >}} の下で、プラス ({{< ui >}}\+{{< /ui >}}) をクリックしてイベントを追加します。以下の値を使用します。
    * {{< ui >}}Event{{< /ui >}}: click
    * {{< ui >}}Reaction{{< /ui >}}: [Trigger Query](クエリをトリガー)
    * {{< ui >}}Query{{< /ui >}}: `triggerWorkflow0`
1. アプリを保存します。

##### アプリのテスト {#test-app}

1. アプリで、{{< ui >}}Preview{{< /ui >}} をクリックします。
1. {{< ui >}}Trigger Workflow{{< /ui >}} ボタンをクリックします。
1. 選択した Slack チャンネルで、投票の質問に回答します。<br>
    アプリには、選択したオプションに関連する結果が表示されます。
{{% /collapse-content %}}

### クエリの出力データを結合・変換{#combine-and-transform-query-output-data}
App Builder でクエリからデータを取得した後、データトランスフォーマーを使用してそのデータを結合および変換できます。

このアプリには、API から 2 つの数値に関する豆知識を取得するためのボタンが用意されています。次に、データトランスフォーマーを使用して、2 つの数値の合計を計算し、表示します。

{{< img src="actions/app_builder/data-transformer.mp4" alt="各ボタンをクリックすると新しい数値に関する豆知識が取得され、豆知識とともに 2 つの数値の合計も更新されます。" video="true" width="70%">}}

{{% collapse-content title="アプリの構築" level="h4" %}}

##### クエリの作成 {#create-queries}

1. 新しいアプリで、[Data] ({{< ui >}}{&nbsp;}{{< /ui >}}) アイコンをクリックして、[Data] タブを開きます。
1. プラス ({{< ui >}}\+{{< /ui >}}) をクリックし、{{< ui >}}Query{{< /ui >}} を選択します。[Make request](リクエストを送信) を検索し、{{< ui >}}HTTP Make request{{< /ui >}} アクションを選択します。
1. 次の値を使用します。
    * {{< ui >}}Name{{< /ui >}}: `mathFact1`
    * {{< ui >}}Inputs{{< /ui >}} の下の {{< ui >}}URL{{< /ui >}} に、GET `http://numbersapi.com/random/trivia` と入力します。
1. ({{< ui >}}\+{{< /ui >}}) をクリックして、別の {{< ui >}}HTTP Make request{{< /ui >}} クエリを追加します。次の値を使用します。
    * {{< ui >}}Name{{< /ui >}}: `mathFact2`
    * {{< ui >}}Inputs{{< /ui >}} の下の {{< ui >}}URL{{< /ui >}} に、GET `http://numbersapi.com/random/trivia` と入力します。

##### データトランスフォーマーの追加 {#add-data-transformer}

1. {{< ui >}}Σ{{< /ui >}} (シグマ) をクリックして、{{< ui >}}Transformers{{< /ui >}} パネルを開きます。
1. {{< ui >}}\+ Create Transformer{{< /ui >}}をクリックします。
1. トランスフォーマーに`numberTransformer`という名前を付けます。{{< ui >}}Inputs{{< /ui >}}内の{{< ui >}}function () {{{< /ui >}}に、以下を入力します。
    ```javascript
    // get both random facts
    const fact1 = mathFact1.outputs.body;
    const fact2 = mathFact2.outputs.body;

    // parse the facts to get the first number that appears in them
    const num1 = fact1.match(/\d+/)[0];
    const num2 = fact2.match(/\d+/)[0];

    // complete arithmetic on the numbers to find the sum
    const numSum = Number(num1) + Number(num2)

    return numSum
    ```

##### アプリキャンバスコンポーネントの作成{#create-app-canvas-components}

1. アプリキャンバスで、ボタンを追加し、ラベルに「Generate fact 1」と入力します。
1. ボタンの{{< ui >}}Events{{< /ui >}}で、以下の値を使用します。
    * {{< ui >}}Event{{< /ui >}}: クリック
    * {{< ui >}}Reaction{{< /ui >}}: クエリをトリガー
    * {{< ui >}}Query{{< /ui >}}: mathFact1
1. 別のボタンを追加し、ラベルに「Generate fact 2」と入力します。
1. ボタンの{{< ui >}}Events{{< /ui >}}で、以下の値を使用します。
    * {{< ui >}}Event{{< /ui >}}: クリック
    * {{< ui >}}Reaction{{< /ui >}}: クエリをトリガー
    * {{< ui >}}Query{{< /ui >}}: mathFact2
1. 最初のボタンの下にテキスト要素を追加します。その{{< ui >}}Content{{< /ui >}}プロパティで、{{< ui >}}</>{{< /ui >}}をクリックし、式`${mathFact1.outputs.body}`を入力します。
1. 2番目のボタンの下にテキスト要素を追加します。{{< ui >}}Content{{< /ui >}}プロパティについては、{{< ui >}}</>{{< /ui >}}をクリックして式`${mathFact2.outputs.body}`を入力します。
1. {{< ui >}}Content{{< /ui >}}の値が「Sum of numbers」のテキスト要素を追加します。
1. その横にテキスト要素を追加します。{{< ui >}}Content{{< /ui >}}プロパティについては、{{< ui >}}</>{{< /ui >}}をクリックして式`${numberTransformer.outputs}`を使用します。


##### アプリのテスト{#test-app-1}

1. アプリで、{{< ui >}}Preview{{< /ui >}}をクリックします。
1. {{< ui >}}Generate fact 1{{< /ui >}}をクリックし、次に{{< ui >}}Generate fact 2{{< /ui >}}をクリックします。<br>
    各ボタンをクリックすると、アプリが数値に関する情報と数値の合計を更新します。

{{% /collapse-content %}}


## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やフィードバックはありますか？[Datadog Community Slack][8] の {{< ui >}}#app-builder{{< /ui >}} チャンネルに参加します。

[5]: /ja/actions/connections
[6]: /ja/actions/workflows
[7]: https://app.datadoghq.com/app-builder/apps/edit?viewMode=edit&template=ecs_task_manager
[8]: https://chat.datadoghq.com/
[10]: https://app.datadoghq.com/actions/action-catalog/
[11]: /ja/actions/app_builder/events
[12]: /ja/actions/app_builder/events/#state-functions