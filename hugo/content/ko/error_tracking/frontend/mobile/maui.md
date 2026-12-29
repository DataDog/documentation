---
code_lang: maui
code_lang_weight: 55
description: .NET MAUI 애플리케이션을 위한 Error Tracking을 설정하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: 설명서
  text: 탐색기에서 Error Tracking 데이터 시각화
title: .NET MAUI 충돌 보고 및 Error Tracking
type: multi-code-lang
---
## 개요 {#overview}

Error Tracking은 .NET MAUI SDK에서 수집된 오류를 처리합니다.

.NET MAUI 충돌 보고 및 Error Tracking을 활성화하면 포괄적인 충돌 보고서, 심볼화된 C# 및 네이티브 iOS 스택 트레이스, 난독화 해제된 Android 스택 트레이스, iOS 및 Android 전반의 오류 추세를 가져올 수 있습니다. 충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

### C# 오류 추적 {#c-error-tracking}

C# 오류 추적은 RUM을 활성화하는 즉시 자동으로 활성화되며 추가 구성은 필요하지 않습니다. SDK는 다음을 캡처합니다.

- 처리되지 않은 C# 예외(`AppDomain.UnhandledException`)
- 관찰되지 않은 작업 예외(`TaskScheduler.UnobservedTaskException`)

또한 `DdRum.AddError`를 사용하여 수동으로 오류를 보고할 수 있습니다.

### 네이티브 충돌 보고(선택 사항) {#native-crash-reporting-optional}

`NativeCrashReportEnabled`는 네이티브 iOS 또는 Android 코드에서 발생하는 충돌(예: iOS의 Objective-C/Swift 충돌이나 Android의 JNI/Kotlin 충돌)을 추가로 캡처하려는 경우에**만** 필요합니다. C# 오류 추적은 이 기능을 적용하지 않아도 작동합니다.

네이티브 충돌 보고를 활성화하려면 SDK 구성에서 `NativeCrashReportEnabled = true`를 설정합니다.

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

<div class="alert alert-info">
설정이 <code>NativeCrashReportEnabled = true</code>이면 메인 스레드에서 iOS 앱 충돌을 유발하는 처리되지 않은 C# 예외가 <strong>두 번</strong> 보고됩니다. 한 보고는 <code>AppDomain.UnhandledException</code>에 의해 캡처되는 C# 오류이고, 다른 하나는 iOS 충돌 보고기에 의해 캡처되는 네이티브 충돌입니다. 두 이벤트는 동일한 RUM 세션 및 보기를 공유하므로 탐색기에서 상호 연결할 수 있습니다.
<br><br>Android에서는 C# 충돌이 한 번 보고되지만 앱이 종료되는 동안 별도의 네이티브 충돌이 표시될 때도 있습니다.<br><br>둘 중 하나만 유지하려면 <a href="/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui">를 사용하세요.<code>ErrorEventMapper</code></a>를 사용하여 워크플로에 맞지 않는 보고 복사본은 삭제하세요. 예를 들어, <code>Source</code> 또는 <code>Stacktrace</code> 콘텐츠를 기준으로 필터링합니다.
</div>

## 설정 {#setup}

.NET MAUI SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [.NET MAUI 설정 설명서][3]를 참조하세요.

## 심볼화된 스택 트레이스 가져오기 {#get-symbolicated-stack-traces}

C# 파일 이름 및 줄 번호, 네이티브 iOS 충돌 주소, 난독화된 Android 클래스 및 메서드 이름을 해석하려면 앱의 심볼 파일을 Datadog에 업로드하세요. 그러면 각 오류 이벤트에서 서버 측 심볼화가 수행됩니다.

