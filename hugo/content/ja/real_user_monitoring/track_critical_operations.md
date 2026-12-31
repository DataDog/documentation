---
aliases:
- /ja/real_user_monitoring/operations_monitoring/
description: ユーザー向けジャーニー内の重要な技術的オペレーションを監視し、ユーザーが主要なワークフローを完了できない正確なタイミングと理由を特定します。
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM について学ぶ
- link: /real_user_monitoring/guide/best-practices-for-operations-setup/
  tag: ガイド
  text: オペレーション監視を設定するためのベストプラクティス
- link: /real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
  tag: ガイド
  text: 重要なオペレーションに対する SLO を作成するためのベストプラクティス
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: ブログ
  text: RUM オペレーションでユーザージャーニーの重要なステップのパフォーマンスを監視する
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: ブログ
  text: RUM とシンセティック SLI を使用してより優れた SLO を構築する
title: 重要なオペレーションの監視
---
## 概要 {#overview}

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-overview-2.png" alt="RUM > [Performance Monitoring](パフォーマンス監視) の下にある [Operations](オペレーション) タブ。" style="width:100%;" >}}

Critical Operations は、ユーザーが[ジャーニー][9]を完了するために利用でき、迅速に動作する必要がある、ジャーニー内の重要なステップを監視します。各ステップは1つのオペレーションです。ジャーニーは、チェックアウト、ログイン、検索など、アプリケーションの主要なユーザー向け領域を表します。アプリケーションで重要なステップに対してオペレーションを定義します。オペレーションは通常、ユーザーのアクションで始まり、API 呼び出しが完了するなど、関連する技術的イベントが完了したときに終了します。

Datadog は、取り込まれたすべてのサンプリングされていない RUM トラフィックから、追加費用なしで[オペレーションメトリクス][19]を自動的に生成します。[保持フィルター][12]で[オペレーションイベント][21]を使用するか、保持された RUM セッションでそれらを調査します。

オペレーションは以下の方法で作成できます。

- [RUM SDK APIを使用][15]
- [Datadogで直接][16]
- [Datadog MCP (Model Context Protocol) サーバー経由][17]
- [Datadog APIを使用してプログラムで][18]

オペレーションの定義とインスツルメンテーションに関する推奨事項については、[重要オペレーション設定のベストプラクティス][14]を参照してください。

オペレーションをジャーニーにグループ化することで、技術的なパフォーマンスとビジネス成果が結びつきます。

- エンジニアリングチームは、**オペレーション**を使用して、ジャーニーの重要な瞬間に影響を与える技術的な障害を監視し、最小限に抑えます。
- ビジネスチームは、**ジャーニー**を使用して、ユーザーのコンバージョンを追跡し、改善します。

例えば、Eコマースプラットフォームのチェックアウト体験はジャーニーの一例です。そのオペレーションには、チェックアウトフォームの読み込み、支払い方法の保存、購入の完了などが含まれます。これらのオペレーションの健全性を監視することで、ユーザーがいつ、なぜチェックアウトジャーニーを完了しないのかを特定できます。

この表は、業界別のジャーニーの追加例と、それに関連するオペレーションを一覧にしたものです。

| 業界       | ジャーニー  | オペレーション                                                                                                               |
|----------------|----------|----------------------------------------------------------------------------------------------------------------------------------|
| ソーシャルネットワーク | プロフィール  | ユーザーがプロフィールを読み込める <br> ユーザーが写真をアップロードできる <br> ユーザーがステータスを更新できる                                  |
| E コマース      | チェックアウト | ユーザーが支払い情報を入力できる <br> ユーザーが支払い方法を保存できる <br> ユーザーが支払いを行える                                      |
| ストリーミング      | 検索   | ユーザーが検索結果を表示できる <br> ユーザーが作品の説明を読み込める <br> ユーザーが予告編の再生を開始できる |
| CRM            | 見積もり    | ユーザーが新しい見積もりを開始できる <br> ユーザーが見積もりに品目を追加できる <br> ユーザーが受信者に見積もりを送信できる                 |

