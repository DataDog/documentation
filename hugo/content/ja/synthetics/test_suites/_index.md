---
description: Synthetic Monitoring のテストを論理的なグループに整理します。
further_reading:
- link: /synthetics/
  tag: ドキュメント
  text: Synthetic Monitoring について学ぶ
- link: /monitors/types/synthetic_monitoring/
  tag: ドキュメント
  text: Synthetic テストモニターを設定する
- link: /synthetics/bits_testing/
  tag: ドキュメント
  text: Bits Testing
- link: /synthetics/troubleshooting/
  tag: ドキュメント
  text: Synthetic Monitoring のトラブルシューティング
- link: https://www.datadoghq.com/blog/test-suites/
  tag: ブログ
  text: 複雑なテスト環境から、整理された実用的なインサイトを取得します
- link: /synthetics/guide/how-synthetics-monitors-trigger-alerts/
  tag: ガイド
  text: Synthetic Monitor のアラート設定について理解する
title: テストスイート
---
## 概要 {#overview}

Synthetic Monitoring のテストスイートを使用すると、複数のテストを 1 つのコレクションに整理して、管理やトラブルシューティングを簡素化できます。ユーザージャーニー、環境、場所、サービス、チーム、またはワークフローに適したその他のディメンションごとにテストをグループ化します。集計された結果の表示、失敗しているコンポーネントの特定、関連するテスト全体のアプリケーションパフォーマンスの把握を、1 つの統合ビューから行います。スイートレベルのアラートを設定して、テストの重要な部分が失敗したときに統合された通知を受け取ります。

## 主な機能 {#key-features}

- **影響重視のアラート**: テストスイートの重要な部分が失敗したときに、統合されたアラートを受け取ります。
- **一元化された可視性**: スイート内のすべてのテストとその結果を 1 か所で表示します。
- **管理の簡素化**: 個々のテストを個別に管理する代わりに、テストグループを作成して実行します。
- **メンテナンスの簡素化**: アプリケーションに変更が加えられた際に、更新が必要なテストを特定します。

## テストスイートを作成する {#create-a-test-suite}

Synthetic Monitoring テストスイートを作成するには: 
1. Datadog で、{{< ui >}}Digital Experience{{< /ui >}} に移動します。
2. {{< ui >}}New Test Suite{{< /ui >}} をクリックします。
3. 必要に応じて、[Synthetic Monitoring tests][1] ページに移動し、{{< ui >}}\+ New Suite{{< /ui >}} をクリックします。

