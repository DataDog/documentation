---
description: 'Configurez le Real User Monitoring : créez une application, installez
  le SDK Datadog et activez le module RUM.'
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/
  tag: Documentation
  text: Configuration avancée
- link: /real_user_monitoring/guide/
  tag: Documentation
  text: Guides RUM
- link: https://www.datadoghq.com/blog/static-web-application-monitoring-best-practices/
  tag: Blog
  text: Meilleures pratiques pour la surveillance des applications Web statiques
- link: https://www.datadoghq.com/blog/progressive-web-application-monitoring/
  tag: Blog
  text: Meilleures pratiques pour la surveillance des applications web progressives
title: Configurer RUM
---
{{< learning-center-callout header="Essayez « Intro to Real User Monitoring (RUM) » dans le Learning Center" btn_title="Inscrivez-vous maintenant" btn_url="https://learn.datadoghq.com/courses/intro-to-rum" hide_image="false" >}}
  Apprenez les principes fondamentaux du Real User Monitoring, notamment comment instrumenter votre application et utiliser les données RUM pour améliorer l'expérience utilisateur.
{{< /learning-center-callout >}}

## Présentation {#overview}

Le Real User Monitoring (RUM) collecte des données sur l'expérience des utilisateurs réels avec vos applications web et mobiles. Configurez RUM en trois étapes : créez une application, installez et initialisez le SDK Datadog, et activez le module RUM pour commencer à collecter des données.

