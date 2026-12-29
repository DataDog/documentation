---
description: React アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: https://openfeature.dev/docs/reference/sdks/client/web/react/
  tag: OpenFeature
  text: OpenFeature React SDK
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: ブラウザモニタリング
title: React フィーチャーフラグ
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用して React アプリケーションをインストルメントする方法を説明します。Datadog のフィーチャーフラグを使用すると、アプリ内の機能を利用できるかどうかをリモートで制御し、安全に実験を行い、安心して新しい体験を提供できます。

React 向けの Datadog Feature Flags SDK は、フィーチャーフラグ管理のオープン標準である [OpenFeature][1] に基づいています。このガイドでは、SDK のインストール方法、Datadog プロバイダーの設定方法、React コンポーネントでフラグを評価する方法を説明します。

## インストール {#installation}

任意のパッケージマネージャーを使用して、Datadog OpenFeature プロバイダーと OpenFeature React SDK をインストールします: 

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/react-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/react-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/react-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## プロバイダーの初期化 {#initialize-the-provider}

`DatadogProvider` インスタンスを作成し、OpenFeature に登録します。React コンポーネントをレンダリングする前に、アプリケーションのできるだけ早い段階で実行します。ライブのブラウザフィーチャーフラグの設定には、`applicationId`、`clientToken`、`site`、`env` が必要です。クライアントトークンを作成するには、[クライアントトークン][2]を参照してください。

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">ブラウザフィーチャーフラグは、選択した <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});
```

## 評価コンテキストの設定 {#set-the-evaluation-context}

評価コンテキストを使用して、フラグの評価を誰に、または何に適用するかを定義します。評価コンテキストには、どのフラグバリアントを返すかを決定するために使用されるユーザーまたはセッション情報が含まれます。これらの属性をターゲティングルールで参照して、各バリアントを誰に表示するかを制御します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性には、文字列、数値、ブール値などのフラットなプリミティブ値が必要です。ネストされたオブジェクトや配列は渡さないでください。サポートされておらず、エクスポージャーデータが破棄される可能性があります。</div>

プロバイダーの登録時に渡す評価コンテキストには、起動時に利用可能なすべてのターゲティング属性を含めます。プロバイダーは、最初のフラグ設定リクエストにこのコンテキストを使用します。初期化後に評価コンテキストが変更された場合は、`OpenFeature.setContext()` を使用して [評価コンテキストを更新](#update-the-evaluation-context)します。

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/react-sdk';

const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  email: 'user@example.com',
  tier: 'premium',
};

OpenFeature.setProvider(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info">その <code>targetingKey</code> は、パーセンテージベースのターゲティングにおけるランダム化の対象として使用されます。フラグが対象の一定割合（例：50%）をターゲットにする場合、その <code>targetingKey</code> は、ユーザーがどの「バケット」に分類されるかを決定します。同じ <code>targetingKey</code> を持つユーザーは、特定のフラグに対して常に同じバリアントを受け取ります。</div>

## アプリケーションのラップ {#wrap-your-application}

`OpenFeatureProvider`コンポーネントでアプリケーションをラップします。これにより、Reactコンテキストを通じてすべての配下コンポーネントでフィーチャーフラグが利用可能になります。

{{< code-block lang="jsx" >}}
import { OpenFeatureProvider } from '@openfeature/react-sdk';

function App() {
  return (
    <OpenFeatureProvider>
      <YourApp />
    </OpenFeatureProvider>
  );
}
{{< /code-block >}}

## フラグの評価{#evaluate-flags}

OpenFeature React SDKは、コンポーネント内でフラグを評価するためのフックを提供します。各フックは、設定した評価コンテキストに基づいてフラグ値を返します。

### ブール値フラグ{#boolean-flags}

オン/オフや真/偽の条件を表すフラグには`useBooleanFlagValue(key, defaultValue)`を使用します。

{{< code-block lang="jsx" >}}
import { useBooleanFlagValue } from '@openfeature/react-sdk';

function CheckoutButton() {
  const isNewCheckoutEnabled = useBooleanFlagValue('new_checkout_button', false);

  if (isNewCheckoutEnabled) {
    return <NewCheckoutButton />;
  }

  return <LegacyCheckoutButton />;
}
{{< /code-block >}}

### 文字列フラグ{#string-flags}

複数のバリアントや設定文字列を選択するフラグには`useStringFlagValue(key, defaultValue)`を使用します。

{{< code-block lang="jsx" >}}
import { useStringFlagValue } from '@openfeature/react-sdk';

function ThemedComponent() {
  const theme = useStringFlagValue('ui_theme', 'light');

  switch (theme) {
    case 'dark':
      return <DarkTheme />;
    case 'light':
    default:
      return <LightTheme />;
  }
}
{{< /code-block >}}

### 数値フラグ{#number-flags}

制限値、パーセンテージ、乗数などの数値フラグには`useNumberFlagValue(key, defaultValue)`を使用します。

{{< code-block lang="jsx" >}}
import { useNumberFlagValue } from '@openfeature/react-sdk';

function CartDisplay() {
  const maxItems = useNumberFlagValue('max_cart_items', 20);

  return <Cart maxItems={maxItems} />;
}
{{< /code-block >}}

### オブジェクトフラグ{#object-flags}

構造化された設定データには`useObjectFlagValue(key, defaultValue)`を使用します。

{{< code-block lang="jsx" >}}
import { useObjectFlagValue } from '@openfeature/react-sdk';

function Banner() {
  const config = useObjectFlagValue('promo_banner', {
    color: '#00A3FF',
    message: 'Welcome!',
  });

  return <PromoBanner color={config.color} message={config.message} />;
}
{{< /code-block >}}

### Suspense のサポート {#suspense-support}

組み込みの[suspense](https://react.dev/reference/react/Suspense)サポートにより、プロバイダーの初期化が完了するまで、またはコンテキストの変更時に、フィーチャーフラグを使用するコンポーネントの表示を抑制できます。この機能を使用するには、フックオプションに`{ suspend: true }`を渡します。

例: 

{{< code-block lang="jsx" >}}
import { useBooleanFlagValue } from '@openfeature/react-sdk';
import { Suspense } from 'react';

function Content() {
  // Display a loading message if the component uses feature flags and the provider is not ready
  return (
    <Suspense fallback={"Loading..."}>
      <WelcomeMessage />
    </Suspense>
  );
}

function WelcomeMessage() {
  const showNewMessage = useBooleanFlagValue('show-new-welcome-message', false, { suspend: true });

  return (
    <>
      {showNewMessage ? (
        <p>Welcome! You're seeing the new experience.</p>
      ) : (
        <p>Welcome back!</p>
      )}
    </>
  );
}
{{< /code-block >}}

### フラグ評価の詳細{#flag-evaluation-details}

フラグの値だけでなく詳細情報が必要な場合は、詳細フックを使用します。これらは、評価された値と、その評価について説明するメタデータの両方を返します: 

* `useBooleanFlagDetails(key, defaultValue)`
* `useStringFlagDetails(key, defaultValue)`
* `useNumberFlagDetails(key, defaultValue)`
* `useObjectFlagDetails(key, defaultValue)`

例: 

{{< code-block lang="jsx" >}}
import { useStringFlagDetails } from '@openfeature/react-sdk';

function PaywallLayout() {
  const details = useStringFlagDetails('paywall_layout', 'control');

  console.log(details.value);   // Evaluated value (for example: "A", "B", or "control")
  console.log(details.variant); // Variant name, if applicable
  console.log(details.reason);  // Description of why this value was chosen

  return <Layout variant={details.value} />;
}
{{< /code-block >}}

フラグの詳細情報は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## 完全な例{#complete-example}

React アプリケーションで Datadog Feature Flags を設定および使用する方法を示す完全な例を以下に示します。

```jsx
import { Suspense } from 'react';
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeatureProvider, OpenFeature, useBooleanFlagValue } from '@openfeature/react-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

