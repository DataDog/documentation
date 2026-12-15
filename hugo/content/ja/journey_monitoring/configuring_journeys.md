---
aliases:
- /ja/journey_monitoring/guide/
- /ja/journey_monitoring/guide/configuring_journeys/
description: ジャーニーを定義し、Product Analytics、RUM、Syntheticによるカバレッジを追加します。
further_reading:
- link: /journey_monitoring/
  tag: ドキュメント
  text: Journey Monitoring の概要
- link: /journey_monitoring/details_report/
  tag: ドキュメント
  text: ジャーニー詳細レポートの概要
title: ジャーニーの構成
---
## 概要 {#overview}

このページでは、重要なユーザーフローを表すジャーニーを構成し、その健全性を可視化します。

[イベントベースのジャーニー][28]の構成には 3 つのステップがあります。

1. ジャーニーを作成し、そのユーザーフローを定義します。
2. 重要な技術的ステップを表す[リアルユーザーモニタリング (RUM) オペレーション][21]を追加します。
3. ジャーニーを対象とする[Synthetic テスト][24]を追加します。

これらのステップを完了した後、ジャーニーの[主要業績評価指標 (KPI)][26]、オペレーション、[サービスレベル目標 (SLO)][25]、テスト、および[バリアント][3]を検証します。

[Synthetics のみの構成][29]では、[テストスイート][14]が自動的にジャーニーとして表示されます。

## Journey Monitoring を使用するタイミング {#when-to-use-journey-monitoring}

Journey Monitoring は、エンドツーエンドのフローにおけるユーザーの行動と技術的な健全性を統合して把握します。これは、複数の製品にわたる個別の構成が必要となるフローを監視およびトラブルシューティングするための主要な場所として機能します。

一般的な代替手段は次のとおりです:

- **RUM**: 
  - [RUM セッションエクスプローラーのファネル][30]、または RUM イベントに基づくファネルウィジェット
  - ボタンクリックやページビューなど、ユーザーアクティビティを追跡するウィジェット
  - フローのボリューム、完了までの時間、または完了したジャーニーを測定するカスタムメトリクスまたはアクション
  - 重要な技術的ステップを表し、ジャーニー内では Critical Operations で表現できる[カスタムバイタル][31]
- **Synthetic Monitoring & Testing**: 同じフローをカバーしているものの、ジャーニーのテストスイートに整理されていない複数のテスト
- **[Product Analytics][22]**: エンドツーエンドのフロー全体にわたる行動を追跡するファネル、ジャーニーパス、またはその他の可視化機能

Journey Monitoring は、Product Analytics を使用してユーザーの行動とエクスペリエンスを把握し、RUM を使用してパフォーマンスと可用性を評価し、Synthetic テストを使用してリグレッションを検出し、[ジャーニーのアップタイム][17]を測定します。

## 始める前に {#before-you-begin}

[Journey Monitoring の前提条件][1]を確認します。Journey Monitoring を利用するには、サポートされている少なくとも 1 つの製品の有効なトライアルまたは有料サブスクリプションが必要です。

構成ステップごとに必要な製品は異なります:

- アクションイベントまたはビューイベントを使用してジャーニーを定義するには、RUM と Product Analytics のプレビュー、トライアル、または有料アクセスが必要です。
- Critical Operations のデータを追加するには、[RUM without Limits&trade;][4]の有効なトライアルまたは有料サブスクリプションが必要です。
- Synthetic カバレッジを追加するには、[Synthetic Browser Tests][12]または[Synthetic Mobile Tests][13]の有効なトライアルまたは有料サブスクリプションが必要です。

### 権限とロール {#permissions-and-roles}

Journey Monitoring は複数の製品のアセットを使用するため、ジャーニーおよびリンクされたアセットへのアクセス権は各製品の権限に依存します。アクセス要件については、[Journey Monitoring のロールと権限][15]を参照します。

