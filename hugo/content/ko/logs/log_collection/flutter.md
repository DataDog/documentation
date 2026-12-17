---
description: Flutter 프로젝트에서 로그 데이터를 수집합니다.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: 소스 코드
  text: dd-sdk-flutter 소스 코드
- link: logs/explorer/
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: Flutter Log Collection
---
[Datadog의 flutter 플러그인][1]을 사용하여 Flutter 애플리케이션에서 Datadog으로 로그를 보내고 다음 기능을 활용합니다.

* Datadog으로 로그를 JSON 형식으로 네이티브하게 전송합니다.
* 기본 속성을 사용하고 전송되는 각 로그에 사용자 지정 속성을 추가합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량을 최적화합니다.

## 설정 {#setup}

로그용 Datadog Flutter SDK를 초기화하려면 [설정][2]을 참조하세요.

`LoggingConfiguration` 매개변수로 Datadog Flutter SDK를 초기화하면 `DatadogLogger`를 생성하고 Datadog으로 로그를 보낼 수 있습니다.

```dart
final logConfiguration = DatadogLoggerConfiguration(
  remoteLogThreshold: LogLevel.debug,
  networkInfoEnabled: true,
);
final logger = DatadogSdk.instance.logs?.createLogger(logConfiguration);

logger?.debug("A debug message.");
logger?.info("Some relevant information?");
logger?.warn("An important warning…");
logger?.error("An error was met!");
```

`createLogger` 메서드를 사용하여 서로 다른 서비스와 이름을 가진 추가 로거를 생성할 수도 있습니다.

```dart
final myLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    service: 'com.example.custom_service',
    name: 'Additional logger'
  )
);

myLogger?.info('Info from my additional logger.');
```

사용 가능한 로깅 옵션에 대한 자세한 내용은 [DatadogLoggerConfiguration 클래스 문서][3]를 참조하세요.

## 태그 관리 {#manage-tags}

로거에 설정된 태그는 각 로거에 로컬로 적용됩니다.

### 태그 추가 {#add-tags}

`DatadogLogger.addTag` 메서드를 사용하여 특정 로거가 보내는 모든 로그에 태그를 추가합니다.

```dart
// This adds a "build_configuration:debug" tag
logger.addTag("build_configuration", "debug")
```

### 태그 제거 {#remove-tags}

`DatadogLogger.removeTag` 메서드를 사용하여 특정 로거가 보내는 모든 로그에서 태그를 제거합니다.

```dart
// This removes any tag that starts with "build_configuration"
logger.removeTag("build_configuration")
```

자세한 내용은 [태그 시작하기][4]를 참조하세요.

## 속성 관리{#manage-attributes}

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

`DatadogLogger.addAttribute` 메서드를 사용하여 특정 로거가 전송하는 모든 로그에 사용자 지정 속성을 추가합니다.

```dart
logger.addAttribute("user-status", "unregistered")
```

`value`은 [`StandardMessageCodec` 클래스][5]에서 지원하는 대부분의 유형일 수 있습니다.

### 속성 제거 {#remove-attributes}

`DatadogLogger.removeAttribute` 메서드를 사용하여 특정 로거가 전송하는 모든 로그에서 사용자 지정 속성을 제거합니다.

```dart
// This removes the attribute "user-status" from all logs sent moving forward.
logger.removeAttribute("user-status")
```

## 로그 출력 사용자 지정 {#customizing-log-output}

기본적으로 디버그 빌드에서는 `DatadogLogger`이 모든 로그를 다음 형식으로 Flutter 콘솔에 출력합니다.

```
[{level}] message
```

`DatadogLoggerConfiguration.customConsoleLogFunction`을 설정하여 이를 사용자 지정할 수 있습니다. 특정 수준 미만의 로그를 필터링하려면 이를 `simpleConsolePrintForLevel`로 설정하세요.

```dart
final config = DatadogLoggerConfiguration(
  // Other configuration options...
  customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
);
```

사용자 지정 함수를 제공하여 Datadog 로그를 [logger][6]와 같은 다른 로그 패키지로 전달할 수도 있습니다.

```dart
var Logger logger;
void customDatadogLog(LogLevel level,
  String message,
  String? errorMessage,
  String? errorKind,
  StackTrace? stackTrace,
  Map<String, Object?> attributes,) {
    // Assuming you have a Logger and custom level mapping function:
    logger.log(mapLogLevels(level), message, error: errorKind, stackTrace: stackTrace);
}

final datadogLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    // Other configuration options...
    customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
  );
);
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://pub.dev/packages/datadog_flutter_plugin
[2]: /ko/real_user_monitoring/setup/install/?platform=flutter
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogLoggerConfiguration-class.html
[4]: /ko/getting_started/tagging/
[5]: https://api.flutter.dev/flutter/services/StandardMessageCodec-class.html
[6]: https://pub.dev/packages/logger