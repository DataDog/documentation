---
aliases:
- /ja/continuous_integration/setup_tests/dotnet
- /ja/continuous_integration/tests/dotnet
- /ja/continuous_integration/tests/setup/dotnet
- /ja/tests/setup/dotnet/
code_lang: dotnet
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests/containers/
  tag: ドキュメント
  text: コンテナ内のテストに対する環境変数の転送
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調べる
- link: /tests/test_impact_analysis/dotnet
  tag: ドキュメント
  text: テストインパクト分析によるテストジョブの高速化
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: .NET テスト
type: multi-code-lang
---
## 互換性 {#compatibility}

サポートされているランタイムとプラットフォームの一覧については、[.NET Framework の互換性][18]および [.NET/.NET Core の互換性][19]を参照します。

サポートされているテストフレームワーク: 

| テストフレームワーク | バージョン |
|---|---|
| xUnit | >= 2.2 |
| NUnit | >= 3.0 |
| MsTestV2 | >= 14 |
| [BenchmarkDotNet][1] | >= 0.13.2 |

## レポート方法の設定 {#configuring-reporting-method}

テスト結果を Datadog にレポートするには、Datadog .NET ライブラリを設定する必要があります。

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

## .NET トレーサー CLI のインストール {#installing-the-net-tracer-cli}

次のいずれかの方法で、`dd-trace` コマンドをインストールまたは更新します。

- .NET SDK を使用して、次のコマンドを実行します: 
   ```
   dotnet tool update -g dd-trace
   ```
