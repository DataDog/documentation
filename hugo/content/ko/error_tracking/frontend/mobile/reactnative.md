---
code_lang: reactnative
code_lang_weight: 60
description: React Native 프로젝트에 대한 Error Tracking을 설정하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: 소스 코드
  text: dd-sdk-reactnative의 소스 코드
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 살펴보기
- link: https://www.datadoghq.com/blog/rum-now-offers-react-native-crash-reporting-and-error-tracking/
  tag: 블로그
  text: Datadog은 이제 React Native 충돌 보고 및 Error Tracking을 제공합니다.
title: React Native 충돌 보고 및 Error Tracking
type: multi-code-lang
---
## 개요 {#overview}

React Native 충돌 보고 및 Error Tracking을 활성화하여 Real User Monitoring을 통해 포괄적인 충돌 보고서와 오류 추세를 확인하세요. 이 기능을 사용하면 다음 항목에 액세스할 수 있습니다.

-   집계된 React Native 충돌 대시보드 및 속성
-   심볼화된 React Native (JavaScript 및 네이티브 iOS 또는 Android) 충돌 보고서
-   React Native Error Tracking을 통한 추세 분석

스택 트레이스를 심볼화하려면 소스 맵과 네이티브 디버그 심볼을 Datadog에 수동으로 업로드하세요.

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

## 설정 {#setup}

React Native SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [React Native 설정 설명서][3]를 참조하세요.

### 충돌 보고 추가 {#add-crash-reporting}

네이티브 JavaScript 충돌 보고를 활성화하려면 초기화 스니펫을 업데이트하세요.

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // <-- Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## 난독화 해제된 스택 트레이스 가져오기 {#get-deobfuscated-stack-traces}

디버그 심볼은 스택 트레이스의 난독화를 해제하는 데 사용되며, 이는 오류 디버깅에 도움이 됩니다. 생성된 고유 빌드 ID를 사용하여 Datadog은 올바른 스택 트레이스를 해당 디버그 심볼과 자동으로 일치시킵니다. 디버그 심볼이 언제 업로드되었는지(사전 프로덕션 또는 프로덕션 빌드 중)와 관계없이, Datadog에 보고된 충돌과 오류를 검토할 때 효율적인 QA 작업에 필요한 정확한 정보를 활용할 수 있습니다.

React Native 애플리케이션의 경우 스택 트레이스와 소스 맵의 일치는 `debug_id`에 의존합니다. 사용할 수 없는 경우 `service`, `version`, `bundle_name` 및 `platform` 필드의 조합에 의존합니다. 이 필드들과 일치하는 모든 소스 맵 중에서 Datadog은 가장 높은 `build_number` 값을 가진 소스 맵을 사용합니다.

애플리케이션 크기를 줄이기 위해 릴리스용으로 빌드할 때 코드가 축소됩니다. 오류를 실제 코드와 연결하려면 다음 심볼화 파일을 업로드해야 합니다.

-   iOS JavaScript 번들용 JavaScript 소스 맵
-   Android JavaScript 번들용 JavaScript 소스 맵
-   iOS 네이티브 코드용 dSYM 파일
-   Android 네이티브 코드에 대해 코드 난독화를 활성화한 경우 Proguard 매핑 파일

심볼화 파일을 자동으로 보내도록 프로젝트를 설정하려면 `npx datadog-react-native-wizard`을 실행하세요.

옵션에 대한 자세한 내용은 마법사의 [공식 문서][13]를 참조하세요.

### Datadog Metro 구성 사용 {#use-datadog-metro-configuration}

`@datadog/mobile-react-native@2.10.0` 및 `@datadog/datadog-ci@v3.13.0`부터 SDK는 Datadog Metro 플러그인을 내보내며, 이 플러그인은 애플리케이션 번들 및 소스 맵에 고유한 디버그 ID를 첨부합니다.

Datadog에서 스택 트레이스를 정확하게 심볼화할 수 있도록 `metro.config.js`에 추가하세요.

```js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

// Your configuration
const config = mergeConfig(getDefaultConfig(__dirname), {});

module.exports = withDatadogMetroConfig(config);
```

### `datadog-ci react-native inject-debug-id` 명령 사용 {#use-the-datadog-ci-react-native-inject-debug-id-command}

Metro 구성의 대안으로, `@datadog/mobile-react-native@2.10.0` 및 `@datadog/datadog-ci@v3.13.0`부터 `datadog-ci react-native inject-debug-id` 명령을 사용하여 애플리케이션 번들 및 소스 맵에 고유한 디버그 ID를 수동으로 첨부할 수 있습니다.

