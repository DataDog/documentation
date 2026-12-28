---
description: Unity アプリケーション用に Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: /real_user_monitoring/application_monitoring/unity/
  tag: ドキュメント
  text: Unityモニタリング
- link: https://github.com/DataDog/dd-sdk-unity
  tag: ソースコード
  text: dd-sdk-unityのソースコード
title: Unityフィーチャーフラグ
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用して Unity アプリケーションをインスツルメントする方法について説明します。Datadogのフィーチャーフラグを使用すると、アプリ内の機能の利用可否をリモートで一元的に制御し、安全に実験を行い、自信を持って新しい体験を提供できます。

このガイドでは、SDK のインストールと有効化、`FlagsClient` の作成と使用、および高度なオプションの設定方法について説明します。

## インストール {#installation}

Datadog Unity SDK をプロジェクトの依存関係として宣言します。Datadog Unity SDK には、フィーチャーフラグのサポートが含まれています。

1. [External Dependency Manager for Unity (EDM4U)][1] をインストールします。これは [Open UPM][2] を使用して実行できます。

2. Git URL `https://github.com/DataDog/unity-package.git` を使用して [Datadog Unity SDK パッケージ][3] を追加します。

3. (Android のみ) [Gradle テンプレート][4] を使用するようにプロジェクトを設定し、{{< ui >}}Custom Main Template{{< /ui >}} と {{< ui >}}Custom Gradle Properties Template{{< /ui >}} の両方を有効にします。

4. (Android のみ) ビルド時に `Duplicate class` エラーが発生する場合(Unity 2022.x で一般的)、`mainTemplate.gradle` の `dependencies` ブロックに次のコードを追加します: 

   ```groovy
   constraints {
        implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
            because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
        }
   }
   ```

## SDKの初期化 {#initialize-the-sdk}

Datadog は、アプリのライフサイクルのできるだけ早い段階で初期化します。{{< ui >}}Project Settings{{< /ui >}} に移動し、{{< ui >}}Datadog{{< /ui >}} セクションをクリックして、クライアントトークン、環境、その他の設定を構成します。クライアントトークンの作成については、[Client tokens][6] を参照します。

Unity SDK のセットアップの詳細については、[Unity Monitoring Setup][5] を参照します。

## フラグの有効化 {#enable-flags}

Datadog を初期化した後、`Flags` を有効にして現在の Datadog Unity SDK インスタンスにアタッチし、クライアントの作成とフラグ評価の準備を行います: 

{{< code-block lang="csharp" >}}
using Datadog.Unity.Flags;

DdFlags.Enable();
{{< /code-block >}}

構成オブジェクトを渡すこともできます。詳細については [高度な設定](#advanced-configuration) を参照します。

## クライアントの作成と取得 {#create-and-retrieve-a-client}

クライアントは通常、アプリの起動時に 1 回作成します: 

{{< code-block lang="csharp" >}}
var client = DdFlags.Instance.CreateClient();
{{< /code-block >}}

`name` パラメータを指定することで、複数のクライアントを作成することもできます: 

{{< code-block lang="csharp" >}}
var checkoutClient = DdFlags.Instance.CreateClient("checkout");
{{< /code-block >}}

<div class="alert alert-info">指定した名前のクライアントが既に存在する場合は、既存のインスタンスが再利用されます。</div>

## 評価コンテキストの設定 {#set-the-evaluation-context}

`FlagsEvaluationContext` を使用して、フラグ評価の適用対象を定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザー情報やセッション情報が含まれます。適切にターゲティングされるよう、フラグを評価する前にこのメソッドを呼び出します。

<div class="alert alert-warning">Datadog Feature Flagsでは、評価コンテキストの属性は、文字列、数値、ブール値といったフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列は渡さないでください。これらはサポートされておらず、エクスポージャーデータが破棄される原因となる可能性があります。</div>

{{< code-block lang="csharp" >}}
client.SetEvaluationContext(
    new FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: new Dictionary<string, object>
        {
            { "email", "user@example.com" },
            { "tier", "premium" },
        }
    ),
    onComplete: success =>
    {
        if (success)
        {
            // Flags are ready — begin evaluating
        }
        else
        {
            // Fetch failed — evaluations return default values
        }
    }
);
{{< /code-block >}}

