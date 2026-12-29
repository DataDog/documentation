## 自動追跡 {% #automated-tracking %}

基盤となる Android および iOS の SDK (ソフトウェア開発キット) は、初期表示時間 (TTID) を自動的に測定します。TTID の設定は不要です。

## 手動追跡 {% #manual-tracking %}

完全表示時間 (TTFD) は自動的には測定されません。アプリが独自に定義した「完全に描画された」状態になったら、`GlobalRumMonitor.get().reportAppFullyDisplayed()` を呼び出します。RUM (リアルユーザーモニタリング) セッション内の最初の呼び出しのみが有効です。

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onHomeScreenLoaded() {
    GlobalRumMonitor.get().reportAppFullyDisplayed()
}
```

`reportAppFullyDisplayed` は `@ExperimentalRumApi` とマークされているため、使用するにはオプトインします。

完全表示時間が定義されていない場合、SDK は TTID のみを収集します。
