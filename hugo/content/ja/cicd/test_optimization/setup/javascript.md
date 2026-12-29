---
aliases:
- /ja/continuous_integration/setup_tests/javascript
- /ja/continuous_integration/tests/javascript
- /ja/continuous_integration/tests/setup/javascript
- /ja/tests/setup/javascript/
code_lang: javascript
code_lang_weight: 30
further_reading:
- link: /continuous_integration/tests/containers/
  tag: ドキュメント
  text: コンテナ内でのテスト用環境変数の転送
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/test_impact_analysis/javascript
  tag: ドキュメント
  text: テストインパクト分析でテストジョブを高速化する
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: JavaScript and TypeScript Tests
type: multi-code-lang
---
## 互換性 {#compatibility}

{{< tabs >}}
{{% tab "dd-trace v6" %}}

| テストフレームワーク | バージョン | ノート |
|---|---|---|
| Jest | >= 28.0.0 | `jsdom` (`jest-environment-jsdom` パッケージ内) および `node` (`jest-environment-node` パッケージ内) のみがテスト環境としてサポートされています。`@jest-runner/electron/environment` のようなカスタム環境は `jest-electron-runner` ではサポートされていません。<br><br>[`jest-circus`](https://github.com/facebook/jest/tree/main/packages/jest-circus) のみが [`testRunner`](https://jestjs.io/docs/configuration#testrunner-string) としてサポートされています。<br><br>[`test.concurrent`](https://jestjs.io/docs/api#testconcurrentname-fn-timeout)は `dd-trace>=6.1.0` からサポートされています。|
| Mocha | >= 8.0.0 |
| Cucumber | >= 7.0.0 |
| Cypress | >= 12.0.0 |
| Playwright | >= 1.38.0 |
| Vitest | >= 1.6.0 | [`test.concurrent`](https://vitest.dev/api/#test-concurrent) は `dd-trace>=6.1.0` からサポートされています。[ブラウザモード](https://vitest.dev/guide/browser/) は `dd-trace>=6.8.0` からサポートされています。|
| WebdriverIO | >= 9.0.0 | Mocha および Jasmine のフレームワークアダプターでは `dd-trace>=6.10.0` からサポートされています。|

`dd-trace` v6 には Node.js 22 以降が必要です。

{{% /tab %}}
{{% tab "dd-trace v5" %}}

| テストフレームワーク | バージョン | ノート |
|---|---|---|
| Jest | >= 24.8.0 | `jsdom` (`jest-environment-jsdom` パッケージ内) および `node` (`jest-environment-node` パッケージ内) のみがテスト環境としてサポートされています。`@jest-runner/electron/environment` のようなカスタム環境は `jest-electron-runner` ではサポートされていません。<br><br>[`jest-circus`](https://github.com/facebook/jest/tree/main/packages/jest-circus) のみが [`testRunner`](https://jestjs.io/docs/configuration#testrunner-string) としてサポートされています。<br><br>[`test.concurrent`](https://jestjs.io/docs/api#testconcurrentname-fn-timeout)は `dd-trace>=5.112.0` からサポートされています。|
| Mocha | >= 5.2.0 |
| Cucumber | >= 7.0.0 |
| Cypress | >= 6.7.0 |
| Playwright | >= 1.18.0 |
| Vitest | >= 1.6.0 | `dd-trace>=5.18.0` からサポートされています。[`test.concurrent`](https://vitest.dev/api/#test-concurrent) は `dd-trace>=5.112.0` からサポートされています。[ブラウザモード](https://vitest.dev/guide/browser/) は `dd-trace>=5.119.0` からサポートされています。|
| WebdriverIO | >= 9.0.0 | `dd-trace>=5.121.0` から Mocha および Jasmine のフレームワークアダプターでサポートされています。 |

{{% /tab %}}
{{< /tabs >}}

インスツルメンテーションはランタイムで動作するため、TypeScript、Webpack、Babel などのトランスパイラはそのままサポートされます。

## レポート方法の設定 {#configuring-reporting-method}

Datadog にテスト結果をレポートするには、Datadog JavaScript ライブラリを設定する必要があります。

{{< tabs >}}
{{% tab "自動インスツルメンテーションをサポートする CI プロバイダー" %}}
{{% ci-autoinstrumentation %}}

{{% /tab %}}

{{% tab "その他のクラウド CI プロバイダー" %}}
{{% ci-agentless %}}

{{% /tab %}}
{{% tab "オンプレミス CI プロバイダー" %}}
{{% ci-agent %}}
{{% /tab %}}
{{< /tabs >}}

## JavaScript トレーサーのインストール {#installing-the-javascript-tracer}

[JavaScript Tracer][3] をインストールするには、以下を実行します。

```bash
yarn add --dev dd-trace
```

詳細については、[JavaScript Tracer のインストールに関するドキュメント][4]を参照してください。

## テストのインスツルメンテーション {#instrument-your-tests}

{{< tabs >}}
{{% tab "Jest/Mocha" %}}
`NODE_OPTIONS` 環境変数を `-r dd-trace/ci/init` に設定します。必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定して、通常どおりテストを実行します。

```bash
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=unit-tests yarn test
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`-r dd-trace/ci/init` を上書きしないように注意してください。これは `${NODE_OPTIONS:-}` 句を使用して実行できます。

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" jest"
  }
}
{{< /code-block >}}

### テストへのカスタムタグの追加 {#adding-custom-tags-to-tests}

現在の有効なスパンを使用することで、テストにカスタムタグを追加できます。

```javascript
  it('sum function can sum', () => {
    const testSpan = require('dd-trace').scope().active()
    testSpan.setTag('team_owner', 'my_team')
    // test continues normally
    // ...
  })
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加について詳しくは、Node.js カスタムインスツルメンテーションのドキュメントの[タグの追加][1]セクションを参照してください。


### テストへのカスタムメジャーの追加 {#adding-custom-measures-to-tests}

タグと同様に、現在アクティブなスパンを使用して、テストにカスタムメジャーを追加できます。

```javascript
  it('sum function can sum', () => {
    const testSpan = require('dd-trace').scope().active()
    testSpan.setTag('memory_allocations', 16)
    // test continues normally
    // ...
  })
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][2]を参照してください。

### Mocha ECMAScript モジュール (ESM: ECMAScript モジュール) {#mocha-ecmascript-modules-esm}
[Mocha >=9.0.0][3] は、テストファイルを読み込むために ESM ファーストのアプローチを使用します。テストを完全に可視化するには、`NODE_OPTIONS` を `-r dd-trace/ci/init --import dd-trace/register.js` に設定します。詳細については、[`dd-trace-js` ESM サポート][4]を参照してください。


[1]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
[3]: https://github.com/mochajs/mocha/releases/tag/v9.0.0
[4]: https://github.com/datadog/dd-trace-js?tab=readme-ov-file#ecmascript-modules-esm-support
{{% /tab %}}

{{% tab "Playwright" %}}
`NODE_OPTIONS` 環境変数を `-r dd-trace/ci/init` に設定します。必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定して、通常どおりテストを実行します。

```bash
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=e2e-tests yarn test:e2e
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`-r dd-trace/ci/init` を上書きしないように注意してください。これは `${NODE_OPTIONS:-}` 句を使用して実行できます。

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" jest"
  }
}
{{< /code-block >}}

### テストへのカスタムタグの追加 {#adding-custom-tags-to-tests-1}

現在アクティブなスパンを使用することで、テストにカスタムタグを追加できます。

```javascript
test('user profile', async ({ page }) => {
  const testSpan = require('dd-trace').scope().active()
  testSpan.setTag('team_owner', 'my_team')
  // ...
})

test('landing page', async ({ page }) => {
  const testSpan = require('dd-trace').scope().active()
  testSpan.setTag('test.cpu.usage', 'high')
  // ...
})
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加について詳しくは、Node.js カスタムインスツルメンテーションのドキュメントの[タグの追加][1]セクションを参照してください。

### テストへのカスタムメジャーの追加 {#adding-custom-measures-to-tests-1}

現在アクティブなスパンを使用して、テストにカスタムメジャーを追加することもできます。

```javascript
test('user profile', async ({ page }) => {
  const testSpan = require('dd-trace').scope().active()
  testSpan.setTag('memory_allocations', 16)
  // ...
})
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][2]を参照してください。

### Playwright と RUM の統合 {#playwright-rum-integration}

テスト対象のブラウザアプリケーションが[ブラウザモニタリング][3]を使用してインスツルメント化されている場合、Playwright のテスト結果と、それによって生成された RUM ブラウザセッションおよびセッションリプレイが自動的にリンクされます。詳細については、[RUM を使用したブラウザテストのインスツルメンテーションガイド][4]を参照してください。

[1]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
[3]: /ja/real_user_monitoring/setup/install/?platform=browser
[4]: /ja/continuous_integration/guides/rum_integration/
{{% /tab %}}

{{% tab "Cucumber" %}}
`NODE_OPTIONS` 環境変数を `-r dd-trace/ci/init` に設定します。必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定して、通常どおりテストを実行します。

```bash
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=integration-tests yarn test:integration
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`-r dd-trace/ci/init` を上書きしないように注意してください。これは `${NODE_OPTIONS:-}` 句を使用して実行できます。

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" jest"
  }
}
{{< /code-block >}}

### テストへのカスタムタグの追加 {#adding-custom-tags-to-tests-2}

現在アクティブなスパンを取得することで、テストにカスタムタグを追加できます。

```javascript
  When('the function is called', function () {
    const stepSpan = require('dd-trace').scope().active()
    testSpan.setTag('team_owner', 'my_team')
    // test continues normally
    // ...
  })
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加について詳しくは、Node.js カスタムインスツルメンテーションのドキュメントの[タグの追加][1]セクションを参照してください。


### テストへのカスタムメジャーの追加 {#adding-custom-measures-to-tests-2}

現在アクティブなスパンを取得して、テストにカスタムメジャーを追加することもできます。

```javascript
  When('the function is called', function () {
    const stepSpan = require('dd-trace').scope().active()
    testSpan.setTag('memory_allocations', 16)
    // test continues normally
    // ...
  })
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][2] を参照します。

[1]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
{{% /tab %}}

{{% tab "Cypress" %}}

`NODE_OPTIONS` 環境変数を `-r dd-trace/ci/init` に設定します。通常どおりテストを実行し、必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定します:

```bash
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=ui-tests yarn test:ui
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`-r dd-trace/ci/init` を上書きしないように注意してください。`${NODE_OPTIONS:-}` 句を使用します:

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test:ui": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" cypress run"
  }
}
{{< /code-block >}}

