El SDK de Kotlin Multiplatform admite la notificación de evaluaciones de marcadores. No proporciona integraciones de marcadores.

1. Configure la [monitorización de RUM para Kotlin Multiplatform][1].
2. Cada vez que se evalúe un marcador, notifíquelo a RUM con `addFeatureFlagEvaluation`. Para notificar varias evaluaciones a la vez, utilice `addFeatureFlagEvaluations`:

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation("checkout_redesign", true)

   GlobalRumMonitor.get().addFeatureFlagEvaluations(
       mapOf(
           "checkout_redesign" to true,
           "theme" to "dark"
       )
   )
   ```

   Las evaluaciones de marcadores se adjuntan a la vista activa y se borran cuando la vista se detiene.

[1]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