このメソッドは、バックグラウンドでサーバーからフラグの割り当てを非同期に取得します。この操作はノンブロッキングであり、スレッドセーフです。フラグの更新は、バックグラウンド操作が完了した後の後続の評価で利用可能になります。

## フラグの評価 {#evaluate-flags}

`FlagsClient`を作成し、その評価コンテキストを設定した後、アプリ全体でフラグ値の読み取りを開始できます。フラグの評価は _ローカルかつ即時_ に行われます。SDK はローカルにキャッシュされたデータを使用するため、フラグの評価時にネットワークリクエストは発生しません。これにより、メインスレッドで安全に評価を実行できます。

各フラグは _キー_ (一意の文字列)によって識別され、期待される型の値を返す _型付きゲッター_ を使用して評価できます。フラグが存在しない場合や評価できない場合、SDKは提供されたデフォルト値を返します。

### ブール値フラグ {#boolean-flags}

オン/オフや真/偽の条件を表すフラグには、`GetBooleanValue(key, defaultValue)`を使用します。例: 

{{< code-block lang="csharp" >}}
var isNewCheckoutEnabled = client.GetBooleanValue("checkout.new", false);

if (isNewCheckoutEnabled)
{
    ShowNewCheckoutFlow();
}
else
{
    ShowLegacyCheckout();
}
{{< /code-block >}}

### 文字列フラグ {#string-flags}

複数のバリアントや設定文字列を選択するフラグには、`GetStringValue(key, defaultValue)`を使用します。例: 

{{< code-block lang="csharp" >}}
var theme = client.GetStringValue("ui.theme", "light");

switch (theme)
{
    case "light": SetLightTheme(); break;
    case "dark":  SetDarkTheme();  break;
    default:      SetLightTheme(); break;
}
{{< /code-block >}}

### 整数および倍精度浮動小数点数フラグ {#integer-and-double-flags}

数値フラグには、`GetIntegerValue(key, defaultValue)` または `GetDoubleValue(key, defaultValue)` を使用します。これらは、機能が上限値、パーセンテージ、乗数などの数値パラメータに依存する場合に適しています。

{{< code-block lang="csharp" >}}
var maxItems = client.GetIntegerValue("cart.items.max", 20);

var priceMultiplier = client.GetDoubleValue("pricing.multiplier", 1.0);
{{< /code-block >}}

### オブジェクトフラグ {#object-flags}

構造化データや JSON のようなデータには、`GetObjectValue(key, defaultValue)` を使用します。このメソッドは、適切な型にキャストできる `object` を返します。オブジェクトフラグは、複数のプロパティをまとめて提供する必要があるリモート設定シナリオで役立ちます。例: 

{{< code-block lang="csharp" >}}
var config = client.GetObjectValue(
    "ui.config",
    new Dictionary<string, object>
    {
        { "color", "#00A3FF" },
        { "fontSize", 14 },
    }
);

if (config is Dictionary<string, object> configDict)
{
    var color = configDict["color"] as string;
    var fontSize = (int)configDict["fontSize"];
}
{{< /code-block >}}

### フラグ評価の詳細 {#flag-evaluation-details}

フラグの値以外の情報が必要な場合は、`Get<Type>Details` メソッドを使用します。これらのメソッドは、評価された値と、その評価を説明するメタデータの両方を返します: 

* `GetBooleanDetails(key, defaultValue)` -> `FlagDetails<bool>`
* `GetStringDetails(key, defaultValue)` -> `FlagDetails<string>`
* `GetIntegerDetails(key, defaultValue)` -> `FlagDetails<int>`
* `GetDoubleDetails(key, defaultValue)` -> `FlagDetails<double>`
* `GetDetails<T>(key, defaultValue)` -> `FlagDetails<T>` (オブジェクトまたはカスタム詳細結果の場合)