### テストへのカスタムタグの追加 {#adding-custom-tags-to-tests-3}

チームオーナーなどの追加情報をテストに追加するには、テストまたはフック内で `cy.task('dd:addTags', { yourTags: 'here' })` を使用します。

例:

```javascript
beforeEach(() => {
  cy.task('dd:addTags', {
    'before.each': 'certain.information'
  })
})
it('renders a hello world', () => {
  cy.task('dd:addTags', {
    'team.owner': 'ui'
  })
  cy.get('.hello-world')
    .should('have.text', 'Hello World')
})
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加については、Node.js カスタムインストルメンテーションドキュメントの [タグの追加][4] セクションを参照します。

### テストへのカスタムメジャーの追加 {#adding-custom-measures-to-tests-3}

メモリ割り当てなどのカスタムメジャーをテストに追加するには、テストまたはフック内で `cy.task('dd:addTags', { yourNumericalTags: 1 })` を使用します。

例:

```javascript
it('renders a hello world', () => {
  cy.task('dd:addTags', {
    'memory_allocations': 16
  })
  cy.get('.hello-world')
    .should('have.text', 'Hello World')
})
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][5] を参照します。

### Cypress - RUM 統合 {#cypress-rum-integration}

テスト対象のブラウザアプリケーションが [Browser Monitoring][6] を使用してインストルメント化されている場合、Cypress のテスト結果と、それによって生成された RUM ブラウザセッションおよびセッションリプレイは自動的にリンクされます。詳細については、[RUM を使用したブラウザテストの計測ガイド][7] を参照します。

