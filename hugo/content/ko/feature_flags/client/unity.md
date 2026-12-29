---
description: Unity 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: /real_user_monitoring/application_monitoring/unity/
  tag: 설명서
  text: Unity 모니터링
- link: https://github.com/DataDog/dd-sdk-unity
  tag: 소스 코드
  text: dd-sdk-unity 소스 코드
title: Unity Feature Flags
---
## 개요 {#overview}

이 페이지에서는 Datadog Feature Flags SDK를 사용하여 Unity 애플리케이션을 계측하는 방법을 설명합니다. Datadog 기능 플래그는 앱의 기능 가용성을 원격으로 제어하고, 안전하게 실험하며, 새로운 경험을 안심하고 제공할 수 있는 통합된 방법을 제공합니다.

이 가이드에서는 SDK를 설치 및 활성화하고 `FlagsClient`를 생성 및 사용하며 고급 옵션을 구성하는 방법을 설명합니다.

## 설치 {#installation}

프로젝트의 종속성으로 Datadog Unity SDK를 선언하세요. Datadog Unity SDK에는 기능 플래그 지원이 포함되어 있습니다.

1. [External Dependency Manager for Unity (EDM4U)][1]를 설치하세요. 이는 [Open UPM][2]을 사용하여 수행할 수 있습니다.

2. [Datadog Unity SDK 패키지][3]를 Git URL `https://github.com/DataDog/unity-package.git`을 사용하여 추가하세요.

3. (Android 전용) [Gradle 템플릿][4]을 사용하도록 프로젝트를 구성하고 {{< ui >}}Custom Main Template{{< /ui >}} 및 {{< ui >}}Custom Gradle Properties Template{{< /ui >}}을 모두 활성화하세요.

4. (Android 전용) 빌드 시 `Duplicate class` 오류가 발생하는 경우(Unity 2022.x에서 흔히 발생), `mainTemplate.gradle`의 `dependencies` 블록에 다음 코드를 추가하세요.

   ```groovy
   constraints {
        implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
            because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
        }
   }
   ```

## SDK 초기화 {#initialize-the-sdk}

앱 수명 주기에서 가능한 한 빨리 Datadog을 초기화하세요. {{< ui >}}Project Settings{{< /ui >}}로 이동하여 {{< ui >}}Datadog{{< /ui >}} 섹션을 클릭하고 클라이언트 토큰, 환경 및 기타 설정을 구성하세요. 클라이언트 토큰을 생성하려면 [클라이언트 토큰][6]을 참조하세요.

Unity SDK 설정에 대한 자세한 내용은 [Unity 모니터링 설정][5]을 참조하세요.

## 플래그 활성화 {#enable-flags}

Datadog을 초기화한 후 `Flags`를 활성화하여 현재 Datadog Unity SDK 인스턴스에 연결하고 클라이언트 생성 및 플래그 평가를 준비하세요.

{{< code-block lang="csharp" >}}
using Datadog.Unity.Flags;

DdFlags.Enable();
{{< /code-block >}}

