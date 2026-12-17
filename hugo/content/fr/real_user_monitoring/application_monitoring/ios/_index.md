---
aliases:
- /fr/real_user_monitoring/ios/mobile_and_tv_monitoring
- /fr/real_user_monitoring/mobile_and_tv_monitoring/ios
description: Collectez les données RUM et Error Tracking de vos applications pour
  les plateformes Apple.
further_reading:
- link: /real_user_monitoring/application_monitoring/ios/advanced_configuration
  tag: Documentation
  text: Configuration avancée de RUM pour iOS
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Code source
  text: Code source de dd-sdk-ios
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Surveillance de la plateforme Apple
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser en temps réel les performances et l'activité de chaque utilisateur de votre application.

## Commencer à surveiller les applications pour les plateformes Apple {#start-monitoring-apple-platform-applications}

Pour commencer avec RUM pour les plateformes Apple, créez une application et configurez le SDK iOS. Le SDK iOS de Datadog couvre toutes les plateformes listées dans [Versions prises en charge][1].

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=ios">}}<u>Configuration</u> : Ajoutez le SDK iOS à votre application, initialisez-le, configurez le consentement au suivi et activez RUM.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/ios/error_tracking">}}<u>Crash Reporting</u> : Ajoutez Crash Reporting, obtenez des traces de pile désobfusquées, puis testez votre implémentation.{{< /nextlink >}}
   {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios">}}<u>Surveillance du lancement de l'application</u> : Mesurez les performances de lancement de l'application sur les plateformes Apple, y compris le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios">}}<u>Suivi de la latence de l'interface utilisateur</u> : Surveillez les temps d'affichage des vues et les indicateurs vitaux mobiles pour comprendre les performances de votre application du point de vue de l'utilisateur.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios">}}<u>Configuration avancée</u> : Examinez les paramètres d'initialisation du SDK iOS.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=ios">}}<u>Signaux de frustration</u> : Identifiez les points de friction les plus importants pour les utilisateurs dans votre application sur plateforme Apple.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios">}}<u>Suivi des vues Web</u> : Surveillez les vues Web et éliminez les angles morts dans vos applications mobiles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/additional_plugins/?platform=ios">}}
  <u>Bibliothèques intégrées</u> : Importez des bibliothèques intégrées que vous pouvez utiliser pour vos applications sur plateforme Apple.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=ios">}}
  <u>Dépannage</u> : Problèmes courants liés au SDK iOS.{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=ios#supported-versions