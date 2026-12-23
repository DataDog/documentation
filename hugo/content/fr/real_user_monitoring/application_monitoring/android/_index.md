---
aliases:
- /fr/real_user_monitoring/mobile_and_tv_monitoring/android
description: Surveillez les applications Android et Android TV avec RUM pour visualiser
  l'activité des utilisateurs, suivre les performances et analyser les expériences
  utilisateur en temps réel.
further_reading:
- link: /real_user_monitoring/application_monitoring/android/advanced_configuration
  tag: Documentation
  text: Configuration avancée de RUM Android
- link: https://github.com/DataDog/dd-sdk-android
  tag: Code source
  text: Code source de dd-sdk-android
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Surveillance Android et Android TV
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser en temps réel les performances et l'activité de chaque utilisateur de votre application.

Le SDK Android de Datadog prend en charge Android 6.0+ (niveau d'API 23) et Android TV. Il est compatible avec les applications Android écrites en Java ou en Kotlin.

## Commencer à surveiller les applications Android {#start-monitoring-android-applications}

Pour commencer avec RUM pour Android, créez une application et configurez le SDK Android.

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=android">}}<u>Configuration</u> : Apprenez à configurer le SDK Android, à suivre les événements en arrière-plan et à envoyer des données lorsque les appareils sont hors ligne.{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/android">}}<u>Crash Reporting</u> : Ajoutez la détection des ANR et le signalement des plantages, obtenez des traces de pile désobfusquées, puis testez votre implémentation.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android">}}<u>Surveillance du lancement d'application</u> : Mesurez les performances de lancement des applications mobiles Android, y compris le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android">}}<u>Suivi de la latence de l'interface utilisateur</u> : Surveillez les durées des vues et les indicateurs clés de performance mobile pour comprendre les performances de votre application du point de vue de l'utilisateur.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android">}}<u>Configuration avancée</u> : Enrichissez les sessions utilisateur, gérez les événements et les données, suivez des attributs globaux et des widgets personnalisés, examinez les paramètres d'initialisation, modifiez ou supprimez des événements RUM, et plus encore.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=android">}}<u>Signaux de frustration</u> : Identifiez les points de friction les plus importants pour les utilisateurs dans votre application Android.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android">}}<u>Suivi des vues Web</u> : Surveillez les vues Web et éliminez les angles morts dans vos applications mobiles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=android">}}
  <u>Bibliothèques intégrées</u> : Importez des bibliothèques intégrées pour vos applications Android et Android TV.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=android">}}
  <u>Dépannage</u> : Résolvez les problèmes courants liés au SDK Android.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/android/jetpack_compose_instrumentation">}}<u>Instrumentation de Jetpack Compose</u> : Instrumentez Jetpack Compose manuellement ou automatiquement à l'aide du Datadog Gradle Plugin. {{< /nextlink >}}
{{< nextlink href="/real_user_monitoring/reference/sdk_performance_impact/?platform=android">}}<u>Impact du SDK sur les performances</u> : Découvrez comment le SDK affecte les performances de votre application. {{< /nextlink >}}
{{< /whatsnext >}}