사용 지침은 [명령 설명서 페이지][17]에서 확인할 수 있습니다.

### 업로드 옵션 전달 {#passing-options-for-your-uploads}

#### `datadog-sourcemaps.gradle` 스크립트 사용 {#using-the-datadog-sourcemapsgradle-script}

다른 서비스 이름을 지정하려면 `android/app/build.gradle` 파일의 `apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"` 줄 앞에 다음 코드를 추가하세요.

```groovy
project.ext.datadog = [
    serviceName: "com.my.custom.service"
]
```

#### `datadog-ci react-native xcode` 명령 사용 {#using-the-datadog-ci-react-native-xcode-command}

`datadog-ci react-native xcode` 명령에 대한 옵션은 [명령 설명서 페이지][12]에서 확인할 수 있습니다.

#### 사용자 지정 릴리스 버전 지정 {#specifying-a-custom-release-version}

`@datadog/mobile-react-native@2.3.5` 및 `@datadog/datadog-ci@v2.37.0`부터 `DATADOG_RELEASE_VERSION` 환경 변수를 사용하여 소스 맵에 다른 릴리스 버전을 지정하세요.

SDK가 버전 접미사와 함께 초기화되면, 소스 맵과 빌드 버전이 일치하도록 릴리스 버전을 수동으로 재정의해야 합니다.

### 업로드된 소스 맵 목록 {#list-uploaded-source-maps}

업로드된 모든 심볼을 보려면 [RUM Debug Symbols][16] 페이지를 참조하세요.

## 제한 사항 {#limitations}

소스 맵 및 매핑 파일은 각각 **800 MB**로 크기가 제한됩니다. 각 dSYM 파일은 압축 해제 시 **2 GB**로 제한되며, 업로드하는 각 dSYM 파일의 zip 아카이브는 **800 MB**로 제한됩니다.

소스 맵 및 번들의 크기를 계산하려면 다음 명령을 실행하세요:

```shell
npx react-native bundle \
  --dev false \
  --platform ios \
  --entry-file index.js \
  --bundle-output build/main.jsbundle \
  --sourcemap-output build/main.jsbundle.map

sourcemapsize=$(wc -c build/main.jsbundle.map | awk '{print $1}')
bundlesize=$(wc -c build/main.jsbundle | awk '{print $1}')
payloadsize=$(($sourcemapsize + $bundlesize))

echo "Size of source maps and bundle is $(($payloadsize / 1000000))MB"
```

`build` 디렉터리가 아직 존재하지 않으면 `mkdir build`를 실행하여 먼저 생성한 다음 위의 명령을 실행하세요.

## 구현 테스트 {#test-your-implementation}

React Native 충돌 보고 및 Error Tracking 구성을 검증하려면 애플리케이션에서 오류를 발생시키고 Datadog에 해당 오류가 나타나는지 확인해야 합니다.

구현을 테스트하는 방법:

1. 시뮬레이터, 에뮬레이터 또는 실제 장치에서 애플리케이션을 실행합니다. iOS에서 실행 중인 경우 디버거가 연결되어 있지 않은지 확인하세요. 그렇지 않으면 Datadog SDK보다 Xcode가 먼저 충돌을 포착합니다.
2. 오류 또는 충돌이 포함된 코드를 실행합니다. 예를 들면 다음과 같습니다.

   ```javascript
   const throwError = () => {
    throw new Error("My Error")
   }
   ```

3. 충돌로 이어지지 않는 난독화된 오류 보고서의 경우, [{{< ui >}}Error Tracking{{< /ui >}}][1]에서 심볼화 및 난독화 해제를 확인할 수 있습니다.
4. 충돌의 경우, 충돌이 발생한 후 애플리케이션을 다시 시작하고 React Native SDK가 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 충돌 보고서를 업로드할 때까지 기다립니다.

소스 맵이 올바르게 전송되고 애플리케이션에 연결되었는지 확인하려면 [`react-native-performance-limiter`][14] 패키지로 충돌을 생성할 수도 있습니다.

yarn 또는 npm으로 설치한 다음 pod를 다시 설치하세요.

```shell
yarn add react-native-performance-limiter # or npm install react-native-performance-limiter
(cd ios && pod install)
```

앱에서 JavaScript 스레드를 충돌시킵니다.

```javascript
import { crashJavascriptThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashJavascriptThread('custom error message');
};
```

릴리스용 애플리케이션을 다시 빌드하여 새 소스 맵을 전송하고, 충돌을 유발한 다음 [{{< ui >}}Error Tracking{{< /ui >}}][1] 페이지에서 오류가 나타날 때까지 기다립니다.

