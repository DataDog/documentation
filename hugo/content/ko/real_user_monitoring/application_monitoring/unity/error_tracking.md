---
aliases:
- /ko/real_user_monitoring/mobile_and_tv_monitoring/unity/error_tracking
description: Error Tracking을 사용하여 Unity 오류를 추적하는 방법을 알아보세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: 소스 코드
  text: dd-sdk-unity 소스 코드
- link: real_user_monitoring/error_tracking/
  tag: 설명서
  text: Error Tracking 살펴보기
title: Unity 충돌 보고 및 Error Tracking
---
## 개요 {#overview}

Crash Reporting과 Error Tracking을 활성화하여 Real User Monitoring으로 종합적인 충돌 보고서와 오류 추세를 확인하세요.

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

## 설정 {#setup}

Datadog Unity SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [Unity 설정 설명서][3]를 참조하세요.

충돌 및 오류 보고를 활성화하려면 [오류 및 충돌 추적][7]을 참조하세요.

## 난독화가 해제되고 심볼화된 스택 추적 확보 {#get-deobfuscated-and-symbolicated-stack-traces}

매핑 파일은 스택 추적을 난독화 해제하고 심볼화하는 데 사용되며, 이는 오류를 디버깅하는 데 도움이 됩니다. 생성된 고유 빌드 ID를 사용하여 Datadog은 올바른 스택 추적을 해당 매핑 파일과 자동으로 일치시킵니다. 이 과정을 통해 매핑 파일이 사전 프로덕션 빌드와 프로덕션 빌드 중 어느 단계에서 업로드되었는지와 관계없이 Datadog에서 보고된 충돌과 오류를 검토할 때 효율적인 QA 작업에 필요한 정확한 정보를 활용할 수 있습니다.

### IL2CPP를 사용한 파일 및 라인 매핑 {#file-and-line-mapping-with-il2cpp}

IL2CPP 백엔드(iOS의 기본값)를 사용할 때 Unity의 C# 스택 추적에는 파일 또는 라인 정보가 없습니다. C# 스택 추적이 네이티브 스택에 매핑되는 경우, 이 정보는 네이티브 심볼 파일과 IL2CPP 매핑 파일에서 검색할 수 있습니다. 이를 활성화하려면 Unity 프로젝트 설정의 Datadog 섹션에서 {{< ui >}}Perform Native Stack Mapping{{< /ui >}} 옵션을 선택하고 아래 설명된 대로 심볼 및 IL2CPP 매핑 파일을 업로드하세요.

**참고**: 선택한 경우에도 Native Stack Mapping은 비개발 빌드에서만 활성화됩니다.

### Datadog에 심볼 파일 업로드 {#upload-symbol-files-to-datadog}

네이티브 충돌 보고서는 원시 형식으로 수집되며 대부분 메모리 주소를 포함합니다. 이러한 주소를 읽을 수 있는 심볼 정보로 매핑하기 위해 Datadog은 애플리케이션 빌드 과정에서 생성되는 iOS `.dSYM` 파일, NDK `.so` 파일, Android Proguard 매핑 파일 및/또는 IL2CPP 매핑 파일을 업로드할 것을 요구합니다.

[@datadog/datadog-ci][4] 명령줄 도구는 필요한 모든 파일(dSYMs, sos, Android Proguard 매핑 파일 및 IL2CPP 매핑 파일)을 하나의 명령으로 업로드하는 기능을 지원합니다.

먼저 위의 지침에 따라 `datadog-ci` 도구를 설치하고 프로젝트 루트에 API 키와 (선택 사항으로) Datadog 사이트가 포함된 `datadog-ci.json` 파일을 만드세요.

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

이 파일에는 API 키가 포함되어 있으므로 버전 제어에 체크인해서는 안 됩니다.

또는 `DATADOG_API_KEY` 및 `DATADOG_SITE` 환경 변수를 설정할 수 있습니다.

그런 다음 아래 명령을 사용하여 충돌 보고서의 심볼화 및 난독화 해제에 필요한 모든 파일을 업로드할 수 있습니다.

```sh
# From your build output directory
datadog-ci unity-symbols upload --ios
```

Android의 경우 (APK를 직접 빌드하는 대신) Android 프로젝트를 내보내고 내보낸 프로젝트를 사용하여 빌드합니다. 그런 다음 내보낸 프로젝트 디렉터리에서 datadog-ci를 실행할 수 있습니다.

```sh
# From your exported project directory
datadog-ci unity-symbols upload --android
```

**참고**: 소스 맵을 다시 업로드하더라도 빌드 ID가 변경되지 않은 경우 기존의 것을 재정의하지 않습니다.

전체 옵션 목록은 `datadog-ci` [Unity Symbols 문서][5]를 참조하세요.

### 업로드된 심볼 파일 나열 {#list-uploaded-symbol-files}

업로드된 모든 심볼을 보려면 [{{< ui >}}RUM Debug Symbols{{< /ui >}}][6] 페이지를 참조하세요.

## 제한 사항 {#limitations}

매핑 파일은 각각 **800 MB**로 크기가 제한되며, dSYM 파일은 각각 **2 GB**로 제한됩니다(압축 해제 기준, zip 업로드는 최대 **800 MB**까지 가능).

## 구현 테스트 {#test-your-implementation}

Unity Crash Reporting 및 Error Tracking 구성을 검증하려면 애플리케이션에서 오류를 발생시키고 Datadog에 해당 오류가 표시되는지 확인합니다.

1. 개발 빌드를 실행하고 있지 않은지 확인합니다. Unity 빌드 설정에서 {{< ui >}}Development Build{{< /ui >}} 상자의 선택을 취소합니다.
2. 시뮬레이터, 에뮬레이터 또는 실제 장치에서 애플리케이션을 실행합니다. iOS에서 실행 중인 경우 디버거가 연결되어 있지 않은지 확인합니다. 그렇지 않으면 Datadog SDK보다 먼저 Xcode가 충돌을 포착합니다.
3. 오류 또는 충돌이 포함된 코드를 실행합니다. 예를 들면 다음과 같습니다.

   ```cs
   void ThrowError() {
    throw new Exception("My Exception")
   }
   ```

4. 충돌로 이어지지 않는 난독화된 오류 보고서의 경우 [{{< ui >}}Error Tracking{{< /ui >}}][1]에서 심볼화 및 난독화 해제를 확인할 수 있습니다.
5. 충돌의 경우, 충돌이 발생한 후 애플리케이션을 다시 시작하고 Unity SDK가 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 충돌 보고서를 업로드할 때까지 기다립니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/setup/install/?platform=unity
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/unity-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity