---
description: 公開済みの Datadog アプリを、ダッシュボード、ノートブック、Internal Developer Portal のホームページ、Catalog
  のサイドパネル、APM サービスページ、Agent Observability のアノテーションキューに埋め込みます。
further_reading:
- link: /actions/datadog_apps/
  tag: ドキュメント
  text: Datadog Apps
- link: /actions/app_builder/embedded_apps/
  tag: ドキュメント
  text: App Builder アプリの埋め込み
- link: https://www.npmjs.com/package/@datadog/apps-frontend
  tag: 外部サイト
  text: npm 上の @datadog/apps-frontend パッケージ
title: アプリの埋め込み
---
[Datadog Apps][1] を他の Datadog 製品に埋め込むことで、ユーザーが問題を調査して対処する画面に運用ツールを直接配置できます。埋め込みアプリは、既存のエクスペリエンスを表示したり、ダッシュボードの時間範囲やテンプレート変数など、ホストから提供されるライブコンテキストに応答したりできます。

## 前提条件{#prerequisites}

- 構築、アップロード、公開済みの Datadog アプリ
- アプリの使用と埋め込み先の画面の編集に必要な権限

アプリの構築、アップロード、公開については、[Datadog Apps][1] を参照してください。

## アプリの埋め込み{#embed-an-app}

<div class="alert alert-info">アプリは Datadog UI 内にのみ埋め込むことができます。AI エージェントはアプリを埋め込むことができません。</div>

アプリをアップロードして公開した後は、アプリを変更せずに、対応する Datadog の画面に追加できます。

アプリは、アプリ自体から、または表示させたいサーフェスから埋め込むことができます。

### アプリからの埋め込み{#embed-from-the-app}

1. [App list][2](アプリリスト) で、埋め込む公開済みアプリを開きます。
1. ページ上部で [**+ Add to Dashboard**](ダッシュボードに追加) をクリックするか、その横にある下矢印をクリックして、メニューから埋め込み先の種類を選択します。
1. 埋め込み先を選択し、[**Save**](保存) をクリックします。

### 埋め込み先からの埋め込み{#embed-from-the-destination}

{{< tabs >}}
{{% tab "ダッシュボード" %}}

1. アプリを追加するダッシュボードを開きます。
1. [**Add Widgets**](ウィジェットを追加) をクリックし、ウィジェットトレイを開きます。
1. [**Apps**](アプリ) タブを選択し、[**Apps**] ウィジェットをダッシュボードにドラッグします。
1. エディターで、[**Select app**](アプリを選択) ドロップダウンからアプリを選択します。所有するアプリだけを表示するには、[**My Apps Only**](自分のアプリのみ) を有効にします。
1. ウィジェットのサイズを変更し、ダッシュボードを保存します。

{{% /tab %}}
{{% tab "ノートブック" %}}

1. アプリを追加するノートブックを開きます。
1. セルを追加し、[**Apps**] セルタイプを選択します。
1. ドロップダウンからアプリを選択します。
1. ノートブックを保存します。

[**Apps**] セルは、ノートブックの時間範囲を使用します。アプリで時間範囲を読み取るには、`datadogNotebook`入力を使用します。

{{% /tab %}}
{{% tab "カタログサイドパネル" %}}

1. [Catalog][1](カタログ) に移動し、サービスを選択します。
1. サービスのサイドパネルで、[**+ Add App**](アプリを追加) タブを選択します。
1. ドロップダウンからアプリを選択します。所有するアプリだけを表示するには、[**My Apps Only**] を有効にします。

[1]: https://app.datadoghq.com/services

{{% /tab %}}
{{% tab "APM サービスページ" %}}

1. そのサービスの APM サービスページを開きます。
1. 左側のナビゲーションで、アプリを表示するモードの下にある [**Add app**](アプリを追加) をクリックします。モードは [**Info**](情報)、[**Health**](健全性)、[**Govern**](ガバナンス)、[**Configuration**](構成) のいずれかです。
1. [**Add an App**](アプリを追加) ダイアログで、[**Select an app**](アプリを選択) ドロップダウンからアプリを選択し、[**Add**](追加) をクリックします。

アプリは、そのモード内で個別のセクションとして表示されます。アプリでサービス、環境、時間範囲を読み取るには、`datadogServicePage`入力を使用します。

{{% /tab %}}
{{% tab "Agent Observability アノテーションキュー" %}}

