Kotlin Multiplatform SDK는 기능 플래그 평가 보고를 지원합니다. 기능 플래그 통합은 제공하지 않습니다.

1. [RUM Kotlin Multiplatform 모니터링][1]을 설정합니다.
2. 기능 플래그가 평가될 때마다 `addFeatureFlagEvaluation`을 사용해 RUM에 보고합니다. 여러 평가를 한 번에 보고하려면 `addFeatureFlagEvaluations`을 사용합니다.

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation("checkout_redesign", true)

   GlobalRumMonitor.get().addFeatureFlagEvaluations(
       mapOf(
           "checkout_redesign" to true,
           "theme" to "dark"
       )
   )
   ```

   기능 플래그 평가는 활성 뷰에 첨부되며 뷰가 중지되면 삭제됩니다.

[1]: /ko/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
