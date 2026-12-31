---
aliases:
- /ja/continuous_integration/intelligent_test_runner/dotnet/
- /ja/continuous_integration/intelligent_test_runner/setup/dotnet/
- /ja/intelligent_test_runner/setup/dotnet
- /ja/tests/test_impact_analysis/setup/dotnet/
code_lang: dotnet
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調査する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: .NET 向け Test Impact Analysis
type: multi-code-lang
---
## 互換性 {#compatibility}

Test Impact Analysis は `dd-trace>= 2.22.0` でのみサポートされています(ツールのバージョンを確認するには `dd-trace --version` を実行します)。

## セットアップ {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis をセットアップする前に、[Test Optimization for .NET][1] をセットアップします。Agent 経由でデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

## Test Impact Analysisを有効にしてテストを実行する {#run-tests-with-test-impact-analysis-enabled}

セットアップ完了後、通常どおり [dotnet test][2] または [VSTest.Console.exe][3] を使用してテストを実行します: 

{{< tabs >}}

{{% tab "dotnet test" %}}


{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app --dd-env=ci -- dotnet test
{{< /code-block >}}

{{% /tab %}}

{{% tab "VSTest.Console" %}}


{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app --dd-env=ci -- VSTest.Console.exe {test_assembly}.dll
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## 特定のテストのスキップを無効にする {#disable-skipping-for-specific-tests}

Test Impact Analysisの動作を上書きし、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可のテストと呼ばれます。

### テストをスキップ不可にする理由{#why-make-tests-unskippable}

Test Impact Analysisは、コードカバレッジデータを使用して、テストをスキップすべきかどうかを判断します。場合によっては、このデータだけでは判断を下すのに十分ではないことがあります。

例: 

- テキストファイルからデータを読み取るテスト。
- テスト対象のコード外のAPI（リモートREST APIなど）とやり取りするテスト。
- テストをスキップ不可として指定すると、カバレッジデータに関係なく、Test Impact Analysisによってそれらのテストが実行されます。

### テストをスキップ不可としてマークする {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XUnit" %}}

#### 個別のテストケース {#individual-test-case}

テストケースにキー`datadog_itr_unskippable`を持つXUnit `TraitAttribute`を追加して、スキップ不可としてマークします。

```csharp
using Xunit;
using Xunit.Abstractions;

public class MyTestSuite
{
  [Fact]
  [Trait("datadog_itr_unskippable", null)]
  public void MyTest()
  {
    // ...
  }
}
```

#### テストスイート {#test-suite}

テストスイートにキー`datadog_itr_unskippable`を持つXUnit `TraitAttribute`を追加して、スキップ不可としてマークします。

スイートがスキップ不可としてマークされている場合、そのスイートのテストケースはTest Impact Analysisによってスキップされることはありません。

```csharp
using Xunit;
using Xunit.Abstractions;

[Trait("datadog_itr_unskippable", null)]
public class MyTestSuite
{
  [Fact]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "NUnit" %}}

#### 個別のテストケース {#individual-test-case-1}

テストケースに、キー `datadog_itr_unskippable` と null 以外の値(例: string.Empty)を持つ NUnit `PropertyAttribute` を追加して、スキップ不可としてマークします。

```csharp
using NUnit.Framework;

public class MyTestSuite
{
  [Test]
  [Property("datadog_itr_unskippable", "")]
  public void MyTest()
  {
    // ...
  }
}
```

#### テストスイート {#test-suite-1}

テストスイートに、キー `datadog_itr_unskippable` と null 以外の値(例: string.Empty)を持つ NUnit `PropertyAttribute` を追加して、スキップ不可としてマークします。

スイートがスキップ不可としてマークされている場合、そのスイートのテストケースは Test Impact Analysis によってスキップされません。

```csharp
using NUnit.Framework;

[Property("datadog_itr_unskippable", "")]
public class MyTestSuite
{
  [Test]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "MsTestV2" %}}

#### 個別のテストケース {#individual-test-case-2}

テストケースにキー `datadog_itr_unskippable` を持つ MsTestV2 `TestPropertyAttribute` を追加して、スキップ不可としてマークします。

```csharp
using Microsoft.VisualStudio.TestTools.UnitTesting;

[TestClass]
public class MyTestSuite
{
  [TestMethod]
  [TestProperty("datadog_itr_unskippable", null)]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/tests/dotnet
[2]: https://docs.microsoft.com/en-us/dotnet/core/tools/dotnet-test
[3]: https://docs.microsoft.com/en-us/visualstudio/test/vstest-console-options