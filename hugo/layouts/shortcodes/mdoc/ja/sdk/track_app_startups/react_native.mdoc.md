## 自動トラッキング {% #automated-tracking %}

基盤となる Android SDK と iOS SDK は、初期表示までの時間 (TTID) を自動的に測定します。TTID の設定は不要です。

## 手動トラッキング {% #manual-tracking %}

完全表示までの時間 (TTFD) は自動的には測定されません。アプリが独自に定義した「表示完了」の状態に達したら、`DdRum.reportAppFullyDisplayed()` を呼び出します。この API には、React Native SDK バージョン 3.11.0 以降が必要です。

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

完全表示までの時間が定義されていない場合、SDK は TTID のみを収集します。