ジャーニーを作成または編集するには、以下の権限が必要です。

- ロールに Journey Monitoring の書き込みアクセス権が必要です。
- ジャーニーの Synthetic テストスイートを作成するには、Synthetic Monitoring の書き込みアクセス権も必要です。その権限がない場合、Datadog はテストスイートなしでジャーニーを作成します。必要なアクセス権を取得した後で追加します。

## ステップ 1: ジャーニーの作成 {#step-1-create-a-journey}

### RUM と Product Analytics {#rum-and-product-analytics}

RUM のアクションイベントまたはビューイベントを使用して、イベントベースのジャーニーを定義します。

#### ユーザーフローの選択 {#choose-a-user-flow}

ビジネス成果をサポートする重要なユーザーフローのジャーニーを作成します。ジャーニーは複数のステップにまたがり、重要なアクションを表す必要があります。

各ジャーニーに焦点を絞るために、以下のガイドラインに従います:

**推奨事項:** 

- 個別のユーザーフローごとに別々のジャーニーを作成します。
- 共有の開始イベントと終了イベントを使用して、[アップストリームおよびダウンストリームのジャーニー][16]を明らかにします。
- 1 つの高レベルなジャーニーと属性フィルターを使用して、米国や英国のユーザーなど、コホートを比較します。

**避けること:** 

- 単一の短いインタラクションに対してジャーニーを作成すること。代わりに Critical Operations を使用します。
- 複数の異なるユーザーフローを 1 つのジャーニーにまとめること。
- 国など、属性値のみが異なる重複したジャーニーを作成すること。

#### 作成方法の選択 {#choose-a-creation-method}

監視するユーザーフローがわかっている場合は、手動でジャーニーを作成します。Datadog がユーザーアクティビティから特定したフローを使用するには、[推奨ジャーニー][2]から開始します。

ジャーニーを作成するには: 

1. **[Digital Experience > Journey Monitoring]**(デジタルエクスペリエンス > ジャーニーモニタリング)に移動します。
2. **[New Journey]**(新規ジャーニー)をクリックするか、マップまたはカタログから推奨ジャーニーを選択します。
3. フロントエンドアプリケーションを選択します。
4. ジャーニー名を入力します。
5. 1 つ以上の開始イベントを選択します。
6. 1 つ以上の終了イベントを選択します。
7. 必要に応じて、説明、属性フィルター、担当チーム、タグ、またはバリアントを追加します。
8. **[Save Journey]**(ジャーニーを保存)をクリックします。

推奨ジャーニーには、事前設定された名前、説明、開始イベント、および終了イベントが含まれています。保存する前に、これらのフィールドを確認します。ジャーニーを保存すると、Datadog でその[詳細レポート][5]が開きます。

#### 開始条件と終了条件の定義 {#define-start-and-end-conditions}

アクションイベント、ビューイベント、またはその両方を選択します。[ファネル][27]は、選択したイベントに基づいて更新され、各ステップのボリューム、コンバージョン率、および平均コンバージョン時間を表示します。

##### 複数の開始イベントと終了イベント{#multiple-start-and-end-events}

複数の開始イベントは、同じユーザーフローへの複数の入り口を表すことができます。複数の終了イベントは、複数の有効な終了地点を表すことができます。

イベントを追加するたびに、ジャーニーの定義が広がります。開始イベントや終了イベントが多すぎると、ジャーニーの範囲が不明確になり、KPIの精度が低下する可能性があります。

##### 属性フィルター{#attribute-filters}

ジャーニーレベルの属性を使用すると、社内ユーザーなどの広範なコホートを含めたり除外したりできます。個々の開始条件および終了条件の属性によって、フローがさらに絞り込まれます。

重要な属性フィルターをジャーニーの名前や説明に含めると、ユーザーがそのKPIの範囲を理解しやすくなります。

##### リファラーパス {#referrer-paths}

