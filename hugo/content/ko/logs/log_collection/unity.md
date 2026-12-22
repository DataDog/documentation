---
description: Unity 프로젝트에서 로그 데이터를 수집하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: 소스 코드
  text: dd-sdk-unity 소스 코드
- link: logs/explorer/
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: Unity Log Collection
---
[Datadog Unity 패키지][1]를 사용하여 Unity 애플리케이션에서 Datadog으로 로그를 보내고 다음 기능을 활용하세요.

* JSON 형식의 로그를 기본적으로 Datadog에 전송합니다.
* 기본 속성을 사용하고 전송되는 각 로그에 사용자 지정 속성을 추가합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량을 최적화합니다.

## 설정 {#setup}

로그용 Datadog Unity SDK를 초기화하려면 [설정][2]을 참조하세요.

Datadog Unity SDK를 설정한 후, SDK의 `DefaultLogger`을 사용하여 Datadog으로 로그를 보낼 수 있습니다.

```cs
var logger = DatadogSdk.Instance.DefaultLogger;

logger.Debug("A debug message.");
logger.Info("Some relevant information?");
logger.Warn("An important warning…");
logger.Error("An error was met!");
```

Forward Unity Logs 옵션을 설정하면 Unity의 `Debug.Log*` 메서드를 사용하여 Unity로 전송된 로그가 자동으로 `DatadogSdk.Instance.DefaultLogger`로 전송됩니다.

`CreateLogger` 메서드를 사용하여 서로 다른 서비스와 이름을 가진 추가 로거를 생성할 수도 있습니다.

```dart
var loggingOptions = new DatadogLoggingOptions()
{
    Service = "com.example.custom_service",
    Name = "Additional logger",
};
var logger = DatadogSdk.Instance.CreateLogger(loggingOptions);

logger.Info('Info from my additional logger.');
```

## 태그 관리 {#manage-tags}

로거에 설정된 태그는 각 로거에 로컬로 적용됩니다.

### 태그 추가 {#add-tags}

`DdLogger.AddTag` 메서드를 사용하여 특정 로거가 보내는 모든 로그에 태그를 추가합니다.

```cs
// This adds a "build_configuration:debug" tag
logger.AddTag("build_configuration", "debug")
```

### 태그 제거 {#remove-tags}

`DdLogger.RemoveTag` 메서드를 사용하여 특정 로거가 보내는 모든 로그에서 태그를 제거합니다.

```cs
// This removes any tag that starts with "build_configuration"
logger.RemoveTag("build_configuration")
```

자세한 내용은 [태그 시작하기][3]를 참조하세요.

## 속성 관리 {#manage-attributes}

로거에 설정된 속성은 각 로거에 로컬로 적용됩니다.

### 기본 속성 {#default-attributes}

기본적으로 다음 속성이 로거가 전송하는 모든 로그에 추가됩니다.

* `http.useragent` 및 추출된 `device` 및 `OS` 속성
* `network.client.ip` 및 추출된 지리적 속성(`country`, `city`)
* `logger.version`, Datadog SDK 버전
* `logger.thread_name`, (`main`, `background`)
* `version`, `Info.plist` 또는 `application.manifest`에서 추출된 클라이언트 앱 버전
* `environment`, SDK를 초기화하는 데 사용된 환경 이름

### 속성 추가 {#add-attributes}

`DatadogLogger.AddAttribute` 메서드를 사용하여 특정 로거가 전송하는 모든 로그에 사용자 지정 속성을 추가합니다.

```cs
logger.AddAttribute("user-status", "unregistered")
```

[`JsonCovert.SerializeObject`][4]를 사용하여 직렬화할 수 있는 대부분의 유형을 `value`으로 사용할 수 있습니다.

### 속성 제거 {#remove-attributes}

`DdLogger.RemoveAttribute` 메서드를 사용하여 특정 로거가 전송하는 모든 로그에서 사용자 지정 속성을 제거합니다.

```cs
// This removes the attribute "user-status" from all logs sent moving forward.
logger.RemoveAttribute("user-status")
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/DataDog/unity-package
[2]: /ko/real_user_monitoring/setup/install/?platform=unity
[3]: /ko/getting_started/tagging/
[4]: https://www.newtonsoft.com/json/help/html/m_newtonsoft_json_jsonconvert_serializeobject.htm
[6]: https://pub.dev/packages/logger