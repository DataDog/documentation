Kotlin Multiplatform SDK は、フィーチャーフラグ評価のレポートをサポートしています。フィーチャーフラグとの連携機能は提供していません。

1. [RUM Kotlin Multiplatform モニタリング][1] をセットアップします。
2. フィーチャーフラグが評価されるたびに、`addFeatureFlagEvaluation` を使用して RUM にレポートします。複数の評価を一度にレポートするには、`addFeatureFlagEvaluations` を使用します: 

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation("checkout_redesign", true)

   GlobalRumMonitor.get().addFeatureFlagEvaluations(
       mapOf(
           "checkout_redesign" to true,
           "theme" to "dark"
       )
   )
   ```

   フィーチャーフラグの評価はアクティブなビューに紐付けられ、ビューが停止するとクリアされます。

[1]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
