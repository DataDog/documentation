## `DatadogWebViewTracking`을 종속성으로 선언{% #declare-datadogwebviewtracking-as-a-dependency %}

[여기][1]의 가이드에 따라 애플리케이션에 `DatadogWebViewTracking` 라이브러리를 추가하세요.

## WebView 계측{% #instrument-your-web-views %}

1. 웹 페이지에서 발생하는 RUM 이벤트를 전달하려면 [최신 버전][2]의 RUM Kotlin Multiplatform SDK를 다운로드하고 [전용 가이드][3]에 따라 RUM을 설정하세요.
2. 웹 페이지에서 발생하는 로그 이벤트를 전달하려면 [최신 버전][4]의 Logs Kotlin Multiplatform SDK를 다운로드하고 [전용 가이드][5]에 따라 로그를 설정하세요.
3. 모듈 수준 `build.gradle.kts` 파일에서 `dd-sdk-kotlin-multiplatform-webview` 라이브러리를 종속성으로 선언하여 공통 소스 세트에 대한 Gradle 종속성을 추가합니다.

   ```kotlin
   kotlin {
     // ...
     sourceSets {
       commonMain.dependencies {
         implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-webview:x.x.x")
       }
     }
   }
   ```

4. 다음 코드 스니펫을 사용하여 WebView에 대한 추적을 활성화합니다.

   ```kotlin
   // call it in Android or iOS source set, not in the common one
   WebViewTracking.enable(webView, allowedHosts)
   ```

5. WebView 인스턴스를 해제할 수 있게 된 후 WebView 추적을 비활성화합니다(iOS 전용).

   ```kotlin
   // call it in iOS source set, not in the common one
   WebViewTracking.disable(webView, allowedHosts)
   ```

`allowedHosts`은 지정된 호스트와 해당 하위 도메인과 일치합니다. 정규식은 허용되지 않습니다.

[1]: /ko/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-rum
[3]: /ko/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-logs
[5]: /ko/logs/log_collection/kotlin_multiplatform/#setup
