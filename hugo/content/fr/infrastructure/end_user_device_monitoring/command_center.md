---
description: Examinez les problèmes détectés par Datadog sur l'ensemble du parc d'appareils
  des employés et transmettez-les à votre équipe sous forme d'éléments de travail.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentation
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: Documentation
  text: Configurez End User Device Monitoring
- link: /bits_ai/bits_investigation/
  tag: Documentation
  text: Bits Investigation
- link: https://www.datadoghq.com/blog/end-user-device-monitoring/
  tag: Blog
  text: Surveillez et dépannez les appareils des employés avec Datadog End User Device
    Monitoring
title: Command Center
---
{{< callout url="https://www.datadoghq.com/product-preview/end-user-device-monitoring/" btn_hidden="false" >}}
Command Center est en version Preview. Pour vous inscrire, cliquez sur <b>Request Access</b>.
{{< /callout >}}

## Présentation {#overview}

Lorsqu'un problème d'endpoint touche plusieurs appareils, il peut être dû au matériel, à une mise à jour logicielle, aux conditions réseau ou à un fournisseur SaaS. Trouver la source nécessite souvent de corréler les métriques des appareils, les logs des applications et les données réseau provenant de plusieurs outils.

Command Center est une fonctionnalité d'End User Device Monitoring destinée aux équipes informatiques qui gèrent les appareils des employés et surveillent le bon fonctionnement des endpoints. Il fait ressortir les problèmes actifs à l'échelle du parc afin que vous sachiez où concentrer vos efforts, au lieu d'apprendre l'existence d'un problème généralisé via une série de tickets de support distincts. Command Center détecte des problèmes tels que :

- **Performances réseau et SaaS** : ralentissements causés par un réseau domestique, une infrastructure d'entreprise, un FAI, un endpoint VPN ou un fournisseur SaaS.
- **Santé des appareils et des applications** : régressions après une mise à jour logicielle, plantages répétés dus à une version défectueuse ou problèmes de performance liés à des changements de configuration.

Command Center évalue votre parc complet d'appareils en continu, et Datadog ajoute de nouveaux types de problèmes au fil du temps. Il s'appuie sur [Bits Investigation][2]. Lorsqu'un moniteur détecte une anomalie, Bits Investigation exécute les étapes de diagnostic que vous effectueriez et corrèle les signaux entre les performances des appareils, les conditions réseau et le comportement des applications. Datadog ne crée un problème qu'à partir d'une enquête concluante. Si un problème similaire est déjà ouvert, Datadog le met à jour au lieu d'en créer un doublon.

Command Center est basé sur [Work Management][1] et utilise un type de projet dédié **End User Devices**. Chaque problème est un élément de travail, ce qui vous permet d'examiner la cause première, d'attribuer un responsable, de définir une priorité et de suivre le problème de sa détection à sa résolution. Chaque élément de travail comprend :

- Un titre et une description qui résument le problème, y compris son périmètre et les appareils qu'il affecte
- Une investigation de Bits Investigation comprenant une analyse de la cause racine et un historique des investigations montrant les vérifications effectuées et la manière dont Bits Investigation est parvenu à sa conclusion
- Prochaines étapes recommandées, telles que l'ouverture d'un incident, le déclenchement d'un workflow ou la notification de votre équipe

## Prérequis {#prerequisites}

- [Configurez End User Device Monitoring][5] afin que le Datadog Agent transmette les données des appareils de vos employés.
- Votre rôle nécessite les autorisations **Lecture des appareils des utilisateurs finaux** (`end_user_devices_read`), **Lecture des éléments de travail** (`cases_read`) et **Écriture des éléments de travail** (`cases_write`). Pour plus de détails, consultez [Autorisations][6].

## Démarrez {#get-started}

1. Demandez l'accès à la préversion.
2. Une fois votre demande acceptée, suivez les étapes de [Utiliser Command Center](#use-command-center) pour configurer les notifications et examiner les problèmes.

## Utiliser Command Center {#use-command-center}

### Ouvrir Command Center {#open-command-center}

Dans Datadog, accédez à [End User Devices summary][7] pour ouvrir Command Center.

### Configurer les notifications {#set-up-notifications}

Créez une règle de notification afin que votre équipe soit alertée chaque fois que Datadog identifie un problème à l'échelle du parc.

1. Dans Datadog, accédez à **Work Management** et sélectionnez le projet **End User Devices**.
2. Accédez à **Settings**.
3. Cliquez sur **Notifications**, puis cliquez sur **Create notification rule**.
4. Sous **When there are any of the following updates**, sélectionnez **On work item created**.
5. Sélectionnez la plateforme de notification que vous souhaitez utiliser.
6. Enregistrez la règle.

Une fois la règle enregistrée, votre équipe reçoit une notification chaque fois que Datadog crée un élément de travail pour un nouveau problème.

### Examiner et gérer les problèmes {#review-and-manage-issues}

Chaque nouvel élément de travail dans le projet End User Devices représente un problème détecté par Datadog. Pour chaque élément de travail, vous pouvez :

- Examiner le titre, la description et l'investigation Bits Investigation, qui comprend une analyse de la cause racine.
- Fournir des commentaires sur l'investigation.
- Assigner l'élément de travail à un responsable.
- Modifier la priorité et le statut.

## Synchroniser les éléments de travail avec Jira ou ServiceNow {#sync-work-items-with-jira-or-servicenow}

Si vous le souhaitez, synchronisez vos éléments de travail avec Jira ou ServiceNow. Suivez les étapes pour votre outil :

- [Jira][3]
- [ServiceNow][4]

## Dépannage {#troubleshooting}

### Un problème apparaît plus d'une fois {#an-issue-appears-more-than-once}

Si Datadog trouve un problème ouvert similaire, il met à jour ce problème au lieu d'en créer un nouveau. Si vous voyez des problèmes qui se ressemblent, Datadog pourrait avoir identifié une cause racine différente pour chacun. Comparez l'analyse de la cause racine dans Bits Investigation pour chaque élément de travail.

### Un problème sur vos appareils n'est pas détecté {#an-issue-on-your-devices-isnt-detected}

Command Center détecte un ensemble de types de problèmes, et Datadog continue d'en ajouter. Si un problème affectant vos appareils n'apparaît pas parmi les problèmes détectés, Command Center ne détecte peut-être pas ce type de problème. Utilisez les autres données d'End User Device Monitoring, telles que les métriques, les logs et les événements des appareils, pour l'étudier.

### Vous ne pouvez pas voir Command Center ou le projet End User Devices {#you-cant-see-command-center-or-the-end-user-devices-project}

Assurez-vous que votre rôle dispose des autorisations **End User Devices Read**, **Work Items Read** et **Work Items Write**. Pour plus de détails, consultez [Autorisations][6]. Si vous disposez des autorisations appropriées et que vous ne parvenez toujours pas à voir Command Center, confirmez que votre organisation a accès à la version préliminaire.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/work_management/
[2]: /fr/bits_ai/bits_investigation/
[3]: /fr/incident_response/work_management/notifications_integrations/#jira
[4]: /fr/incident_response/work_management/notifications_integrations/#servicenow
[5]: /fr/infrastructure/end_user_device_monitoring/setup/
[6]: /fr/infrastructure/end_user_device_monitoring/setup/#permissions
[7]: https://app.datadoghq.com/end-user-devices/summary