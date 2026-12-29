---
description: Traduisez les règles de détection de SIEM tiers en règles de détection
  Cloud SIEM.
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/
  tag: Documentation
  text: Créer des règles de détection personnalisées
- link: /mcp_server/tools/#security
  tag: Documentation
  text: Outils de sécurité du Datadog MCP Server
title: Migrer les règles de détection vers Datadog
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">La migration des règles de détection n'est pas disponible pour le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
La migration des règles de détection est en Preview. Les fonctionnalités, le comportement et les sources prises en charge peuvent changer.
{{< /callout >}}

## Présentation {#overview}

La migration des règles de détection traduit la logique de détection des règles SIEM tierces qui détectent les menaces de sécurité, telles que les tentatives de connexion par force brute ou l'élévation de privilèges, en règles de détection Cloud SIEM. Elle prend en charge Splunk et le langage naturel.

Datadog utilise l'IA pour générer une proposition de règle de détection à partir de la règle source et des logs envoyés par votre organisation. Datadog ne crée pas la règle tant que vous ne publiez ou n'enregistrez pas la proposition, et la règle ne génère des signaux de sécurité qu'une fois activée.

Toutes les méthodes sur cette page utilisent le même agent IA, donc une règle obtient la même traduction, que vous la traduisiez seule ou que vous la migriez en masse.

Pour migrer du contenu opérationnel, tel que des alertes Splunk sur les taux d'erreur, des recherches de logs ou des dashboards, utilisez plutôt les [Outils de migration][4].
Ils transforment les alertes en Datadog monitors et traduisent les requêtes de manière déterministe.

## Prérequis {#prerequisites}

<div class="alert alert-warning">Avant de migrer, envoyez à Datadog les logs interrogés par vos règles sources. Consultez <a href="/security/cloud_siem/ingest_and_enrich/">Ingest and Enrich</a>. Datadog utilise ces logs pour mapper les champs et les requêtes de chaque règle source vers Cloud SIEM. <strong>Sans eux, les traductions sont moins précises.</strong></div>

- [Cloud SIEM][5] est activé pour votre organisation.
- Vous disposez des [autorisations][6] suivantes :

| Autorisation                                                                    | Requis pour                                                                                      |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| {{< ui >}}Security Rules Read{{< /ui >}} (`security_monitoring_rules_read`)   | Afficher les migrations, les propositions et leurs statuts.                                                  |
| {{< ui >}}Security Rules Write{{< /ui >}} (`security_monitoring_rules_write`) | Créer, mettre à jour, démarrer, annuler et supprimer des migrations, publier des règles et traduire des règles individuelles. |

### Traduire une seule règle {#translate-a-single-rule}

