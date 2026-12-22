---
description: Collectez des données RUM et Error Tracking depuis vos applications Electron.
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron
  tag: Documentation
  text: Configuration avancée de RUM pour Electron
- link: https://github.com/DataDog/electron-sdk
  tag: Code source
  text: Code source pour electron-sdk
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Surveillance Electron
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) vous permet de visualiser et d'analyser les performances en temps réel et les parcours des utilisateurs de votre application.

RUM pour Electron surveille les deux couches de votre application :

- Le SDK Electron surveille le processus principal. Il utilise le traceur Datadog Node.js, `dd-trace-js`, pour collecter les traces.
- Le SDK Browser surveille les processus de rendu.

## Démarrez {#get-started}

Pour commencer avec RUM pour Electron, créez une application et configurez le SDK Electron.

{{< whatsnext desc="Cette section comprend les sujets suivants :">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=electron">}}<u>Configuration</u> : Apprenez à configurer le SDK Electron et à envoyer des données à Datadog.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/electron/error_tracking">}}<u>Error Tracking</u> : Suivez les erreurs et les plantages du processus principal et obtenez des traces de pile désobfusquées.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron">}}<u>Configuration avancée</u> : Configurez les paramètres d'initialisation et les hôtes de rendu autorisés.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=electron">}}<u>Données collectées</u> : Examinez les données collectées par le SDK RUM Electron.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=electron">}}<u>Dépannage</u> : Résolvez les problèmes courants de configuration et d'exécution.{{< /nextlink >}}
{{< /whatsnext >}}