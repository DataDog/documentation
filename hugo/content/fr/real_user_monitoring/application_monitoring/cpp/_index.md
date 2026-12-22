---
cascade:
  site_support_id: rum_cpp
description: Collectez des données RUM et Error Tracking à partir de vos applications
  C et C++.
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration
  tag: Documentation
  text: Configuration avancée de RUM C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Code source
  text: Code source de dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Surveillance C / C++
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser les performances en temps réel et l'activité des utilisateurs individuels de votre application.

## Commencer à surveiller les applications C / C++ {#start-monitoring-c-c-applications}

Pour commencer avec RUM pour C / C++, créez une application et configurez le SDK C++.

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=cpp">}}<u>Configuration</u> : apprenez à configurer le SDK C++ et à envoyer des données à Datadog.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/error_tracking">}}<u>Rapports de plantage</u> : ajoutez des rapports de plantage et obtenez des traces de pile désobfusquées.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp">}}<u>Configuration avancée</u> : configurez le consentement au suivi, les attributs personnalisés, l'échantillonnage et le stockage des événements.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=cpp">}}<u>Données collectées</u> : examinez les données collectées par le SDK RUM C++.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration">}}<u>Configuration avancée de la compilation</u> : compilez le SDK pour les projets non-CMake et configurez les options de compilation.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=cpp">}}<u>Dépannage</u> : problèmes courants de compilation, de liaison et d'exécution.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/supported_versions">}}<u>Versions prises en charge</u> : compilateurs, systèmes d'exploitation et architectures pris en charge.{{< /nextlink >}}
{{< /whatsnext >}}