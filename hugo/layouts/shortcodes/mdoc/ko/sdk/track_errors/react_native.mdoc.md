## 자동 오류 보고 {% #automated-error-reporting %}

JavaScript 충돌 및 오류를 보고하려면 RUM 구성에서 `trackErrors` 값을 `true`로 설정하세요. 네이티브 iOS 또는 Android 코드에서 발생하는 충돌도 보고하려면 `nativeCrashReportEnabled` 값도 `true`로 설정하세요.

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## 사용자 지정 오류 추적 {% #track-custom-errors %}

RUM 오류를 수동으로 추적할 수 있습니다.

```javascript
DdRum.addError('<message>', ErrorSource.SOURCE, '<stacktrace>', {}, Date.now());
```

오류에 대해 수집된 속성은 [수집된 데이터][1]를 참조하세요.

## 디버그 심볼을 업로드하여 난독화 해제된 스택 추적 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

릴리스 빌드의 코드는 축소됩니다. 오류를 실제 코드에 연결하려면 다음 심볼화 파일을 업로드하세요.

-   iOS JavaScript 번들용 JavaScript 소스 맵
-   Android JavaScript 번들용 JavaScript 소스 맵
-   iOS 네이티브 코드용 dSYM 파일
-   Android 네이티브 코드에 대해 코드 난독화를 활성화한 경우 Proguard 매핑 파일

Datadog은 `debug_id`을 사용하여 스택 추적을 소스 맵과 일치시킵니다. 사용할 수 없는 경우 Datadog은 `service`, `version`, `bundle_name`, `platform` 필드의 조합을 사용하며 `build_number` 값이 가장 높은 소스 맵을 선택합니다.

### React Native {% #react-native %}

1. 심볼화 파일을 자동으로 보내도록 프로젝트를 설정하려면 마법사를 실행하세요. 옵션에 대한 자세한 내용은 마법사 [문서][2]를 참조하세요.

   ```shell
   npx datadog-react-native-wizard
   ```

2. Datadog Metro 플러그인을 `metro.config.js`에 추가하세요. `@datadog/mobile-react-native@2.10.0` 및 `@datadog/datadog-ci@v3.13.0`부터 플러그인은 정확한 심볼화를 위해 애플리케이션 번들 및 소스 맵에 고유한 디버그 ID를 첨부합니다.

   ```js
   const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
   const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

   // Your configuration
   const config = mergeConfig(getDefaultConfig(__dirname), {});

   module.exports = withDatadogMetroConfig(config);
   ```

   Metro 플러그인 대신 [`datadog-ci react-native inject-debug-id`][3] 명령어를 사용하세요.

### Expo {% #expo %}

1. `app.json` 파일의 플러그인 목록에 `expo-datadog`를 추가하세요. 이 플러그인은 모든 EAS 빌드 시 dSYM, 소스 맵 및 Proguard 매핑 파일을 업로드합니다.

   ```json
   {
       "expo": {
           "plugins": ["expo-datadog"]
       }
   }
   ```

2. `@datadog/datadog-ci`를 개발 의존성으로 추가하세요. 이 패키지에는 업로드 스크립트가 포함되어 있습니다.

   ```shell
   npm install @datadog/datadog-ci --save-dev
   ```

3. `eas secret:create`를 실행하여 `DATADOG_API_KEY` 값을 Datadog API 키로, `DATADOG_SITE` 값을 Datadog 사이트의 호스트(예: `datadoghq.com`)로 설정하세요.

4. Datadog Metro 플러그인을 `metro.config.js`에 추가하세요.

   ```js
   const { getDatadogExpoConfig } = require("@datadog/mobile-react-native/metro");
   const config = getDatadogExpoConfig(__dirname);
   module.exports = config;
   ```

[EAS update][4]를 게시할 때 `datadog-ci react-native upload`를 사용하여 각 플랫폼에 대해 `dist` 폴더에서 생성된 소스 맵을 업로드하세요.

```shell
npx datadog-ci react-native upload \
  --platform [ios OR android] \
  --service com.example.service \
  --bundle [BUNDLE_FILE] \
  --sourcemap [SOURCEMAP_FILE] \
  --release-version [YOUR_RELEASE_VERSION] \
  --build-version [YOUR_BUILD_VERSION]
```

소스 맵 및 매핑 파일은 각각 800 MB로 제한됩니다. dSYM 파일은 압축되지 않은 상태에서 각각 2 GB로 제한되며, 업로드하는 zip 파일은 최대 800 MB로 제한됩니다. 업로드 옵션, 사용자 지정 릴리스 버전 및 마법사에 대한 수동 대안은 [React Native Crash Reporting and Error Tracking][5] 및 [Expo Crash Reporting and Error Tracking][6] 페이지를 참조하세요. 업로드된 심볼을 조회하려면 [RUM Debug Symbols][7] 페이지를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
[2]: https://github.com/DataDog/datadog-react-native-wizard
[3]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
[4]: https://docs.expo.dev/eas-update/introduction/
[5]: /ko/error_tracking/frontend/mobile/reactnative/
[6]: /ko/error_tracking/frontend/mobile/expo/
[7]: https://app.datadoghq.com/source-code/setup/rum