[4]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[5]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
[6]: /ja/real_user_monitoring/setup/install/?platform=browser
[7]: /ja/continuous_integration/guides/rum_integration/
{{% /tab %}}

{{% tab "Vitest" %}}
<div class="alert alert-danger">
  <strong>注</strong>: <a href="https://github.com/vitest-dev/vitest?tab=readme-ov-file#features">Vitest は ESM (ECMAScript Modules) を優先するため</a>、その設定は他のテストフレームワークとは異なります。
</div>

Vitest のインストルメンテーションには、使用している `dd-trace` のメジャーバージョンがサポートする Node.js のバージョンを使用します:

- `dd-trace` v5 には Node.js 18.19 以降または Node.js 20.6 以降が必要です。
- `dd-trace`v6 には Node.js 22 以降が必要です。

`NODE_OPTIONS` 環境変数を `--import dd-trace/register.js -r dd-trace/ci/init` に設定します。通常どおりテストを実行し、必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定します:

```bash
NODE_OPTIONS="--import dd-trace/register.js -r dd-trace/ci/init" DD_TEST_SESSION_NAME=smoke-tests yarn test:smoke
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`--import dd-trace/register.js -r dd-trace/ci/init` を上書きしないように注意してください。これには `${NODE_OPTIONS:-}` 句を使用します:

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" vitest run"
  }
}
{{< /code-block >}}

### テストへのカスタムタグまたはメジャーの追加 {#adding-custom-tags-or-measures-to-tests}

現在アクティブなスパンを使用して、テストにカスタムタグを追加できます:

```javascript
import tracer from 'dd-trace'
import { expect, test } from 'vitest'

test('sum function can sum', () => {
  const testSpan = tracer.scope().active()
  testSpan.setTag('team_owner', 'my_team')

  expect(1 + 2).toBe(3)
})
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加については、Node.js カスタムインストルメンテーションドキュメントの [タグの追加][1] セクションを参照します。

現在アクティブなスパンを使用して、テストにカスタムメジャーを追加することもできます:

```javascript
import tracer from 'dd-trace'
import { expect, test } from 'vitest'

test('sum function can sum', () => {
  const testSpan = tracer.scope().active()
  testSpan.setTag('memory_allocations', 16)

  expect(1 + 2).toBe(3)
})
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][2] を参照します。

[1]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
{{% /tab %}}

{{% tab "WebdriverIO" %}}
WebdriverIO のインストルメンテーションには、使用している `dd-trace` のメジャーバージョンがサポートする Node.js のバージョンを使用します:

- `dd-trace` v5 には Node.js 18.19 以降または Node.js 20.6 以降が必要です。
- `dd-trace`v6 には Node.js 22 以降が必要です。

`NODE_OPTIONS` 環境変数を `--import dd-trace/register.js -r dd-trace/ci/init` に設定します。通常どおりテストを実行し、必要に応じて `DD_TEST_SESSION_NAME` でテストセッションの名前を指定します:

```bash
NODE_OPTIONS="--import dd-trace/register.js -r dd-trace/ci/init" DD_TEST_SESSION_NAME=e2e-tests yarn test:e2e
```

**注**: `NODE_OPTIONS` に値を設定する場合は、`--import dd-trace/register.js -r dd-trace/ci/init` を上書きしないように注意してください。これには `${NODE_OPTIONS:-}` 句を使用します:

{{< code-block lang="json" filename="package.json" >}}
{
  "scripts": {
    "test:e2e": "NODE_OPTIONS=\"--max-old-space-size=12288 ${NODE_OPTIONS:-}\" wdio run ./wdio.conf.js"
  }
}
{{< /code-block >}}

### テストへのカスタムタグまたはメジャーの追加 {#adding-custom-tags-or-measures-to-tests-1}

現在アクティブなスパンを使用して、テストにカスタムタグを追加できます:

```javascript
import tracer from 'dd-trace'

describe('home page', () => {
  it('displays the heading', async () => {
    const testSpan = tracer.scope().active()
    testSpan.setTag('team_owner', 'my_team')

    await browser.url('/')
    await expect($('h1')).toBeDisplayed()
  })
})
```

これらのタグのフィルタや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加については、Node.js カスタムインストルメンテーションドキュメントの [タグの追加][1] セクションを参照します。

現在アクティブなスパンを使用して、テストにカスタムメジャーを追加することもできます:

```javascript
import tracer from 'dd-trace'

