---
algolia:
  tags:
  - rum logs
aliases:
- /fr/real_user_monitoring/correlate_with_other_telemetry/logs/
description: Corrélez les événements RUM avec les logs pour obtenir une visibilité
  complète sur les problèmes frontend et backend dans toute votre pile applicative.
further_reading:
- link: https://www.datadoghq.com/blog/real-user-monitoring-with-datadog/
  tag: Blog
  text: Real User Monitoring
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Guide
  text: Diagnostics simplifiés grâce à la mise en corrélation entre produits
title: Corréler le RUM et les logs frontend
---
## Présentation {#overview}

L'intégration de RUM avec Logs vous permet d'avoir une visibilité complète sur l'état de votre application.

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="Logs de navigateur dans une action RUM" style="width:100%;" >}}

Utilisez les données frontend issues de RUM, ainsi que les informations backend, d'infrastructure et de logs pour identifier les problèmes n'importe où dans votre pile et comprendre ce que vivent vos utilisateurs.

Pour commencer à envoyer des événements RUM à Datadog, consultez [Configurer RUM][1].

## Comment le RUM est-il corrélé avec Logs ? {#how-is-rum-correlated-with-logs}

Les logs et les événements RUM sont automatiquement corrélés. Les [attributs partagés][2] tels que `session_id` et `view.id` permettent de lier les logs et les événements RUM, même lorsque vous les échantillonnez ou les filtrez différemment.

Pour plus d'informations, consultez [Facturation RUM et Session Replay][3]. 
Pour les **Browser Logs**, [faites correspondre la configuration du SDK RUM Browser et du SDK Logs][4] pour les corréler.

## Instructions de configuration {#setup-instructions}

Pour accéder aux pages de configuration de Logs, suivez les liens ci-dessous en fonction de votre plateforme :

{{< card-grid card_width="200" >}}
  {{< image-card href="/logs/log_collection/javascript" src="integrations_logos/javascript_large.svg" alt="browser" >}}
  {{< image-card href="/logs/log_collection/android" src="integrations_logos/android_large.svg" alt="android" >}}
  {{< image-card href="/logs/log_collection/ios" src="integrations_logos/ios_large.svg" alt="ios" >}}
  {{< image-card href="/logs/log_collection/flutter/" src="integrations_logos/flutter_large.svg" alt="flutter" >}}
  {{< image-card href="/logs/log_collection/reactnative" src="integrations_logos/react-native_large.svg" alt="react native" >}}
  {{< image-card href="/logs/log_collection/kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" >}}
  {{< image-card href="/logs/log_collection/cpp" src="integrations_logos/cpp_large.svg" alt="C++" >}}
  {{< image-card href="/logs/log_collection/roku" src="integrations_logos/roku_large.svg" alt="Roku" >}}
  {{< image-card href="/logs/log_collection/unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
  {{< image-card href="/logs/log_collection/maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" >}}
{{< /card-grid >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/
[2]: /fr/logs/guide/ease-troubleshooting-with-cross-product-correlation/#correlate-frontend-products
[3]: /fr/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[4]: /fr/logs/log_collection/javascript/#initialization-parameters