dSYM 및 Proguard 매핑 파일 업로드를 테스트하려면 대신 네이티브 메인 스레드를 충돌시키세요:

```javascript
import { crashNativeMainThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashNativeMainThread('custom error message');
};
```

## 추가 구성 옵션 {#additional-configuration-options}

### 심볼화를 위한 `datadog-react-native-wizard`의 대안 {#alternatives-to-datadog-react-native-wizard-for-symbolication}

`datadog-react-native-wizard`을 사용해도 성공하지 못했거나 릴리스마다 심볼화 파일을 자동으로 업로드하고 싶지 않다면 다음 단계에 따라 충돌 보고서를 심볼화하세요.

#### iOS 빌드에 JavaScript 소스 맵 업로드 {#upload-javascript-source-maps-on-ios-builds}

먼저 프로젝트의 개발 의존성으로 `@datadog/datadog-ci` 패키지를 설치해야 합니다.

```bash
yarn add -D @datadog/datadog-ci
# or
npm install --save-dev @datadog/datadog-ci
```

{{% collapse-content title="각 릴리스 빌드 시 자동 (React Native >= 0.69)" level="h5" %}}

모든 릴리스 빌드에서 소스 맵을 수동으로 업로드하는 것은 시간이 걸리고 오류가 발생하기 쉽습니다. Datadog은 릴리스 빌드를 실행할 때마다 소스 맵을 자동으로 전송할 것을 권장합니다.

프로젝트 루트에 다음 내용이 포함된 `datadog-sourcemaps.sh`이라는 스크립트 파일을 만드세요.

```shell
#!/bin/sh
set -e

DATADOG_XCODE="../node_modules/.bin/datadog-ci react-native xcode"

/bin/sh -c "$DATADOG_XCODE"
```

이 스크립트는 필요한 매개변수를 모두 사용해 소스 맵을 업로드하는 명령을 실행합니다. 자세한 내용은 [datadog-ci 설명서][12]를 참조하세요.

Xcode로 `.xcworkspace`을 열고 프로젝트 > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}을 선택하세요. 스크립트를 다음과 같이 편집하세요.

```shell
set -e
WITH_ENVIRONMENT="../node_modules/react-native/scripts/xcode/with-environment.sh"
# Add these two lines
REACT_NATIVE_XCODE="./datadog-sourcemaps.sh"
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map

# Edit the next line
/bin/sh -c "$WITH_ENVIRONMENT $REACT_NATIVE_XCODE"
```

업로드가 작동하려면 Datadog API 키를 제공해야 합니다. 명령줄 도구 또는 외부 서비스를 사용하는 경우 Datadog API 키를 `DATADOG_API_KEY` 환경 변수로 지정할 수 있습니다. Xcode에서 빌드를 실행하는 경우, 프로젝트 루트에 API 키가 포함된 `datadog-ci.json` 파일을 만드세요.

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog 사이트(예: `datadoghq.eu`)를 `DATADOG_SITE` 환경 변수로 지정하거나 `datadog-ci.json` 파일의 `datadogSite` 키로 지정할 수도 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="각 릴리스 빌드 시 자동 실행(React Native < 0.69)" level="h5" %}}

Xcode로 `.xcworkspace`을 열고 프로젝트 > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}을 선택하세요. 스크립트를 다음과 같이 편집하세요.

```shell
set -e

export NODE_BINARY=node
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map
../node_modules/.bin/datadog-ci react-native xcode
```

이 스크립트는 필요한 매개변수를 모두 사용해 소스 맵을 업로드하는 명령을 실행합니다. 자세한 내용은 [datadog-ci 설명서][12]를 참조하세요.

업로드가 작동하려면 Datadog API 키를 제공해야 합니다. 명령줄 도구 또는 외부 서비스를 사용하는 경우 Datadog API 키를 `DATADOG_API_KEY` 환경 변수로 지정할 수 있습니다. Xcode에서 빌드를 실행하는 경우, 프로젝트 루트에 API 키가 포함된 `datadog-ci.json` 파일을 만드세요.

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog 사이트(예: `datadoghq.eu`)를 `DATADOG_SITE` 환경 변수로 지정하거나 `datadog-ci.json` 파일의 `datadogSite` 키로 지정할 수도 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="각 빌드 시 수동 실행" level="h5" %}}

소스 맵을 출력하려면 Xcode 빌드 단계 {{< ui >}}Bundle React Native Code and Images{{< /ui >}}을 편집해야 합니다.

1. Xcode에서 `ios/YourAppName.xcworkspace` 파일을 여세요.
2. 왼쪽 패널에서 {{< ui >}}File{{< /ui >}} 아이콘을 선택하고 프로젝트를 클릭하세요.
3. 중앙 패널에서 상단 바의 {{< ui >}}Build Phases{{< /ui >}}을 선택하세요.