| Méthode                                                        | Cas d'utilisation                                                                                                                                       |
|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| [Interface de l'éditeur de règles](#translate-a-single-rule-in-the-rule-editor) | Discutez avec Bits Security Assistant dans l'éditeur de règles Cloud SIEM. Collez ou décrivez une règle source, puis affinez le brouillon jusqu'à ce qu'il corresponde à vos besoins. |
| [Outil MCP Server][1]                                          | Depuis un agent IA, traduire une seule règle à l'aide de l'outil `propose_datadog_security_detection_rule`. Renvoie une règle proposée sans la créer. |
| [API de proposition de règle][2]                                        | Traduire une seule règle avec un appel API. Renvoie une règle proposée sans la créer.                                                         |                                  |

### Traduire une seule règle dans l'éditeur de règles {#translate-a-single-rule-in-the-rule-editor}

1. Ouvrez l'[éditeur de règles][7].
2. Dans {{< ui >}}What do you want to detect?{{< /ui >}} en haut de l'éditeur de règles, collez la règle source, décrivez ce que vous souhaitez, puis appuyez sur Entrée. Bits Security Assistant s'ouvre dans un panneau latéral sur la droite.

   Par exemple, cette invite modifie le seuil et la fenêtre temporelle de la règle :

   ```text
   Convert this Splunk rule, but alert when a user logs in from 3+ IPs in 10 minutes instead of 2+ IPs in 5 minutes:

   `cloudtrail` eventName=ConsoleLogin
   | bin span=5m _time
   | stats dc(src) as distinct_ip_count values(src) as src by _time, user_name
   | where distinct_ip_count>1
   ```

3. Affinez le brouillon dans le chat ou en modifiant directement la règle. Ajustez les paramètres tels que la requête, les conditions et la description, et prévisualisez les logs correspondants. Le chat et l'éditeur de règles restent synchronisés. Pour plus de détails sur chaque paramètre, consultez [Créer une règle personnalisée][10].
4. Activez le bouton {{< ui >}}Enabled{{< /ui >}} en haut de l'éditeur de règles, puis enregistrez la règle. Une règle activée commence à générer des signaux dès que vous l'enregistrez.

{{< img src="security/cloud_siem/migrate_detection_rules/rule_editor_chat.png" alt="L'éditeur de règles Cloud SIEM avec le chat Bits Security Assistant ouvert. Le chat affiche une règle Splunk collée en tant qu'invite et l'explication de l'assistant, et l'éditeur affiche la requête et la condition générées." style="width:100%;" >}}

## Migrer des règles en masse {#migrate-rules-in-bulk}

| Méthode                                                       | Cas d'utilisation                                                                                              |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| [Interface utilisateur de migration en masse](#bulk-migrate-detection-rules-in-the-ui) | Importez un fichier CSV contenant les règles exportées de votre SIEM tiers, puis examinez et publiez une proposition pour chaque règle. |
| [API de migration par lots][3]                                     | Exécutez la même migration en masse avec des appels d'API au lieu de l'interface utilisateur.       

### Migrer en masse des règles de détection dans l'interface utilisateur {#bulk-migrate-detection-rules-in-the-ui}

Exportez vos règles depuis la plateforme source et téléversez-les dans Datadog. Datadog génère une proposition de règle de détection pour chaque règle, que vous examinez avant de la publier dans Cloud SIEM.

### Migrer depuis Splunk {#migrate-from-splunk}

1. Accédez à [Detection Rules][8], cliquez sur la flèche à côté de {{< ui >}}New Rule{{< /ui >}}, puis cliquez sur {{< ui >}}Migrate from Splunk{{< /ui >}}.
2. Copiez la requête d'exportation, exécutez-la dans Splunk et exportez les résultats sous forme de fichier CSV.
3. Téléversez un ou plusieurs fichiers CSV.
4. Nommez la migration et désélectionnez les règles que vous ne souhaitez pas migrer.
5. Cliquez sur {{< ui >}}Start Migration{{< /ui >}}. Les migrations importantes peuvent prendre quelques heures.
6. [Examinez et publiez les propositions](#review-and-publish-proposals), puis [activez les règles publiées][11]. Les règles publiées sont désactivées par défaut, elles ne génèrent donc pas de signaux tant que vous ne les activez pas.

## Examinez et publiez les propositions {#review-and-publish-proposals}

Ouvrez une migration depuis la page [Migrations][9] pour suivre sa progression. Les propositions apparaissent au fur et à mesure que Datadog les traduit, vous pouvez donc commencer l'examen avant la fin de la migration. Les onglets regroupent les propositions par statut :

{{< ui >}}Ready to publish{{< /ui >}}
: Datadog a traduit la règle. Ouvrez la proposition pour comparer la règle source avec la règle de détection proposée, puis publiez-la. Vous pouvez également sélectionner plusieurs propositions et les publier en une seule fois.

{{< ui >}}Needs review{{< /ui >}}
: Datadog n'a pas pu traduire la règle. Ouvrez-la pour lire la raison de l'échec de la traduction, puis utilisez cette explication pour traduire la règle manuellement dans l'[éditeur de règles][7].

{{< ui >}}In progress{{< /ui >}}
: Datadog est en train de traduire la règle.

Les règles publiées sont désactivées par défaut, elles ne génèrent donc pas de signaux tant que vous ne les [activez pas][11].

## Limitations de la traduction {#translation-limitations}

Les propositions sont générées par IA et pourraient ne pas détecter la même activité que la règle source. Examinez chaque règle avant de l'activer. Lacunes courantes :

Sources de logs manquantes
: Si Datadog ne reçoit pas les logs interrogés par une règle source, il ne peut pas vérifier la proposition par rapport à des données réelles, ce qui rend la proposition moins précise.

Noms de champs différents
: Les champs de la source correspondent rarement directement aux attributs Datadog. Vérifiez que la requête proposée utilise des attributs contenus dans vos logs.

Logique non prise en charge
: La migration des règles de détection ne prend pas en charge certaines logiques utilisées dans les règles de la source, comme les tables `lookup` ou `calculated_risk_score` dans Splunk. Les règles qui utilisent cette logique ne peuvent pas être traduites et apparaissent dans {{< ui >}}Needs review{{< /ui >}}, ou la proposition fournit une approximation de cette logique.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/tools/#propose_datadog_security_detection_rule
[2]: /fr/api/latest/security-monitoring/start-a-rule-proposal/
[3]: /fr/api/latest/security-monitoring/start-a-batch-migration/
[4]: /fr/logs/migration/migration_tools/
[5]: /fr/security/cloud_siem/
[6]: /fr/account_management/rbac/permissions/#cloud-security-platform
[7]: https://app.datadoghq.com/security/siem/rules/new
[8]: https://app.datadoghq.com/security/siem/rules
[9]: https://app.datadoghq.com/security/siem/detections/migrations
[10]: /fr/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[11]: /fr/security/detection_rules/#enable-or-disable-rules