## Étapes de configuration {#setup-steps}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/setup/create_application/" >}}
    <h3>1. Create a RUM Application</h3>
    Create a RUM application in Datadog to generate the application ID and client token your SDK uses to send data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/install/" >}}
    <h3>2. Install and Initialize the Datadog SDK</h3>
    Add the Datadog SDK to your application and initialize it.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/enable_rum/" >}}
    <h3>3. Enable the Datadog RUM Module</h3>
    Enable the RUM module to start collecting sessions, errors, and performance data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Installez le SDK pour votre plateforme {#install-the-sdk-for-your-platform}

Une fois que vous avez [créé une application RUM](/real_user_monitoring/setup/create_application/), sélectionnez votre plateforme pour accéder à ses instructions d'installation :

{{< card-grid card_width="210" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=browser" src="integrations_logos/javascript_large.svg" alt="Browser" title="Browser" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=android" src="integrations_logos/android_large.svg" alt="Android" title="Écosystème Android" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=ios" src="integrations_logos/ios_large.svg" alt="Apple" title="Écosystème Apple" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=flutter" src="integrations_logos/flutter_large.svg" alt="Flutter" title="Flutter" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=react_native" src="integrations_logos/react-native_large.svg" alt="React Native" title="React Native" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" title="Kotlin Multiplatform" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=cpp" src="integrations_logos/cpp_large.svg" alt="C++" title="C++" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=electron" src="integrations_logos/rum-electron_large.svg" alt="Electron" title="Electron" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=roku" src="integrations_logos/roku_large.svg" alt="Roku" title="Roku" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" title="Unity" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" title=".NET MAUI" >}}
{{< /card-grid >}}

## Fonctionnalités et prise en charge des plateformes {#capabilities-and-platform-support}

Le SDK Android prend en charge l'écosystème Android, notamment Android TV, Android Automotive OS et Amazon Fire OS. Le SDK iOS prend en charge l'écosystème Apple, notamment iOS, iPadOS, tvOS, watchOS et visionOS.

**Remarque** : le SDK Flutter de Datadog n'est pas pris en charge pour macOS, Windows ou Linux.

Le tableau suivant répertorie les fonctionnalités RUM qui sont prises en charge sur chaque plateforme :

| Fonctionnalité | Navigateur | Écosystème Android | Écosystème Apple | Flutter | React Native | Kotlin Multiplatform | C++ | Electron | Roku | Unity | .NET MAUI | Remarques |
|---------|---------|-------------------|-----------------|---------|--------------|----------------------|-----|----------|------|-------|-----------|-------|
| Envoyer les logs à Datadog | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Traçage distribué des requêtes réseau | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Roku** ne peut suivre que certains types de requêtes HTTP.<br> - **Unity** utilise un wrapper autour de `UnityWebRequest` pour effectuer le suivi des requêtes. |
| Suivi des vues et des actions | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - Toutes les actions suivies dans **Flutter Web** sont enregistrées en tant que `custom`.<br> - **C++**, **Roku** et **Unity** prennent uniquement en charge le suivi manuel des actions.<br> - **C++** et **Roku** prennent uniquement en charge le suivi manuel des vues. |
| Suivi des indicateurs de fonctionnalité et des versions | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  | {{< X >}} |  |  |
| Suivi des erreurs et mappage des sources | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Suivi des plantages, symbolisation et désobfuscation | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Arrêt des sessions (surveillance en mode kiosque) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| Suivi des événements dans les web views |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  |  |  | - **Écosystème Apple** : non disponible sur tvOS ou watchOS.<br> - **Navigateur** : installez le SDK Browser sur les pages web que votre application mobile affiche dans des web views. |
| Surveillance des indicateurs vitaux spécifiques à la plateforme | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| Suivi du contexte global et des attributs dans les logs | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} | **Electron** associe les attributs de l'utilisateur et du compte aux logs du processus de rendu. Le contexte global défini dans le processus principal s'applique uniquement aux événements RUM. Pour ajouter un contexte global aux logs, définissez-le avec le SDK Browser Logs dans chaque processus de rendu. |
| Traçage côté client |  | {{< X >}} | {{< X >}} |  |  |  |  |  |  |  |  |  |
| Session Replay | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | - **Écosystème Apple** : iOS uniquement.<br> - **Flutter** Session Replay est en Preview. |
| Signaux de frustration | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | Prise en charge partielle uniquement pour les applications **mobiles**. |
| Surveillance WebSocket | {{< X >}} |  |  |  |  |  |  |  |  |  |  | **Browser** : la surveillance WebSocket est en Preview. Voir [Suivi des connexions WebSocket][5]. |

## Endpoints pris en charge pour les domaines SDK {#supported-endpoints-for-sdk-domains}

Tout le trafic des SDK Datadog est transmis via SSL (par défaut, sur le port 443) aux domaines suivants :

| Site | URL du site                                      |
|------|-----------------------------------------------|
| US1  | `https://browser-intake-datadoghq.com`        |
| US3  | `https://browser-intake-us3-datadoghq.com`    |
| US5  | `https://browser-intake-us5-datadoghq.com`    |
| EU1  | `https://browser-intake-datadoghq.eu`         |
| US1-FED  | `https://browser-intake-ddog-gov.com`     |
| US2-FED  | `https://browser-intake-us2-ddog-gov.com` |
| AP1  | `https://browser-intake-ap1-datadoghq.com`    |
| AP2  | `https://browser-intake-ap2-datadoghq.com`    |
| UK1  | `https://browser-intake-uk1-datadoghq.com`    |

### Points de terminaison supplémentaires pour Remote Configuration {#additional-endpoints-for-remote-configuration}

Lorsque [Remote Configuration][4] est activée, les SDK Browser et mobiles récupèrent leur configuration à partir d'un sous-domaine `sdk-configuration.` de l'origine d'ingestion standard :

| Site | URL de Remote Configuration |
|------|--------------------------|
| US1  | `https://sdk-configuration.browser-intake-datadoghq.com` |
| US3  | `https://sdk-configuration.browser-intake-us3-datadoghq.com` |
| US5  | `https://sdk-configuration.browser-intake-us5-datadoghq.com` |
| EU1  | `https://sdk-configuration.browser-intake-datadoghq.eu` |
| US1-FED | `https://sdk-configuration.browser-intake-ddog-gov.com` |
| US2-FED | `https://sdk-configuration.browser-intake-us2-ddog-gov.com` |
| AP1  | `https://sdk-configuration.browser-intake-ap1-datadoghq.com` |
| AP2  | `https://sdk-configuration.browser-intake-ap2-datadoghq.com` |
| UK1  | `https://sdk-configuration.browser-intake-uk1-datadoghq.com` |

Si vous utilisez un [proxy][2] ou avez une [Content Security Policy (CSP)][3], autorisez également ces domaines `sdk-configuration.`. Sur iOS et Android, la configuration du proxy du SDK s'applique également aux requêtes de Remote Configuration. Avec Browser, le paramètre d'initialisation `proxy` ne s'applique pas aux requêtes de Remote Configuration ; le navigateur doit donc pouvoir atteindre directement le domaine `sdk-configuration.`.

### Endpoints supplémentaires pour le profilage de navigateur {#additional-endpoints-for-browser-profiling}

Lorsque le [Browser Profiling][1] est activé, le SDK contacte également une API de quota pour déterminer si le profilage est autorisé pour la session en cours. Ceci utilise un `quota.` sous-domaine de l'origine d'ingestion standard :

| Site | Quota API URL |
|------|-----------------------------------------------------------|
| US1  | `https://quota.browser-intake-datadoghq.com`             |
| US3  | `https://quota.browser-intake-us3-datadoghq.com`         |
| US5  | `https://quota.browser-intake-us5-datadoghq.com`         |
| EU1  | `https://quota.browser-intake-datadoghq.eu`              |
| US1-FED  | `https://quota.browser-intake-ddog-gov.com`          |
| US2-FED  | `https://quota.browser-intake-us2-ddog-gov.com`      |
| AP1  | `https://quota.browser-intake-ap1-datadoghq.com`         |
| AP2  | `https://quota.browser-intake-ap2-datadoghq.com`         |
| UK1  | `https://quota.browser-intake-uk1-datadoghq.com`         |

Si vous utilisez un [proxy][2] ou avez une [Content Security Policy (CSP)][3], autorisez également ces domaines `quota.`. Consultez la page [Configuration de Browser Profiling][1] pour plus de détails.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[2]: /fr/real_user_monitoring/guide/proxy-rum-data
[3]: /fr/integrations/content_security_policy_logs
[4]: /fr/real_user_monitoring/remote_configuration/
[5]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-websocket-connections