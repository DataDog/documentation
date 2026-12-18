---
description: Angular アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: https://openfeature.dev/docs/reference/sdks/client/web/angular/
  tag: OpenFeature
  text: OpenFeature Angular SDK
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: ブラウザモニタリング
title: Angular フィーチャーフラグ
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用して Angular アプリケーションを計装する方法を説明します。Datadog のフィーチャーフラグを使用すると、アプリ内の機能の提供をリモートで制御し、安全に実験して、新しい機能を確実に提供できます。

Angular 向けの Datadog Feature Flags SDK は、フィーチャーフラグ管理のオープン標準である [OpenFeature][1] に基づいています。このガイドでは、SDK のインストール方法、Datadog プロバイダーの設定方法、構造ディレクティブまたは FeatureFlagService を使用して Angular コンポーネントでフラグを評価する方法を説明します。

## 要件 {#requirements}

* **Angular** バージョン 16 以降
* **ECMAScript 2015 互換の Web ブラウザ** (Chrome、Edge、Firefox など)

## インストール {#installation}

パッケージマネージャーを使用して、Datadog OpenFeature プロバイダーと OpenFeature Angular SDK をインストールします。

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/angular-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/angular-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/angular-sdk @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## プロバイダーの初期化 {#initialize-the-provider}

Datadog の認証情報を使用して、`DatadogProvider` インスタンスを作成します。ライブの Browser Feature Flags の設定には、`applicationId`、`clientToken`、`site`、`env` が必要です。クライアントトークンを作成するには、[クライアントトークン][2] を参照します。

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Browser Feature Flags は、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```typescript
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

## モジュールの設定 {#configure-the-module}

`OpenFeatureModule` を Angular モジュールにインポートし、`forRoot` メソッドで設定します。これにより、アプリケーション全体でフィーチャーフラグが利用可能になります。

## 評価コンテキストの設定 {#set-the-evaluation-context}

評価コンテキストを使用して、フラグ評価の対象となるユーザーまたは対象物を定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザー情報やセッション情報が含まれます。ターゲティングルールでこれらの属性を参照して、各バリアントを表示する対象を制御します。

<div class="alert alert-warning">Datadog Feature Flagsでは、評価コンテキストの属性は、文字列、数値、ブール値といったフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列はサポートされておらず、エクスポージャーデータが破棄される可能性があるため、渡さないでください。</div>

<div class="alert alert-info"> <code>targetingKey</code> は、パーセンテージベースのターゲティングにおけるランダム化の対象として使用されます。フラグが対象の一定割合 (例: 50%) をターゲットにする場合、 <code>targetingKey</code> が、ユーザーがどの「バケット」に分類されるかを決定します。同じ <code>targetingKey</code> を持つユーザーには、特定のフラグについて常に同じバリエーションが返されます。</div>

### 静的オブジェクトの使用 {#using-a-static-object}

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OpenFeatureModule } from '@openfeature/angular-sdk';
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

@NgModule({
  imports: [
    CommonModule,
    OpenFeatureModule.forRoot({
      provider: provider,
      context: {
        targetingKey: 'user-123',
        user_id: '123',
        user_role: 'admin',
        email: 'user@example.com',
      },
    }),
  ],
});

export class AppModule {}
```

### ファクトリ関数の使用 {#using-a-factory-function}

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OpenFeatureModule, EvaluationContext } from '@openfeature/angular-sdk';
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

@NgModule({
  imports: [
    CommonModule,
    OpenFeatureModule.forRoot({
      provider: provider,
      context: (): EvaluationContext => {
        // Load context from your service, localStorage, or other source
        // This is a placeholder - implement based on your application's needs
        return loadContextFromLocalStorage();
      },
    }),
  ],
});

