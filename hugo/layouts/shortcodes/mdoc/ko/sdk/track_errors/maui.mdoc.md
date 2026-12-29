## 자동 오류 보고 {% #automated-error-reporting %}

C# 오류 추적은 RUM이 활성화되면 추가 구성 없이 자동으로 시작됩니다. SDK는 처리되지 않은 예외(`AppDomain.UnhandledException`)와 관찰되지 않은 작업 예외(`TaskScheduler.UnobservedTaskException`)를 캡처하여 RUM 오류로 보고합니다.

네이티브 iOS 또는 Android 코드에서 발생하는 충돌도 보고하려면 SDK 구성에서 `NativeCrashReportEnabled`를 설정하세요.

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

## 수동 오류 보고 {% #manual-error-reporting %}

특정 오류를 보고하려면 메시지, 소스 및 스택 트레이스 문자열과 함께 `DdRum.AddError`을 호출하세요.

```csharp
DdRum.AddError("Something went wrong", RumErrorSource.Source, "stacktrace here");
```

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

## 디버그 심볼을 업로드하여 난독화가 해제된 스택 트레이스 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

네이티브 iOS 충돌 보고서에서 메서드 이름과 크래시 주소를 확인하려면 앱의 `.dSYM` 번들을 Datadog에 업로드합니다. `Datadog.Maui` NuGet 패키지는 `dotnet publish`의 일부로 심볼을 자동으로 업로드하는 MSBuild 대상을 제공합니다.

1. `datadog-ci` 명령줄 도구를 설치하세요.

   ```bash
   npm install -g @datadog/datadog-ci
   ```

2. `dotnet publish`를 실행하는 셸에서 Datadog API 키를 내보내세요. CI 환경에서는 이를 비밀 환경 변수로 저장하세요. 키를 소스 제어에 커밋하지 마세요.

   ```bash
   export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
   ```

3. `.csproj` 또는 명령줄에서 `DatadogUploadSymbols=true`를 설정하고 장치 빌드를 게시하세요.

   ```bash
   dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
     -p:DatadogUploadSymbols=true
   ```

dSYM은 장치 빌드에 대해서만 생성됩니다(`-r ios-arm64`). 기본값과 다른 경우 `DatadogServiceName` 및 `DatadogSite` MSBuild 속성을 설정하여 SDK 구성과 일치하도록 하세요. `DatadogUploadSymbols=true`를 사용하면 iOS 및 Android에서 Portable PDB 파일이 업로드되며, R8이 활성화된 경우 Android R8/ProGuard 매핑 파일이 업로드됩니다. 전체 속성 및 제한 사항 목록은 [.NET MAUI 충돌 보고 및 Error Tracking][2]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /ko/error_tracking/frontend/mobile/maui/
