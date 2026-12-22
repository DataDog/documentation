## WebView 계측 {% #instrument-your-web-views %}

1. 웹 페이지에서 발생하는 RUM 이벤트를 전달하려면 [최신 버전][1]의 RUM Android SDK를 다운로드하고 [전용 가이드][2]에 따라 RUM을 설정하세요.
2. 웹 페이지에서 발생하는 Log 이벤트를 전달하려면 [최신 버전][3]의 Logs Android SDK를 다운로드하고 [전용 가이드][4]에 따라 Logs를 설정하세요.
3. 모듈 수준 `build.gradle` 파일에서 `dd-sdk-android-webview` 라이브러리를 종속성으로 선언하여 Gradle 종속성을 추가합니다.

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-webview:x.x.x"
   }
   ```

4. 다음 코드 스니펫을 사용하여 WebView에 대한 추적을 활성화합니다.

   ```kotlin
   WebViewTracking.enable(webView, allowedHosts)
   ```

`allowedHosts`은 일반 호스트 이름(예: `"example.com"`, 하위 도메인과도 일치)과 `*` 하나가 포함된 와일드카드 패턴(예: `"*.example.com"` 또는 `"preview-*.example.com"`)을 허용합니다. 유효하지 않은 항목은 경고와 함께 삭제됩니다.

**참고**: WebView 구성 요소에서 계측이 작동하려면 WebView에서 JavaScript가 활성화되어 있어야 합니다. 활성화하려면 다음 코드 스니펫을 사용하세요.

```kotlin
webView.settings.javaScriptEnabled = true
```

[1]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-rum
[2]: /ko/real_user_monitoring/setup/install/?platform=android
[3]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-logs
[4]: /ko/logs/log_collection/android/?tab=kotlin#setup