구성 객체를 전달할 수도 있습니다. [고급 구성](#advanced-configuration)을 참조하세요.

## 클라이언트 생성 및 가져오기{#create-and-retrieve-a-client}

일반적으로 클라이언트는 앱 시작 중에 한 번 생성합니다.

{{< code-block lang="csharp" >}}
var client = DdFlags.Instance.CreateClient();
{{< /code-block >}}

`name` 파라미터를 제공하여 여러 클라이언트를 생성할 수도 있습니다.

{{< code-block lang="csharp" >}}
var checkoutClient = DdFlags.Instance.CreateClient("checkout");
{{< /code-block >}}

<div class="alert alert-info">같은 이름이 지정된 클라이언트가 이미 존재하는 경우 기존 인스턴스가 재사용됩니다.</div>

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

`FlagsEvaluationContext`를 사용하여 플래그 평가가 적용되는 사람 및 대상을 정의합니다. 평가 컨텍스트에는 반환할 플래그 변형을 결정하는 데 사용되는 사용자 또는 세션 정보가 포함됩니다. 플래그를 평가하기 전에 이 메서드를 호출하면 적절한 타겟팅이 이루어지도록 하는 데 도움이 됩니다.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본형 값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 누락될 수 있습니다.</div>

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

이 메서드는 백그라운드에서 서버로부터 플래그 할당을 비동기적으로 가져옵니다. 이 작업은 비차단 방식이며 스레드로부터 안전합니다. 플래그 업데이트는 백그라운드 작업이 완료된 후 후속 평가에 사용할 수 있습니다.

## 플래그 평가 {#evaluate-flags}

`FlagsClient`를 생성하고 평가 컨텍스트를 설정한 후 앱 전체에서 플래그 값을 읽기 시작할 수 있습니다. 플래그 평가는 _로컬에서 즉시_ 수행됩니다. SDK는 로컬에 캐시된 데이터를 사용하므로 플래그를 평가할 때 네트워크 요청이 발생하지 않습니다. 이를 통해 메인 스레드에서 안전하게 평가를 수행할 수 있습니다.

각 플래그는 _키_(고유 문자열)로 식별되며 예상되는 유형의 값을 반환하는 _유형화된 getter_로 평가할 수 있습니다. 각 플래그가 존재하지 않거나 평가할 수 없는 경우, SDK는 제공된 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `GetBooleanValue(key, defaultValue)`를 사용하세요. 예를 들면 다음과 같습니다.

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

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `GetStringValue(key, defaultValue)`를 사용하세요. 예시:

{{< code-block lang="csharp" >}}
var theme = client.GetStringValue("ui.theme", "light");

switch (theme)
{
    case "light": SetLightTheme(); break;
    case "dark":  SetDarkTheme();  break;
    default:      SetLightTheme(); break;
}
{{< /code-block >}}

### Integer 및 Double 플래그 {#integer-and-double-flags}

숫자 플래그에는 `GetIntegerValue(key, defaultValue)` 또는 `GetDoubleValue(key, defaultValue)`를 사용하세요. 이는 기능이 제한, 백분율 또는 승수와 같은 숫자 파라미터에 의존할 때 적합합니다.

{{< code-block lang="csharp" >}}
var maxItems = client.GetIntegerValue("cart.items.max", 20);

var priceMultiplier = client.GetDoubleValue("pricing.multiplier", 1.0);
{{< /code-block >}}

### 객체 플래그 {#object-flags}

구조화된 데이터나 JSON과 유사한 데이터에는 `GetObjectValue(key, defaultValue)`를 사용하세요. 이 메서드는 `object`를 반환하며, 이는 적절한 유형으로 캐스팅할 수 있습니다. 객체 플래그는 여러 속성을 함께 제공해야 하는 원격 구성 시나리오에 유용합니다. 예를 들면 다음과 같습니다.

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

### 플래그 평가 세부 정보 {#flag-evaluation-details}

플래그 값 외에 추가 정보가 필요한 경우 `Get<Type>Details` 메서드를 사용하세요. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

* `GetBooleanDetails(key, defaultValue)` -> `FlagDetails<bool>`
* `GetStringDetails(key, defaultValue)` -> `FlagDetails<string>`
* `GetIntegerDetails(key, defaultValue)` -> `FlagDetails<int>`
* `GetDoubleDetails(key, defaultValue)` -> `FlagDetails<double>`
* `GetDetails<T>(key, defaultValue)` -> `FlagDetails<T>`: 객체 또는 사용자 지정 세부 정보 결과

예를 들면 다음과 같습니다.

{{< code-block lang="csharp" >}}
var details = client.GetStringDetails("paywall.layout", "control");

Debug.Log($"Value: {details.Value}");           // Evaluated value (for example: "A", "B", or "control")
Debug.Log($"Variant: {details.Variant}");       // Variant name, if applicable
Debug.Log($"Reason: {details.Reason}");         // Why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
Debug.Log($"Error: {details.Error?.ToString()}"); // The error that occurred during evaluation, if any
{{< /code-block >}}

플래그 세부 정보는 평가 동작을 디버깅하고 사용자가 특정 값을 받은 이유를 이해하는 데 도움이 될 수 있습니다.

## 고급 구성 {#advanced-configuration}

`DdFlags.Enable()` API는 아래 나열된 옵션을 포함한 선택적 구성을 허용합니다.

{{< code-block lang="csharp" >}}
DdFlags.Enable(new FlagsConfiguration(
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushIntervalSeconds: 10.0f
));
{{< /code-block >}}

`trackExposures`
: `true`(기본값)인 경우 SDK는 플래그가 평가될 때 자동으로 _노출 이벤트_를 기록합니다. 이러한 이벤트에는 어떤 플래그에 액세스했는지, 어떤 변형이 제공되었는지, 그리고 어떤 컨텍스트에서 제공되었는지에 대한 메타데이터가 포함되어 있습니다. 이벤트는 Datadog으로 전송되므로 나중에 기능 채택을 분석할 수 있습니다. 노출 추적을 비활성화하려면 `false`로 설정하세요.

`trackEvaluations`
: `true`인 경우(기본값), SDK는 플래그 평가를 추적하고 집계된 평가 텔레메트리를 Datadog으로 전송합니다. 이를 통해 플래그 사용 패턴 및 성능에 대한 분석이 가능합니다. 평가 추적을 비활성화하려면 `false`로 설정하세요.

`evaluationFlushIntervalSeconds`
: 일괄 평가 이벤트를 Datadog으로 전송하는 간격(초)입니다. 허용되는 값은 `1`에서 `60` 사이입니다. 기본값은 `10.0`초입니다.

`customFlagsEndpoint`
: 플래그 할당을 검색하기 위한 사용자 지정 서버 URL을 구성합니다.

`customExposureEndpoint`
: 플래그 노출 데이터를 전송하기 위한 사용자 지정 서버 URL을 구성합니다.

`customEvaluationEndpoint`
: 플래그 평가 텔레메트리를 전송하기 위한 사용자 지정 서버 URL을 구성합니다.

## 테스트 {#testing}

실제 `IFlagsClient`를 사용하여 전용 Datadog 테스트 환경에 대해 테스트하거나, 작은 애플리케이션 인터페이스 뒤에 게임 로직을 격리하고 단위 테스트에서 가짜 구현으로 대체할 수 있습니다. 이 섹션에서는 테스트를 독립적이고 오프라인 상태로 유지하는 가짜 구현 방식을 설명합니다.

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

`DdFlags.Instance.CreateClient()`에 대한 호출을 애플리케이션 경계에 유지하세요. 이를 통해 Datadog Unity SDK를 초기화하지 않고도 테스트에서 플래그 값을 대체할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/googlesamples/unity-jar-resolver
[2]: https://openupm.com/packages/com.google.external-dependency-manager/
[3]: https://github.com/DataDog/unity-package
[4]: https://docs.unity3d.com/Manual/gradle-templates.html
[5]: /ko/real_user_monitoring/setup/install/?platform=unity
[6]: /ko/account_management/api-app-keys/#client-tokens