## 前提条件 {#prerequisites}

- [RUM without Limits][11] が組織で有効になっている必要があります。
- SDK API を使用してオペレーションを作成するには、オペレーションを定義するためのクライアントサイド API を備えた、サポートされている Datadog RUM SDK のバージョンをダウンロードします。
  - [Browser (6.20.0)][1]
  - [Android (3.1.0)][2]
  - [iOS (3.1.0)][3]
  - [Electron (0.2.0)][25]
      - **注**: Electron SDK API をメインプロセスから呼び出します。レンダラープロセスでは、Browser SDK API を使用します。
  - [Flutter (3.0.0)][7]
      - **注**: Flutter Web では、オペレーションは Browser SDK を経由し、これには `feature_operation_vital` 実験的機能を有効にする必要があります。
  - [Kotlin Multiplatform (1.4.0)][4]
  - [React Native (3.0.0)][5]
  - [Roku (1.4.0)][6]

## 含まれるメトリクスで重要なオペレーションを監視する {#monitor-critical-operations-with-included-metrics}

Datadog は、各オペレーションに対して追加費用なしで、すぐに使える 2 つのメトリクスを自動的に生成します。これらのメトリクスは、取り込まれたサンプリングされていないすべてのトラフィックを使用し、少なくとも 1 つのオペレーションを定義しているすべての [RUM without Limits][11] のお客様が利用できます: 

- `rum.measure.operation`は、Datadog に報告されたオペレーションの数をカウントします。
- `rum.measure.operation.duration`Datadog に報告されたオペレーションの開始から終了までの経過時間を測定します。

Datadog は、両方のメトリクスを 15 か月間保持します。メトリクスには、以下のディメンションが含まれます: 

- `operation.name` (クライアント側で定義)
- `operation.status`は、`success`または`failure`のいずれか
- `operation.failure_reason`は、`error`、`abandoned`、`other`、または `timeout` のいずれか (セッションが期限切れになる前に停止されなかったオペレーション)

これらのメトリクスを使用して、[メトリクスモニター][22]と、オペレーションの可用性またはレイテンシーに関するサービスレベル目標 (SLO) を作成します。推奨されるクエリ、しきい値、および例については、[重要なオペレーションの SLO を作成するためのベストプラクティス][23]を参照してください。

オペレーションメトリクスを表示するには、{{< ui >}}RUM{{< /ui >}} > {{< ui >}}Performance Monitoring{{< /ui >}} > {{< ui >}}Operations{{< /ui >}} に移動します。オペレーションカタログは、同じ名前のすべてのオペレーションをグループ化します。

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-catalog-2.png" alt="オペレーションの件数、完了率、失敗率を表示する Critical Operations カタログ。" style="width:100%;" >}}

## 調査および保持のためにオペレーションイベントを使用する{#use-operation-events-for-investigation-and-retention}

各オペレーションは、関連付けられた RUM セッション内で RUM イベントを生成します。オペレーションイベントは、複数の RUM ビューにまたがることができます。

[RUM Session Explorer][20]で保持されたセッションからオペレーションイベントをクエリし、オペレーションのパフォーマンスと失敗を調査します。国、ブラウザ、サービスなどの標準的な RUM イベント属性に加え、オペレーションイベントには以下のオペレーション固有の属性が含まれます。

- `@operation.name`
- `@operation.status`
- `@operation.failure_reason`
- `@operation.duration`
- `@operation.start_view.name`
- `@operation.end_view.name`

[保持フィルター][12]で同じ属性を使用して、オペレーションアクティビティに基づいてセッションを保持します。例えば、失敗したオペレーションや、所要時間がしきい値を超えたオペレーションを含むセッションを保持します。

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-retention-filter.png" alt="オペレーションイベント属性で構成された RUM 保持フィルター。" style="width:80%;" >}}

## SDK API を使用してオペレーションを作成する {#create-operations-with-the-sdk-apis}

