## 자동 오류 보고 {% #automated-error-reporting %}

RUM이 활성화되면 네이티브 크래시 보고 기능이 항상 켜져 있으며 별도의 구성이 필요하지 않습니다.

Unity 로그에서 포착되지 않은 예외도 전달하려면 SDK를 구성할 때 {% ui %}Forward Unity Logs{% /ui %}를 선택합니다. 그러면 Datadog은 `Debug.LogException`로 기록된 예외를 RUM 오류로 보고합니다.

## 수동 오류 보고 {% #manual-error-reporting %}

포착된 예외를 수동으로 보고하려면 `AddError`을 사용합니다.

```csharp
try
{
  // Error prone code
}
catch(Exception e)
{
  DatadogSdk.Instance.Rum.AddError(e, RumErrorSource.Source);
}
```

수집된 속성에 대해서는 [Data Collected][1]를 참조하세요.

## 디버그 심볼을 업로드하여 난독화 해제된 스택 추적 확인 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

네이티브 크래시 보고서에는 대부분 메모리 주소가 포함되어 있습니다. 이러한 주소를 읽을 수 있는 심볼 정보로 매핑하려면 빌드 시 생성된 iOS `.dSYM` 파일, NDK `.so` 파일, Android Proguard 매핑 파일 및 IL2CPP 매핑 파일을 업로드합니다.

1. {% ui %}Project Settings{% /ui %}의 Datadog 섹션에서 {% ui %}Output Symbol Files{% /ui %}를 선택합니다. IL2CPP 백엔드(iOS의 기본값)를 사용하는 경우, C# 스택 추적에 대한 파일 및 라인 정보를 얻으려면 {% ui %}Perform Native Stack Mapping{% /ui %}도 선택합니다.
2. [`@datadog/datadog-ci`][2] 명령줄 도구를 설치하고 `DATADOG_API_KEY` 및 `DATADOG_SITE` 환경 변수를 설정합니다(또는 버전 제어에 포함되지 않는 `datadog-ci.json` 파일을 생성합니다).
3. 각 빌드 후 심볼 파일을 업로드합니다.

   ```sh
   # iOS: from your build output directory
   datadog-ci unity-symbols upload --ios

   # Android: from your exported Android project directory
   datadog-ci unity-symbols upload --android
   ```

   Android의 경우 APK를 직접 빌드하는 대신 Android 프로젝트를 내보낸 다음 내보낸 프로젝트에서 빌드합니다.

빌드 ID가 변경되지 않은 경우 파일을 다시 업로드해도 기존 파일이 덮어쓰여지지 않습니다. 매핑 파일은 각각 800MB로 제한됩니다. dSYM 파일은 압축 해제된 상태에서 각각 2GB로 제한되며, 최대 800MB의 ZIP 파일로 업로드해야 합니다. 업로드된 심볼을 조회하려면 [{% ui %}RUM Debug Symbols{% /ui %}][3] 페이지를 참조하세요. 모든 옵션에 대해서는 [Unity Crash Reporting and Error Tracking][4]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=unity
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: https://app.datadoghq.com/source-code/setup/rum
[4]: /ko/error_tracking/frontend/mobile/unity/