- 適切なバージョンをダウンロードする方法: 
    * Win-x64: [https://dtdg.co/dd-trace-dotnet-win-x64][2]
    * Linux-x64: [https://dtdg.co/dd-trace-dotnet-linux-x64][3]
    * Linux-musl-x64 (Alpine): [https://dtdg.co/dd-trace-dotnet-linux-musl-x64][4]

- または [GitHub リリースページ][5]からダウンロードします。

## テストのインストルメンテーション {#instrumenting-tests}

<div class="alert alert-warning">BenchmarkDotNet については、<a href="#instrumenting-benchmarkdotnet-tests">こちらの手順</a>に従います。</div>

テストスイートをインストルメント化するには、テストコマンドの先頭に `dd-trace ci run` を付けます。`--dd-service` を使用してテスト対象のサービスまたはライブラリを設定し、`--dd-env` を使用してテストを実行する環境を設定できます。例: 

{{< tabs >}}

{{% tab "dotnet test" %}}

<a href="https://docs.microsoft.com/en-us/dotnet/core/tools/dotnet-test">dotnet test</a> を使用する場合: 

{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app -- dotnet test
{{< /code-block >}}

{{% /tab %}}

{{% tab "VSTest.Console" %}}

<a href="https://docs.microsoft.com/en-us/visualstudio/test/vstest-console-options">VSTest.Console.exe</a> を使用する場合: 

{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app -- VSTest.Console.exe {test_assembly}.dll
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

すべてのテストが自動的にインストルメント化されます。

### Microsoft.CodeCoverage NuGet パッケージとの互換性 {#compatibility-with-microsoftcodecoverage-nuget-package}

`Microsoft.CodeCoverage` バージョン `17.2.0` 以降、Microsoft はデフォルトでは Windows でのみ有効になる、[`.NET CLR Profiling API` を使用した動的インストルメンテーション][16]を導入しました。Datadog の自動インストルメンテーションは `.NET CLR Profiling API` に依存しています。この API では、サブスクライバーは 1 つだけ登録できます(例: `dd-trace`)。CodeCoverage の動的インストルメンテーションを使用すると、自動テストインストルメンテーションが機能しなくなります。

解決策は、動的インストルメンテーションから[静的インストルメンテーション][17]に切り替えることです。`.runsettings` ファイルを次の設定項目で変更します。

```xml
<?xml version="1.0" encoding="utf-8"?>
<RunSettings>
    <DataCollectionRunSettings>
        <DataCollectors>
            <DataCollector friendlyName="Code Coverage">
              <Configuration>
                <CodeCoverage>
                  <!-- Switching to static instrumentation (dynamic instrumentation collides with dd-trace instrumentation) -->
                  <EnableStaticManagedInstrumentation>True</EnableStaticManagedInstrumentation>
                  <EnableDynamicManagedInstrumentation>False</EnableDynamicManagedInstrumentation>
                  <UseVerifiableInstrumentation>False</UseVerifiableInstrumentation>
                  <EnableStaticNativeInstrumentation>True</EnableStaticNativeInstrumentation>
                  <EnableDynamicNativeInstrumentation>False</EnableDynamicNativeInstrumentation>
                  ...
                </CodeCoverage>
              </Configuration>
            </DataCollector>
        </DataCollectors>
    </DataCollectionRunSettings>
</RunSettings>
```

## 設定項目{#configuration-settings}

コマンドライン引数または環境変数を使用して、CLI のデフォルト設定を変更できます。設定項目の一覧を表示するには、次を実行します: 

{{< code-block lang="shell" >}}
dd-trace ci run --help
{{< /code-block >}}

以下のリストは、主要な設定項目のデフォルト値を示しています。

`--dd-service` (オプション)
: テスト対象のサービスまたはライブラリの名前。<br/>
**環境変数**: `DD_SERVICE`<br/>
**デフォルト**: リポジトリ名<br/>
**例**: `my-dotnet-app`

`--dd-env` (オプション)
: テストを実行する環境の名前。<br/>
**環境変数**: `DD_ENV`<br/>
**デフォルト**: `none`<br/>
**例**: `local`、`ci`

`--agent-url` (Datadog Agent を使用する場合のみ)
: トレース収集用の Datadog Agent の URL。形式は `http://hostname:port` です。<br/>
**環境変数**: `DD_TRACE_AGENT_URL`<br/>
**デフォルト**: `http://localhost:8126`

`test_session.name` (環境変数としてのみ利用可能)
: `unit-tests`、`integration-tests`、`smoke-tests` などのテストグループを識別します。<br/>
**環境変数**: `DD_TEST_SESSION_NAME`<br/>
**デフォルト**: CI ジョブ名とテストコマンド、または CI ジョブ名が利用できない場合はテストコマンド。<br/>
**例**: `unit-tests`、`integration-tests`、`smoke-tests`

`service` および `env` の予約済みタグの詳細については、[Unified Service Tagging][6]を参照します。その他の[Datadog Tracer 構成][7]オプションも使用できます。

### テストへのカスタムタグの追加{#adding-custom-tags-to-tests}

テストにカスタムタグを追加するには、まず [カスタムインスツルメンテーション](#custom-instrumentation) を構成します。

現在アクティブなスパンを使用して、テストにカスタムタグを追加できます: 

```csharp
// inside your test
var scope = Tracer.Instance.ActiveScope; // from Datadog.Trace;
if (scope != null) {
    scope.Span.SetTag("test_owner", "my_team");
}
// test continues normally
// ...
```

これらのタグのフィルターや`group by`フィールドを作成するには、まずファセットを作成する必要があります。タグの追加に関する詳細については、.NETカスタムインスツルメンテーションドキュメントの「[Adding Tags][8]」セクションを参照してください。

### テストへのカスタムメジャーの追加{#adding-custom-measures-to-tests}

テストにカスタムメジャーを追加するには、まず [カスタムインスツルメンテーション](#custom-instrumentation) を構成します。

タグと同様に、現在アクティブなスパンを使用してテストにカスタムメジャーを追加できます: 

```csharp
// inside your test
var scope = Tracer.Instance.ActiveScope; // from Datadog.Trace;
if (scope != null) {
    scope.Span.SetTag("memory_allocations", 16);
}
// test continues normally
// ...
```

これらのタグのフィルターや視覚化を作成するには、まずファセットを作成する必要があります。タグの追加に関する詳細については、.NETカスタムインスツルメンテーションドキュメントの「[Adding Tags][8]」セクションを参照してください。

カスタムメジャーの詳細については、[Add Custom Measures Guide][9]を参照します。

### コードカバレッジのレポート{#reporting-code-coverage}

コードカバレッジが利用可能な場合、Datadog Tracer (v2.31.0 以降)は、テストセッションの `test.code_coverage.lines_pct` タグとしてコードカバレッジをレポートします。

[Coverlet][10]を使用してコードカバレッジを計算している場合は、`dd-trace` を実行する際に、`DD_CIVISIBILITY_EXTERNAL_CODE_COVERAGE_PATH` 環境変数でレポートファイルへのパスを指定します。レポートファイルは OpenCover 形式または Cobertura 形式である必要があります。あるいは、`DD_CIVISIBILITY_CODE_COVERAGE_ENABLED=true` 環境変数を使用して、Datadog Tracer の組み込みコードカバレッジ計算を有効にすることもできます。

**注**: Test Impact Analysis を使用する場合、SDK の組み込みコードカバレッジはデフォルトで有効になっています。

テストセッションの {{< ui >}}Coverage{{< /ui >}} タブで、テストカバレッジの推移を確認できます。

除外オプションの詳細については、[コードカバレッジ][11]を参照してください。

### Instrumenting BenchmarkDotNet tests {#instrumenting-benchmarkdotnet-tests}

ベンチマークテストをインストルメント化するには、次の手順を実行します: 

1. [`Datadog.Trace.BenchmarkDotNet` NuGet パッケージ][12]をプロジェクトに追加します(例: `dotnet add package Datadog.Trace.BenchmarkDotNet` を使用)。
2. `DatadogDiagnoser` 属性または `WithDatadog()` 拡張メソッドを使用して、`Datadog.Trace.BenchmarkDotNet` エクスポーターを使用するようにプロジェクトを設定します。例: 

{{< tabs >}}

{{% tab "[DatadogDiagnoser] 属性の使用" %}}
{{< code-block lang="csharp" >}}
using BenchmarkDotNet.Attributes;
using Datadog.Trace.BenchmarkDotNet;

[DatadogDiagnoser]
[MemoryDiagnoser]
public class OperationBenchmark
{
    [Benchmark]
    public void Operation()
    {
        // ...
    }
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "設定の使用" %}}
{{< code-block lang="csharp" >}}
using BenchmarkDotNet.Configs;
using BenchmarkDotNet.Running;
using Datadog.Trace.BenchmarkDotNet;

var config = DefaultConfig.Instance
              .WithDatadog();

BenchmarkRunner.Run<OperationBenchmark>(config);
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

3. [レポート方法を設定][13]します。
4. 通常どおりベンチマークプロジェクトを実行すると、すべてのベンチマークテストが自動的にインストルメント化されます。

{{% ci-git-metadata %}}

## カスタムインスツルメンテーション {#custom-instrumentation}

<div class="alert alert-danger">
  <strong>注:</strong> カスタムインスツルメンテーションの設定は、 <code>dd-trace</code> バージョンによって異なります。カスタムインスツルメンテーションを使用するには、 <code>dd-trace</code> と <code>Datadog.Trace</code> の NuGet パッケージのバージョンを揃える必要があります。
</div>

.NET アプリケーションでカスタムインスツルメンテーションを使用するには、以下の手順を実行します。

1. ツールのバージョンを取得するには、`dd-trace --version` を実行します。
2. 同じバージョンの `Datadog.Trace` [NuGet パッケージ][14] をアプリケーションに追加します。
3. アプリケーションコード内で、`Datadog.Trace.Tracer.Instance` プロパティを通じてグローバルなトレーサーにアクセスし、新しいスパンを作成します。

カスタムインスツルメンテーションのスパンとタグを追加する方法の詳細については、[.NET カスタムインスツルメンテーションのドキュメント][15] を参照してください。

## 手動テスト API {#manual-testing-api}

<div class="alert alert-danger">
  <strong>注:</strong> 手動テスト API を使用するには、 <code>Datadog.Trace</code> 対象の .NET プロジェクトに NuGet パッケージを追加する必要があります。
</div>

.NET プロジェクトで XUnit、NUnit、または MSTest を使用している場合、Test Optimization はそれらを自動的にインスツルメントし、テスト結果を Datadog に送信します。サポートされていないテストフレームワークを使用している場合、または別のテストメカニズムを使用している場合は、代わりに API を使用してテスト結果を Datadog に報告できます。

この API は、テストモジュール、テストスイート、テストという 3 つの概念に基づいています。

### テストモジュール {#test-module}

テストモジュールは、テストを含む .NET アセンブリを表します。

テストモジュールを開始するには、`TestModule.Create()` を呼び出し、モジュール名またはテストが配置されている .NET アセンブリ名を渡します。

すべてのテストが終了したら、`module.Close()` または `module.CloseAsync()` を呼び出して、ライブラリに残りのすべてのテスト結果をバックエンドへ強制的に送信させます。

### テストスイート {#test-suites}

テストスイートは、一連のテストで構成されます。これらは共通の初期化メソッドと後処理メソッドを持ち、いくつかの変数を共有できます。.NET では、通常 複数のテストメソッドを含むテストクラスまたはフィクスチャとして実装されます。テストスイートには、オプションで属性やエラー情報などの追加情報を含めることができます。

`module.GetOrCreateSuite()` を呼び出し、テストスイート名を渡すことで、テストモジュール内にテストスイートを作成します。

スイート内の関連するすべてのテストの実行が終了したら、`suite.Close()` を呼び出します。

### テスト {#tests}

各テストはスイート内で実行され、`TestStatus.Pass`、`TestStatus.Fail`、または `TestStatus.Skip` の 3 つのステータスのいずれかで終了する必要があります。

テストには、オプションで次のような追加情報を含めることができます。

- パラメータ
- 属性
- エラー情報
- テスト特性
- ベンチマークデータ

`suite.CreateTest()` を呼び出し、テスト名を渡すことで、スイート内にテストを作成します。テストが終了したら、定義済みのステータスのいずれかを指定して `test.Close()` を呼び出します。

### コード例 {#code-example}

次のコードは、API の単純な使用例を示しています。

{{< code-block lang="csharp" >}}
using System.Reflection;
using Datadog.Trace.Ci;

var module = TestModule.Create(Assembly.GetExecutingAssembly().GetName().Name ?? "(dyn_module)");
module.SetTag("ModuleTag", "Value");

var suite = module.GetOrCreateSuite("MySuite");
suite.SetTag("SuiteTag", 42);

var test = suite.CreateTest("Test01");
test.SetTag("TestTag", "Value");
test.SetParameters(new TestParameters
{
    Arguments = new Dictionary<string, object>
    {
        ["a"] = 42,
        ["b"] = 0,
    }
});
test.SetTraits(new Dictionary<string, List<string>>
{
    ["Category"] = new () { "UnitTest" }
});

try
{
    var a = 42;
    var b = 0;
    var c = a / b;
}
catch (Exception ex)
{
    test.SetErrorInfo(ex);
}

test.Close(TestStatus.Fail);
suite.Close();
await module.CloseAsync();
{{< /code-block >}}

すべてのテストデータが Datadog にフラッシュされるように、最後に必ず `module.Close()` または `module.CloseAsync()` を呼び出します。

## ベストプラクティス {#best-practices}

### テストセッション名 `DD_TEST_SESSION_NAME` {#test-session-name-dd-test-session-name}

`DD_TEST_SESSION_NAME` を使用して、テストセッションの名前と関連するテストグループを定義します。このタグの値の例は次のとおりです。

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

`DD_TEST_SESSION_NAME` が指定されていない場合、デフォルトで CI (継続的インテグレーション) ジョブ名とテストコマンドが使用されます。CI ジョブ名が利用できない場合は、テストコマンドが使用されます。

テストセッション名は、異なるテストグループを区別できるように、リポジトリ内で一意である必要があります。

#### `DD_TEST_SESSION_NAME` を使用するタイミング {#when-to-use-dd-test-session-name}

Datadog は、テストセッション間の対応関係を確立するために一連のパラメータを確認します。テストの実行に使用されるテストコマンドもその 1 つです。テストコマンドに一時フォルダのような実行ごとに変化する文字列が含まれている場合、Datadog はそれらのセッションを互いに無関係なものと見なします。例:

- `dotnet test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

テストコマンドが実行ごとに異なる場合は、Datadog は `DD_TEST_SESSION_NAME` の使用を推奨します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/continuous_integration/tests/setup/dotnet/?tab=onpremisesciproviderdatadogagent#instrumenting-benchmarkdotnet-tests
[2]: https://dtdg.co/dd-trace-dotnet-win-x64
[3]: https://dtdg.co/dd-trace-dotnet-linux-x64
[4]: https://dtdg.co/dd-trace-dotnet-linux-musl-x64
[5]: https://github.com/DataDog/dd-trace-dotnet/releases
[6]: /ja/getting_started/tagging/unified_service_tagging
[7]: /ja/tracing/trace_collection/dd_libraries/dotnet-core/?tab=windows#configuration
[8]: /ja/tracing/trace_collection/custom_instrumentation/dotnet?tab=locally#adding-tags
[9]: /ja/tests/guides/add_custom_measures/?tab=net
[10]: https://github.com/coverlet-coverage/coverlet
[11]: /ja/continuous_integration/tests/code_coverage/?tab=net
[12]: https://www.nuget.org/packages/Datadog.Trace.BenchmarkDotNet
[13]: /ja/continuous_integration/tests/dotnet/#configuring-reporting-method
[14]: https://www.nuget.org/packages/Datadog.Trace
[15]: /ja/tracing/trace_collection/custom_instrumentation/dotnet/
[16]: https://github.com/microsoft/codecoverage/blob/main/docs/instrumentation.md
[17]: https://github.com/microsoft/codecoverage/blob/main/samples/Calculator/scenarios/scenario07/README.md
[18]: /ja/tracing/trace_collection/compatibility/dotnet-framework/
[19]: /ja/tracing/trace_collection/compatibility/dotnet-core/