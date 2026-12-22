---
aliases:
- /ja/tests/flaky_management/
description: 不安定なテストを追跡、トリアージ、管理します。
further_reading:
- link: /continuous_integration/tests/
  tag: ドキュメント
  text: Test Optimization の概要
- link: /tests/flaky_tests/
  tag: ドキュメント
  text: 不安定なテストの扱い方について学ぶ
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: ラーニングセンター
  text: Test Optimization の開始方法
- link: https://www.datadoghq.com/knowledge-center/flaky-tests/
  tag: ナレッジセンター
  text: 不安定なテストの概要
title: 不安定なテストの管理
---
## 概要 {#overview}

[[Flaky Management][1]](不安定なテストの管理) ページでは、組織全体の不安定なテストを追跡、トリアージ、修正するための一元的なビューを提供します。各テストの状態に加え、パイプラインの失敗回数、無駄になったCI時間、失敗率などの主要な影響指標を確認できます。

このUIから、不安定なテストに対してアクションを実行し、その影響を軽減できます。問題のあるテストを隔離または無効化して既知の不安定なテストがビルドを失敗させないようにし、修正作業を追跡するための作業項目やJira課題を作成します。

各不安定なテストには、リポジトリIDとテストの完全修飾名のハッシュから導出された、安定した一意の識別子が割り当てられています。Test Optimization Explorerでは、これは`@test.fingerprint_fqn`ファセットです。[Flaky Tests Management API][18] では、これはテストの `id` であり、`fingerprint_fqn` キーを使用して Search flaky tests エンドポイントをフィルタリングできます。この識別子を使用して、API経由で特定のテストを検索または更新します。

{{< img src="tests/flaky_management-2.png" alt="Flaky Management UI の概要" style="width:100%;" >}}

## 不安定なテストの状態を変更する {#change-a-flaky-tests-state}

CIパイプラインで不安定なテストをどのように処理するかを変更するには、状態のドロップダウンを使用します。これにより、トレーサビリティと制御を維持しながら、CIのノイズを削減できます。利用可能な状態は以下の通りです。