Bits Testing を使用して既存のテストをスイートにグループ化するには、[Bits Testing でテストスイートを作成する](#create-test-suites-with-bits-testing)を参照してください。

## テストスイートの構成 {#test-suite-configuration}

1. スイートの名前を入力します (例: `Checkout flow` または `API health checks`)。
2. {{< ui >}}Add Tests{{< /ui >}} をクリックして、既存の Synthetic Monitoring テストを含めます。 
   以下の操作が可能です。
   - **名前またはタグで検索**します。 
   - **テストタイプ (Browser、API、Private Location、Mobile など) でフィルタリング**します。
   - **含めるテストを 1 つ以上選択**します。
3. {{< ui >}}Add Tests{{< /ui >}} をクリックして確定します。
4. _必要に応じて、各エントリの横にある [Remove Test from Suite](スイートからテストを削除) アイコンを使用してテストを削除します_。

5. スイートのアラートを設定します: 
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">テストスイートのアラートは、この <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}})</div>
{{% /site-region %}}

   - デフォルトでは、すべてのテストが{{< ui >}}Critical{{< /ui >}}としてマークされ、いずれかのクリティカルなテストが失敗するとアラートがトリガーされます。

     **注**: スイートのアラートは、個々のテストのアラートとは別です。重複した通知を避けるには、スイートに含まれる個々のテストのアラートをミュートしてください。
   - 特定のテストがスイートレベルのアラートをトリガーしないようにするには、それらを選択して {{< ui >}}Ignored{{< /ui >}} としてマークします。
   - アラートのしきい値を調整して、クリティカルなテストが指定された割合で失敗した場合にのみトリガーされるようにします。

   {{< img src="synthetics/test_suites/suite_alerting.png" alt="スイートアラート作成ページ (スイートアラートのドロップダウンが展開された状態)" style="width:80%;">}}

   **注**: 既存のテストスイートでは、アラートがデフォルト設定で有効になっています。必要に応じて構成を変更できます。

6. [モニター設定][2]（通知メッセージ、受信者、再通知）を、単一のテストの場合と同じように構成します。
7. 完了したら{{< ui >}}Save Suite{{< /ui >}}をクリックします。

{{< img src="synthetics/test_suites/test_suite_creation_2.png" alt="Synthetic Monitoring テストスイート作成ページ" style="width:80%;">}}

## Bits Testing でテストスイートを作成する {#create-test-suites-with-bits-testing}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">Bits Testing を使用したテストスイートの作成は、この <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{% /site-region %}}

[Bits Testing][4] を使用すると、既存の Synthetic テストをスイートにグループ化できます。テストをどのようにグループ化したいかを平易な言葉で説明すると、Bits Testing が一致するテストのスイートを提案します。各スイートを確認し、作成するスイートを選択します。これは、新しいテストを含む Bits Testing の検出ジョブによって生成されるテストスイートとは別です。

Bits Testing に以下を依頼できます。

- **1 つのスイート**: スイートが何を表すかを説明します。例: 「チェックアウトフローを監視するスイートを作成して」。
- **一度に複数のスイート**: チーム、サービス、環境、またはサービスと環境の組み合わせごとに 1 つのスイートを作るなど、テストの分け方を説明します。

Bits Testing でテストスイートを作成するには: 

1. Synthetic Monitoring & Testing で、上部ナビゲーションの {{< ui >}}Bits Testing{{< /ui >}} をクリックします。
2. テストのグループ化方法 (例: `Create a test suite for each one of my teams`) を説明します。提案されたプロンプトから1つを選択することもできます。
3. Bits Testing が生成する予定のスイートを確認し、生成ボタン (例: {{< ui >}}Generate 5 Suites{{< /ui >}}、単一のスイートの場合は {{< ui >}}Generate Suite{{< /ui >}}) をクリックします。

   {{< img src="synthetics/test_suites/bits_testing_multiple_suites.png" alt="チームごとに 1 つのテストスイートを作成するリクエストに対する Bits Testing の応答。5 つのスイートプロンプトと [Generate 5 Suites](5 つのスイートを生成) ボタンが表示されています。" style="width:100%;" >}}

4. {{< ui >}}Review suggested suites{{< /ui >}} パネルで、リスト内の各スイートを選択して、その説明とテストを確認します。各スイートに対して、以下の操作が可能です。
   - {{< ui >}}Add Tests{{< /ui >}} をクリックしてテストを追加するか、テストを選択して {{< ui >}}Remove From Suite{{< /ui >}} をクリックし、削除します。
   - 各テストの {{< ui >}}Suite Alerting{{< /ui >}} 値を設定します。デフォルトでは、すべてのテストが {{< ui >}}Critical{{< /ui >}} としてマークされます。詳細については、[テストスイートの構成](#test-suite-configuration)を参照してください。
   - {{< ui >}}Exclude Suite{{< /ui >}} をクリックすると、そのスイートの作成をスキップします。

   {{< img src="synthetics/test_suites/bits_testing_review_suites.png" alt="5 つの生成されたスイート、1 つのスイートの説明、および [Suite Alerting] が [Critical] に設定されたテストが表示されている [Review suggested suites] パネル。" style="width:100%;" >}}

5. 作成ボタン (例: {{< ui >}}Create 5 Suites{{< /ui >}}) をクリックします。
6. {{< ui >}}View Suites{{< /ui >}} をクリックして、新しいスイートを開きます。
7. 各スイートを開き、[モニター設定][2]で通知の受信者を追加してから、スイートを保存します。Bits Testing は、作成するスイートに受信者を追加しません。

Bits Testing が作成するスイートは、スイートレベルのアラート設定や自動生成されるサービスレベル目標を含め、手動で作成するスイートと同様に機能します。[サービスレベル目標](#service-level-objectives)のセクションを参照してください。

### Bits Testing 用のプロンプトを作成 {#write-a-prompt-for-bits-testing}

技術的な詳細だけでなく、監視したいビジネス領域や運用領域についても記述してください。例: 

- `Create a suite for the checkout journey`
- `Create separate suites for each team and environment`
- `Group the tests that validate authentication`
- `Create one suite for each production service`

プロンプトでは、ユーザーのジャーニー、サービス、チーム、環境、共有プラットフォーム機能、リリース検証など、あらゆるグループ化を記述できます。

Bits Testing が提案するスイートは、既存のテストの情報と、グループ化をどれだけ明確に記述したかによって異なります。提案された各スイートは、作成前に確認してください。

## サービスレベル目標{#service-level-objectives}

テストスイートを作成すると、Datadog は設定なしでそのテストスイートのサービスレベル目標 (SLO) を自動的に生成します。デフォルトでは、SLO は 7 日間のローリングウィンドウと 99.9% のターゲットを使用します。

<div class="alert alert-info">テストスイートの権限 (表示および編集) はスイート自体に適用され、自動生成された SLO の権限とは独立しています。SLO へのアクセスは、ユーザーの <a href="/service_level_objectives/#permissions">SLO 製品権限</a>によって決まります。テストスイートの編集権限がないユーザーでも、SLO の編集権限があれば、自動生成された SLO を編集できます。</div>

テストスイート詳細ページの SLO パネルには、現在の SLO ステータスとエラーバジェットが表示されます。このビューでは、次の操作ができます: 

- **[アラートを作成](#create-an-alert)**して、SLO のパフォーマンスが大幅に低下したときのアラートを設定します。アラートが既に存在する場合は、アラートインジケーターにカーソルを合わせると詳細が表示されます。
- **[詳細を表示](#view-details)**するには、目のアイコンをクリックして SLO の詳細ページ全体を開きます。
- **[コントリビューターを表示](#contributors)**して、どのテストがエラーバジェットを消費しているかを確認します。
- **[SLO を編集](#edit-the-service-level-objective)**するには、 {{< img src="icons/pencil-mdi.svg" inline="true" style="width:16px;">}} 鉛筆アイコンをクリックします。

{{< img src="synthetics/test_suites/test_suite_slo_panel_v2.png" alt="7 日間のローリングウィンドウとエラーバジェットを表示する SLO パネル、寄与度の高いテストを表示する [Primary Contributors](主なコントリビューター) セクション、[Global Uptime](グローバルアップタイム) のタイムライン、[Test Runs](テスト実行) セクションが表示されているテストスイート詳細ページ。" style="width:100%;">}}

### アラートの作成 {#create-an-alert}

SLO 詳細パネルの {{< ui >}}Create alert{{< /ui >}} をクリックして SLO モニター設定フォームを開くと、アラート条件や通知設定を指定できます。

{{< img src="synthetics/test_suites/test_suite_slo_create_alert.png" alt="アラート条件と通知設定を備えた SLO モニター作成フォーム。" style="width:80%;">}}

### 詳細の表示 {#view-details}

目のアイコンをクリックして、SLO の詳細ページ全体を開きます。このページでは、SLO ステータス、エラーバジェットのバーンダウン、バーンレート、メトリクスの時系列を表示できます。

{{< img src="synthetics/test_suites/test_suite_slo_details.png" alt="SLO ステータス、エラーバジェットのバーンダウン、バーンレート、メトリクスの時系列が表示されているテストスイートの SLO 詳細ページ全体。" style="width:90%;">}}

### コントリビューター {#contributors}

コントリビューターセクションでは、エラーバジェットの消費に最も大きな影響を与えるテストが強調表示されます: 

- **クリティカルテストの総数**: スイート内のクリティカルテストの総数。
- **エラーバジェットを消費したテスト数**: エラーバジェットを消費したテストの数。
- **上位 3 件のコントリビューターによる消費量**: スイートがアラート状態にある間に各テストがアラート状態にあった時間に基づき、影響率が高い上位 3 件のテスト。

{{< img src="synthetics/test_suites/test_suite_slo_contributors.png" alt="クリティカルテストの総数、消費されたエラーバジェット、影響率が高い上位 3 件のコントリビューターが表示されている [Primary Contributors] セクション。" style="width:90%;">}}

### サービスレベル目標の編集 {#edit-the-service-level-objective}

SLO の時間枠 (例: 30 日間) や目標を更新するには、 {{< img src="icons/pencil-mdi.svg" inline="true" style="width:16px;">}} SLO パネルの鉛筆アイコンをクリックします。この SLO はテストスイートから自動的に作成されるため、編集できるのは時間枠、目標、警告しきい値のみです。

   {{< img src="synthetics/test_suites/test_suite_slo_edit.png" alt="目標と時間枠のフィールドが表示されているテストスイートの SLO 編集ページ。" style="width:90%;">}}

## テストスイートの表示と管理 {#view-and-manage-test-suites}

スイートを作成すると、[Synthetic Monitoring tests][1] ページの {{< ui >}}Suites{{< /ui >}} タブに表示されます。テストスイートには {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Test Suites{{< /ui >}} からもアクセスできます。

1 つ以上のテストスイートに [Scheduled downtime][3] を適用するには、チェックボックスで対象のスイートを選択し、{{< ui >}}Add to Downtime{{< /ui >}} をクリックします。

テストスイートを表示すると、3 つのタブを使用できます: 

- {{< ui >}}Tests in the Suite{{< /ui >}}: スイートに含まれるすべてのテストを一覧表示します。
- {{< ui >}}Test Runs{{< /ui >}}: グローバルアップタイムのメトリクスと関連するテスト実行を表示します。
- {{< ui >}}Attributes{{< /ui >}}: `team`、モニター、テストスイートの作成者など、スイートの属性を表示します。

**注**: テスト実行は、テストを追加した日以降のものだけがスイートに表示されます。以前の結果を表示するには、個々のテストページを確認します。テストの名前を変更しても、以前の実行結果は元の名前で表示され続けます。1 スイートにつき最大 300 件のテストを追加できます。

{{< img src="synthetics/test_suites/test_suite_summary_2.png" alt="Synthetic Monitoring テストスイートの概要ページ" style="width:100%;">}}

## テストスイートの実行 {#run-a-test-suite}

テスト実行を開始するには、次の 2 つの方法があります: 

- [スイート内のすべてのテストの実行](#run-all-tests-in-the-suite)
- [選択したテストの実行](#run-selected-tests)

### スイート内のすべてのテストの実行 {#run-all-tests-in-the-suite}

スイート詳細ページの右上にある {{< ui >}}Run Suite Now{{< /ui >}} をクリックすると、スイート内のすべてのテストが実行されます。

{{< img src="synthetics/test_suites/run_suite_now.png" alt="右上に [Run Suite Now](今すぐスイートを実行) ボタンがあるテストスイート詳細ページ。" style="width:100%;" >}}

### 選択したテストの実行 {#run-selected-tests}

一部のテストを実行するには: 

1. スイートに移動し、{{< ui >}}Tests in the Suite{{< /ui >}} タブをクリックします。
2. チェックボックスを使用して、実行するテストを選択します。
3. {{< ui >}}Run Tests Now{{< /ui >}}をクリックします。

{{< img src="synthetics/test_suites/run_tests_now.png" alt="[Tests in the Suite](スイート内のテスト) タブでテストが一括選択され、[Run Tests Now](今すぐテストを実行) ボタンが表示されている画面。" style="width:100%;" >}}

**注**: {{< ui >}}Run Tests Now{{< /ui >}} を使用して一度に実行できるテストは最大 50 件です。

## アクセスの制限 {#restrict-access}

[きめ細かなアクセス制御][5]を使用して、テストスイートの表示、実行、編集ができるユーザーを制限します。テストスイートには、テストと同じアクセスレベルである [Viewer](閲覧者)、[Runner](実行者)、[Editor](編集者) が適用されます。

スイートに対する - **[Runner]** アクセス権があれば、ユーザーは {{< ui >}}Run Suite Now{{< /ui >}} を使用してスイート全体を実行できます。
- テストは、それらを含むスイートからアクセス権を継承しません。{{< ui >}}Run Tests Now{{< /ui >}} を使用する場合も、テストを単独で実行できるかどうかは、そのテストのアクセスレベルによって決まります。
- スイートを実行するには、ユーザーには `synthetics_write` [権限][6] も必要です。

## トラブルシューティング{#troubleshooting}

スイートに一部のテストが表示されない場合: 

- テストがアクティブで、削除されていないことを確認します。
- 対象のテストを表示するために必要な権限があることを確認します。
- テストを追加する際は、フィルターを更新するか、検索語句をクリアします。

実行結果が不完全に見える場合: 

- テストの実行頻度と最近のアクティビティを確認します。
- 実行結果が除外される原因となるタグやロケーションの不一致がないか確認します。
- テストスイートを再保存して、テストとの関連付けを更新します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/tests
[2]: /ja/synthetics/notifications/
[3]: /ja/synthetics/platform/downtime/
[4]: /ja/synthetics/bits_testing/
[5]: /ja/account_management/rbac/granular_access
[6]: /ja/account_management/rbac/permissions/#synthetic-monitoring