| 플랫폼 | 심볼 파일 | 적용 범위 | 생성 주체 |
|---|---|---|---|
| iOS | `.dSYM` 번들 | 네이티브 충돌 및 AOT 컴파일된 C# 메서드 이름 | `dotnet publish -r ios-arm64` |
| Android | `mapping.txt` | R8/ProGuard로 난독화된 Java/Kotlin 클래스 및 메서드 이름 | R8이 활성화된 `dotnet publish`([Android에서 R8 활성화](#enable-r8-on-android) 참조) |
| iOS 및 Android | Portable PDB(`.pdb`) | 관리형 C# 스택 트레이스를 위한 파일 이름 및 줄 번호 | 이식 가능한 디버그 심볼이 활성화된 `dotnet publish` |

### C# 심볼화 작동 방식 {#how-c-symbolication-works}

.NET MAUI 릴리스 빌드에는 장치의 런타임에서 스택 프레임을 소스 파일 및 줄로 다시 매핑하는 데 필요한 파일이 포함되어 있지 않습니다. 대신 SDK는 앱의 Portable PDB 파일을 사용하여 서버 측에서 C# 프레임을 해석합니다.

1. 빌드 시 `Datadog.Maui` 패키지가 앱이 제공하는 각 어셈블리의 디버그 ID를 기록하는 디버그 ID 매니페스트(`dd_debug_ids.json`)를 생성하여 앱에 패키징합니다.
2. 런타임 시 SDK가 C# 오류를 보고하면 각 관리형 스택 프레임의 어셈블리 디버그 ID, 메서드 토큰 및 IL 오프셋이 연결됩니다.
3. 게시 시 SDK가 제공된 각 어셈블리와 일치하는 Portable PDB를 업로드합니다. iOS 장치 빌드에서 링커는 앱의 어셈블리를 다시 작성하므로 SDK가 빌드 출력 디렉터리의 사전 링크 복사본 대신 링커에 의해 생성되는 PDB를 업로드합니다.
4. Datadog이 디버그 ID를 기준으로 각 프레임을 해당 Portable PDB와 일치시키고 파일 이름 및 줄 번호를 해석합니다.

iOS에서 줄 번호는 Mono AOT 런타임이 보고하는 IL 오프셋에 따라 달라집니다. [iOS의 C# 줄 번호](#c-line-numbers-on-ios)를 참조하세요.

Portable PDB 파일은 앱 내부에 번들로 포함할 필요가 없습니다. iOS에서 심볼 업로드가 활성화되면 기본적으로 SDK가 게시된 앱 번들에서 모든 Portable PDB를 제거합니다([구성](#configuration)의 `DatadogKeepPortablePdbs` 참조).

### `datadog-ci` {#upload-symbols-with-datadog-ci}를 통한 심볼 업로드

`Datadog.Maui` NuGet 패키지는 `dotnet publish`의 일부로 Datadog에 심볼을 자동으로 업로드하는 MSBuild 대상을 제공합니다. 이를 활성화하려면 다음 단계를 따르세요.

#### 1. `datadog-ci` 설치{#1-install-datadog-ci}

```bash
npm install -g @datadog/datadog-ci
```

`datadog-ci version`을 사용하여 설치를 확인합니다. Portable PDB 업로드에는 `datadog-ci` v5.25.0 이상이 필요합니다. 이전 버전에는 `ppdb-symbols upload` 명령이 포함되어 있지 않습니다.

#### 2. Datadog API 키 설정 {#2-set-your-datadog-api-key}

`dotnet publish`를 실행하는 셸에서 키를 내보냅니다.

```bash
export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
```

CI 환경의 경우, 러너에서 `DATADOG_API_KEY`를 보호/시크릿 환경 변수로 설정합니다. 키를 소스 제어에 커밋하지 마세요.

로컬 테스트의 경우, 키를 MSBuild 속성(`-p:DatadogApiKey=...`)으로 전달할 수 있지만 **`DatadogApiKey`를 `.csproj`에 설정하지 마세요**. 해당 파일은 소스 제어에 체크인됩니다.

#### 3. 업로드 활성화 {#3-enable-the-upload}

`DatadogUploadSymbols=true`를 `.csproj`의 `<PropertyGroup>` 항목으로 설정하거나 `dotnet publish` 명령줄에서 설정합니다. MSBuild 대상은 게시 후 자동으로 실행됩니다. `datadog-ci`가 누락되었거나 API 키가 설정되지 않은 경우, 업로드를 건너뛰고 메시지가 표시되며 빌드는 계속됩니다.

{{< tabs >}}
{{% tab "iOS" %}}

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true
```

`.app` 옆에 생성된 `.dSYM` 번들과 앱 어셈블리의 Portable PDB가 업로드됩니다. dSYM은 장치 빌드에 대해서만 생성됩니다(`-r ios-arm64`). `dotnet publish`는 시뮬레이터 빌드(`iossimulator-arm64`)를 지원하지 않으므로 Portable PDB를 포함하여 아무것도 업로드되지 않습니다. 시뮬레이터 빌드에서 Portable PDB를 업로드하려면 다음을 실행합니다.

```bash
dotnet build -c Release -f net10.0-ios -r iossimulator-arm64 \
  -p:DatadogUploadSymbols=true "-t:Build;DatadogUploadPortablePdb"
```

{{% /tab %}}
{{% tab "Android" %}}

```bash
dotnet publish -c Release -f net10.0-android \
  -p:DatadogUploadSymbols=true
```

R8 `mapping.txt` 파일과 앱 어셈블리의 Portable PDB가 업로드됩니다. 매핑 파일은 R8이 활성화된 경우에만 생성됩니다([Android에서 R8 활성화](#enable-r8-on-android) 참조).

{{% /tab %}}
{{< /tabs >}}

Portable PDB는 앱의 자체 어셈블리 및 프로젝트 참조에 대해 업로드됩니다. 즉, `.pdb` 파일이 빌드 출력 디렉터리에 작성되는 모든 어셈블리가 대상입니다. NuGet 패키지 내부에 제공되는 PDB를 포함하려면 `<CopyDebugSymbolFilesFromPackages>true</CopyDebugSymbolFilesFromPackages>`를 사용하여 빌드 출력 디렉터리로 복사하세요. SDK는 앱이 제공하는 어셈블리와 일치하는 PDB만 업로드합니다. Android에서 `Microsoft.Maui`와 같이 트리머가 다시 작성하는 어셈블리는 일치하는 PDB가 없으므로 해당 프레임에는 메서드 이름만 표시됩니다.

Portable PDB 업로드에는 .NET 기본값인 이식 가능한 디버그 심볼이 필요합니다. 프로젝트에서 이를 재정의하는 경우, 게시하는 구성에 대해 `<DebugType>portable</DebugType>`을 설정하세요.

제공하는 것과 동일한 빌드에서 심볼을 업로드하세요. 빌드는 소스 코드가 변경되지 않아도 새로운 디버그 ID를 가져올 수 있으며, iOS 릴리스 빌드는 항상 그렇게 하므로 코드가 동일한 다른 빌드의 심볼은 일치하지 않습니다.

### Android에서 R8 활성화 {#enable-r8-on-android}

기본적으로 .NET MAUI Android 릴리스 빌드는 R8을 실행하지 않으므로 `mapping.txt` 파일이 생성되지 않습니다. 이를 활성화하려면 `.csproj`에 다음을 추가합니다.

```xml
<PropertyGroup Condition="'$(Configuration)' == 'Release'">
  <AndroidLinkTool>r8</AndroidLinkTool>
  <AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>
</PropertyGroup>
```

매핑 파일은 `bin/Release/net10.0-android/mapping.txt`에서 생성됩니다.

매핑 파일은 `DatadogServiceName` 속성 및 앱의 `ApplicationDisplayVersion`과 함께 업로드됩니다. Datadog이 이를 사용자의 충돌 보고서와 일치시키려면 두 값 모두 런타임 시 SDK가 보고하는 서비스 및 버전과 일치해야 합니다.

### 구성 {#configuration}

모든 구성은 `.csproj` `<PropertyGroup>`에서 또는 `dotnet publish` 명령줄에서 `-p:`을 사용하여 MSBuild 속성을 통해 완료됩니다.

| 속성 | 필수 | 기본값 | 설명 |
|---|---|---|---|
| `DatadogUploadSymbols` | 예 | `false` | 게시 후 심볼 업로드를 활성화하려면 `true`로 설정합니다. |
| `DatadogServiceName` | 아니요 | `$(AssemblyName)` | Datadog에서 앱을 식별하는 데 사용되는 서비스 이름입니다. 런타임 시 `DdSdkConfiguration`으로 전달하는 `Service`와 일치해야 합니다. |
| `DatadogSite` | 아니요 | — | 업로드를 수신하는 Datadog 사이트입니다(예: `datadoghq.eu`, `us5.datadoghq.com`). `DdSdkConfiguration`에서 설정된 `Site` 값과 일치해야 합니다. 설정하지 않으면 `datadog-ci`가 `DATADOG_SITE` 또는 `DD_SITE` 환경 변수를 읽으며, 기본값은 `datadoghq.com`입니다. 이 속성을 설정하면 두 환경 변수가 모두 재정의됩니다. |
| `DatadogApiKey` | 아니요 | — | 직접 전달되는 API 키입니다. 설정하지 않으면 `DATADOG_API_KEY` 환경 변수가 대신 사용됩니다. |
| `DatadogFailOnSymbolUploadError` | 아니요 | `false` | 심볼 업로드 실패 시 빌드를 실패 처리하려면 `true`로 설정합니다. 기본적으로 실패는 MSBuild 경고로 보고됩니다. |
| `DatadogKeepPortablePdbs` | 아니요 | `false` | iOS 전용입니다. `DatadogUploadSymbols=true`인 경우에만 적용됩니다. 일부 디버그 구성(예: `soft-debug`)은 `.app` 내부에 Portable PDB를 번들로 포함합니다. C# 심볼화는 업로드된 PDB를 사용하므로 SDK는 기본적으로 번들에서 이를 제거합니다. 이를 번들에 유지하려면 `true`로 설정합니다. |

```xml
<PropertyGroup>
  <DatadogServiceName>my-maui-app</DatadogServiceName>
  <DatadogSite>datadoghq.eu</DatadogSite>
</PropertyGroup>
```

`dotnet publish`가 기본적으로 사용하는 터미널 로거는 정보성 출력을 숨깁니다. Datadog 업로드 메시지를 확인하려면 `-v n -tl:off`를 추가합니다.

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

게시 후 요약에는 각 업로드의 결과(`uploaded`, `FAILED`, `skipped` 또는 `not run`)가 표시됩니다.

### 업로드 실패 {#upload-failures}

기본적으로 업로드에 실패하면 MSBuild 경고가 생성되고 빌드는 여전히 성공하므로 심볼 업로드 문제로 인해 앱 제공이 차단되지 않습니다. 업로드 실패를 빌드 오류로 전환하려면(CI에서 권장됨) `-p:DatadogFailOnSymbolUploadError=true`를 전달하세요.

업로드 후 심볼을 처리하는 데 최대 5분이 소요됩니다. [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4]에서 수신 여부를 확인할 수 있습니다.

### Portable PDB 수동 업로드 {#upload-portable-pdbs-manually}

위의 MSBuild 대상이 올바른 PDB 파일을 자동으로 선택하므로 이를 사용하는 것이 좋습니다. 별도의 단계에서 업로드해야 하는 경우 다음을 실행합니다.

```bash
datadog-ci ppdb-symbols upload <FOLDER_WITH_PDBS> \
  --debug-id-manifest obj/<CONFIGURATION>/<TARGET_FRAMEWORK>/<RUNTIME_IDENTIFIER>/dd_debug_ids.json
```

iOS 장치 빌드에서는 `bin/`가 아닌 `obj/.../linked/`에서 PDB 파일을 업로드하세요. 링커가 어셈블리를 다시 작성하므로 링커가 작성하는 PDB만 사용자가 제공하는 앱과 일치합니다. 잘못된 PDB를 업로드하면 경고 없이 잘못된 줄 번호가 생성됩니다.

## 제한 사항 {#limitations}

### Portable PDB가 없는 C# 어셈블리 {#c-assemblies-without-portable-pdbs}

C# 프레임은 Portable PDB가 업로드된 어셈블리에 대해서만 파일 이름 및 줄 번호로 해석됩니다. .NET 프레임워크 어셈블리, Android 트리머가 다시 작성하는 어셈블리(예: `Microsoft.Maui`), 빌드 출력 디렉터리에 PDB가 없는 타사 어셈블리의 프레임은 메서드 이름으로만 해석됩니다.

### 수동으로 보고된 오류 {#manually-reported-errors}

C# 파일 이름 및 줄 번호는 SDK가 자동으로 캡처하는 오류(처리되지 않은 예외 및 관찰되지 않은 작업 예외)에 대해서만 해석됩니다. `DdRum.AddError`를 사용하여 보고하는 오류는 스택 트레이스를 텍스트로 전달하므로 파일 이름 또는 줄 번호 없이 보고된 대로 표시됩니다.

### Log Management의 C# 오류 {#c-errors-in-log-management}

C# 심볼화는 RUM에 의해 수집된 오류에 적용됩니다. Log Management로 전송된 C# 스택 트레이스는 심볼화되지 않습니다.

### iOS의 C# 줄 번호 {#c-line-numbers-on-ios}

iOS에서는 릴리스 빌드가 IL 오프셋 없이 C# 프레임을 보고합니다. 해당 프레임의 경우, Datadog은 예외를 발생시킨 정확한 줄이 아니라 파일 이름과 메서드의 첫 번째 줄을 표시합니다.

정확한 줄 번호를 가져오려면 다음 두 속성을 모두 사용하여 게시함으로써 앱을 디버그 정보(소프트 디버그)와 함께 컴파일하세요.

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -p:MtouchDebug=true -p:MtouchUseLlvm=false
```

두 속성이 모두 필요합니다. 릴리스 빌드는 기본적으로 LLVM을 사용하며, LLVM은 소프트 디버그를 해제합니다. 소프트 디버그를 사용하면 앱 바이너리가 커지고 앱 속도가 느려질 수 있습니다. 디버그 빌드는 기본적으로 소프트 디버그를 사용합니다.

소프트 디버그 빌드는 Portable PDB도 `.app` 내부에 번들로 포함합니다. 심볼 업로드가 활성화되면 SDK는 기본적으로 번들에서 이를 제거합니다. 심볼화에 업로드된 PDB가 사용되기 때문입니다. 이를 유지하려면 `DatadogKeepPortablePdbs=true`를 설정합니다.

Android에서 릴리스 빌드는 IL 오프셋을 보고하므로 C# 프레임에 정확한 줄이 표시됩니다.

### 파일 크기 {#file-sizing}

dSYM 번들(iOS)은 압축되지 않은 상태에서 각각 최대 **2 GB**까지 커질 수 있으며, 업로드하는 각 zip 아카이브는 **800 MB**로 제한됩니다.

### 수집 {#collection}

SDK는 다음 동작으로 충돌 보고를 처리합니다.

- SDK가 초기화된 후에만 충돌을 탐지할 수 있습니다. `MauiProgram.CreateMauiApp`에서 최대한 빨리 SDK를 초기화합니다.
- RUM 충돌은 RUM 보기에 연결해야 합니다. 보기가 표시되기 전 또는 사용자가 앱을 백그라운드로 이동한 후에 충돌이 발생하면 해당 충돌은 뮤트되어 보고되지 않습니다. 이를 완화하려면 `DdRumConfiguration`에서 `TrackBackgroundEvents = true`를 설정합니다.
- 샘플링된 세션에서 발생한 충돌만 유지됩니다.

### Android 네이티브 충돌 {#android-native-crashes}

`NativeCrashReportEnabled = true`인 경우, SDK는 Android에서 네이티브(C/C++) 충돌도 캡처합니다. SDK는 이러한 충돌에 대해 `.so` 파일을 업로드하지 않습니다.

MAUI 앱에서 대부분의 네이티브 코드는 .NET 런타임(`libmonosgen-2.0.so`, `libmonodroid.so`), Datadog 자체 NDK 라이브러리, 미리 컴파일된 C# 코드(`libaot-*.dll.so`)에서 옵니다. 런타임 및 Datadog 라이브러리에 대한 디버그 정보를 사용할 수 없으므로 해당 프레임은 심볼화되지 않습니다. 네이티브 충돌 내의 C# 프레임은 `libaot-*.dll.so` 파일을 업로드하더라도 파일 이름 또는 줄 번호를 표시하지 않습니다.

자체 네이티브 C/C++ 라이브러리를 제공하는 경우, `datadog-ci elf-symbols upload <PATH_TO_SO_DIRECTORY>`를 사용하여 스트립되지 않은 `.so` 파일을 업로드하세요.

## 구현 테스트 {#test-your-implementation}

충돌 보고 및 Error Tracking 구성을 검증하려면 충돌을 유발하고 Datadog에서 오류가 나타나는지 확인해야 합니다.

1. `DatadogUploadSymbols=true`를 사용하여 애플리케이션을 게시하고 실제 장치 또는 에뮬레이터에서 실행합니다(dSYM은 iOS의 장치 빌드에 대해서만 생성됨).
2. 처리되지 않은 예외를 발생시키는 코드를 실행합니다. 예를 들면 다음과 같습니다.

   ```csharp
   void OnButtonClicked(object sender, EventArgs e)
   {
       throw new InvalidOperationException("Crash the app");
   }
   ```

3. 충돌이 발생한 후 애플리케이션을 다시 시작하고 SDK가 충돌 보고서를 업로드할 때까지 기다립니다.
4. [{{< ui >}}Error Tracking{{< /ui >}}][1]에서 이벤트를 확인합니다. 앱 어셈블리의 C# 프레임에 파일 이름 및 줄 번호가 표시되고, 장치 빌드의 네이티브 iOS 프레임이 심볼화되며, 난독화된 Android 프레임이 난독화 해제됩니다.

## 문제 해결 {#troubleshooting}

**`Skipping symbol upload — datadog-ci is not installed`**:
`npm install -g @datadog/datadog-ci`를 실행하고 `datadog-ci version`으로 확인합니다.

**`Skipping symbol upload — DATADOG_API_KEY is not set`**:
셸에서 키를 내보냅니다(`export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>`). `echo $DATADOG_API_KEY`로 확인합니다.

**`Skipping dSYM upload — file not found`**:
dSYM은 장치 빌드에 대해서만 생성됩니다(`-r ios-arm64`). 시뮬레이터 빌드는 dSYM을 생성하지 않습니다. 시뮬레이터 빌드에서 Portable PDB를 업로드하려면 [업로드 활성화](#3-enable-the-upload)의 iOS 탭을 참조하세요.

**`Skipping mapping upload — mapping.txt not found`**:
빌드에 대해 R8이 활성화되어 있지 않습니다. `<AndroidLinkTool>r8</AndroidLinkTool>` 및 `<AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>`를 `.csproj`에 추가합니다. [Android에서 R8 활성화](#enable-r8-on-android)를 참조하세요.

**`Skipping Portable PDB upload — no debug-id manifest found`**:
디버그 ID 매니페스트(`dd_debug_ids.json`)는 `dotnet publish`가 실행하는 빌드 중 생성됩니다. 빌드가 성공했는지, `<DebugType>portable</DebugType>`을 통해 디버그 심볼이 활성화되었는지 확인합니다.

**`Skipping Portable PDB upload — no Portable PDB found`**:
빌드 출력 디렉터리에 `.pdb` 파일이 작성되지 않았습니다. `<DebugType>portable</DebugType>`을 통해 게시하는 구성에서 디버그 심볼이 활성화되었는지 확인합니다.

**Warning: no Portable PDB matching the shipped assembly was found**:
하나 이상의 어셈블리에 대해 발견된 PDB 파일 중 앱이 제공하는 어셈블리와 일치하는 파일이 없으므로 해당 어셈블리의 C# 프레임이 파일 이름 및 줄 번호로 해석되지 않습니다. 게시 출력에는 영향을 받는 각 어셈블리가 `not uploading a Portable PDB for <assembly>` 줄에 나열됩니다. 이는 이전 빌드에서 남은 PDB 파일이 있을 때 발생할 수 있습니다. `bin/` 및 `obj/` 디렉터리를 삭제하고 다시 게시합니다.

**C# frames show method names but no file names or line numbers**:
게시 요약에서 Portable PDB 업로드가 `uploaded`로 보고되는지, 프레임이 앱의 어셈블리 중 하나에 속하는지 확인합니다. [Portable PDB가 없는 C# 어셈블리](#c-assemblies-without-portable-pdbs)를 참조하세요. `DdRum.AddError`를 사용하여 오류를 보고한 경우 [수동으로 보고된 오류](#manually-reported-errors)를 참조하세요.

**iOS C# frames show the first line of the method instead of the line that threw**:
iOS 릴리스 빌드는 IL 오프셋 없이 C# 프레임을 보고합니다. [iOS의 C# 줄 번호](#c-line-numbers-on-ios)를 참조하세요.

**No Datadog output visible during publish**:
터미널 로거는 정보성 메시지를 숨깁니다. `-v n -tl:off`를 `dotnet publish` 명령에 추가합니다.

**Upload completes but symbols don't appear in Datadog**:
심볼을 처리하는 데 최대 5분이 소요됩니다. [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4]를 검사합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/setup/install/?platform=maui
[4]: https://app.datadoghq.com/source-code/setup/symbols