`set -e` 줄 뒤에 다음을 추가하여 스크립트를 변경하세요.

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# leave the rest of the script unchanged
```

앞으로 모든 iOS 빌드에서 번들에 대한 소스 맵을 찾을 수 있습니다.

Xcode에서 번들 파일 경로를 찾으려면 Report Navigator를 열고 `BUNDLE_FILE`로 필터링하여 파일 위치를 확인하세요.

일반적인 위치는 `~/Library/Developer/Xcode/DerivedData/YourAppName-verylonghash/Build/Intermediates.noindex/ArchiveIntermediates/YourAppName/BuildProductsPath/Release-iphoneos/main.jsbundle`이며, 여기서 앱 이름은 `YourAppName`이고 28자 해시는 `verylonghash`입니다.

소스 맵을 업로드하려면 React Native 프로젝트에서 다음을 실행하세요.

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

{{% collapse-content title="각 빌드 시 수동 실행(React Native < 0.71에서 Hermes 사용 시)" level="h5" %}}

Hermes 사용 시 잘못된 소스 맵을 생성하는 버그가 0.71 버전까지의 React Native에 존재합니다.

이를 해결하려면 빌드 단계 **끝에** 더 많은 줄을 추가하여 올바른 소스 맵 파일을 생성해야 합니다.

빌드 단계를 다음과 같이 편집하세요.

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# For React Native 0.70, you need to set USE_HERMES to true for source maps to be generated
export USE_HERMES=true

# keep the rest of the script unchanged

# add these lines to compose the packager and compiler source maps into one file
REACT_NATIVE_DIR=../node_modules/react-native

if [ -f "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh" ]; then
    source "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh"
else
    # Before RN 0.70, the script was named find-node.sh
    source "$REACT_NATIVE_DIR/scripts/find-node.sh"
fi
source "$REACT_NATIVE_DIR/scripts/node-binary.sh"
"$NODE_BINARY" "$REACT_NATIVE_DIR/scripts/compose-source-maps.js" "$CONFIGURATION_BUILD_DIR/main.jsbundle.map" "$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle.map" -o "../$SOURCEMAP_FILE"
```

소스 맵을 업로드하려면 React Native 프로젝트 루트에서 다음을 실행하세요.

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Android 빌드 시 JavaScript 소스 맵 업로드 {#upload-javascript-source-maps-on-android-builds}

{{% collapse-content title="각 릴리스 빌드 시 자동 실행(React Native >= 0.71)" level="h5" %}}

`android/app/build.gradle` 파일의 `apply plugin: "com.facebook.react"` 줄 뒤에 다음을 추가하세요.

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

업로드가 작동하려면 Datadog API 키를 제공해야 합니다. `DATADOG_API_KEY` 환경 변수로 지정하거나 프로젝트 루트에 API 키가 포함된 `datadog-ci.json` 파일을 생성할 수 있습니다.

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog 사이트(예: `datadoghq.eu`)를 `DATADOG_SITE` 환경 변수로 지정하거나 `datadog-ci.json` 파일의 `datadogSite` 키로 지정할 수도 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="각 릴리스 빌드 시 자동 실행(React Native < 0.71)" level="h5" %}}

`android/app/build.gradle` 파일의 `apply from: "../../node_modules/react-native/react.gradle"` 줄 뒤에 다음을 추가하세요.

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

업로드가 작동하려면 Datadog API 키를 제공해야 합니다. `DATADOG_API_KEY` 환경 변수로 지정하거나 프로젝트 루트에 API 키가 포함된 `datadog-ci.json` 파일을 생성할 수 있습니다.

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog 사이트(예: `datadoghq.eu`)를 `DATADOG_SITE` 환경 변수로 지정하거나 `datadog-ci.json` 파일의 `datadogSite` 키로 지정할 수도 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="각 빌드 시 수동 실행" level="h5" %}}

Android에서 소스 맵 파일은 `android/app/build/generated/sourcemaps/react/release/index.android.bundle.map`에 위치합니다.
번들 파일 위치는 React Native(RN) 및 Android Gradle Plugin(AGP) 버전에 따라 다릅니다.

-   RN >= 0.71 및 AGP >= 7.4.0: `android/app/build/generated/assets/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN >= 0.71 및 AGP < 7.4.0: `android/app/build/ASSETS/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN < 0.71: `android/app/build/generated/assets/react/release/index.android.bundle`

