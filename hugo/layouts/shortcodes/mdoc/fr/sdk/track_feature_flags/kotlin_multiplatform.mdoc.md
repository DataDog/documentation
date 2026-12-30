Le SDK Kotlin Multiplatform prend en charge le signalement des évaluations d'indicateurs de fonctionnalité. Il ne fournit pas d'intégrations pour les indicateurs de fonctionnalité.

1. Configurez la [surveillance RUM Kotlin Multiplatform][1].
2. Chaque fois qu'un indicateur de fonctionnalité est évalué, signalez-le à RUM avec `addFeatureFlagEvaluation`. Pour signaler plusieurs évaluations à la fois, utilisez `addFeatureFlagEvaluations` :

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation("checkout_redesign", true)

   GlobalRumMonitor.get().addFeatureFlagEvaluations(
       mapOf(
           "checkout_redesign" to true,
           "theme" to "dark"
       )
   )
   ```

   Les évaluations d'indicateurs de fonctionnalité sont rattachées à la vue active et sont effacées lorsque la vue s'arrête.

[1]: /fr/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
