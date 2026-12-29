---
aliases:
- /fr/cloud-siem/getting_started/
- /fr/security_monitoring/getting_started/
- /fr/security_platform/security_monitoring/
- /fr/security_platform/security_monitoring/getting_started
- /fr/security_platform/getting_started/
- /fr/security_platform/cloud_siem/getting_started/
- /fr/security/cloud_siem/getting_started/
- /fr/getting_started/cloud_siem
description: Apprenez à configurer Datadog Cloud SIEM pour la détection des menaces
  en temps réel. Configurez l'ingestion de logs, activez les règles de détection et
  explorez les signaux de sécurité pour une surveillance complète.
further_reading:
- link: https://learn.datadoghq.com/courses/intro-to-cloud-siem
  tag: Centre d'apprentissage
  text: Cours d'introduction à Cloud SIEM
- link: https://www.datadoghq.com/blog/automate-security-tasks-with-workflows-and-cloud-siem/
  tag: Blog
  text: Automatiser les tâches de sécurité courantes et anticiper les menaces avec
    les workflows Datadog et Cloud SIEM
- link: https://app.datadoghq.com/workflow/blueprints?selected_category=SECURITY
  tag: App
  text: Automatisez les réponses avec les modèles de sécurité Workflows
- link: /security/cloud_siem/guide/aws-config-guide-for-cloud-siem/
  tag: Documentation
  text: Guide de configuration d'AWS pour Cloud SIEM
- link: /security/cloud_siem/guide/google-cloud-config-guide-for-cloud-siem/
  tag: Documentation
  text: Guide de configuration de Google Cloud pour Cloud SIEM
- link: /security/cloud_siem/guide/azure-config-guide-for-cloud-siem/
  tag: Documentation
  text: Guide de configuration Azure pour Cloud SIEM
- link: /security/notifications/variables/
  tag: Documentation
  text: En savoir plus sur les variables de notification pour personnaliser vos notifications
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Participer à une session interactive pour améliorer votre sécurité et optimiser
    la détection des menaces
- link: https://securitylabs.datadoghq.com/
  tag: Security Labs
  text: Découvrez des articles sur la sécurité publiés par Security Labs de Datadog.
- link: https://www.datadoghq.com/blog/content-packs/
  tag: Blog
  text: Ingérez et surveillez facilement vos logs de sécurité avec les Content Packs
    de Cloud SIEM.
title: Débuter avec Cloud SIEM
---
## Présentation {#overview}

[Datadog Cloud SIEM][1] détecte les menaces en temps réel pesant sur votre application et votre infrastructure. Ces menaces peuvent inclure une attaque ciblée, une adresse IP répertoriée dans les renseignements sur les menaces communiquant avec vos systèmes, ou une configuration non sécurisée. Une fois ces menaces détectées, un signal est généré et une notification peut être envoyée à votre équipe.

Ce guide vous présente les bonnes pratiques pour bien démarrer avec Cloud SIEM.

## Phase 1 : Configuration {#phase-1-setup}