describe('home page', () => {
  it('displays the heading', async () => {
    const testSpan = tracer.scope().active()
    testSpan.setTag('memory_allocations', 16)

    await browser.url('/')
    await expect($('h1')).toBeDisplayed()
  })
})
```

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][2] を参照します。

[1]: /ja/tracing/trace_collection/custom_instrumentation/nodejs?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=javascripttypescript
{{% /tab %}}

{{< /tabs >}}

## トラブルシューティング {#troubleshooting}

### Cypress テストが Datadog に表示されない {#cypress-tests-do-not-appear-in-datadog}

Datadog は、Cypress の設定を変更せずに Cypress テストを自動的に計測します。[テストの計測](#instrument-your-tests)の手順に従っても Cypress テストが Datadog に表示されない場合、一部の Cypress 設定が自動計測を妨げている可能性があります。これを回避するには、Datadog プラグインとサポートファイルを手動で登録します。

**注**: このセクションの例では、Cypress 10 以降を使用しています。Cypress 10 より前のバージョンでは、[Cypress 移行ガイドの v10 より前のプラグイン設定][29] に従い、`setupNodeEvents` ではなく `cypress/plugins/index.js` に Datadog プラグインを登録します。設定したサポートファイル (デフォルトは `cypress/support/index.js`) から Datadog サポートファイルをインポートします。

#### Datadog プラグインの登録 {#register-the-datadog-plugin}

`cypress.config.js` ファイル内の `setupNodeEvents` に Datadog プラグインを追加します。既存のプラグイン設定を保持し、Datadog プラグインから設定を返します:

{{< code-block lang="javascript" filename="cypress.config.js" >}}
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Register your other plugins here.
      return require('dd-trace/ci/cypress/plugin')(on, config)
    },
    supportFile: 'cypress/support/e2e.js'
  }
})
{{< /code-block >}}

#### Datadog サポートファイルのインポート {#import-the-datadog-support-file}

Cypress サポートファイルの最上位に次の行を追加します。既存のサポートコードを保持します:

{{< code-block lang="javascript" filename="cypress/support/e2e.js" >}}
require('dd-trace/ci/cypress/support')
// For ES modules, use:
// import 'dd-trace/ci/cypress/support'
{{< /code-block >}}

#### 既存の Cypress イベントハンドラーの保持 {#preserve-existing-cypress-event-handlers}

Datadog は Cypress の `after:run` イベントと `after:spec` イベントを使用します。これらのイベントに独自のハンドラーを登録する場合は、既存のハンドラーから対応する Datadog ハンドラーを呼び出します。その結果を返し、すべてのイベント引数を渡します:

{{< code-block lang="javascript" filename="cypress.config.js" >}}
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      const updatedConfig = require('dd-trace/ci/cypress/plugin')(on, config)

      on('after:run', (details) => {
        // Run your existing after:run handler here.
        return require('dd-trace/ci/cypress/after-run')(details)
      })

      on('after:spec', (...args) => {
        // Run your existing after:spec handler here.
        return require('dd-trace/ci/cypress/after-spec')(...args)
      })

      return updatedConfig
    },
    supportFile: 'cypress/support/e2e.js'
  }
})
{{< /code-block >}}

セットアップ手順のレポート設定を使用して、テストを再度実行します。Cypress テストが依然として Datadog に表示されない場合は、Cypress の設定の詳細を添えて [Datadog サポート][28] までお問い合わせください。

### 「Cannot find module 'dd-trace/ci/init'」エラーの修正方法 {#how-to-fix-cannot-find-module-dd-traceciinit-errors}

`dd-trace` を使用している際、次のエラーメッセージが表示されることがあります:

```text
 Error: Cannot find module 'dd-trace/ci/init'
```

これは `NODE_OPTIONS` の誤った使用が原因である可能性があります。

例えば、GitHub Action が次のようになっている場合です:

```yml
jobs:
  my-job:
    name: Run tests
    runs-on: ubuntu-latest
    # Invalid NODE_OPTIONS
    env:
      NODE_OPTIONS: -r dd-trace/ci/init
    steps:
      - name: Checkout repository
        uses: actions/checkout@v3
      - name: Install node
        uses: actions/setup-node@v3
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
```

**注:** これは、`NODE_OPTIONS` が `npm install` を含むすべての Node プロセスで解釈されるため、機能しません。インストールされる前に `dd-trace/ci/init` をインポートしようとすると、このステップは失敗します。

代わりに、GitHub Action は次のようにします:

```yml
jobs:
  my-job:
    name: Run tests
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v3
      - name: Install node
        uses: actions/setup-node@v3
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
        env:
          NODE_OPTIONS: -r dd-trace/ci/init
```

次のベストプラクティスに従います:

* `NODE_OPTIONS` 環境変数がテストを実行するプロセスにのみ設定されていることを確認してください。
* 特に、パイプラインやジョブ定義のグローバル環境変数設定で `NODE_OPTIONS` を定義することは避けてください。


#### Yarn 2以降を使用する場合 {#using-yarn-2-or-later}

`yarn>=2` と `.pnp.cjs` ファイルを使用している場合も、同じエラーが発生することがあります:

```text
 Error: Cannot find module 'dd-trace/ci/init'
