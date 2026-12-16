---
description: Configurez End User Device Monitoring pour collecter des données de performance
  et de connectivité à partir des ordinateurs de bureau et portables des employés.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentation
  text: End User Device Monitoring
title: Configurez End User Device Monitoring
---
Configurez Datadog Agent sur les ordinateurs de bureau et portables des employés pour collecter des [données End User Device Monitoring][11].

## Plateformes prises en charge {#supported-platforms}

- Windows 10 et versions ultérieures
- macOS 11 et versions ultérieures

## Autorisations {#permissions}

Les autorisations suivantes contrôlent l'accès à End User Device Monitoring :

| Nom | Description | Rôle par défaut |
| --- | --- | --- |
| End User Devices Read (`end_user_devices_read`) | Consulter End User Device Monitoring, y compris le centre de commande, le résumé et l'explorateur d'appareils. | Datadog Standard Role |
| End User Devices Config Read (`end_user_devices_config_read`) | Consulter les paramètres d'organisation d'End User Device Monitoring. | Datadog Admin Role |
| End User Devices Config Write (`end_user_devices_config_write`) | Modifier les paramètres d'organisation d'End User Device Monitoring. | Datadog Admin Role |

Le Datadog Standard Role inclut End User Devices Read. Le Datadog Admin Role inclut les trois autorisations. Si votre organisation utilise des [rôles personnalisés][23], un administrateur disposant de l'autorisation User Access Manage doit ajouter ces autorisations aux rôles qui doivent utiliser End User Device Monitoring. Pour en savoir plus, consultez [Autorisations de rôle Datadog][24].

End User Device Monitoring utilise également des autorisations provenant d'autres produits Datadog pour assurer le fonctionnement de l'ensemble du produit.

Command Center nécessite **Work Items Read** (`cases_read`) et **Work Items Write** (`cases_write`).

Le mappage d'identité nécessite **Reference Tables Read** (`reference_tables_read`) ou **Reference Tables Write** (`reference_tables_write`), selon l'action. Les restrictions d'accès au tableau de référence configuré s'appliquent également.

Les autorisations suivantes s'appliquent à la fonctionnalité correspondante, et non à l'accès de base à End User Device Monitoring :

- Les données Network Path nécessitent **Network Path Data Read** (`network_path_config_read`).
- Les informations sur les appareils réseau et les points d'accès nécessitent **NDM Read** (`ndm_devices_read`).
- Les données de connexion réseau nécessitent **Network Connections Read** (`network_connections_read`) lorsque l'application des autorisations de connexion réseau est activée pour l'organisation.

## Configurez Datadog Agent {#set-up-the-datadog-agent}

Suivez les instructions de configuration pour votre plateforme :
- [macOS][14]
- [Windows][15]

## Étapes suivantes {#next-steps}

Pour collecter des données supplémentaires à partir des périphériques surveillés, activez une ou plusieurs des fonctionnalités ou intégrations suivantes :

- [Live Processes][5]
- [Logs][6]
- [Network Path][7] sur [macOS][21] ou [Windows][22]
- [WiFi/WLAN integration][8]
- [Windows Crash Detection integration][9]
- [Windows Event Log][13]

## Mise en route {#getting-started}
Une fois que les périphériques commencent à apparaître, commencez à explorer les périphériques des utilisateurs finaux en :
1. **Mappez les périphériques aux utilisateurs finaux à l'aide d'une Reference Table.** Sur la page Paramètres, cliquez sur Modifier pour téléverser un mapping entre les identifiants de périphérique, tels que le nom du host, et les attributs utilisateur tels que le nom, l'e-mail et l'équipe.
2. **Interrogez Bits sur l'état et les tendances des périphériques.** Ouvrez [Bits Chat][16] et posez des questions sur le parc en langage naturel. Par exemple, demandez quels périphériques utilisent le plus de CPU, quels ordinateurs portables ont une faible capacité de batterie, ou quels utilisateurs ont perdu la connectivité.
3. **Interrogation des données de périphérique avec le Datadog MCP Server.** Connectez un client IA, tel que Cursor ou Claude, au [Datadog MCP Server][17] pour récupérer les métriques, les logs et la télémétrie associée des périphériques via ce client. Consultez [Set up the Datadog MCP Server][18] pour commencer.
4. **Examinez l'état de la batterie.** Créez un dashboard avec les [métriques de batterie][20] telles que la capacité maximale, le nombre de cycles et l'état de charge pour identifier les ordinateurs portables à remplacer :
5. **Suivez la latence vers les destinations.** Configurez [Network Path][7] sur les appareils [macOS][21] ou [Windows][22] surveillés pour mesurer la latence d'un appareil vers une destination, telle qu'une application SaaS, et trouver le saut où le délai est introduit. Les tests dynamiques de base sélectionnent jusqu'à 20 destinations par heure à partir du trafic observé (Agent v7.85 ou version ultérieure requis). Lisez [Trace network paths from user devices to SaaS applications][19] pour des exemples.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /fr/infrastructure/process/
[6]: /fr/logs/
[7]: /fr/network_monitoring/network_path/setup/
[8]: /fr/integrations/wlan/
[9]: /fr/integrations/wincrashdetect/
[11]: /fr/infrastructure/end_user_device_monitoring/
[13]: /fr/integrations/event-viewer/?tab=logs
[14]: /fr/infrastructure/end_user_device_monitoring/setup/macos/
[15]: /fr/infrastructure/end_user_device_monitoring/setup/windows/
[16]: /fr/bits_ai/bits_chat/
[17]: /fr/mcp_server/
[18]: /fr/mcp_server/setup/
[19]: /fr/infrastructure/end_user_device_monitoring/#trace-network-paths-from-user-devices-to-saas-applications
[20]: /fr/integrations/battery/#data-collected
[23]: /fr/account_management/rbac/permissions/#custom-roles
[24]: /fr/account_management/rbac/permissions/#end-user-device-monitoring
[21]: /fr/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path
[22]: /fr/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path