export class AppModule {}
```

### 評価コンテキストの更新 {#update-the-evaluation-context}

初期化後に評価コンテキストを更新するには (ユーザーがログインしたときなど)、`OpenFeature.setContext()` を使用します:

{{< code-block lang="typescript" >}}
import { OpenFeature } from '@openfeature/angular-sdk';

await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## フラグの評価 {#evaluate-flags}

OpenFeature Angular SDK では、フィーチャーフラグを扱う方法として主に次の 2 つを使用できます:

1. **構造ディレクティブ** - テンプレートベースの条件付きレンダリング用
2. **FeatureFlagService** - **Observables** または **Signals** を使用したプログラムからのアクセス

### ブールフラグ {#boolean-flags}

オン/オフや真/偽の条件には、ブールフラグを使用します。

{{< tabs >}}
{{% tab "構造ディレクティブ" %}}
{{< code-block lang="html" >}}
<div
  *booleanFeatureFlag="'isFeatureEnabled'; default: true; domain: 'userDomain'; else: booleanFeatureElse; initializing: booleanFeatureInitializing; reconciling: booleanFeatureReconciling"
>
  This is shown when the feature flag is enabled.
</div>
<ng-template #booleanFeatureElse> This is shown when the feature flag is disabled. </ng-template>
<ng-template #booleanFeatureInitializing> This is shown when the feature flag is initializing. </ng-template>
<ng-template #booleanFeatureReconciling> This is shown when the feature flag is reconciling. </ng-template>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Observable" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <div *ngIf="(isFeatureEnabled$ | async)?.value">
      Feature is enabled! Reason: {{ (isFeatureEnabled$ | async)?.reason }}
    </div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  isFeatureEnabled$ = this.flagService.getBooleanDetails('my-feature', false);
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Signal" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  template: `
    <div *ngIf="isFeatureEnabled()?.value">
      Feature is enabled! Reason: {{ isFeatureEnabled()?.reason }}
    </div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  isFeatureEnabled = toSignal(this.flagService.getBooleanDetails('my-feature', false));
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### 文字列フラグ {#string-flags}

複数のバリエーションや設定文字列から選択するには、文字列フラグを使用します。

{{< tabs >}}
{{% tab "構造ディレクティブ" %}}
{{< code-block lang="html" >}}
<div
  *stringFeatureFlag="'themeColor'; value: 'dark'; default: 'light'; domain: 'userDomain'; else: stringFeatureElse; initializing: stringFeatureInitializing; reconciling: stringFeatureReconciling"
>
  This is shown when the feature flag matches the specified theme color.