OpenFeature.setProvider(provider, evaluationContext);

// Wrap your app with the OpenFeatureProvider and Suspense for loading state
function App() {
  return (
    <Suspense fallback={<Loading />}>
      <OpenFeatureProvider suspendUntilReady>
        <Page />
      </OpenFeatureProvider>
    </Suspense>
  );
}

// Use feature flags in your components
function Page() {
  const showNewFeature = useBooleanFlagValue('new_feature', false);

  return (
    <div>
      {showNewFeature ? <NewFeature /> : <ExistingFeature />}
    </div>
  );
}
```

## 評価コンテキストの更新 {#update-the-evaluation-context}

初期化後に評価コンテキストを更新するには (ユーザーがログインしたときなど)、`OpenFeature.setContext()` を使用します: 

{{< code-block lang="javascript" >}}
// When a user logs in
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## ブラウザプロバイダーオプションの設定 {#configure-browser-provider-options}

React プロバイダーは Datadog ブラウザプロバイダーを使用します。このブラウザプロバイダーは、次のオプション設定もサポートします: 

| オプション | デフォルト | 使用方法 |
| --- | --- | --- |
| `trackExposures` | `true` | エクスポージャーインテークにエクスポージャーイベントを送信します。バージョン 2.3.0 以降で利用可能です。非推奨の `enableExposureLogging` オプションを置き換えます。独自のデータストアにエクスポージャーを記録する方法については、[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][5] を参照してください。|
| `enableFlagEvaluationTracking` | `true` | 集計された評価テレメトリを送信します。|
| `recordExposures` | `true` | このプロバイダーを通じた評価をエクスポージャーとして記録します。エクスポージャーを記録せずに評価するには、`false` に設定します。[後続の評価でエクスポージャーを記録する][6] を参照してください。|
| `trackEvaluations` | `true` | このプロバイダーのフラグ評価イベントと RUM のフィーチャーフラグ評価を送信します。このプロバイダーで両方をオフにするには、`false` に設定します。[後続の評価でエクスポージャーを記録する][6] を参照してください。|
| `enableRumFeatureFlagTracking` | `true` | Browser RUM が利用可能な場合、RUM イベントにフラグ評価を追加します。このオプションを有効にすると、RUM 課金対象のイベント数が増加する可能性があります。|
| `flagEvaluationTrackingInterval` | `10000` ms | 評価テレメトリのフラッシュ間隔。|
| `initialFlagsConfiguration` | 未設定 | 取得に失敗した場合のフォールバックとして、コンテキストに一致する事前計算済みデータを提供します。[初期の事前計算済みフォールバックデータ][3]を参照してください。|
| `flaggingProxy` | 未設定 | `site` の代わりにプロキシ経由でフラグを取得します。|
| `customHeaders` | 未設定 | フラグ取得リクエストにヘッダーを追加します。|
| `overwriteRequestHeaders` | `false` | デフォルトのリクエストヘッダーを `customHeaders` に置き換えます。|

`DatadogProvider` は、React アプリケーション向けに引き続き推奨されるブラウザプロバイダーです。アプリケーション側で設定を配信する場合や、コンテキストの変更時にローカルでルールを評価する場合は、[ブラウザのルールベース評価][4] を参照してください。この高度な設定では、明示的な設定の更新とトラッキングのライフサイクル管理が必要です。

## テスト{#testing}

専用の Datadog テスト環境で実際の `DatadogProvider` を使用してテストするか、OpenFeature の `TypedInMemoryProvider` に置き換えて、テストコード内でフラグ値を直接制御します。このセクションでは、テストを隔離された状態に保ち、オフラインで実行できるインメモリ方式について説明します。`TypedInMemoryProvider` は `@openfeature/web-sdk` からエクスポートされます。開発用の依存関係としてインストールし、テスト対象のコンポーネントをレンダリングする前に登録します: 

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/react-sdk';
import { TypedInMemoryProvider } from '@openfeature/web-sdk';

await OpenFeature.setProviderAndWait(new TypedInMemoryProvider({
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
}));
{{< /code-block >}}

Web SDK のフラグの形式には、`variants`、`defaultVariant`、`disabled` が必要です。テストでフラグによって表示が制御されるコンポーネントを即座にレンダリングする際に、サスペンスの競合を回避するには、`setProviderAndWait` (`setProvider` ではなく) を使用します。React ツリーをマウントするコンポーネントテストでは、`@openfeature/react-sdk` は子要素をインメモリプロバイダーでラップする `OpenFeatureTestProvider` コンポーネントもエクスポートしており、詳細は [OpenFeature React SDK のドキュメント](https://openfeature.dev/docs/reference/technologies/client/web/react) を参照できます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/feature_flags/client/javascript/#supply-initial-precomputed-fallback-data
[4]: /ja/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[6]: /ja/feature_flags/client/javascript/#record-the-exposure-at-a-later-evaluation