Android Gradle Plugin 버전은 `com.android.tools.build:gradle` 아래의 `android/build.gradle` 파일에 지정되어 있으며, 예를 들면 `classpath("com.android.tools.build:gradle:7.3.1")`입니다.

애플리케이션에 더 복잡한 빌드 변형이 있는 경우, 경로에서 `release`을 해당 빌드 변형의 이름으로 바꾸세요.
React 설정의 `android/app/build.gradle`에 `bundleAssetName` 값을 지정한 경우, 경로의 `index.android.bundle` 값을 해당 값으로 바꾸세요.

빌드를 실행한 후 React Native 프로젝트 루트에서 다음을 실행하여 소스 맵을 업로드하세요.

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the versionName from android/app/build.gradle
export BUILD=100 # replace by the versionCode from android/app/build.gradle
export BUNDLE_PATH=android/app/build/generated/assets/react/release/index.android.bundle
export SOURCEMAP_PATH=android/app/build/generated/sourcemaps/react/release/index.android.bundle.map

yarn datadog-ci react-native upload --platform android --service $SERVICE --bundle $BUNDLE_PATH --sourcemap $SOURCEMAP_PATH --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### iOS dSYM 파일 업로드 {#upload-ios-dsym-files}

{{% collapse-content title="각 빌드 시 수동 실행" level="h5" %}}

자세한 내용은 [iOS 크래시 리포팅 및 Error Tracking 문서][4]를 참조하세요.

{{% /collapse-content %}}

#### Android Proguard 매핑 파일 업로드 {#upload-android-proguard-mapping-files}

먼저 프로젝트에서 Proguard 코드 축소가 활성화되어 있는지 확인하세요. 기본적으로 React Native 프로젝트에서는 활성화되어 있지 않습니다.

자세한 내용은 [React Native Proguard 문서][5]를 참조하세요.

여전히 확실하지 않은 경우, `(cd android && ./gradlew tasks --all) | grep minifyReleaseWithR8` 명령을 실행했을 때 결과가 나오는지 확인해 보세요. 결과가 나온다면 코드 축소가 활성화된 것입니다.

{{% collapse-content title="각 빌드 시 수동 실행" level="h5" %}}

`android/app/build.gradle` 파일에 [최신 버전의 플러그인][15]을 추가하고 **파일 상단**에서 다음과 같이 구성하세요.

```groovy
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
}

datadog {
    checkProjectDependencies = "none" // this is needed in any case for React Native projects
}
```

업로드가 작동하려면 Datadog API 키를 제공해야 합니다. `DATADOG_API_KEY` 환경 변수로 지정하거나 프로젝트 루트에 API 키가 포함된 `datadog-ci.json` 파일을 생성할 수 있습니다.

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog 사이트(예: `datadoghq.eu`)를 `DATADOG_SITE` 환경 변수로 지정하거나 `datadog-ci.json` 파일의 `datadogSite` 키로 지정할 수도 있습니다.
자세한 내용은 [Datadog Android SDK Gradle 플러그인][6]을 참조하세요.

빌드 후 플러그인을 실행하려면 `(cd android && ./gradlew app:uploadMappingRelease)` 명령을 실행하세요.

{{% /collapse-content %}}

{{% collapse-content title="각 빌드 시 업로드 자동화" level="h5" %}}

이전 단계와 같이 플러그인을 설치하세요.

`android/app/build.gradle` 파일의 `applicationVariants`에서 루프를 찾으세요. `applicationVariants.all { variant ->`처럼 보여야 합니다.

루프 내부에 다음 코드 조각을 추가하세요.

```groovy
if (project.tasks.findByName("minify${variant.name.capitalize()}WithR8")) {
    tasks["minify${variant.name.capitalize()}WithR8"].finalizedBy { tasks["uploadMapping${variant.name.capitalize()}"] }
}
```

**참고**: 소스 맵을 다시 업로드하더라도 버전이 변경되지 않은 경우 기존의 것을 재정의하지 않습니다.

{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/setup/install/?platform=react_native
[4]: /ko/error_tracking/frontend/mobile/ios/
[5]: https://reactnative.dev/docs/signed-apk-android#enabling-proguard-to-reduce-the-size-of-the-apk-optional
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://github.com/cwhenderson20/react-native-crash-tester
[9]: https://fastlane.tools/
[10]: https://appcenter.ms/
[11]: https://www.bitrise.io/
[12]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/react-native#xcode
[13]: https://github.com/DataDog/datadog-react-native-wizard
[14]: https://github.com/DataDog/react-native-performance-limiter
[15]: https://plugins.gradle.org/plugin/com.datadoghq.dd-sdk-android-gradle-plugin
[16]: https://app.datadoghq.com/source-code/setup/rum
[17]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id