```

`NODE_OPTIONS` を次のように設定すると修正できます:

```bash
NODE_OPTIONS="-r $(pwd)/.pnp.cjs -r dd-trace/ci/init" yarn test
```

## コードカバレッジのレポート {#reporting-code-coverage}

テストが [Istanbul][5] でインストルメント化されている場合、Datadog Tracer (v3.20.0 以降) はコードカバレッジをテストセッションの `test.code_coverage.lines_pct` タグで報告します。

テストセッションの [**Coverage**](カバレッジ) タブで、テストカバレッジの推移を確認できます。

詳細については、[Code Coverage][6] を参照します。

## 構成設定 {#configuration-settings}

以下は、SDK で使用できる最も重要な構成設定のリストです。

これらを環境変数として設定する場合は、テストプロセスを開始する前に設定します。並列テストランナーの場合は、すべてのワーカーが継承するように親プロセスで設定します。

`service`(任意)
:  テスト対象のサービスまたはライブラリの名前。<br/>
**環境変数**: `DD_SERVICE`<br/>
**デフォルト**:  [Nx][27] でテストを実行する場合、Nx パッケージ名。それ以外の場合は、最も近い `package.json` に記載された名前、またはそれが利用できない場合は `node` です。<br/>
**例**: `my-ui`

`env` (任意)
:  テストが実行されている環境の名前。<br/>
**環境変数**: `DD_ENV`<br/>
**デフォルト**: `(empty)`<br/>
**例**: `local`, `ci`

`site` (エージェントレスモードでは任意)
: テスト結果をアップロードする [Datadog サイト][25]。US1 以外のサイトを使用する場合は、この設定を行います。<br/>
**環境変数**: `DD_SITE`<br/>
**デフォルト**: `datadoghq.com`

`url` (Datadog Agent を使用する場合のみ)
: トレース収集用の Datadog Agent URL (形式: `http://hostname:port`)。<br/>
**環境変数**: `DD_TRACE_AGENT_URL`<br/>
**デフォルト**: `http://127.0.0.1:8126`

###  環境変数 {#environment-variables}

以下の設定は、環境変数としてのみ利用可能です: 

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (エージェントレスモードで必須)
: エージェントレスモードを有効にし、テスト結果を Datadog に直接送信します。<br/>
**デフォルト**: `false`

`DD_API_KEY` (エージェントレスモードで必須)
: テスト結果のアップロード時の認証に使用する Datadog API キー。この変数はエージェントレスモードを有効にしません。<br/>
**デフォルト**: `(empty)`

`DD_TEST_SESSION_NAME` (任意)
: `unit-tests`、`integration-tests`、`smoke-tests` などのテストグループを識別します。<br/>
**デフォルト**: [Lage][26] でテストを実行する場合は、Lage パッケージ名。それ以外の場合は、CI ジョブ名とフレームワークコマンド、または CI ジョブ名が利用できない場合はフレームワークコマンド。<br/>
**例**: `unit-tests`、`integration-tests`、`smoke-tests`

`service` および `env` の予約済みタグの詳細については、[統合サービスタグ付け][7] を参照します。その他の [Datadog トレーサー設定][8] オプションもすべて使用できます。

##  Git メタデータの収集 {#collecting-git-metadata}

{{% ci-git-metadata %}}

##  ブラウザテストのメディアアップロード {#browser-testing-media-upload}

Test Optimization は、Cypress、Playwright、WebdriverIO のテスト失敗時のスクリーンショットや動画をアップロードできます。

{{< tabs >}}
{{% tab "Cypress" %}}

###  テスト失敗時のスクリーンショットのアップロード {#upload-test-failure-screenshots}

Test Optimization は、テストが失敗したときに Cypress がキャプチャしたスクリーンショットをアップロードします。これらを使用して、失敗時のブラウザの状態を確認します。

{{< img src="continuous_integration/tests/setup/cypress-failure-screenshot-media-tab.png" alt="Test Optimization のテスト詳細サイドパネルの [Media](メディア) タブに表示された Cypress の失敗時のスクリーンショット。" style="width:100%;" >}}

v5 リリースラインでは [`dd-trace` v5.132.0 or later][1] を、v6 リリースラインでは [`dd-trace` v6.21.0 or later][2] を使用します。

[`screenshotOnRunFailure`][3] はデフォルトで `true` であるため、Cypress はデフォルトで失敗時のスクリーンショットをキャプチャします。アップロードを制御するには、`DD_TEST_FAILURE_SCREENSHOTS_ENABLED` を使用します: 

-  未設定 (デフォルト): Cypress がキャプチャした失敗時のスクリーンショットをアップロードします。
- `1`: `screenshotOnRunFailure` が `false` であっても、失敗時のスクリーンショットをキャプチャしてアップロードします。
- `0`: スクリーンショットをアップロードしません。Cypress の設定によっては、引き続きスクリーンショットがキャプチャされる場合があります。

###  テスト失敗時の動画のアップロード {#upload-test-failure-videos}

Test Optimization は、テストスイートが失敗した際に Cypress がスペックファイルについて記録した動画をアップロードします。アップロードされた動画は、Test Optimization のテストスイート詳細ページの [{{< ui >}}Videos{{< /ui >}}] タブで確認できます。動画を選択すると、ビデオプレーヤーで開きます。

{{< img src="continuous_integration/tests/setup/cypress-failure-video-videos-tab.png" alt="Test Optimization のテストスイート詳細ページの [Videos](動画) タブに表示された、Cypress のテスト失敗時の動画。" style="width:100%;" >}}

{{< img src="continuous_integration/tests/setup/cypress-failure-video-player.png" alt="Cypress のテスト失敗時の動画を表示しているビデオプレーヤー。" style="width:100%;" >}}

動画を記録するには、Cypress の設定で [`video`][4] を `true` に設定します。アップロードを制御するには、`DD_TEST_FAILURE_VIDEOS_ENABLED` を使用します: 

-  未設定 (デフォルト): Cypress が失敗したテストスイートについて記録した動画をアップロードします。
- `1`: Cypress の `video` が `false` であっても、失敗したテストスイートの動画を記録してアップロードします。
- `0`: 動画をアップロードしません。設定によっては、Cypress が引き続き動画を記録する場合があります。

[1]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.132.0
[2]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.21.0
[3]: https://docs.cypress.io/app/references/configuration#Screenshots
[4]: https://docs.cypress.io/app/guides/screenshots-and-videos#Videos
{{% /tab %}}

{{% tab "Playwright" %}}

###  テスト失敗時のスクリーンショットのアップロード {#upload-test-failure-screenshots-1}

Test Optimization は、テストが失敗したときに Playwright がキャプチャしたスクリーンショットをアップロードします。これらを使用して、失敗時のブラウザの状態を確認します。

