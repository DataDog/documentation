---
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/detection-as-code-cloud-siem/
  tag: Blog
  text: Créez, testez et mettez à l'échelle les détections en tant que code avec Datadog
    Cloud SIEM
- link: https://www.datadoghq.com/blog/cloud-siem-mitre-attack-map/
  tag: Blog
  text: Identifiez les lacunes pour renforcer la couverture de détection avec la carte
    MITRE ATT&CK de Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/
  tag: Blog
  text: Mettre en place une couverture de sécurité suffisante pour votre environnement
    dans le cloud
- link: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
  tag: Blog
  text: Bonnes pratiques pour la création de règles de détection personnalisées avec
    Datadog Cloud SIEM
- link: https://learn.datadoghq.com/courses/cloud-siem-detect-investigate-threats
  tag: Centre d'apprentissage
  text: Détectez et enquêtez sur les menaces avec Cloud SIEM
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: Centre d'apprentissage
  text: Écrivez des règles de détection Cloud SIEM personnalisées
title: Détectez et surveillez
---
## Présentation {#overview}

Surveillez votre télémétrie Datadog et utilisez des [règles de détection prêtes à l'emploi](#out-of-the-box-detection-rules) ou [créez des règles personnalisées](#custom-detection-rules) pour détecter les menaces. Lorsqu'une menace est détectée, un signal de sécurité est généré. De plus, vous pouvez ajouter des [suppressions](#suppressions) pour affiner les règles de détection afin qu'un signal ne soit pas généré dans des conditions spécifiques. Cela peut améliorer la précision et la pertinence des signaux de sécurité générés.

{{< img src="security/security_monitoring/detection_rules/detection_rule_side_panel.png" alt="Le panneau latéral d'une règle de détection affichant les conditions qui déclenchent un signal" style="width:100%;" >}}

## Règles de détection {#detection-rules}

### Règles de détection prêtes à l'emploi {#out-of-the-box-detection-rules}

Cloud SIEM vous fournit une liste étendue de [règles de détection prêtes à l'emploi][1]. Une fois que vous avez activé et configuré les packs de contenu Cloud SIEM, les règles de détection prêtes à l'emploi commencent automatiquement à analyser vos logs, vos événements Audit Trail et vos événements provenant d'Event Management.

Vous pouvez modifier les règles de détection prêtes à l'emploi et effectuer les actions suivantes :

- Modifier le nom de la règle.
- Étendre la requête. La requête d'origine ne peut pas être modifiée, mais vous pouvez y ajouter une requête personnalisée.
- Modifier le paramètre de gravité dans la section {{< ui >}}Set conditions{{< /ui >}}.
- Modifier le playbook.

#### Évaluer l'intégrité des règles {#assess-rule-health}

{{< callout url="#" btn_hidden="true" header="Preview">}}
Les informations sur l'intégrité des règles sont disponibles en Preview.
{{< /callout >}}

Les règles peuvent devenir moins efficaces à mesure que vos besoins métier évoluent au fil du temps. La surveillance des règles pour détecter les dérives de leur logique est intrinsèquement difficile : si une règle génère peu de signaux, cela peut être voulu, ou bien elle peut ne pas détecter des problèmes qu'elle est censée repérer.

Dans l'[explorateur de règles de détection][8], vous pouvez utiliser la facette **Health Status** ou rechercher `healthStatus:needs_attention` pour filtrer les règles pour lesquelles Cloud SIEM a détecté des problèmes potentiels.

Dans l'explorateur de règles de détection et le panneau latéral qui apparaît lorsque vous cliquez sur une règle prête à l'emploi dans cet explorateur, vous pouvez afficher des informations sur l'intégrité de la règle :
- {{< ui >}}Health Insights{{< /ui >}} : Fournit des informations sur la présence correcte, dans les logs ingérés par Cloud SIEM, des champs utilisés dans une règle. Datadog classe les règles prises en charge comme {{< ui >}}Monitoring{{< /ui >}} ou {{< ui >}}Needs attention{{< /ui >}}.
- {{< ui >}}Signal activity{{< /ui >}} : Un graphique du nombre de signaux que la règle a créés au cours des 30 derniers jours.

Dans le panneau latéral de la règle, vous pouvez afficher plus d'informations sur les champs individuels référencés dans la règle. Pour chaque périmètre (le `source` ou `service` de la requête), vous pouvez voir :
- {{< ui >}}Field{{< /ui >}} : Le champ que Datadog a évalué.
- {{< ui >}}Presence rate{{< /ui >}} : Le pourcentage de logs ingérés dans ce périmètre au cours des dernières 24 heures qui contiennent ce champ.
- {{< ui >}}Log count change{{< /ui >}} : Le nombre de fois que le champ est apparu dans les logs au cours des dernières 24 heures, comparé au nombre moyen de fois au cours des 29 derniers jours. Indique si la présence de ce champ augmente, diminue ou reste identique.
- {{< ui >}}Status{{< /ui >}} : Indique l'évaluation du champ par Datadog. Les valeurs incluent :
  - {{< ui >}}Monitoring{{< /ui >}} : Datadog collecte toujours des informations sur le champ et n'a identifié aucun problème nécessitant une action.
  - {{< ui >}}All zero{{< /ui >}} : Au cours des 30 derniers jours, toutes les valeurs ont été égales à zéro. Cela pourrait indiquer que la détection n'a jamais été active, ou qu'elle est devenue inactive après la création de la règle.
  - {{< ui >}}Trailing silence{{< /ui >}} : Le champ apparaissait plus fréquemment au début de la période d'observation de 30 jours, mais est apparu beaucoup moins souvent au cours des 15 derniers jours ouvrés consécutifs.
  - {{< ui >}}Drifting{{< /ui >}} : Pendant trois jours consécutifs, le nombre d'apparitions du champ dans les logs était inférieur à 5 % de son nombre médian d'apparitions au cours des 27 jours précédents. Cela indique qu'il y avait des données pour le champ, mais qu'il a depuis subi une forte baisse.

Si le statut d'un champ est {{< ui >}}Trailing silence{{< /ui >}} ou {{< ui >}}Drifting{{< /ui >}}, sous {{< ui >}}Health Insights{{< /ui >}}, Datadog marque la règle comme {{< ui >}}Needs attention{{< /ui >}} afin que vous puissiez déterminer si des valeurs manquantes ou anormales indiquent un problème.

<div class="alert alert-info">Le service qui analyse le statut des champs s'exécute une fois par jour. Si vous modifiez une règle, le statut mis à jour apparaît après la nouvelle exécution du service.</div>

##### Examiner les alertes sur l'intégrité des règles {#investigate-rule-health-alerts}

Dans le panneau latéral de l'[explorateur de règles de détection][8], vous pouvez cliquer sur {{< ui >}}View{{< /ui >}} à côté d'un périmètre ou d'un champ spécifique pour voir ses apparitions dans le Logs Explorer. Grâce à ces informations, vous pouvez déterminer si le périmètre ou le champ a changé, ou si le problème pourrait avoir une autre cause, comme un problème avec vos pipelines.

##### Mettre en sourdine ou réactiver les alertes sur l'intégrité des règles {#mute-or-unmute-rule-health-alerts}

Pour mettre en sourdine les alertes associées à une règle :
1. Dans la section {{< ui >}}Health Insights{{< /ui >}} du panneau latéral de la règle, cliquez sur {{< ui >}}Mute Alerts{{< /ui >}}. La fenêtre Mute alerts s'ouvre.
1. Choisissez de mettre les alertes en sourdine {{< ui >}}For 30 days{{< /ui >}} ou {{< ui >}}Until this rule is updated{{< /ui >}}.
1. Vous pouvez ajouter une note pour expliquer pourquoi vous mettez les alertes en sourdine.
1. Cliquez sur {{< ui >}}Mute Alerts{{< /ui >}}.

Si une règle est mise en sourdine, vous pouvez cliquer sur {{< ui >}}Unmute Alerts{{< /ui >}} pour recommencer à recevoir des alertes la concernant.

### Règles de détection personnalisées {#custom-detection-rules}

Les règles de détection prêtes à l'emploi couvrent la majorité des scénarios de menace, mais vous pouvez également créer des règles de détection personnalisées pour vos cas d'utilisation spécifiques. Pour les règles de détection personnalisées, utilisez la syntaxe de recherche de logs pour créer et joindre des requêtes de logs afin de cibler des services, des comptes ou des événements individuels que vous souhaitez surveiller. Vous pouvez également enrichir ces requêtes avec des informations telles que la géolocalisation d'une adresse IP ou le code d'état d'une requête HTTP.

Pour les logs qui correspondent à la requête, vous pouvez définir des conditions pour déterminer s'il s'agit d'une menace et si un signal de sécurité doit être généré, ainsi qu'indiquer la gravité de la menace. Les signaux de sécurité fournissent des détails sur la menace et incluent un playbook personnalisable, qui fournit des informations telles que les politiques de sécurité et les étapes de remédiation.

Consultez [Règles de détection personnalisées][2] pour plus d'informations.

### Migrer les règles de détection vers Datadog {#migrate-detection-rules-to-datadog}

Traduisez les règles de détection d'un SIEM tiers, tel que Splunk, en règles de détection Cloud SIEM. Traduisez une règle unique dans l'éditeur de règles, ou migrez des règles en masse et examinez une proposition pour chacune d'elles avant de la publier.

Consultez [Migrer les règles de détection vers Datadog][9] pour plus d'informations.

### Dépréciation de la règle {#rule-deprecation}

Des audits réguliers de toutes les règles de détection prêtes à l'emploi sont effectués afin de maintenir une haute fidélité de la qualité des signaux. Les règles obsolètes sont remplacées par une règle améliorée.

Le processus d'obsolescence des règles suit différentes étapes :

1. Un avertissement indiquant la date de dépréciation figure sur la règle. Dans l'interface utilisateur, l'avertissement s'affiche dans :
    - Panneau latéral des signaux, section {{< ui >}}Rule Details{{< /ui >}} > {{< ui >}}Playbook{{< /ui >}}
    - [Éditeur de règles][3] pour cette règle spécifique
2. Une fois la règle obsolète, elle reste disponible pendant toute la durée de conservation de vos données avant d'être supprimée. Pendant cette période, vous pouvez réactiver la règle en [clonant la règle][3] dans l'interface utilisateur. La durée de conservation dépend de votre [produit Cloud SIEM][6] :
    - Standalone
      - 12 mois (365 jours, utilisation mesurée en Go)
      - 15 mois (450 jours, utilisation mesurée en millions d'événements)
    - Module complémentaire avec Flex Logs et Legacy : 15 mois

    Les organisations qui ont adopté Standalone avant l'introduction de la facturation à l'utilisation en gigaoctets bénéficient d'une période de conservation de 15 mois.
3. Une fois la règle supprimée, vous ne pouvez plus la cloner ni la réactiver.

## Suppressions {#suppressions}

Les signaux de sécurité vous avertissent des menaces potentielles pesant sur votre infrastructure, mais des faux positifs peuvent également être générés. Par exemple, un grand nombre de signaux de sécurité peuvent être déclenchés si un afflux soudain de requêtes est généré par le test de charge d'une application. Pour réduire les faux positifs dans de tels scénarios, vous pouvez définir une requête de suppression dans une règle de détection qui empêche la génération d'un signal. Vous pouvez également créer des règles de suppression pour définir des conditions de suppression générales sur plusieurs règles de détection.

Consultez [Suppressions][4] pour plus d'informations.

## Gravité dynamique {#dynamic-severity}

Vous pouvez ajuster la gravité des signaux de sécurité en fonction des actifs qu'ils affectent. Vous pouvez personnaliser les niveaux de gravité, appliquer des étiquettes personnalisées et isoler les modifications apportées à des règles spécifiques.

Consultez [Gravité dynamique][7] pour plus d'informations.

## Carte MITRE ATT&CK {#mitre-attck-map}

Après avoir configuré vos règles de détection, utilisez la [Carte MITRE ATT&CK][5] de Cloud SIEM pour explorer et visualiser vos règles par rapport au framework MITRE ATT&CK afin d'avoir une visibilité sur les techniques des attaquants.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/default_rules/#cat-cloud-siem-log-detection
[2]: /fr/security/cloud_siem/detect_and_monitor/custom_detection_rules
[3]: /fr/security/detection_rules/#clone-a-rule
[4]: /fr/security/cloud_siem/detect_and_monitor/suppressions
[5]: /fr/security/cloud_siem/detection_rules/mitre_attack_map/
[6]: /fr/security/cloud_siem/guide/determine-cloud-siem-product/
[7]: /fr/security/cloud_siem/detect_and_monitor/dynamic_severity
[8]: https://app.datadoghq.com/security/siem/rules
[9]: /fr/security/cloud_siem/detect_and_monitor/migrate_detection_rules/