1. アノテーションキューでインタラクションを開きます。
1. [view](ビュー) メニューを開きます。
1. [**My Custom Views**](自分のカスタムビュー) または [**All Custom Views**](すべてのカスタムビュー) でアプリを選択します。

アプリがインタラクションのデフォルト表示を置き換えます。詳細については、[Annotation views][1] を参照してください。アプリでトレースと選択したスパンを読み取るには、`datadogAnnotationInteraction`入力を使用します。

[1]: /ja/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

アプリを埋め込んだ後、必要に応じて[アプリを設定](#customize-the-embedded-experience)し、ホストのコンテキスト、テーマ、または共有リンクの状態に応答するようにします。次に、[アプリを検証](#verify-the-app)します。埋め込みアプリには最新の公開バージョンが表示されるため、埋め込む前に変更を公開します。

## 埋め込み時の動作のカスタマイズ{#customize-the-embedded-experience}

まだインストールしていない場合は、アプリに [`@datadog/apps-frontend`][3] パッケージをインストールします: 

```shell
npm install @datadog/apps-frontend
```

埋め込みアプリを Datadog ホストに応答させるには、`DatadogAppProvider` をアプリケーションのルートに配置します。プロバイダーは Datadog ホストとの通信を確立し、ホストからの入力をフックで利用できるようにし、共有 Datadog リンクでアプリの URL の状態を保持します。

```typescript
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';

export function Root() {
  return (
    <DatadogAppProvider>
      <App />
    </DatadogAppProvider>
  );
}
```

標準の Datadog Apps スキャフォールドには、デフォルトでこのプロバイダーが含まれています。すべての `@datadog/apps-frontend` フックはプロバイダーの配下でレンダリングする必要があるため、アプリを再構築する際もプロバイダーをそのまま維持します。

### ホスト入力の読み取り{#read-host-inputs}

ホスト入力とは、アプリを含む Datadog 製品が提供する値と関数です。例えば、ダッシュボードは現在の時間範囲とテンプレート変数を提供でき、Catalog のサイドパネルは表示中のサービスを提供できます。

ホストの値は、周囲の製品コンテキストが変更されると自動的に更新されます。

`useDatadogAppInput` と、該当する製品の画面の入力スキーマをインポートします: 

```typescript
import { useDatadogAppInput } from '@datadog/apps-frontend/inputs/react';
import {
  datadogAnnotationInteraction,
  datadogDashboard,
  datadogNotebook,
  datadogServicePage,
  datadogServicePanel,
  datadogTheme,
} from '@datadog/apps-frontend/inputs/schema';
```

完全な TypeScript 定義については、[`@datadog/apps-frontend` の npm 上のソース][4]を参照してください。

#### 入力状態{#input-states}

`useDatadogAppInput` は、`status` が `pending`、`ready`、`unavailable`、または `failed` の状態オブジェクトを返します。値は、ステータスが `ready` の場合にのみ `fields` で利用できます。

`unavailable`はエラーではなく、正常な結果です。これは、ノートブック内で `datadogDashboard` を読み取る場合など、アプリがその入力を提供しない画面で実行されていることを意味します。この場合はフォールバックをレンダリングします。

例：

```typescript
function PanelHeader() {
  const panel = useDatadogAppInput(datadogServicePanel);

  switch (panel.status) {
    case 'pending':
      return <Spinner />;
    case 'unavailable':
      return <p>Open this app from a Catalog side panel.</p>;
    case 'failed':
      return <p>{panel.error.message}</p>;
    case 'ready':
      return (
        <header>
          {panel.fields.service}
          <button onClick={() => panel.fields.close()}>×</button>
        </header>
      );
  }
}
```

### 利用可能な入力{#available-inputs}

{{< tabs >}}
{{% tab "テーマ" %}}

`datadogTheme` を使用して、Datadog ホストで現在使用されているテーマに応答します。

```typescript
const theme = useDatadogAppInput(datadogTheme);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  theme: 'light' | 'dark';
}
```

ユーザーが Datadog のテーマを変更すると、値が更新されます。

アプリで [DRUIDS][1] を使用している場合は、`DruidsEnvironmentWithThemeInput` を使用してホストのテーマを自動的に適用できます: 

```typescript
import { DruidsEnvironmentWithThemeInput } from '@datadog/apps-frontend/druids/react';

<DatadogAppProvider>
  <DruidsEnvironmentWithThemeInput defaultThemePreference="light">
    <App />
  </DruidsEnvironmentWithThemeInput>
</DatadogAppProvider>
```

[1]: /ja/actions/datadog_apps/development_reference/#ui-components

{{% /tab %}}
{{% tab "ダッシュボード" %}}

ダッシュボードの現在の時間範囲とテンプレート変数を読み取るには、`datadogDashboard` を使用します。

```typescript
const dashboard = useDatadogAppInput(datadogDashboard);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  dashboard: {
    timeframe: {
      start: number;
      end: number;
      isLive: boolean;
    };
    templateVariables: {
      name: string;
      value: string;
      values?: string[];
      prefix?: string;
      default?: string;
    }[];
  };
}
```

時間範囲を使用して、アプリのクエリをダッシュボードの範囲に限定します。テンプレート変数を使用して、周囲のダッシュボードで使われているものと同じサービス、環境、チームなどのフィルターを適用します。

{{% /tab %}}
{{% tab "ノートブック" %}}

ノートブックの現在の時間範囲とテンプレート変数を読み取るには、`datadogNotebook` を使用します。

```typescript
const notebook = useDatadogAppInput(datadogNotebook);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  notebook: {
    timeframe: {
      start: number;
      end: number;
      isLive: boolean;
    };
    templateVariables: {
      name: string;
      value: string;
      values?: string[];
      availableValues?: string[];
      prefix?: string;
      default?: string;
    }[];
  };
}
```

このコンテキストを使用して、アプリを周囲のノートブックに適用されている時間範囲やフィルターと同期させます。

{{% /tab %}}
{{% tab "カタログサイドパネル" %}}

カタログサイドパネルに表示されているサービスを特定するには、`datadogServicePanel` を使用します。

```typescript
const servicePanel = useDatadogAppInput(datadogServicePanel);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  service: string;
  close: () => undefined;
}
```

アプリのコンテンツを選択したサービスに限定するには、`service` を使用します。アプリのアクションでサイドパネルを閉じる必要がある場合は、`close()` を呼び出します。

{{% /tab %}}
{{% tab "APM (アプリケーションパフォーマンスモニタリング) サービスページ" %}}

APM サービスページに表示されているサービスとフィルターを読み取るには、`datadogServicePage` を使用します。

```typescript
const servicePage = useDatadogAppInput(datadogServicePage);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  scopeFilter: {
    service: string;
    // null when the page shows every environment.
    env: string | null;
    // null when the page shows every version.
    version: string | null;
    // Empty when the page shows every operation.
    operationName: string;
    // For example, 'server' or 'consumer'. null when the page doesn't filter by span kind.
    spanKind: string | null;
    primaryTags: {
      field: string;
      value: string | null;
    }[];
    // Unix timestamps in milliseconds.
    timeFrame: {
      start: number;
      end: number;
    };
  };
}
```

ユーザーが表示しているサービス、環境、時間範囲にアプリのクエリを制限するには、`scopeFilter` を使用します。ユーザーがページのフィルターや時間範囲を変更すると、値が更新されます。

{{% /tab %}}
{{% tab "Agent Observability アノテーションキュー" %}}

[アノテーションキュー][1] でレビュー中のトレースと、レビュアーが選択したスパンを読み取るには、`datadogAnnotationInteraction` を使用します。この入力は読み取り専用です。

```typescript
const input = useDatadogAppInput(datadogAnnotationInteraction);
```

ステータスが `ready` の場合、`fields` は以下を提供します: 

```typescript
{
  annotationInteraction:
    | { status: 'loading'; traceId: string; spanId: string }
    | { status: 'unavailable'; traceId: string; spanId: string }
    | { status: 'ready'; traceId: string; spanId: string; trace: Trace };
}
```

`annotationInteraction` は、入力状態とは別に独自の `status` を持っています。`ready` の入力状態は、アプリがアノテーションキューに接続されていることを意味します。トレース自体がまだ読み込み中の可能性があるため、`annotationInteraction.status` を確認します: 

- `loading`: トレースまたは選択したスパンのコンテンツがまだ読み込み中です。
- `unavailable`: 保持期間外であるなどの理由で、トレースまたは選択したスパンのコンテンツを読み込めません。`traceId` と `spanId` を使ってインタラクションを識別できるフォールバックをレンダリングします。
- `ready`: `trace` にはインタラクションのスパンが含まれています。

`trace`は次の形式です: 

```typescript
{
  root_id: string;
  // When true, spans other than the selected span can contain truncated content.
  is_preview?: boolean;
  // Keyed by span ID.
  spans: Record<string, {
    trace_id: string;
    span_id: string;
    parent_id?: string | null;
    children_ids?: string[] | null;
    name?: string | null;
    service?: string | null;
    resource?: string | null;
    status?: string | null;
    error?: number | null;
    // Timestamps and durations are in seconds.
    start: number;
    end?: number | null;
    duration?: number | null;
    meta?: {
      span?: { kind?: string | null } | null;
      input?: unknown;
      output?: unknown;
      metadata?: unknown;
      model_name?: string | null;
      model_provider?: string | null;
    } | null;
    metrics?: Record<string, number | string | boolean> | null;
  }>;
}
```

`spanId` を使用して、`trace.spans` 内の選択されたスパンを見つけます。完全なトレースは常に提供され、`spanId` によって制限されることはありません。`is_preview` が `true` である場合でも、選択されたスパンのコンテンツは完全です。値は、レビュアーが別のスパンを選択するか、別のインタラクションに移動したときに更新されます。

トレースの型には一部のフィールドのみが記載されています。スパン、`meta`、`trace` は追加の計装されたフィールドも保持するため、アプリは型に記載されていないデータを読み取ることができます。

[1]: /ja/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

ある製品の画面で利用できる入力が、別の画面でも利用できると想定しないでください。アプリに必要なコンテキストのみを要求し、そのコンテキストがない場合でも利用できるようにします。

## 共有リンクでの状態の保持{#preserve-state-in-shared-links}

`DatadogAppProvider` は、共有 Datadog リンク内でアプリのクエリ文字列と URL (Uniform Resource Locator) フラグメントを保持します。選択されたサービス、フィルター、レコード、アプリ内ルートなどの共有可能な状態を URL に保存します。別のユーザーが共有リンクを開くと、埋め込みアプリは同じ状態を復元できます。

### ディープリンクを使った埋め込みアプリの状態の共有{#share-embedded-app-state-with-deep-links}

ディープリンクは、`DatadogAppProvider` ラッパーで自動的にサポートされます。アプリでディープリンクが機能しない場合は、[`@datadog/apps-frontend`][3] をインストールし、`main.tsx` でアプリを `DatadogAppProvider` でラップします: 

```shell
npm install @datadog/apps-frontend@latest
```

```tsx
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';

function App() {
  return (
    <DatadogAppProvider>
      {/* your app */}
    </DatadogAppProvider>
  );
}
```

その他のコード変更は必要ありません。アプリ内の `history.pushState`、`history.replaceState`、またはハッシュナビゲーションは、ホストページの URL に自動的に反映されます。

ディープリンクをオフにするには、`datadog.deep-links` モジュールを `disabledModules` に渡します: 

```tsx
<DatadogAppProvider disabledModules={['datadog.deep-links']}>
  {/* your app */}
</DatadogAppProvider>
```

<div class="alert alert-info">
ディープリンクは、アプリの URL に保存された状態のみをキャプチャします。React コンポーネントの状態やローカルストレージ内のデータはキャプチャされません。
</div>

## アプリの検証{#verify-the-app}

アプリを埋め込んだ後、埋め込み先のサーフェスで以下を確認してください。

- **アクセス**: アプリを埋め込んだユーザーではなく、アプリの使用権限を持つユーザーとして埋め込み先の画面を開きます。権限エラーではなく、アプリがレンダリングされます。
- **サイズ**: ユーザーが設定すると想定される最小サイズにアプリを変更します。コンテンツは、オーバーフローやクリッピングが発生することなく、読み取り可能な状態を維持します。
- **ホストコンテキスト**: ダッシュボードの時間範囲やテンプレート変数の値など、ホストのコンテキストを変更し、アプリが更新されることを確認します。アプリが代わりに `unavailable` フォールバックをレンダリングする場合は、埋め込み先の画面が提供していない入力を読み取っています。
- **共有リンク**: アプリ内の状態を変更し、Datadog の共有リンクをコピーして、新しいブラウザセッションで開きます。アプリが同じ状態を復元します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/datadog_apps/
[2]: https://app.datadoghq.com/app-builder/apps/list
[3]: https://www.npmjs.com/package/@datadog/apps-frontend
[4]: https://www.npmjs.com/package/@datadog/apps-frontend?activeTab=code