{{< img src="continuous_integration/tests/setup/playwright-failure-screenshot-media-tab.png" alt="Test Optimization のテスト詳細サイドパネルの [Media] タブに表示された、Playwright の失敗時のスクリーンショット。" style="width:100%;" >}}

v5 リリースラインでは [`dd-trace` v5.132.0 or later][1] を、v6 リリースラインでは [`dd-trace` v6.21.0 or later][2] を使用します。

Playwright はデフォルトではスクリーンショットをキャプチャしません。キャプチャするには、Playwright 設定の `use` の下にある [`screenshot`][3] を次のいずれかの値に設定します: 

- `'on'`: 各テストの後にスクリーンショットをキャプチャします。Test Optimization は、失敗したテストのスクリーンショットのみをアップロードします。
- `'only-on-failure'`: 各テストの失敗後にスクリーンショットをキャプチャします。
- `'on-first-failure'`: 各テストの最初の失敗後にスクリーンショットをキャプチャします。

`DD_TEST_FAILURE_SCREENSHOTS_ENABLED` を使用してアップロードを制御します: 

-  未設定 (デフォルト): Playwright がキャプチャした失敗時のスクリーンショットをアップロードします。
- `1`: Playwright の `screenshot` 設定に関係なく、失敗時のスクリーンショットをキャプチャしてアップロードします。Playwright 1.38 以降が必要です。
- `0`: スクリーンショットをアップロードしません。設定によっては、Playwright が引き続きスクリーンショットをキャプチャする場合があります。

###  テスト失敗時の動画のアップロード {#upload-test-failure-videos-1}

Test Optimization は、Playwright が失敗したテストに対して記録した動画をアップロードします。アップロードされた動画は、Test Optimization のテスト詳細ページの [{{< ui >}}Videos{{< /ui >}}] タブで確認できます。動画を選択すると、ビデオプレーヤーで開きます。

{{< img src="continuous_integration/tests/setup/playwright-failure-video-videos-tab.png" alt="Test Optimization のテスト詳細ページの [Videos] タブに表示された、Playwright で失敗したテストの動画。" style="width:100%;" >}}

{{< img src="continuous_integration/tests/setup/playwright-failure-video-player.png" alt="Playwright で失敗したテストの動画を表示するビデオプレーヤー。" style="width:100%;" >}}

Playwright はデフォルトでは動画を記録しません。動画を記録するには、Playwright 設定の `use` 配下にある [`video`][4] を `'on'`、`'retain-on-failure'`、または `'on-first-retry'` に設定します。アップロードを制御するには `DD_TEST_FAILURE_VIDEOS_ENABLED` を使用します:

-  未設定 (デフォルト): Playwright が失敗したテストで録画した動画をアップロードします。
- `1`: `video` の設定にかかわらず、失敗したテストの動画を録画してアップロードします。Playwright 1.38以降が必要です。
- `0`：動画をアップロードしません。設定によっては、Playwrightが引き続き動画を録画する場合があります。

[1]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.132.0
[2]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.21.0
[3]: https://playwright.dev/docs/api/class-testoptions#test-options-screenshot
[4]: https://playwright.dev/docs/videos#record-video
{{% /tab %}}

{{% tab "WebdriverIO" %}}

### テスト失敗時のスクリーンショットのアップロード {#upload-test-failure-screenshots-2}

Test Optimization は、WebdriverIO のテストが失敗したときに、自動的にスクリーンショットをキャプチャしてアップロードします。これを使用して、失敗時のブラウザの状態を確認します。

{{< img src="continuous_integration/tests/setup/playwright-failure-screenshot-media-tab.png" alt="Test Optimization のテスト詳細サイドパネルの [Media](メディア) タブに表示された、ブラウザテスト失敗時のスクリーンショット" style="width:100%;" >}}

v5 リリースラインでは [`dd-trace` v5.132.0 以降][1] を、v6 リリースラインでは [`dd-trace` v6.21.0 以降][2] を使用します。

WebdriverIO の追加設定は不要です。スクリーンショットのアップロードを無効にするには、`DD_TEST_FAILURE_SCREENSHOTS_ENABLED=0` を設定します。

### テスト失敗時の動画のアップロード {#upload-test-failure-videos-2}

WebdriverIO の動画録画とアップロードは、デフォルトで無効になっています。Mocha または Jasmine を使用する WebdriverIO 9 以降で動画録画とアップロードを有効にするには:

1. [FFmpeg][3] を `libvpx` エンコーダーとともにインストールし、テストプロセスの `PATH` から `ffmpeg` 実行ファイルを利用できるようにします。
2. `DD_TEST_FAILURE_VIDEOS_ENABLED=1` を設定します。

動画の録画とアップロードを無効にするには、`DD_TEST_FAILURE_VIDEOS_ENABLED` の設定を解除するか、`0` に設定します。

[1]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.132.0
[2]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.21.0
[3]: https://ffmpeg.org/download.html
{{% /tab %}}
{{< /tabs >}}

## 手動テスト API {#manual-testing-api}

<div class="alert alert-danger">
  <strong>注</strong>: 手動テスト API は、以下の <code>dd-trace</code> versions <code>5.23.0</code> および <code>4.47.0</code>.
</div>

Jest、Mocha、Cypress、Playwright、Cucumber、Vitest、または WebdriverIO を使用している場合は、**手動テスト API を使用しないでください**。Test Optimization は、これらのフレームワークを自動的に計測し、テスト結果を Datadog に送信します。手動テスト API は、サポートされているテストフレームワークとは **互換性がありません**。

手動テスト API は、サポートされていないテストフレームワークを使用している場合、または別のテスト方式を使用している場合にのみ使用します。