例: 

{{< code-block lang="csharp" >}}
var details = client.GetStringDetails("paywall.layout", "control");

Debug.Log($"Value: {details.Value}");           // Evaluated value (for example: "A", "B", or "control")
Debug.Log($"Variant: {details.Variant}");       // Variant name, if applicable
Debug.Log($"Reason: {details.Reason}");         // Why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
Debug.Log($"Error: {details.Error?.ToString()}"); // The error that occurred during evaluation, if any
{{< /code-block >}}

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## 高度な設定 {#advanced-configuration}

`DdFlags.Enable()` API は、以下のオプションを指定できる任意の設定を受け付けます。

{{< code-block lang="csharp" >}}
DdFlags.Enable(new FlagsConfiguration(
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushIntervalSeconds: 10.0f
));
{{< /code-block >}}

`trackExposures`
: `true` (デフォルト)の場合、SDK はフラグが評価されると自動的に _エクスポージャーイベント_ を記録します。これらのイベントには、どのフラグにアクセスされたか、どのバリアントが提供されたか、どのようなコンテキストの下で提供されたかに関するメタデータが含まれています。これらは Datadog に送信されるため、後で機能の採用状況を分析できます。エクスポージャーの追跡を無効にするには、`false` に設定します。

`trackEvaluations`
: `true` (デフォルト)の場合、SDK はフラグの評価を追跡し、集計された評価テレメトリを Datadog に送信します。これにより、フラグの使用パターンとパフォーマンスに関する分析が可能になります。評価の追跡を無効にするには、`false` に設定します。

`evaluationFlushIntervalSeconds`
:  バッチ処理された評価イベントが Datadog に送信される間隔(秒単位)。許容される値は `1` から `60` の間です。デフォルトは `10.0` s です。

`customFlagsEndpoint`
:  フラグの割り当てを取得するためのカスタムサーバー URL を設定します。

`customExposureEndpoint`
:  フラグのエクスポージャーデータを送信するためのカスタムサーバー URL を設定します。

`customEvaluationEndpoint`
:  フラグの評価テレメトリを送信するためのカスタムサーバー URL を設定します。

## テスト {#testing}

実際の `IFlagsClient` を使用して専用の Datadog テスト環境でテストするか、ゲームロジックを小さなアプリケーションインターフェースの背後に分離し、ユニットテストで偽の実装に置き換えることができます。このセクションでは、テストを外部環境に依存させず、オフラインで実行できるようにするフェイク実装を使った方法を示します。

{{< code-block lang="csharp" >}}
public interface ICheckoutFlags
{
    bool NewCheckoutEnabled();
}

public sealed class DatadogCheckoutFlags : ICheckoutFlags
{
    private readonly IFlagsClient client;

    public DatadogCheckoutFlags(IFlagsClient client)
    {
        this.client = client;
    }

    public bool NewCheckoutEnabled()
    {
        return client.GetBooleanValue("new-checkout-flow", false);
    }
}

public sealed class TestCheckoutFlags : ICheckoutFlags
{
    public bool NewCheckoutEnabled()
    {
        return true;
    }
}

[Test]
public void FakeFlagValueCanDriveGameLogic()
{
    ICheckoutFlags flags = new TestCheckoutFlags();

    Assert.IsTrue(flags.NewCheckoutEnabled());
}
{{< /code-block >}}

`DdFlags.Instance.CreateClient()` への呼び出しは、アプリケーションの境界に配置します。これにより、Datadog Unity SDK を初期化することなく、テストでフラグ値を置き換えることができます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/googlesamples/unity-jar-resolver
[2]: https://openupm.com/packages/com.google.external-dependency-manager/
[3]: https://github.com/DataDog/unity-package
[4]: https://docs.unity3d.com/Manual/gradle-templates.html
[5]: /ja/real_user_monitoring/setup/install/?platform=unity
[6]: /ja/account_management/api-app-keys/#client-tokens