1. Configurez [l'ingestion de logs][2] pour collecter les logs de vos sources. Consultez les [Bonnes pratiques de Log Management][3].

    Vous pouvez utiliser des [pipelines d'intégration prêts à l'emploi][4] pour collecter des logs pour plus de {{< translate key="integration_count" >}} intégrations, ou [créer des pipelines de logs personnalisés][5] pour envoyer :

    - [Cloud Audit logs][6]
    - [Identity Provider logs][7]
    - SaaS and Workspace logs
    - Third-party security integrations (for example, Amazon GuardDuty)

2. Activez [Cloud SIEM][8].
3. Sélectionnez et configurez les [Content Packs][9], qui fournissent du contenu prêt à l'emploi pour les sources de logs de sécurité critiques.
4. Sélectionnez et configurez les [sources de logs supplémentaires][10] que vous souhaitez que Cloud SIEM analyse.
5. Cliquez sur {{< ui >}}Activate{{< /ui >}}. Un index de logs Cloud SIEM personnalisé (`cloud-siem-xxxx`) est créé.
6. Vérifiez que l'index `cloud-siem-xxxx` se trouve au-dessus de tout autre index de logs dont le filtre correspond à vos logs de sécurité. Si ce n'est pas le cas, ou si la page de configuration de Cloud SIEM affiche l'avertissement The Cloud SIEM index is not in the first position, [réorganisez l'index Cloud SIEM](#reorder-the-cloud-siem-index).

### Réorganiser l'index Cloud SIEM {#reorder-the-cloud-siem-index}

Datadog envoie chaque log ingéré au premier index possédant un [filtre][27] correspondant. Si un index situé au-dessus de `cloud-siem-xxxx` possède un filtre qui correspond à vos logs de sécurité, cet index reçoit ces logs à la place, et Cloud SIEM ne les analyse pas. Dans ce scénario, les Content Packs conservent le statut `Waiting for logs`. Cela peut se produire même lorsque la page de configuration n'affiche pas d'avertissement concernant la position de l'index.

Pour vous assurer que Cloud SIEM reçoit vos logs de sécurité, déplacez `cloud-siem-xxxx` en première position, ou au moins au-dessus de tout index dont le filtre couvre également vos sources de logs de sécurité.

<div class="alert alert-info">Si la page de configuration n'affiche pas l'avertissement, accédez à {{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > <a href="https://app.datadoghq.com/logs/pipelines/indexes">{{< ui >}}Indexes{{< /ui >}}</a>, cliquez sur l'icône {{< ui >}}Move to{{< /ui >}} pour l' <code>cloud-siem-xxxx</code> index, et passez à l'étape 3.</div>

1. Cliquez sur {{< ui >}}Reorder index in Logs Configuration{{< /ui >}}.

{{< img src="getting_started/cloud_siem/cloud-siem-setup-warning.png" alt="Une boîte d'avertissement jaune indiquant que la configuration de l'index nécessite une attention particulière" style="width:80%;">}}

2. Vérifiez que le titre de la fenêtre modale est Move cloud-siem-xxxx to... et que le texte `cloud-siem-xxxx` dans la colonne des index est violet clair.

{{< img src="getting_started/cloud_siem/move-index-modal.png" alt="La fenêtre modale Move cloud-siem-xxxx affichant la liste des index avec l'index cloud-siem-xxxx en dernière position" style="width:60%;">}}

3. Pour sélectionner le nouvel emplacement de votre index, cliquez sur la ligne supérieure de l'index où vous souhaitez que `cloud-siem-xxxx` soit placé. Par exemple, si vous souhaitez faire de l'index `cloud-siem-xxxx` le premier index, cliquez sur la ligne *au-dessus* de l'index actuel en première position. La nouvelle position est mise en surbrillance par une ligne bleue épaisse.

{{< img src="getting_started/cloud_siem/move-index-highlight.png" alt="La fenêtre modale Move cloud-siem-xxxx affichant une ligne bleue en haut du premier index" style="width:65%;">}}

4. Le texte confirme la position sélectionnée : Select the new placement of your index: Position 1. Cliquez sur {{< ui >}}Move{{< /ui >}}.

5. Examinez le texte d'avertissement. Si vous êtes satisfait de la modification, cliquez sur {{< ui >}}Reorder{{< /ui >}}.

6. Examinez l'ordre des index et confirmez que l'index `cloud-siem-xxxx` se trouve à l'emplacement souhaité. Si vous souhaitez déplacer l'index, cliquez sur l'icône {{< ui >}}Move to{{< /ui >}} et suivez les étapes 3 à 5.

7. Revenez à la [page de configuration de Cloud SIEM][11].

L'index Cloud SIEM devrait maintenant se trouver à la première position. Si la page de configuration affiche toujours un avertissement concernant la position de l'index, attendez quelques minutes et actualisez le navigateur.

Une fois l'index déplacé à la première position, examinez les paramètres et les statuts des [Content Packs][11] et des [autres sources de logs][11]. Pour chaque intégration affichant un avertissement ou une erreur, cliquez sur l'intégration et suivez les instructions pour la corriger.

## Phase 2 : Exploration des signaux {#phase-2-signal-exploration}

1. Examinez les [règles de détection prêtes à l'emploi][12] qui commencent immédiatement à détecter les menaces dans votre environnement. Les règles de détection s'appliquent à tous les logs traités afin de maximiser la couverture de détection. Consultez la documentation sur les [règles de détection][13] pour plus d'informations.

2. Explorez les [signaux de sécurité][14]. Lorsqu'une menace est détectée par une règle de détection, un signal de sécurité est généré. Consultez la documentation sur les [signaux de sécurité][15] pour plus d'informations.

    - [Configurez des règles de notification][16] pour vous alerter lorsque des signaux sont générés. Vous pouvez alerter via Slack, Jira, e-mail, des webhooks et d'autres intégrations. Consultez la documentation sur les [règles de notification][17] pour plus d'informations.
    - [Planifiez des rapports][18] sur les dashboards Cloud SIEM pour recevoir un résumé récurrent de vos menaces de sécurité les plus importantes. Pour remplacer le Weekly Security Digest obsolète, consultez [Migrer du Weekly Security Digest vers les rapports planifiés][28].

## Phase 3 : Enquête {#phase-3-investigation}

1. Explorez l'[Investigator][19] pour une remédiation plus rapide. Consultez la documentation sur l'[Investigator][20] pour plus d'informations.
2. Utilisez les [dashboards prêts à l'emploi][21] ou [créez vos propres dashboards][22] pour les enquêtes, la production de rapports et la surveillance.

## Phase 4 : Personnalisation {#phase-4-customization}

1. Configurez des [règles de suppression][23] pour réduire le bruit.
2. Créez des [règles de détection personnalisées][24]. Consultez les [meilleures pratiques pour la création de règles de détection][25].

## Désactiver Cloud SIEM {#disable-cloud-siem}

Contactez le [support][26] pour désactiver Cloud SIEM.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/cloud_siem/
[2]: https://app.datadoghq.com/security/configuration/siem/log-sources
[3]: /fr/logs/guide/best-practices-for-log-management/
[4]: /fr/integrations/
[5]: /fr/logs/log_configuration/pipelines/
[6]: https://www.datadoghq.com/blog/monitoring-cloudtrail-logs/
[7]: https://www.datadoghq.com/blog/how-to-monitor-authentication-logs/
[8]: https://app.datadoghq.com/security/siem/intro
[9]: https://app.datadoghq.com/security/siem/content-packs
[10]: https://app.datadoghq.com/security/configuration/siem/log-sources
[11]: https://app.datadoghq.com/security/configuration/siem/setup
[12]: /fr/security/default_rules/#cat-cloud-siem-log-detection
[13]: /fr/security/detection_rules/
[14]: https://app.datadoghq.com/security/siem/signals?query=%40workflow.rule.type%3A%28%22Log%20Detection%22%20OR%20%22Signal%20Correlation%22%29&column=time&order=desc&view=signal&viz=stream&start=1676321431953&end=1676407831953&paused=false
[15]: /fr/security/cloud_siem/triage_and_investigate/investigate_security_signals
[16]: https://app.datadoghq.com/security/configuration/notification-rules
[17]: /fr/security/notifications/rules/
[18]: /fr/dashboards/sharing/scheduled_reports/
[19]: https://app.datadoghq.com/security/siem/investigator/
[20]: /fr/security/cloud_siem/triage_and_investigate/investigator
[21]: https://app.datadoghq.com/dashboard/lists/preset/100
[22]: /fr/dashboards/#overview
[23]: /fr/security/suppressions/
[24]: /fr/security/cloud_siem/detect_and_monitor/custom_detection_rules/
[25]: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
[26]: /fr/help/
[27]: /fr/logs/log_configuration/indexes/#indexes-filters
[28]: /fr/security/guide/weekly_digest_to_scheduled_reports/