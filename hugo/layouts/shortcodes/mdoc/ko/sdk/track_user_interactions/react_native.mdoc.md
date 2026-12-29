## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

사용자 상호작용을 자동으로 추적하려면 RUM 구성에서 `trackInteractions` 값을 `true`로 설정하고 Datadog React Native Babel 플러그인(`@datadog/mobile-react-native-babel-plugin`)을 설정하세요. 이 플러그인은 React 컴포넌트에 컨텍스트 메타데이터를 자동으로 추가하여 상호작용 추적 정확도를 높이고 다양한 구성 옵션을 활성화합니다.

### Babel 플러그인 설치 {% #install-the-babel-plugin %}

npm으로 설치하려면 다음을 실행하세요.

```shell
npm install @datadog/mobile-react-native-babel-plugin
```

Yarn으로 설치하려면 다음을 실행하세요.

```shell
yarn add @datadog/mobile-react-native-babel-plugin
```

### Babel 구성 {% #configure-babel %}

Babel 구성 파일(`babel.config.js`, `.babelrc` 또는 유사 파일)에 플러그인을 추가하세요.

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Expo 애플리케이션의 경우 대신 Expo 프리셋을 사용하세요.

```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

플러그인이 설치 및 구성되면 표준 React Native 컴포넌트에서의 상호작용을 자동으로 추적합니다. 기본 사용을 위해 추가적인 코드 변경은 필요하지 않습니다.

## 액션 수동 추적 및 커스텀 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

RUM 액션을 수동으로 추적할 수 있습니다.

```javascript
DdRum.addAction(RumActionType.TAP, 'action name', {}, Date.now());
```

연속적인 액션을 추적하는 방법:

```javascript
DdRum.startAction(RumActionType.TAP, 'action name', {}, Date.now());
//...
DdRum.stopAction({}, Date.now());
```

액션에 대해 수집되는 속성은 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