手動テスト API は Node.js の `node:diagnostics_channel` モジュールを利用し、発行先となる以下のチャネルに基づいています:

```javascript
const { channel } = require('node:diagnostics_channel')

const { describe, test, beforeEach, afterEach, assert } = require('my-custom-test-framework')

const testStartCh = channel('dd-trace:ci:manual:test:start')
const testFinishCh = channel('dd-trace:ci:manual:test:finish')
const testSuite = __filename

describe('can run tests', () => {
  beforeEach((testName) => {
    testStartCh.publish({ testName, testSuite })
  })
  afterEach((status, error) => {
    testFinishCh.publish({ status, error })
  })
  test('first test will pass', () => {
    assert.equal(1, 1)
  })
})
```

### テスト開始チャネル {#test-start-channel}

テストの開始を通知するには、ID `dd-trace:ci:manual:test:start` でこのチャネルを取得してメッセージを発行します。これを行うのに適した場所は、`beforeEach` フックなどです。

```typescript
const { channel } = require('node:diagnostics_channel')
const testStartCh = channel('dd-trace:ci:manual:test:start')

// ... code for your testing framework goes here
  beforeEach(() => {
    const testDefinition = {
      testName: 'a-string-that-identifies-this-test',
      testSuite: 'what-suite-this-test-is-from.js'
    }
    testStartCh.publish(testDefinition)
  })
// code for your testing framework continues here ...
```

発行するペイロードには、これから開始するテストを識別する属性 `testName` と `testSuite` が含まれます。どちらも文字列です。

### テスト終了チャネル {#test-finish-channel}

テストの終了を通知するには、ID `dd-trace:ci:manual:test:finish` でこのチャネルを取得してメッセージを発行します。これを行うのに適した場所は、`afterEach` フックなどです。

```typescript
const { channel } = require('node:diagnostics_channel')
const testFinishCh = channel('dd-trace:ci:manual:test:finish')

// ... code for your testing framework goes here
  afterEach(() => {
    const testStatusPayload = {
      status: 'fail',
      error: new Error('assertion error')
    }
    testStartCh.publish(testStatusPayload)
  })
// code for your testing framework continues here ...
```

発行するペイロードには、属性 `status` と `error` が含まれます:

* `status` は、次の 3 つの値のいずれかをとる文字列です:
  * `'pass'` は、テストが成功した場合です。
  * `'fail'` は、テストが失敗した場合です。
  * `'skip'` は、テストがスキップされた場合です。

* `error`は、テストが失敗した理由を含む `Error` オブジェクトです。

### タグ追加チャネル {#add-tags-channel}

テストにカスタムタグを追加するには、ID `dd-trace:ci:manual:test:addTags` でこのチャネルを取得し、メッセージを発行します。これはテスト関数内で実行できます。

```typescript
const { channel } = require('node:diagnostics_channel')
const testAddTagsCh = channel('dd-trace:ci:manual:test:addTags')

// ... code for your testing framework goes here
  test('can sum', () => {
    testAddTagsCh.publish({ 'test.owner': 'my-team', 'number.assertions': 3 })
    const result = sum(2, 1)
    assert.equal(result, 3)
  })
// code for your testing framework continues here ...
```

発行するペイロードは、テストに追加するタグまたは測定値の辞書 `<string, string|number>` です。


### テストの実行 {#run-the-tests}

テスト開始チャネルとテスト終了チャネルをコードに追加したら、以下の環境変数を指定して、通常どおりテストフレームワークを実行します:

```shell
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=custom-tests yarn run-my-test-framework
```



## 既知の制限事項{#known-limitations}

### ブラウザテスト{#browser-tests}
`mocha`、`jest`、`cucumber`、`cypress`、`playwright`、`vitest`、`webdriverio` で実行されるブラウザテストは `dd-trace-js` によって計測されますが、ブラウザセッション自体の可視性 (ネットワーク呼び出し、ユーザーアクション、ページ読み込みなど) はデフォルトでは提供されません。

ブラウザプロセスの可視性が必要な場合は、[RUM & Session Replay][9] の使用を検討してください。Cypress、Playwright、または WebdriverIO を使用する場合、テスト結果とそこから生成された RUM ブラウザセッションおよびセッションリプレイは自動的にリンクされます。詳細については、[RUM を使用したブラウザテストの計測ガイド][10] を参照してください。

### Cypress インタラクティブモード {#cypress-interactive-mode}

Cypress インタラクティブモード (`cypress open` を実行して開始できます) は、[`before:run`][11] などの一部の Cypress イベントが発生しないため、Test Optimization ではサポートされていません。それでも試したい場合は、[cypress 設定ファイル][12] に `experimentalInteractiveRunEvents: true` を渡します。

### 再試行に必要な Cypress のテスト分離 {#retries-require-cypress-test-isolation}

Cypress の [テスト分離][13] は、
再試行ベースの Test Optimization 機能を動作させるために有効にする必要があります (デフォルトで有効です)。Cypress の設定で `testIsolation` が
`false` に設定されている場合、`dd-trace` はすべてのテストの
再試行 ([Early Flake Detection][22]、[Auto Test Retries][23]、および
[attempt to fix][24]) を無効にします。これらの機能では各テストをその場で再実行するため、分離が必要です。

分離が無効な場合、トレーサーは警告 `Test isolation is
disabled, retries will not be enabled` をログに記録し、どのテスト実行にも
`@test.test_management.is_attempt_to_fix`.トレーサーはグローバルな
`testIsolation` の値を読み取るため、スイートごとの `describe` のオーバーライドでは再試行は再び有効になりません。