リファラーパスを使用すると、開始イベントや終了イベントを特定のページビューの後に続くインスタンスに限定できます。これらは、複数のジャーニーコンテキストに現れるイベントと、特定のジャーニーに属するインスタンスを区別するのに役立ちます。

##### 意味のある開始イベントと終了イベントの選択 {#select-meaningful-start-and-end-events}

開始イベントは、ジャーニーを明確に開始し、ユーザーの意図的なアクションを表すものである必要があります。

<div class="alert alert-danger">ジャーニーの完了を確認できる終了イベントを選択します。[<strong>Pay</strong>](支払い) または [<strong>Submit</strong>](送信) をクリックしても、成功したことは確認できません。後続のイベントで成功を確認できる場合は、そのイベントを使用して、失敗した試行が完了したジャーニーとしてカウントされないようにします。</div>

例: 

- **サインインジャーニー**
  - 開始: ユーザーがサインインページを開く
  - 終了: アプリケーションがユーザーをホーム画面にリダイレクトする
  - 終了イベントとして避けるべきもの: ユーザーが [**Sign in**](サインイン) をクリックする
- **チェックアウトジャーニー**
  - 開始: ユーザーがチェックアウトページを開く
  - 終了: アプリケーションが支払い確認モーダルを表示する
  - 終了イベントとして避けるべきもの: ユーザーが [**Pay**] をクリックする
- **フォーム送信ジャーニー**
  - 開始: ユーザーがフォームを開く
  - 終了: アプリケーションが送信確認メッセージを表示する
  - 終了イベントとして避けるべきもの: ユーザーが [**Submit**] をクリックする

#### バリアントの追加{#add-variants}

バリアントは、ジャーニーの開始から終了までの一般的な中間イベントのシーケンスを表します。バリアントを追加して、さまざまなパス間で KPI とテレメトリデータを比較します。

#### タグと所有権の追加{#add-tags-and-ownership}

タグとチームの所有権は、チームが関連するジャーニーを見つけ、[ジャーニーカタログ][20]をフィルタリングするのに役立ちます。一貫した命名規則とタグ付け規則により、カタログの拡大に合わせてジャーニーを整理できます。

### Synthetics のみ{#synthetics-only}

Synthetic Monitoring & Testing のみを使用している場合、テストスイートは自動的にジャーニーとして表示されます。別のテストスイートを作成してジャーニーを追加します。

## ステップ 2: クリティカルオペレーションの追加{#step-2-add-critical-operations}

クリティカルオペレーションは、ジャーニーにおける重要なアクションの可用性とレイテンシーを測定します。これらを使用して、技術的なパフォーマンスがユーザーの離脱に影響しているかどうかを調査します。

リンクされたオペレーションの SLO は、[ジャーニーのステータス][6]に寄与します。

### 一致するオペレーションの確認{#review-matching-operations}

Datadog は時間相関を使用して、ジャーニーの一部である可能性のある既存のオペレーションを特定します。これらのオペレーションは、詳細レポートに [**Matching**](一致) として表示されます。

ユーザーがジャーニーを完了する過程で遭遇するオペレーションのみをリンクします。

{{< img src="journey_monitoring/journey-monitoring-matching-operations.png" alt="実行回数、成功率、レイテンシー、SLO 作成オプションとともに、時間に基づいて一致するオペレーションを表示する Journey Monitoring の詳細レポート。" style="width:100%;" >}}

### オペレーションの作成{#create-operations}

重要なアクションを表す一致するオペレーションがない場合は、計測方法を選択してください。

- **RUM SDK APIs**: [フロントエンドアプリケーションコードでオペレーションを計測し][10]、その開始、成功、失敗を明示的に報告します。この方法ではオペレーションのライフサイクルを正確に制御できますが、コードの変更が必要です。
- **Datadog UI**: [Datadog でオペレーションを作成し][8]、取り込まれた RUM イベントから開始、成功、失敗の条件を選択します。オペレーションカタログ、またはジャーニー詳細レポートの [Operations](オペレーション) テーブルから作成できます。この方法はコードの変更を必要としませんが、Datadog がすでに収集しているイベントに依存するため、失敗の捕捉精度は低くなります。

