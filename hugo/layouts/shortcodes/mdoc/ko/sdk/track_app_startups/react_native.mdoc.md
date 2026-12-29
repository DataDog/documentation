## 자동 추적 {% #automated-tracking %}

기본 Android 및 iOS SDK는 초기 표시 시간(TTID)을 자동으로 측정합니다. TTID에 대한 설정은 필요하지 않습니다.

## 수동 추적 {% #manual-tracking %}

전체 표시 시간(TTFD)은 자동으로 측정되지 않습니다. 앱이 자체적으로 정의한 '완전히 그려진' 상태에 도달하면 `DdRum.reportAppFullyDisplayed()`를 호출하세요. 이 API는 React Native SDK 버전 3.11.0 이상이 필요합니다.

```javascript
import { useEffect } from 'react';
import { DdRum } from '@datadog/mobile-react-native';

const HomeScreen = () => {
    const { data, isLoading } = useHomeData();

    useEffect(() => {
        if (!isLoading) {
            DdRum.reportAppFullyDisplayed();
        }
    }, [isLoading]);

    // ...
};
```

전체 표시 시간이 정의되지 않은 경우, SDK는 TTID만 수집합니다.
