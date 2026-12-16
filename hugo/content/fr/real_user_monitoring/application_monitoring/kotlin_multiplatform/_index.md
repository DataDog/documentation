---
aliases:
- /fr/real_user_monitoring/mobile_and_tv_monitoring/kotlin_multiplatform
description: Collectez des données RUM et Error Tracking à partir de vos projets Kotlin
  Multiplatform.
further_reading:
- link: /real_user_monitoring/application_monitoring/kotlin_multiplatform/advanced_configuration
  tag: Documentation
  text: Configuration avancée de RUM pour Kotlin Multiplatform
- link: https://github.com/DataDog/dd-sdk-kotlin-multiplatform
  tag: Code source
  text: Code source de dd-sdk-kotlin-multiplatform
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
- link: https://www.datadoghq.com/blog/kotlin-multiplatform-sdk/
  tag: Blog
  text: Optimisez les applications mobiles multiplateformes grâce à Datadog RUM et
    à la prise en charge de Kotlin Multiplatform
title: Surveillance Kotlin Multiplatform
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser en temps réel les performances et l'activité de chaque utilisateur de votre application.

Le SDK Datadog Kotlin Multiplatform prend en charge Android 5.0+ (niveau d'API 21) et iOS v12+.

## Commencez à surveiller les applications Kotlin Multiplatform {#start-monitoring-kotlin-multiplatform-applications}

Pour commencer avec RUM pour Kotlin Multiplatform, créez une application et configurez le SDK Kotlin Multiplatform.

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform">}}<u>Configuration</u> : Apprenez à configurer le SDK Kotlin Multiplatform, à suivre les événements en arrière-plan et à envoyer des données lorsque les appareils sont hors ligne.{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/kotlin-multiplatform">}}<u>Crash Reporting</u> : Ajoutez la détection des ANR et le signalement des plantages, obtenez des traces de pile désobfusquées, puis testez votre implémentation.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform">}}<u>Configuration avancée</u> : Enrichissez les sessions utilisateur, gérez les événements et les données, suivez des attributs globaux personnalisés et des widgets personnalisés, examinez les paramètres d'initialisation, modifiez ou supprimez des événements RUM, et plus encore.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform">}}<u>Suivi de la latence de l'interface utilisateur</u> : Surveillez les temps d'affichage des vues et les indicateurs mobiles pour comprendre les performances de votre application du point de vue de l'utilisateur.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=kotlin_multiplatform">}}<u>Signaux de frustration</u> : Identifiez les points de friction les plus importants pour les utilisateurs dans votre application Kotlin Multiplatform.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=kotlin_multiplatform">}}<u>Suivi des vues Web</u> : Surveillez les vues Web et éliminez les angles morts dans vos applications mobiles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=kotlin_multiplatform">}}
  <u>Bibliothèques intégrées</u> : Importez des bibliothèques intégrées pour vos applications Kotlin Multiplatform.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=kotlin_multiplatform">}}
  <u>Dépannage</u> : Résolvez les problèmes courants liés au SDK Kotlin Multiplatform.{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}