[Datadog MCP Server の `create_rum_operation` ツール][32]および [RUM Operations API][9] でも、RUM イベントの条件に基づいて UI で設定するオペレーションを作成できます。Datadog は、ジャーニー詳細レポートから作成されたオペレーションを自動的にリンクします。それ以外の場所で作成したオペレーションは、作成後にジャーニーへリンクします。

### オペレーションの管理{#manage-operations}

[**Manage Operations**](オペレーションの管理) を選択して、ジャーニーにオペレーションを追加したり、ジャーニーから削除したりします。

オペレーションのリンク: 

- そのオペレーションをジャーニーのクリティカルパスの一部として識別します
- そのオペレーションの SLO をジャーニーのステータスに追加します
- そのオペレーションに SLO がまだ 1 つもない場合、目標値 99% の可用性 SLO を作成します

### オペレーションの SLO の管理{#manage-operation-slos}

Datadog がジャーニーへの貢献度を評価するには、リンクされた各オペレーションに少なくとも 1 つの SLO が必要です。オペレーションには、可用性 SLO、レイテンシー SLO、またはその両方を設定できます。ガイダンスについては、[Best practices for creating SLOs on Critical Operations][11] を参照します。

<div class="alert alert-tip">
ジャーニーのコンバージョンに最も大きな影響を与えるオペレーションから始めます。必要に応じてオペレーションを追加します。
<ul>
<li>ユーザーのサインインジャーニーでは、有効な認証情報によって認証が成功することを確認するために、最終的なサインインアクションを監視します。</li>
<li>Eコマースのチェックアウトジャーニーでは、支払いの失敗がユーザーのジャーニー完了を妨げるため、支払いアクションを監視します。</li>
</ul>
</div>

## ステップ 3: Synthetic テストのカバレッジの追加{#step-3-add-synthetic-test-coverage}

Synthetic テストは、重要なジャーニーパスに対する技術的なカバレッジを提供します。テストの失敗はユーザーに影響を与えるリグレッションを示す可能性があり、ジャーニーをカバーするテストによってジャーニーのアップタイムが決まります。

Synthetic Monitoring の書き込み権限を持つイベントベースのジャーニーを作成すると、Datadog はテストスイートを作成し、そのジャーニーをカバーする既存のテストを追加します。このスイートには、デフォルトの目標値が 99.9% である編集可能なアップタイム SLO が含まれています。Synthetic Monitoring の書き込み権限がない場合、Datadog はテストスイートなしでジャーニーを作成します。

Synthetics のみのジャーニーの場合、既存のテストスイートがそのジャーニーを定義します。ジャーニー詳細レポートの [Synthetic Monitoring & Testing] セクションには、スイートのパフォーマンスとアップタイムが記載されています。

### 一致するテストの確認{#review-matching-tests}

イベントベースのジャーニーの場合、Datadog は RUM データを使用して、そのジャーニーをカバーする Synthetic テストを特定します。これらの一致するテストは、ジャーニー詳細レポートおよびテストスイートページに表示されます。

- 一致する各テストを確認します。
- 重要なジャーニーパスをカバーするテストを追加します。

{{< img src="journey_monitoring/journey-monitoring-matching-tests.png" alt="アラートステータスとアップタイムを含む、一致する Synthetics テストを表示した Journey Monitoring の詳細レポート。" style="width:100%;" >}}

### テストの作成{#create-tests}

カバレッジを作成するには、ブラウザテストまたはモバイルアプリケーションテストを作成し、それをジャーニーのスイートに追加します。

ジャーニーをカバーする Synthetic テストがない場合、[Bits Testing][18] でカバーするテストを生成できます。