### Jest の `--forceExit` {#jests-forceexit}
Jest の [--forceExit][15] オプションは、データ損失を引き起こす可能性があります。Datadog はテスト終了直後にデータを送信しようとしますが、プロセスを突然終了させると一部のリクエストが失敗する可能性があります。`--forceExit` は慎重に使用してください。

### Mocha の `--exit` {#mochas-exit}
Mocha の [--exit][16] オプションは、データ損失を引き起こす可能性があります。Datadog はテスト終了直後にデータを送信しようとしますが、プロセスを突然終了させると一部のリクエストが失敗する可能性があります。`--exit` は慎重に使用してください。

### Vitest のテスト実行時間のオーバーヘッド {#vitests-test-duration-overhead}

デフォルトでは、Vitest の [`isolate`][21] オプションは `true` であるため、各テストファイルはそれぞれ専用のフォークまたはスレッドで実行されます。Vitest は ESM(ECMAScript Modules) を優先し、計測には [import-in-the-middle][20] を使用するため、スイートが開始されるたびにセットアップコストが発生します。分離すると、そのセットアップコストがファイルごとに繰り返されます。小規模で実行の速いスイートが多数ある場合は、セットアップ時間が実行時間の大部分を占める可能性があるため、この影響が最も大きくなります。

オーバーヘッドを減らすには、Vitest の設定ファイルで `isolate: false` を設定するか、テストコマンドに `--no-isolate` を渡します。

Vitest の分離を有効にしたままワーカー起動のオーバーヘッドを減らすには、`DD_EXPERIMENTAL_TEST_OPT_VITEST_NO_WORKER_INIT=true` を設定します。このオプションは、`dd-trace` v5 (`5.111.0` 以降) と v6 (`6.0.0` 以降) で利用できます。これは、Vitest `3.2.6` 以降での分離されたワーカープールの実行に適用され、サポートされていない構成では通常のワーカーインストルメンテーションにフォールバックします。

このモードでは Vitest ワーカー内で `dd-trace` が初期化されないため、以下の機能はサポートされていません: 

- カスタムテストタグ
- カスタムスパン
- テストコードからのログの関連付け
- Failed Test Replay

## ベストプラクティス {#best-practices}

テストフレームワークと Test Optimization を最大限に活用するために、これらのベストプラクティスに従います。

### パラメータ化テスト {#parameterized-tests}

可能な限り、テストフレームワークが提供するパラメータ化テスト用のツールを活用します。例えば、`jest` の場合: 

次の方法は避けます: 
{{< code-block lang="javascript" >}}
[[1,2,3], [3,4,7]].forEach((a,b,expected) => {
  test('sums correctly', () => {
    expect(a+b).toEqual(expected)
  })
})
{{< /code-block >}}

代わりに [`test.each`][18] を使用します: 

{{< code-block lang="javascript" >}}
test.each([[1,2,3], [3,4,7]])('sums correctly %i and %i', (a,b,expected) => {
  expect(a+b).toEqual(expected)
})
{{< /code-block >}}

`mocha` の場合は、[`mocha-each`][19] を使用します: 

{{< code-block lang="javascript" >}}
const forEach = require('mocha-each');
forEach([
  [1,2,3],
  [3,4,7]
])
.it('adds %i and %i then returns %i', (a,b,expected) => {
  expect(a+b).to.equal(expected)
});
{{< /code-block >}}

このアプローチを使用すると、テストフレームワークと Test Optimization の両方で、個々のテストを区別できるようになります。

### テストセッション名 `DD_TEST_SESSION_NAME` {#test-session-name-dd-test-session-name}

`DD_TEST_SESSION_NAME` を使用して、テストセッションの名前と関連するテストグループを定義します。このタグの値の例は次のとおりです。

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

`DD_TEST_SESSION_NAME` が指定されていない場合: 

- [Lage][26] でテストを実行する場合、デフォルトは Lage パッケージ名になります (例: `my-package`)。
- それ以外の場合、デフォルトは CI ジョブ名とフレームワークコマンドになります (例: `unit-tests-jest`)。CI ジョブ名が利用できない場合は、フレームワークコマンドが使用されます (例: `jest`)。

テストセッション名は、異なるテストグループを区別しやすくするために、リポジトリ内で一意である必要があります。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: /ja/tracing/trace_collection/dd_libraries/nodejs
[4]: https://github.com/DataDog/dd-trace-js#version-release-lines-and-maintenance
[5]: https://istanbul.js.org/
[6]: /ja/tests/code_coverage/?tab=javascripttypescript
[7]: /ja/getting_started/tagging/unified_service_tagging
[8]: /ja/tracing/trace_collection/library_config/nodejs/?tab=containers#configuration
[9]: /ja/real_user_monitoring/application_monitoring/browser/
[10]: /ja/continuous_integration/guides/rum_integration/
[11]: https://docs.cypress.io/api/plugins/before-run-api
[12]: https://docs.cypress.io/guides/references/configuration#Configuration-File
[13]: https://docs.cypress.io/app/core-concepts/test-isolation
[15]: https://jestjs.io/docs/cli#--forceexit
[16]: https://mochajs.org/running/cli/#--exit
[18]: https://jestjs.io/docs/api#testeachtablename-fn-timeout
[19]: https://www.npmjs.com/package/mocha-each
[20]: https://github.com/nodejs/import-in-the-middle
[21]: https://vitest.dev/config/isolate
[22]: /ja/tests/flaky_tests/early_flake_detection/
[23]: /ja/tests/flaky_tests/auto_test_retries/
[24]: /ja/tests/flaky_management/#confirm-fixes-for-flaky-tests
[25]: /ja/getting_started/site/
[26]: https://microsoft.github.io/lage/docs/introduction
[27]: https://nx.dev/docs/features/run-tasks
[29]: https://docs.cypress.io/app/references/migration-guide#setupNodeEvents