SDK API を使用してオペレーションを定義します。

### オペレーションを開始する{#start-an-operation}

すべてのオペレーションは、`startOperation` を呼び出すことで開始する必要があります (一部の SDK では、この API のレガシー名である `startFeatureOperation` が使用される場合があります)。

{{< tabs >}}
{{% tab "ブラウザ" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // you need to have this flag turned on for the API to work
})

startFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().startOperation(
	name: String,
	operationKey: String?,
	options: OperationOptions,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().startOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?,
	options: OperationOptions?
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { startOperation } from '@datadog/electron-sdk';

startOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.startFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.startFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Web でオペレーションを使用するには、Browser SDK で `feature_operation_vital` 実験的機能を有効にします。
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.startOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">オペレーション名には、英数字または次の文字のみを使用できます <code>- _ . @ $</code>、および空白を含めることはできません。</div>

### オペレーションを正常終了する{#stop-an-operation-with-success}

開始されたすべてのオペレーションは終了させる必要があります。オペレーションを正常終了するには`succeedOperation`を使用します（一部のSDKでは、このAPIのレガシー名である`succeedFeatureOperation`が使用される場合があります）。

{{< tabs >}}
{{% tab "ブラウザ" %}}

```javascript
succeedFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?
)
```

{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { succeedOperation } from '@datadog/electron-sdk';

succeedOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```

{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.succeedFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)
```

{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.succeedFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Web でオペレーションを使用するには、Browser SDK で `feature_operation_vital` 実験的機能を有効にします。

{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.succeedOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">その <code>operationKey</code> は、オペレーションの開始イベントと終了イベントで同じである必要があります。</div>

### オペレーションを失敗として終了する{#stop-an-operation-with-failure}

開始されたすべてのオペレーションは終了させる必要があります。オペレーションを失敗として終了するには`failOperation`を使用します（一部のSDKでは、このAPIのレガシー名である`failFeatureOperation`が使用される場合があります）。

{{< tabs >}}
{{% tab "ブラウザ" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // this flag needs to be enabled for the API to work
})

failFeatureOperation: (
name: string, 
failureReason: FailureReason, //'error' | 'abandoned' | 'other'
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().failOperation(
	name: String,
	operationKey: String?,
	failureReason: FailureReason,	// ERROR, ABANDONED, OTHER
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().failOperation(
	name: String,
	operationKey: String?,
    reason: RUMFeatureOperationFailureReason,  // .error, .abandoned, .other
	attributes: [AttributeKey: AttributeValue]
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { failOperation } from '@datadog/electron-sdk';

failOperation(
	name: string,
	failureReason: FailureReason, // 'error' | 'abandoned' | 'other'
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.failOperation(
    name as string,
    failureReason as string,           ' "error", "abandoned", or "other"
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.failFeatureOperation(
	name: string,
	operationKey?: string,
	reason: FeatureOperationFailure, // 'ERROR' | 'ABANDONED' | 'OTHER'
	attributes: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.failFeatureOperation(
    String name,
    RumFeatureOperationFailureReason failureReason, // .error, .abandoned, .other
    {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Webでオペレーションを使用するには、Browser SDKで`feature_operation_vital`実験的機能を有効にしてください。

{{% /tab %}}

{{< /tabs >}}

### 並列化{#parallelization}
ユーザーが複数のジャーニーオペレーションを並行して開始するケースがあります。それらを個別に追跡するには、`startOperation` を呼び出す際に定義した `operationKey` を使用します。後で他のAPIを使用する際、例えば`succeedOperation`を呼び出す際には、同じ`operationKey`を再利用する必要があります。

<div class="alert alert-warning">開始されたものの明示的に終了されていないオペレーションは、RUMセッションの有効期限が切れると自動的に終了します。それらは失敗としてマークされ、その際 <code>@operation.failure_reason:timeout</code>。<br><br>最初に開始されていないオペレーションに対して終了APIが呼び出された場合、SDKが送信した終了イベントは取り込み時に破棄されます。</div>

## Datadog からのオペレーションの作成{#create-operations-from-datadog}

オペレーションカタログまたはジャーニーの詳細レポートのいずれかからオペレーションを作成できます: 

- **オペレーションカタログ**: {{< ui >}}RUM{{< /ui >}} > {{< ui >}}Operations{{< /ui >}}に移動し、{{< ui >}}New Operation{{< /ui >}}をクリックします
- **ジャーニーモニタリング**: {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Journey Monitoring{{< /ui >}}に移動し、ジャーニーを選択して、その{{< ui >}}Details Report{{< /ui >}}に移動し、{{< ui >}}New Operation{{< /ui >}}をクリックします

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-web-ui.png" alt="Datadog UI からオペレーションを作成するためのページ" style="width:100%;" >}}

<div class="alert alert-warning">各 RUM アプリケーションでは、UI または API を通じて Datadog から作成したオペレーションを最大 1000 個サポートします。Datadogで直接作成されたオペレーションには、組織全体の制限はありません。</div>

### ステップ 1: オペレーションの詳細入力とカテゴリの選択{#step-1-enter-operation-details-and-select-the-operation-category}

オペレーションの RUM アプリケーションを選択し、表示名を入力します。必要に応じて、オペレーションに説明を追加できます。

オペレーションの **カテゴリ**を選択し、開始、成功、失敗の条件に使用できる RUM イベントタイプを決定します。

| オペレーションカテゴリ       | 概要  | サポートされているイベントタイプ                                                                                                            |
|----------------------------------|----------|----------------------------------------------------------------------------------------------------------------------|
| コンポーネントの読み込み | ユーザーが開始したアクションの完了までにかかる時間を測定します  | 開始: アクション <br> 成功: リソースまたはカスタムアクション <br> 失敗: リソース、エラー、またはカスタムアクション |
| フォーム送信 | フォームの送信または変更が成功するまでにかかる時間を測定します | 開始: アクション <br> 成功: リソース、ビュー、またはカスタムアクション <br> 失敗: リソース、エラー、またはカスタムアクション |
| ページまたは画面の読み込み | ページまたは画面の読み込みとデータの表示にかかる時間を測定します | 開始: ビュー <br> 成功: リソース、ビュー、またはカスタムアクション <br> 失敗: リソース、エラー、またはカスタムアクション |
| ページまたは画面のナビゲーション | あるページまたは画面から別のページまたは画面へのナビゲーションが成功するまでにかかる時間を測定します | 開始: アクションまたはビュー <br> 成功: リソース、ビュー、またはカスタムアクション <br> 失敗: リソース、エラー、またはカスタムアクション |
| カスタム | 任意のイベントタイプの組み合わせでカスタムオペレーションを定義します | 開始: アクションまたはビュー <br> 成功: リソース、ビュー、またはカスタムアクション <br> 失敗: リソース、エラー、またはカスタムアクション |

### ステップ 2: 開始イベントの定義{#step-2-define-the-start-event}

各オペレーションには、開始 RUM イベントが必要です。オペレーションは、選択したオペレーションカテゴリに応じて、アクションイベントまたはビューイベントで開始できます。

### ステップ 3: 成功条件の定義{#step-3-define-the-success-conditions}

各オペレーションには、成功として終了するための条件が必要です。オペレーションは、選択したオペレーションカテゴリに応じて、リソース、ビュー、またはカスタムアクションのイベントによって成功として終了できます。

### ステップ 4: 失敗条件の定義{#step-4-define-the-failure-conditions}

各オペレーションには、失敗として終了するための条件が必要です: 
- **エラー**による失敗では、リソース、エラー、またはカスタムアクションのイベントによってオペレーションを終了できます。
- **中断**による失敗は、オペレーションの完了前にユーザーが開始ビューから離れた場合に備えて有効にできます。

<div class="alert alert-danger">Datadog で UI または API を通じてオペレーションを作成した後、メトリクスがオペレーションカタログに表示されるまで最大 15 分かかります。</div>

## Datadog MCP を使用したオペレーションの作成{#create-operations-with-the-datadog-mcp}

オペレーションは [Datadog MCP][13] を通じて作成することもできます。

## Datadog API を使用したオペレーションの作成{#create-operations-with-the-datadog-api}

オペレーションは [Datadog API][10] を通じて作成することもできます。

## オペレーションの編集{#edit-operations}

オペレーションカタログで鉛筆アイコンをクリックし、オペレーションを編集します。作成方法に関係なく、どのオペレーションの説明も編集できます。UI または API を通じて作成したオペレーションは、説明だけでなく、すべての項目を編集できます。

## オペレーションとジャーニーのリンク{#link-operations-to-journeys}

リンクは、そのオペレーションが 1 つ以上のジャーニーのクリティカルパスの一部であることを示します。リンクにより、ジャーニーをサポートするオペレーションと、同時に実行される無関係なオペレーションを区別できます。

オペレーションをジャーニーにリンクすると、以下の効果があります: 

- オペレーションに SLO がない場合、Datadog はベースラインとして目標値が 99% の可用性 SLO を作成します。オペレーションの SLO のカスタマイズについては、[重要なオペレーションの SLO 作成のベストプラクティス][23]を参照してください。
- ジャーニーの[ジャーニーモニタリングにおけるヘルスステータス][9]には、リンクされたオペレーションの SLO に重大なバーンレートが発生しているかどうかが反映されます。

### ジャーニーリンクの管理{#manage-journey-links}

以下のいずれかの方法でリンクを管理します。

- Datadog のオペレーション詳細レポートまたはジャーニーの[詳細レポート][24]から
- [RUM Operations API][10]を使用して

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-journey-link-side-panel.png" alt="ジャーニーリンクを管理するための、重要なオペレーションの詳細レポートのサイドパネル。" style="width:100%;" >}}

オペレーションはいつでもジャーニーからリンク解除できます。リンクを解除しても、オペレーションの SLO は保持されます。

## Bits AI を使用した根本原因の調査{#investigate-root-causes-with-bits-ai}

操作を開くと、RUM は操作に影響する問題の種類 (エラー、離脱、タイムアウト、クラッシュ、低速) ごとに 1 枚、重大度順に並んだ推奨カードを表示します。カードの [**Investigate**](調査) をクリックして、問題をコードレベルまで分析する Bits Investigation を開始します。詳細については、[Bits AI によるパフォーマンスの最適化][8] を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/browser-sdk/releases/tag/v6.20.0
[2]: https://github.com/DataDog/dd-sdk-android/releases/tag/3.1.0
[3]: https://github.com/DataDog/dd-sdk-ios/releases/tag/3.1.0
[4]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/releases/tag/1.4.0
[5]: https://github.com/DataDog/dd-sdk-reactnative/releases/tag/3.0.0
[6]: https://github.com/DataDog/dd-sdk-roku/releases/tag/1.4.0
[7]: https://github.com/DataDog/dd-sdk-flutter/releases/tag/datadog_flutter_plugin%2Fv3.0.0
[8]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/#operations-monitoring
[9]: /ja/journey_monitoring/
[10]: /ja/api/latest/rum-operations/
[11]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /ja/mcp_server/tools/#rum
[14]: /ja/real_user_monitoring/guide/best-practices-for-operations-setup/
[15]: #create-operations-with-the-sdk-apis
[16]: #create-operations-from-datadog
[17]: #create-operations-with-the-datadog-mcp
[18]: #create-operations-with-the-datadog-api
[19]: #monitor-critical-operations-with-included-metrics
[20]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[21]: #use-operation-events-for-investigation-and-retention
[22]: /ja/monitors/types/metric/
[23]: /ja/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
[24]: /ja/journey_monitoring/details_report/
[25]: https://github.com/DataDog/electron-sdk/releases/tag/v0.2.0