</div>
<ng-template #stringFeatureElse> This is shown when the feature flag does not match the specified theme color. </ng-template>
<ng-template #stringFeatureInitializing> This is shown when the feature flag is initializing. </ng-template>
<ng-template #stringFeatureReconciling> This is shown when the feature flag is reconciling. </ng-template>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Observable" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <div>Theme: {{ (currentTheme$ | async)?.value }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  currentTheme$ = this.flagService.getStringDetails('theme', 'light');
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Signal" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  template: `
    <div>Theme: {{ currentTheme()?.value }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  currentTheme = toSignal(this.flagService.getStringDetails('theme', 'light'));
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### 数値フラグ {#number-flags}

制限値、割合、乗数などの数値には、数値フラグを使用します。

{{< tabs >}}
{{% tab "構造ディレクティブ" %}}
{{< code-block lang="html" >}}
<div
  *numberFeatureFlag="'discountRate'; value: 10; default: 5; domain: 'userDomain'; else: numberFeatureElse; initializing: numberFeatureInitializing; reconciling: numberFeatureReconciling"
>
  This is shown when the feature flag matches the specified discount rate.
</div>
<ng-template #numberFeatureElse> This is shown when the feature flag does not match the specified discount rate. </ng-template>
<ng-template #numberFeatureInitializing> This is shown when the feature flag is initializing. </ng-template>
<ng-template #numberFeatureReconciling> This is shown when the feature flag is reconciling. </ng-template>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Observable" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <div>Max items: {{ (maxItems$ | async)?.value }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  maxItems$ = this.flagService.getNumberDetails('max-items', 10);
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Signal" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  template: `
    <div>Max items: {{ maxItems()?.value }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  maxItems = toSignal(this.flagService.getNumberDetails('max-items', 10));
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### オブジェクトフラグ {#object-flags}

構造化された設定データには、オブジェクトフラグを使用します。

{{< tabs >}}
{{% tab "構造ディレクティブ" %}}
{{< code-block lang="html" >}}
<div
  *objectFeatureFlag="'userConfig'; value: { theme: 'dark' }; default: { theme: 'light' }; domain: 'userDomain'; else: objectFeatureElse; initializing: objectFeatureInitializing; reconciling: objectFeatureReconciling"
>
  This is shown when the feature flag matches the specified user configuration.
</div>
<ng-template #objectFeatureElse>
  This is shown when the feature flag does not match the specified user configuration.
</ng-template>
<ng-template #objectFeatureInitializing> This is shown when the feature flag is initializing. </ng-template>
<ng-template #objectFeatureReconciling> This is shown when the feature flag is reconciling. </ng-template>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Observable" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <div>Timeout: {{ (config$ | async)?.value?.timeout }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  config$ = this.flagService.getObjectDetails<{ timeout: number }>('api-config', { timeout: 5000 });
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Signal" %}}
{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  template: `
    <div>Timeout: {{ config()?.value?.timeout }}</div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  config = toSignal(this.flagService.getObjectDetails<{ timeout: number }>('api-config', { timeout: 5000 }));
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### その他のオプション {#additional-options}

#### 自動再レンダリングの無効化 {#disable-automatic-re-rendering}

デフォルトでは、フラグ値またはコンテキストが変更されると、ディレクティブは再レンダリングされます。この動作を無効にすることができます。

{{< code-block lang="html" >}}
<div
  *booleanFeatureFlag="'isFeatureEnabled'; default: true; updateOnContextChanged: false; updateOnConfigurationChanged: false;"
>
  This is shown when the feature flag is enabled.
</div>
{{< /code-block >}}

サービスメソッドは、自動更新を制御するためのオプションも受け入れます。

{{< code-block lang="typescript" >}}
const flag$ = this.flagService.getBooleanDetails('my-flag', false, 'my-domain', {
  updateOnConfigurationChanged: false, // default: true
  updateOnContextChanged: false, // default: true
});
{{< /code-block >}}

#### 評価の詳細の利用 {#consume-evaluation-details}

テンプレート内で評価の詳細にアクセスできます。

{{< code-block lang="html" >}}
<div
  *stringFeatureFlag="'themeColor'; value: 'dark'; default: 'light'; else: stringFeatureElse; let value; let details = evaluationDetails"
>
  It was a match! The theme color is {{ value }} because of {{ details.reason }}
</div>
<ng-template #stringFeatureElse let-value let-details="evaluationDetails">
  It was no match! The theme color is {{ value }} because of {{ details.reason }}
</ng-template>
{{< /code-block >}}

期待されるフラグ値が省略された場合、テンプレートは常にレンダリングされます。これは、条件付きレンダリングを行わずにフラグ値や詳細のみをレンダリングする場合に使用できます。

{{< code-block lang="html" >}}
<div *stringFeatureFlag="'themeColor'; default: 'light'; let value;">
  The theme color is {{ value }}.
</div>
{{< /code-block >}}

サービスを使用する場合、詳細メソッドは評価された値と評価を説明するメタデータの両方を返します。

{{< code-block lang="typescript" >}}
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagService } from '@openfeature/angular-sdk';

@Component({
  selector: 'my-component',
  standalone: true,
  template: `
    <div *ngIf="details()?.value">
      Feature is enabled! Variant: {{ details()?.variant }}, Reason: {{ details()?.reason }}
    </div>
  `,
})
export class MyComponent {
  private flagService = inject(FeatureFlagService);

  details = toSignal(this.flagService.getBooleanDetails('my-feature', false));

  // Access the details
  // details().value       // Evaluated value (true or false)
  // details().variant     // Variant name, if applicable
  // details().reason      // Why this value was chosen
  // details().errorCode   // Error code, if evaluation failed
}
{{< /code-block >}}

## ブラウザプロバイダーオプションの設定 {#configure-browser-provider-options}

Angular プロバイダーは Datadog ブラウザプロバイダーを使用し、次のオプション設定にも対応しています。

| オプション | デフォルト | 用途 |
| --- | --- | --- |
| `trackExposures` | `true` | エクスポージャーイベントをエクスポージャーインテークに送信します。バージョン 2.3.0 以降で利用できます。非推奨の `enableExposureLogging` オプションに代わるものです。独自のデータストアにエクスポージャーを記録するには、[独自のデータストアでのフィーチャーフラグのエクスポージャーの記録][5] を参照します。|
| `enableFlagEvaluationTracking` | `true` | 集計された評価テレメトリを送信します。|
| `recordExposures` | `true` | このプロバイダーを通じた評価をエクスポージャーとして記録します。エクスポージャーを記録せずに評価するには、`false` に設定します。[後の評価でエクスポージャーを記録する][6] を参照します。|
| `trackEvaluations` | `true` | このプロバイダーのフラグ評価イベントと RUM フィーチャーフラグ評価を送信します。このプロバイダーで両方を無効にするには、`false` に設定します。[後の評価でエクスポージャーを記録する][6] を参照します。|
| `enableRumFeatureFlagTracking` | `true` | Browser RUM が利用可能な場合、RUM イベントにフラグ評価を追加します。このオプションを有効にすると、RUM の課金対象イベント数が増加する可能性があります。|
| `flagEvaluationTrackingInterval` | `10000` ms | 評価テレメトリのフラッシュ間隔。|
| `initialFlagsConfiguration` | 未設定 | 取得に失敗した場合のフォールバックとして、コンテキストに一致する事前計算済みデータを提供します。[初期の事前計算済みフォールバックデータ][3] を参照します。|
| `flaggingProxy` | 未設定 | `site` の代わりにプロキシ経由でフラグを取得します。|
| `customHeaders` | 未設定 | フラグ取得リクエストにヘッダーを追加します。|
| `overwriteRequestHeaders` | `false` | デフォルトのリクエストヘッダーを `customHeaders` に置き換えます。|

`DatadogProvider` は、引き続き Angular アプリケーションに推奨されるブラウザプロバイダーです。アプリケーションが管理する設定の配信や、コンテキストの変更に伴うローカルでのルール評価については、[Browser Rules-Based Evaluation][4] を参照します。この高度なセットアップには、明示的な設定の更新とトラッキングのライフサイクル管理が必要です。

## テスト {#testing}

実際の `DatadogProvider` を使用して Datadog の専用テスト環境でテストするか、OpenFeature の `TypedInMemoryProvider` に置き換えてテストコード内でフラグ値を直接制御できます。このセクションでは、テストを外部環境から独立させ、オフラインで実行できるインメモリ方式について説明します。`TypedInMemoryProvider` は、Angular Feature Flags 用にすでにインストールされている `@openfeature/web-sdk` からエクスポートされます。

{{< code-block lang="typescript" >}}
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { FeatureFlagService, OpenFeatureModule } from '@openfeature/angular-sdk';
import { TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
};

beforeEach(async () => {
  await TestBed.configureTestingModule({
    imports: [
      OpenFeatureModule.forRoot({
        provider: new TypedInMemoryProvider(flags),
        context: { targetingKey: 'test-user' },
      }),
    ],
  }).compileComponents();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

it('uses in-memory flag values', async () => {
  const flagService = TestBed.inject(FeatureFlagService);
  const details = await firstValueFrom(flagService.getBooleanDetails('new_checkout_button', false));

  expect(details.value).toBe(true);
});
{{< /code-block >}}

Web SDK のフラグの形式には、`variants`、`defaultVariant`、`disabled` が必要です。サービスを注入したり、フラグを読み取るコンポーネントをレンダリングしたりする前に、インメモリプロバイダーを登録します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/sdks/client/web/angular/
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/feature_flags/client/javascript/#supply-initial-precomputed-fallback-data
[4]: /ja/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[6]: /ja/feature_flags/client/javascript/#record-the-exposure-at-a-later-evaluation