### テストの管理{#manage-tests}

[**Manage Tests**](テストの管理) を選択し、ジャーニーのテストスイートにテストを追加したり、そこから削除したりします。スイートが空の場合、または Datadog が新たに一致するテストを特定した場合は、ジャーニーをカバーするテストを追加します。

### カバレッジの維持{#maintain-coverage}

- ジャーニーの開始条件または終了条件を変更すると、それをカバーするテストに影響を与える可能性があります。これらの条件を変更した後は、カバレッジを確認します。
- ジャーニーのテストスイートに、そのジャーニーをカバーするテストが少なくとも 1 つ含まれている場合、そのジャーニーには Synthetic カバレッジがあり、アップタイムが報告されます。
- ジャーニーをカバーしなくなったテストを削除し、アプリケーションの変更に合わせて新たに対応するテストを追加します。

カバレッジの管理は Synthetic テストを変更するため、Synthetic Monitoring の書き込みアクセス権と、スイートに対する制限ポリシーが必要です。

## ジャーニーの検証 {#validate-a-journey}

ジャーニーを設定した後、以下を確認します。

- 開始イベントと終了イベントが、意図したユーザーフローを表していること。
- KPI (重要業績評価指標) が、想定されるトラフィックとユーザーの行動に合っていること。
- バリアントが、明確に区別された予想パスを表していること。
- リンクされた各オペレーションが重要なアクションを表しており、少なくとも 1 つの SLO (サービスレベル目標) が設定されていること。
- テストスイートに、重要なパスをカバーするテストが含まれていること。
- タグと担当チームの情報が、ユーザーがカタログ内でジャーニーを見つけるのに役立っていること。

## ジャーニーの保守 {#maintain-a-journey}

ジャーニーの開始イベントまたは終了イベントを変更した後は、そのバリアント、一致するオペレーション、Synthetic カバレッジ、KPI を確認します。ジャーニーカタログを使用して、ジャーニーを検索して編集します。[ジャーニーのステータスページ][6]では、[**Degraded**](劣化) と [**Missing coverage**](カバレッジなし) の状態を調査する方法を説明します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/journey_monitoring/#prerequisites
[2]: /ja/journey_monitoring/suggested_journeys/
[3]: /ja/journey_monitoring/variants/
[4]: /ja/real_user_monitoring/
[5]: /ja/journey_monitoring/details_report/
[6]: /ja/journey_monitoring/status/
[8]: /ja/real_user_monitoring/track_critical_operations/?tab=browser#create-operations-from-datadog
[9]: /ja/api/latest/rum-operations/
[10]: /ja/real_user_monitoring/track_critical_operations/?tab=browser#create-operations-with-the-sdk-apis
[11]: /ja/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
[12]: /ja/synthetics/browser_tests/
[13]: /ja/synthetics/mobile_app_testing/
[14]: /ja/synthetics/test_suites/
[15]: /ja/journey_monitoring/roles_and_permissions/
[16]: /ja/journey_monitoring/overview/#upstream-and-downstream-journeys
[17]: /ja/journey_monitoring/details_report/#synthetic-monitoring--testing
[18]: https://www.datadoghq.com/blog/bits-testing-test-coverage/
[20]: /ja/journey_monitoring/overview/#journey-catalog
[21]: /ja/real_user_monitoring/track_critical_operations/
[22]: /ja/product_analytics/
[24]: /ja/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[25]: /ja/service_level_objectives/
[26]: /ja/journey_monitoring/details_report/#traffic-and-conversion-trends
[27]: /ja/product_analytics/charts/funnel_analysis/
[28]: /ja/journey_monitoring/#rum-and-product-analytics
[29]: /ja/journey_monitoring/#synthetics-only
[30]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize/#funnels
[31]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#measure-component-level-performance-with-custom-vitals
[32]: /ja/mcp_server/tools/#create_rum_operation