| 状態     | 説明 |
| ----------- | ----------- |
| {{< ui >}}Active{{< /ui >}} | テストは不安定であることが判明しており、CIで実行されています。|
| {{< ui >}}Quarantined{{< /ui >}} | テストをバックグラウンドで実行し続けますが、失敗してもCIステータスには影響せず、パイプラインも中断されません。これは、マージをブロックすることなく不安定なテストを隔離するのに役立ちます。Datadogは、隔離されたテスト実行イベントに`@test.test_management.is_quarantined:true`というタグを付けます。|
| {{< ui >}}Disabled{{< /ui >}} | CIでテストを完全にスキップします。テストが関連性を失った場合や、パイプラインから一時的に削除する必要がある場合に使用します。Datadogは、無効化されたテスト実行イベントに`@test.test_management.is_test_disabled:true`というタグを付けます。無効化されたテストは、{{< ui >}}Fixed{{< /ui >}}への自動移動の対象から除外されます。|
| {{< ui >}}Fixed{{< /ui >}} | テストは一貫して成功しており、もはや不安定ではありません。サポートされている場合は、[修正フロー](#confirm-fixes-for-flaky-tests)を使用して修正を確認し、デフォルトブランチにマージされた後にこの状態を自動的に適用します。 |

<div class="alert alert-info">状態アクションには、各プログラミング言語のインストルメンテーションライブラリに対する最小バージョン要件があります。詳細は<a href="#compatibility">互換性</a>を参照してください。</div>

## コードアノテーションによる自動化の制御 {#control-automation-with-code-annotations}

コードアノテーションを使用して、個々のテストをDatadogの隔離や無効化から保護したり、自動再試行から除外したりします。フレームワークによる明示的な再試行は引き続き利用可能です。

サポートされている言語、例、およびバージョン要件については、[コードアノテーションによるテスト自動化の制御][23]を参照してください。

## 不安定なテストのライフサイクルを自動化するためのポリシーの設定 {#configure-policies-to-automate-the-flaky-test-lifecycle}

リポジトリごとに不安定なテストの処理方法を管理するための、自動化された不安定なテストポリシーを設定します。例えば、デフォルトブランチで不安定になったテストを自動的に隔離し、30日経過しても修正されない場合は無効にすることができます。

1. [Flaky Management] ページの右上にある {{< ui >}}Policy Settings{{< /ui >}} ボタンをクリックします。[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][13]を開き、{{< ui >}}Flaky Test Policies{{< /ui >}}行をクリックして組織のデフォルトポリシーを設定するか、リポジトリごとに上書きすることもできます。
2. 設定するリポジトリを検索して選択します。これにより、{{< ui >}}Flaky Test Policies{{< /ui >}}サイドパネルが開きます。
    {{< img src="tests/flaky-policies-4.png" alt="ポリシーを設定するための [Edit Policies](ポリシーの編集) フライアウトが開いた状態の [Flaky Test Policies](不安定なテストのポリシー) ページ。" style="width:100%;" >}}

3. トグルを使用して特定の自動アクションを有効にし、自動化ルールを使用してテストの隔離、無効化、再試行の方法をさらにカスタマイズします:
   <table>
     <thead>
       <tr>
         <th>アクション</th>
         <th>説明</th>
       </tr>
     </thead>
     <tbody>
       <tr>
         <td>{{< ui >}}Quarantine{{< /ui >}}</td>
         <td>
           <p>トグルをオンにすると、このリポジトリで不安定なテストを隔離できるようになります。</p>
           <p>以下に基づいて自動化ルールをカスタマイズします: </p>
           <ul>
             <li>{{< ui >}}Time{{< /ui >}}: テストの状態が <code>Active</code> 指定された日数続いた場合、テストを隔離します。このルールは毎日12:15 UTCにトリガーされます。</li>
             <li>{{< ui >}}Branch{{< /ui >}}: 次の条件に当てはまる <code>Active</code> テストを隔離します。指定された 1 つ以上のブランチで不安定になった場合です。</li>
             <li>{{< ui >}}Failure rate{{< /ui >}}: 次の条件に当てはまる <code>Active</code> テストを隔離します。過去 7 日間の失敗率が指定されたしきい値以上になった場合です。このルールは15分ごとにトリガーされます。</li>
           </ul>
         </td>
       </tr>
       <tr>
         <td>{{< ui >}}Disable{{< /ui >}}</td>
         <td>
           <p>トグルをオンにして、このリポジトリで不安定なテストを無効化できるようにします。隔離した後や、特定のブランチを不安定さから保護するためにこれを行うことができます。</p>
           <p>以下に基づいて自動化ルールをカスタマイズします: </p>
           <ul>
             <li>{{< ui >}}State and time{{< /ui >}}: 指定された状態が指定された日数続いた場合にテストを無効化します。このルールは毎日12:30 UTCにトリガーされます。</li>
             <li>{{< ui >}}Branch{{< /ui >}}：無効化します <code>Active</code> または <code>Quarantined</code> 1つ以上の指定されたブランチで不安定になった場合にテストを無効にします。</li>
             <li>{{< ui >}}Failure rate{{< /ui >}}：無効化します <code>Active</code> または <code>Quarantined</code> 過去7日間の失敗率が指定されたしきい値以上になった場合にテストを無効にします。このルールは15分ごとにトリガーされます。</li>
           </ul>
         </td>
       </tr>
       <tr>
         <td>{{< ui >}}Attempt&nbsp;to&nbsp;Fix{{< /ui >}}</td>
         <td>不安定なテストを修正しようとする際、修正を含むコミットに対して指定された回数だけ自動的にテストを再試行します。</td>
       </tr>
       <tr>
         <td>{{< ui >}}Fixed{{< /ui >}}</td>
         <td>
           <p>不安定なテストが 30 日間不安定でなくなった場合、自動的に [Fixed](修正済み) 状態に移行します。この自動化はデフォルトの動作であり、カスタマイズすることはできません。</p>
           <p>{{< ui >}}Disabled{{< /ui >}}状態のテストは、この自動化の対象外となり、自動的に{{< ui >}}Fixed{{< /ui >}}に移行されることはありません。無効化されたテストはCIでスキップされるため、Datadogはそれらが依然として不安定かどうかを判断するシグナルを得られません。無効化されたテストを再度対象にするには、状態を {{< ui >}}Active{{< /ui >}} または {{< ui >}}Quarantined{{< /ui >}} に変更します。</p>
           <p>Datadogが不安定なテストを自動的に{{< ui >}}Fixed{{< /ui >}}に移行する前に、そのテストが修正されたのではなく壊れている可能性があるかどうかを確認します。壊れたテストとは、最近の実行がすべて失敗し、過去7日間の失敗率が100%になっている不安定なテストのことです。Datadogはこれらのテストを自動的に修正済みとしてマークしません。これにより、失敗し続けている隔離されたテストが再びCIを壊すことを防ぎます。</p>
           <p>[Flaky Tests Management] エクスプローラーで {{< ui >}}Broken test{{< /ui >}} ファセットを使用して、これらのテストを特定します。次の条件でフィルタリングします <code>broken_test:true</code> 過去 7 日間の失敗率が 100% のテストを表示するには、</p>
         </td>
       </tr>
     </tbody>
   </table>

## 不安定なテストの推移を追跡する{#track-evolution-of-flaky-tests}

`test_optimization.test_management.flaky_tests`の標準メトリクスを使用して、不安定なテスト数の推移を追跡します。このメトリクスには以下のタグが付与されており、詳細な件数の調査に役立ちます。

- `repository_id`
- `test_service`
- `branch`
- `flaky_status`
- `test_codeowners`
- `flaky_category`

`branch`タグは、過去30日間にリポジトリのデフォルトブランチでテストが不安定になった場合にのみ存在します。これにより、関連性がない可能性がある、機能ブランチでのみ不安定さを示したテストを除外できます。リポジトリのデフォルトブランチは、[Repository Settings][2](リポジトリ設定) で設定できます。

## 不安定なテストを調査する{#investigate-a-flaky-test}

特定の不安定なテストの詳細を確認するには、各行の末尾にあるアクションメニューの次のオプションを使用します。

- {{< ui >}}View Last Failed Test Run{{< /ui >}}: サイドパネルを開き、テストの最新の失敗した実行の詳細を表示します。
- {{< ui >}}View related test executions{{< /ui >}}: [Test Optimization Explorer][3] を開き、そのテストの最近の実行結果をすべて表示します。

## 不安定なテストの作業項目を作成する{#create-work-items-for-flaky-tests}

不安定なテストについては、作業項目を作成し、[Work Management][4] を使用して修正に向けた作業を追跡できます。{{< ui >}}Create Work Item{{< /ui >}} ボタンをクリックするか、各行の末尾にあるアクションメニューを使用します。

## 不安定なテストの修正を確認する{#confirm-fixes-for-flaky-tests}

不安定なテストを修正すると、Test Optimization の修正フローにより、テストを複数回再試行して修正を確認できます。修正フローを有効にするには:

1. 修正するテストについて、Flaky Tests Management UI で {{< ui >}}Link commit to Flaky Test fix{{< /ui >}} をクリックします。
1.  表示された、不安定なテストの一意のキーをコピーします(例: `DD_ABC123`)。
1.  修正のための Git コミットタイトルまたはメッセージにテストキーを含めます(例: `git commit -m "DD_ABC123"`)。
1. Datadog がテストキーを検出すると、そのテストの修正フローが自動的にトリガーされます。キーは、最新のコミットに含まれている必要はありません。Datadog が直前のコミットもチェックするため、複数のコミットをまとめてプッシュした場合や、CI(継続的インテグレーション) プロバイダーが最新のコミットのみを報告した場合でも、フローはトリガーされます。修正フロー:
    -  修正しようとしているテストを 20 回(または [Flaky Test Policies の設定](#configure-policies-to-automate-the-flaky-test-lifecycle)で指定した再試行回数)再試行します。
      - すべての再試行に、テスト実行イベント内の `@test.test_management.is_attempt_to_fix:true` のタグを付けます。
      - 最初の実行後の再試行は、テストスパンとして課金されません。詳細については、[CI/CD 最適化の課金][22] を参照します。
    - たとえ `Disabled` とマークされていても、テストを実行します。
    - すべての再試行が成功した場合、Flaky Tests Management UI で修正を {{< ui >}}in progress{{< /ui >}} とマークし、修正に使用されたブランチに関連付け、そのブランチがマージされるのを待ちます。
      - テスト実行イベントで、最後のテスト再試行に `@test.test_management.attempt_to_fix_passed:true` のタグを付けます。
      - 14 日間の [猶予期間](#grace-period-mechanism)を開始し、修正がリポジトリ全体に反映されるまでの時間を確保します。
    - いずれかの再試行が失敗した場合は、テストの現在の状態(`Active`、`Quarantined`、または `Disabled`)を維持します。
      - テスト実行イベントで、最後のテスト再試行に `@test.test_management.attempt_to_fix_passed:false` のタグを付けます。

<div class="alert alert-danger">Cypress の場合、この修正フローには <a href="https://docs.cypress.io/app/core-concepts/test-isolation">テストの分離</a>が有効になっている必要があります。～では <code>testIsolation: false</code>、修正を試みる際の再試行は実行されません。<a href="/tests/setup/javascript/?tab=cypress#retries-require-cypress-test-isolation">再試行には Cypress のテスト分離が必要です</a>も参照してください。</div>

### 進行中の修正を追跡する{#track-fixes-that-are-in-progress}

修正フローの実行が成功すると、Flaky Tests Management は修正を含むブランチを追跡し、修正がリポジトリのデフォルトブランチに到達するまで {{< ui >}}Fix in progress{{< /ui >}} インジケーターを表示します。関連付けられたプルリクエストがマージされると、テストは自動的に `Fixed` に移動し、インジケーターが削除されます。修正がデフォルトブランチに直接プッシュされた場合、テストは直ちに `Fixed` とマークされます。

要件と制限事項:
- Datadog がプルリクエストのマージ Webhook を受信できるように、サポートされている SCM(ソースコード管理) プロバイダー(GitHub、GitLab、または Azure DevOps) 向けに Source Code Integration を設定する必要があります。[Source Code Integration のセットアップ][17] を参照します。
- 修正フローの実行後に機能ブランチの名前を変更または削除すると、Datadog がマージを検出できなくなります。
- 修正から 3 か月を超えたブランチは監視されなくなるため、追跡を更新するには修正フローを再実行します。
- SCM プロバイダーがサポートされていない場合、または Source Code Integration が設定されていない場合、Datadog はマージを自動的に検出できません。修正がデプロイされた後、手動でテストを `Fixed` に移行します。

### 猶予期間メカニズム{#grace-period-mechanism}

不安定なテストを修正した後、その修正がすべてのブランチに反映されるまで時間がかかることがあり、古いブランチでテストが不安定なままになる可能性があります。猶予期間メカニズムにより、修正適用後に古いブランチで不安定なテストが表示されるのを防ぎます。

[修正フロー](#confirm-fixes-for-flaky-tests)を使用して修正に成功したすべての不安定なテストには、14 日間の猶予期間が適用されます。この期間中、Datadog は猶予期間開始前のステータスに基づいてテストを処理します。
- テストが {{< ui >}}Active{{< /ui >}} または {{< ui >}}Quarantined{{< /ui >}} であった場合、Datadog はそのテストを {{< ui >}}Quarantined{{< /ui >}} として扱います。
- テストが {{< ui >}}Disabled{{< /ui >}} であった場合、Datadog はそのテストを {{< ui >}}Disabled{{< /ui >}} として扱います。

この方法は、不要な CI の失敗を回避し、開発者の時間を節約します。

## Bits による AI を活用した不安定なテストの修正{#bits-ai-powered-flaky-test-fixes}

Test Optimization が不安定なテストを検出すると、[Bits Code][16] がそのテストを自動的に診断し、修正できます。Bits Code はテストの失敗パターンを分析し、本番環境に対応したコード変更を生成します。その後、Bits Code の提案から直接 GitHub プルリクエストを作成できます。

Bits Code が修正を作成するには、不安定なテストが以下の基準を満たしている必要があります。
- **失敗率**: 5% 以上
- **無駄な時間**: 2 時間以上
- **失敗したパイプライン**: 2 つ以上のパイプライン
- **ブランチ**: デフォルトブランチで不安定になったことがある
- **失敗した実行**: `@error.message` タグと `@test.source.file` タグの両方を含む失敗した実行が少なくとも 1 つ必要

{{< img src="tests/bits_ai_flaky_test_fixes-2.png" alt="不安定なテストに対する修正案を表示する Bits Code" style="width:100%;" >}}

### セットアップ{#setup}

Bits Code が不安定なテストの修正を提案できるようにするには、[Bits Code ドキュメント][16] のセットアップ手順に従って、Test Optimization 向けに Bits Code を有効にします。Bits Code は、Test Optimization によって検出された不安定なテストの修正を自動的に作成します。

Bits Code を有効にした後、不安定なテストを表示する際に {{< ui >}}Generate fix{{< /ui >}} をクリックします。

## AI を活用した不安定なテストの分類{#ai-powered-flaky-test-categorization}

Flaky Tests Management は AI(人工知能)を使用して、実行パターンとエラーシグナルに基づき、各不安定なテストに根本原因のカテゴリを自動的に割り当てます。これにより、不安定なテストのフィルタリング、トリアージ、優先順位付けをより効果的に行うことができます。

<div class="alert alert-info">テストが分類の対象となるには、失敗した実行が少なくとも1つあり、その実行に <code>@error.message</code> の両方の <code>@error.stack</code> タグが含まれている必要があります。テストが最近検出された場合、分類が完了するまでに数分かかることがあります。</div>

### カテゴリ{#categories}

| カテゴリ                | 説明|
|-------------------------|-------------|
| {{< ui >}}Concurrency{{< /ui >}}         | 安全でない、または予期しない方法で相互作用する複数のスレッドを呼び出すテスト。不安定さは、例えば、実行順序に関する暗黙的な前提から生じる競合状態によって引き起こされ、特定のテスト実行でデッドロックにつながります。|
| {{< ui >}}Randomness{{< /ui >}}          | ランダムデータ生成器の結果を使用するテスト。テストがすべてのケースを考慮していない場合、断続的に失敗することがあります(例: 乱数生成器の結果が 0 の場合のみ)。|
| {{< ui >}}Floating Point{{< /ui >}}      | 浮動小数点演算の結果を使用するテスト。浮動小数点演算では、精度に関するオーバーフローやアンダーフロー、加算の非結合性などが生じる可能性があり、適切に考慮しないと、結果に一貫性がなくなることがあります（例：アサーションで浮動小数点演算の結果を厳密な実数値と比較する場合）。|
| {{< ui >}}Unordered Collection{{< /ui >}}| 順序付けされていないコレクションオブジェクトに対して、特定の反復順序を前提とするテスト。順序が指定されていないため、固定順序を前提とするテストは、さまざまな理由（例：コレクションクラスの実装）で不安定になる可能性が高いです。|
| {{< ui >}}Too Restrictive Range{{< /ui >}}| 有効な出力範囲の一部のみを受け入れるアサーションを持つテスト。考慮されていないコーナーケースで断続的に失敗します。|
| {{< ui >}}Timeout{{< /ui >}}             | 個別のテストまたはテストスイートの時間制限が原因で失敗するテスト。これには、実行時間制限（例：単一のテストやスイート全体）を超過し、実行時間の変動により断続的に失敗するテストが含まれます。|
| {{< ui >}}Order Dependency{{< /ui >}}    | 別のテストによって変更される共有値やリソースに依存するテスト。テスト実行順序を変更すると、それらの依存関係が壊れ、一貫性のない結果が生じる可能性があります。|
| {{< ui >}}Resource Leak{{< /ui >}}       | 外部リソースの処理が不適切なテスト（例：メモリの解放に失敗する）。そのリソースを再利用する後続のテストが不安定になる可能性があります。|
| {{< ui >}}Asynchronous Wait{{< /ui >}}   | 非同期呼び出しを行うか、要素の読み込み・レンダリングを待つ際に、完了を明示的に確認せず、代わりに固定時間だけ待機することが多いテスト。呼び出しやレンダリングに遅延時間よりも時間がかかると、テストは失敗します。|
| {{< ui >}}IO{{< /ui >}}                  | 入出力の処理が原因で不安定になるテスト(例: 書き込み中にディスク容量が不足すると失敗するテスト)。|
| {{< ui >}}Network{{< /ui >}}             | ネットワークの可用性に依存するテスト（例：サーバーへのクエリ）。ネットワークが利用できない、または混雑している場合、テストが失敗することがあります。|
| {{< ui >}}Time{{< /ui >}}                | システム時刻に依存し、精度やタイムゾーンの違いによって不安定になる可能性があるテスト(例: UTC(協定世界時)で日付が変わると失敗する)。|
| {{< ui >}}Environment Dependency{{< /ui >}} | 特定の OS(オペレーティングシステム)、ライブラリのバージョン、またはハードウェアに依存するテスト。ある環境では成功しても別の環境では失敗することがあり、特に使用するマシンが非決定的に変わるクラウド CI(継続的インテグレーション)環境ではその傾向が顕著です。|
| {{< ui >}}Unknown{{< /ui >}}             | 不明な理由で不安定になるテスト。|

## コード所有者が割り当てられる仕組み{#how-code-owners-are-assigned}

Flaky Tests Managementは、テスト実行で報告された`CODEOWNERS`ファイルに基づいて、各不安定なテストにコード所有者を割り当てます。不安定なテストがデフォルトブランチで実行されるたびに、Flaky Tests Managementはその実行に合わせてテストのコード所有者を更新します。`CODEOWNERS`ファイルを変更した後、次にデフォルトブランチでテストが実行されると、新しいコード所有者が表示されます。

不安定なテストがデフォルトブランチで一度も実行されていない場合、そのテストが不安定になった実行によって報告されたコード所有者が保持されます。

## 通知を受け取る{#receive-notifications}

通知を設定して、不安定なテストへの変更を追跡します。通知は次の場合に送信されます:
- リポジトリのデフォルトブランチで新しい不安定なテストが検出された場合。
- ユーザーまたはポリシーが不安定なテストの状態を変更した場合。
- 不安定なテストの修復フローが成功または失敗した場合。

通知はメールアドレスまたはSlackチャンネルに送信でき（[Datadog Slackインテグレーション][5]を参照）、テストのコード所有者に基づいてメッセージをルーティングできます。複数のコード所有者が指定されている場合、通知ルールを一致させるには、不安定なテストが指定されたすべてのコード所有者によって所有されている必要があります。コード所有者が指定されていない場合、選択されたすべての受信者に、リポジトリ内のすべての不安定なテストの変更が通知されます。CI/CD最適化設定の[{{< ui >}}Flaky Test Policies{{< /ui >}}][13]サイドパネルから、各リポジトリの通知を設定します。Flaky Tests Management が不安定なテストにコード所有者を割り当てる仕組みについては、[コード所有者が割り当てられる仕組み](#how-code-owners-are-assigned)セクションを参照してください。

通知は、ノイズを減らすために短時間でまとめて送信されます。週次ダイジェストのサマリーは、コード所有者が設定されている通知ルールにのみ送信されます。

### 通知タイプ {#notification-types}

| 通知タイプ | 説明 |
|---|---|
| {{< ui >}}New flaky test detected{{< /ui >}} | リポジトリのデフォルトブランチで新しい不安定なテストが検出されます。|
| {{< ui >}}Test quarantined{{< /ui >}} | 自動ポリシールール(時間、ブランチ、または失敗率に基づくルール)によってテストが隔離されます。|
| {{< ui >}}Test disabled{{< /ui >}} | 自動ポリシールール(時間、ブランチ、または失敗率に基づくルール)によってテストが無効化されます。|
| {{< ui >}}Fix successful{{< /ui >}} | テストが修復フローのすべての再試行に成功し、[fix in progress](修正進行中)とマークされます。|
| {{< ui >}}Fix failed{{< /ui >}} | 修復フロー中にテストが失敗します。|
| {{< ui >}}Manual state change{{< /ui >}} | ユーザーが不安定なテストの状態を手動で変更します。|
| {{< ui >}}Weekly digest summary{{< /ui >}} | **ベータ版**: 毎週月曜日に送信され、不安定なテストの現在の状態と前週からの変更をリポジトリとコード所有者別に報告する週次サマリーです。コード所有者が設定されている通知ルールにのみ送信され、各ルールの通知設定から無効にできます。 |

{{< img src="tests/flaky_management_notifications_settings-3.png" alt="通知設定のUI。" style="width:100%;" >}}

## 互換性 {#compatibility}

Flaky Tests Management機能を使用するには、テストフレームワークに対してDatadogのネイティブインスツルメンテーションを使用する必要があります。以下の表は、不安定なテストの隔離、無効化、修正の試行に必要な各 Datadog SDK(ソフトウェア開発キット)の最小バージョンを示しています。セットアップ情報を確認するには、言語名をクリックします。

| 言語        | 隔離と無効化          | 修正の試行               |
| --------------- | ----------------------------- | ---------------------------- |
| [.NET][6]       | 3.13.0+                       | 3.23.0+                      |
| [Go][7]         | ddtest 1.14.0+                | ddtest 1.14.0+               |
| [Java][8]       | 1.47.0+                       | 1.52.0+                      |
| [JavaScript][9] | 5.44.0+                       | 5.59.0+                      |
| [Python][10]    | 3.3.0+                        | 3.8.0+                       |
| [Ruby][11]      | 1.13.0+                       | 1.17.0+                      |
| [Swift][12]     | 2.6.1+                        | 2.6.1+                       |

## トラブルシューティング {#troubleshooting}

### 不安定なテストのコードオーナーが最新ではない {#code-owners-on-a-flaky-test-are-out-of-date}

不安定なテストのコードオーナーは、デフォルトブランチでテストが実行されたときに更新されます。`CODEOWNERS`ファイルを変更しても不安定なテストに古いコードオーナーが表示される場合は、以下を確認します。

- **変更後、デフォルトブランチでテストが実行されていません。**デフォルトブランチでテストスイートを実行します。
- **テスト実行でコードオーナーが報告されていません。**[Test Optimization Explorer][19] で、テスト実行の {{< ui >}}Test Code Owners{{< /ui >}} ファセットを確認します。空の場合は、Datadog SDK または `datadog-ci` がファイルを見つけられるように、`CODEOWNERS` ファイルが [サポートされている場所][20] のいずれかにあることを確認します。JUnit XML レポートについては、[コードオーナーの追加][21] を参照します。

### 無効化された不安定なテストは自動的に [Fixed](修正済み) に移動しない {#disabled-flaky-tests-are-not-automatically-moved-to-fixed}

Datadog は、不安定な状態が 30 日間解消された後でも、{{< ui >}}Disabled{{< /ui >}} テストを自動的に {{< ui >}}Fixed{{< /ui >}} 状態に移動しません。無効化されたテストは CI でスキップされるため、Datadog はテスト実行データを受信できず、依然として不安定かどうかを確認できません。

無効化されたテストを修正するには、次のいずれかを行います。

- [修正を試みる修復フロー](#confirm-fixes-for-flaky-tests)をトリガーします。このフローは、テストが無効化されている間も再試行し、修正が確認されてマージされると、テストを {{< ui >}}Fixed{{< /ui >}} に移動します。
- [状態ドロップダウン](#change-a-flaky-tests-state)を使用して、テストの状態を手動で{{< ui >}}Active{{< /ui >}}または{{< ui >}}Quarantined{{< /ui >}}に変更します。テストが再び不安定にならない限り、Datadog は次回の自動実行時にテストを自動的に {{< ui >}}Fixed{{< /ui >}} に移動します。

### Slack 通知が配信されない {#slack-notifications-are-not-delivered}

Slack 通知が配信されない場合は、通知ルールが `@slack-ACCOUNT-CHANNEL` 形式を使用していることを確認します。

`@slack-CHANNEL` (アカウント名なし)を使用している場合、通知は最初に構成された Slack アカウントにルーティングされます。複数の Slack ワークスペースを持つ組織の場合、これが意図したワークスペースではない可能性があります。

アカウント名を確認するには、[Slack インテグレーションタイル][5] に移動し、
使用するワークスペースの {{< ui >}}Account Name{{< /ui >}} フィールドを確認します。

### 修正をリンクした後に、修正を試みる修復フローが開始されない{#attempt-to-fix-remediation-does-not-trigger-after-linking-a-fix}

テストキー(例: `DD_ABC123`)をコミットに含めると、Datadog はテスト実行をトリガーしたコミットと、その直前の最大 10 件のコミットをスキャンします。修復フローが開始されない場合は、以下を確認します。

- **キーが古いコミットに含まれている。**Datadog は、トリガーとなったコミットと、その直前の最大 10 件のコミットのみをスキャンします。一度に 10 件を超えるコミットをプッシュする場合は、トリガーとなるコミット、またはその直前の 10 件のコミットのいずれかにキーを含めます。
- **修正がスカッシュマージされた。**スカッシュマージは元のコミットを 1 つのコミットに結合するため、Datadog はスカッシュコミットのメッセージのみを読み取り、スカッシュ前の個々のコミットはスキャンされなくなります。ほとんどのプロバイダーはスカッシュコミットに元のコミットメッセージを含めるため、いずれかのコミットに含まれるキーは保持されます。プロバイダーがそれらを省略する場合は、スカッシュコミットのメッセージにキーを追加します。
- **キーが期待される形式と一致しない。**コミットのタイトルまたはメッセージには、Flaky Tests Management UI に表示されている正確なキー(例: `DD_ABC123`)を使用します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test/flaky
[2]: https://app.datadoghq.com/source-code/repositories
[3]: /ja/tests/explorer
[4]: /ja/incident_response/work_management
[5]: /ja/integrations/slack/?tab=datadogforslack
[6]: /ja/tests/setup/dotnet/
[7]: /ja/tests/setup/go/
[8]: /ja/tests/setup/java/
[9]: /ja/tests/setup/javascript/
[10]: /ja/tests/setup/python/
[11]: /ja/tests/setup/ruby/
[12]: /ja/tests/setup/swift/
[13]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[16]: /ja/bits_ai/bits_code/
[17]: /ja/integrations/guide/source-code-integration/
[18]: /ja/api/latest/test-optimization/
[19]: /ja/tests/explorer/
[20]: https://docs.github.com/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[21]: /ja/tests/setup/junit_xml/#adding-code-owners
[22]: /ja/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[23]: /ja/tests/flaky_management/code_annotations/