---
aliases:
- /fr/real_user_monitoring/mobile_and_tv_monitoring/setup/react_native/
- /fr/real_user_monitoring/mobile_and_tv_monitoring/react_native
description: Collectez des données RUM et Error Tracking à partir de vos projets React
  Native.
further_reading:
- link: /real_user_monitoring/application_monitoring/react_native/advanced_configuration
  tag: Documentation
  text: Configuration avancée de RUM pour React Native
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: Code source
  text: Le code source pour dd-sdk-reactnative
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Surveillance React Native
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser en temps réel les performances et l'activité de chaque utilisateur de votre application.

## Commencer à surveiller des applications React Native {#start-monitoring-react-native-applications}

Pour commencer à utiliser RUM pour React Native, créez une application et configurez le SDK React Native.

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=react_native">}}<u>Configuration</u> : Apprenez à configurer le SDK React Native, à suivre les événements en arrière-plan et à envoyer des données lorsque les appareils sont hors ligne.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/react_native/error_tracking/">}}<u>Crash Reporting</u> : Ajoutez la détection des ANR et le signalement des plantages, obtenez des traces de pile désobfusquées, puis testez votre implémentation.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native">}}<u>Configuration avancée</u> : Enrichissez les sessions utilisateur, gérez les événements et les données, suivez des attributs globaux personnalisés et des widgets, examinez les paramètres d'initialisation, modifiez ou supprimez des événements RUM, et plus encore.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=react_native">}}<u>Suivi de la latence de l'interface utilisateur</u> : Surveillez les temps d'affichage des vues et les indicateurs vitaux mobiles pour comprendre les performances de votre application du point de vue de l'utilisateur.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=react_native">}}<u>Signaux de frustration</u> : Identifiez les points de friction les plus importants pour les utilisateurs dans votre application React Native.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=react_native">}}<u>Suivi des vues Web</u> : Surveillez les vues Web et éliminez les angles morts dans vos applications mobiles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=react_native">}}
  <u>Bibliothèques intégrées</u> : Importez des bibliothèques intégrées pour vos applications React Native.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=react_native">}}
  <u>Dépannage</u> : Résolution des problèmes courants liés au SDK React Native.{{< /nextlink >}}
{{< /whatsnext >}}