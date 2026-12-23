---
description: Consultez les services auxquels vos résultats d'analyse de code statique,
  de Software Composition Analysis, de Secret Scanning et d'IaC Security sont associés,
  ainsi que les risques d'exécution que ces services comportent.
further_reading:
- link: /security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
  tag: Documentation
  text: Associer les résultats aux services et aux équipes Datadog
- link: /software_catalog/
  tag: Documentation
  text: Software Catalog
- link: /integrations/guide/source-code-integration/
  tag: Documentation
  text: Source Code Integration de Datadog
- link: /security/security_inbox/
  tag: Documentation
  text: Security Inbox
title: Prioriser les résultats selon le contexte d'exécution
---
Les analyses statiques signalent des problèmes partout dans vos référentiels, y compris dans le code de test et les modules qui ne sont jamais exécutés en production. Le contexte d'exécution indique les services auxquels chaque résultat est associé et les risques d'exécution que ces services comportent, afin que vous puissiez corriger les résultats dans les services actifs et exposés en priorité.

Le contexte d'exécution est disponible pour :

- [Analyse de code statique (SAST)][1]
- [Software Composition Analysis (SCA)][2]
- [Secret Scanning][3]
- [Infrastructure as Code (IaC) Security][4]

## Fonctionnement du contexte d'exécution {#how-runtime-context-works}

Le contexte d'exécution provient des services auxquels chaque résultat est associé. Les résultats des analyses de référentiel dans les quatre produits partagent un mappage de service unique. Les résultats SCA d'exécution sont détectés dans un service en cours d'exécution et sont donc directement associés à ce service. Pour plus de détails, consultez la section [Comment les résultats sont associés aux services](#how-findings-are-mapped-to-services).

- **Résultats associés à un seul service** : chaque résultat hérite des risques d'exécution de son service.
- **Résultats associés à plusieurs services** : un risque d'exécution s'applique si l'un des services associés en est affecté.
- **Résultats non associés** : les résultats n'affichent aucun badge de risque et conservent leur gravité actuelle. Datadog ne considère jamais les résultats non associés comme présentant un faible risque.

Pour les résultats SCA, la plupart des risques d'exécution ajustent le Datadog Severity Score. Pour plus de détails, consultez [comment SCA calcule le Datadog Severity Score][9]. Pour les résultats SAST, Secret Scanning et IaC Security, les risques d'exécution sont informatifs : ils ne modifient pas le Datadog Severity Score.

## Risques d'exécution {#runtime-risks}

Les risques d'exécution vous aident à décider quels résultats corriger en priorité, en fonction de la manière dont les services mappés s'exécutent. Tous les risques ne sont pas disponibles pour chaque produit.

| Risque d'exécution | Comment il est évalué | SAST | SCA | Secret Scanning | IaC Security |
| --- | --- | --- | --- | --- | --- |
| Service en production | Le service s'exécute dans un environnement de production. | Oui | Oui | Oui | Oui |
| Service exposé aux attaques | Le service a subi des attaques au cours des 15 derniers jours. | Oui | Oui | Non | Oui |
| Accès aux données sensibles | Le service s'exécute sur une infrastructure ayant accès à des données sensibles. | Oui | Oui | Non | Oui |
| Accès privilégié | Le service s'exécute avec des privilèges élevés ou peut assumer un rôle privilégié. | Oui | Oui | Oui | Oui |
| Accessible publiquement | Le service est accessible depuis Internet. | Oui | Oui | Oui | Oui |

Les résultats SCA comportent également des signaux sur la vulnérabilité elle-même, tels que l'accessibilité, la disponibilité d'exploits et les scores Exploit Prediction Scoring System (EPSS). Pour plus de détails, consultez [comment SCA calcule le Datadog Severity Score][9].

## Utiliser le contexte d'exécution {#use-runtime-context}

Le contexte d'exécution apparaît partout où vous travaillez avec des résultats, du filtrage des listes à l'inspection d'un résultat unique, jusqu'au suivi des risques sur la page Summary.

### Dans les explorateurs {#in-the-explorers}

Dans {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Vulnerabilities{{< /ui >}}, utilisez les explorateurs {{< ui >}}Static Code (SAST){{< /ui >}}, {{< ui >}}Libraries (SCA){{< /ui >}}, {{< ui >}}Secret Scanning (Secrets){{< /ui >}} et {{< ui >}}Infrastructure as Code (IaC){{< /ui >}} pour filtrer les résultats concernant les services en production et les services exposés, afin de pouvoir traiter ces résultats en priorité.

- Dans le groupe de facettes {{< ui >}}Risks{{< /ui >}}, filtrez les résultats selon les risques d'exécution applicables au produit, tels que {{< ui >}}Service in Production{{< /ui >}} et {{< ui >}}Service Exposed to Attacks{{< /ui >}}. Dans l'explorateur IaC, ces facettes sont {{< ui >}}In Production{{< /ui >}} et {{< ui >}}Exposed to Attacks{{< /ui >}}.
- Chaque résultat affiche des badges de risque sous son titre, tels que {{< ui >}}Service In Production{{< /ui >}} ou {{< ui >}}Exposed to attacks{{< /ui >}}. Les résultats IaC Security affichent {{< ui >}}In production{{< /ui >}} au lieu de {{< ui >}}Service In Production{{< /ui >}}. Survolez un badge pour voir ce qu'il signifie.

{{< img src="code_security/runtime_context/explorer-risks-facets.png" alt="L'explorateur Static Code Analysis filtré par deux facettes de risques, avec des badges de risque d'exécution sur chaque résultat" style="width:100%;" >}}

Les résultats non mappés ne correspondent jamais à un filtre de risque d'exécution. Si un filtre de risque ne renvoie aucun résultat, effacez-le pour voir plus de résultats.

### Dans le panneau latéral du résultat {#in-the-finding-side-panel}

Le panneau latéral du résultat affiche les services auxquels un résultat est associé et les risques d'exécution que ces services comportent, afin que vous puissiez évaluer l'urgence du résultat.

- **{{< ui >}}Related To{{< /ui >}}** : Pour les résultats SAST, Secret Scanning et IaC Security, les services auxquels le résultat est associé. Survolez l'étiquette pour voir comment Datadog associe les résultats aux services et comment corriger une association incorrecte. Si un résultat n'est associé à aucun service, les résultats SAST et Secret Scanning affichent {{< ui >}}Missing Service{{< /ui >}}, et les résultats IaC Security masquent cette ligne.
- **{{< ui >}}Repositories{{< /ui >}} et {{< ui >}}Impacted services{{< /ui >}}** : Pour les résultats SCA, la section {{< ui >}}Repositories{{< /ui >}} affiche les services associés à chaque résultat issu d'une analyse de référentiel, et la section {{< ui >}}Impacted services{{< /ui >}} répertorie les services où Runtime SCA a détecté la bibliothèque. Pour plus de détails, consultez [Afficher les détails de la vulnérabilité][10].
- **Badges de risque** : Pour les résultats SAST, Secret Scanning et IaC Security, l'en-tête du panneau affiche les risques d'exécution qui s'appliquent au produit.
- **{{< ui >}}Severity Breakdown{{< /ui >}}** : Le score de base, une fiche pour chaque facteur de risque indiquant si le facteur a diminué, augmenté ou n'a pas modifié le score, et le Datadog Severity Score final. Pour les résultats SCA, développez une ligne dans la section {{< ui >}}Repositories{{< /ui >}} pour voir la répartition de leur gravité.

{{< img src="code_security/runtime_context/side-panel-related-to.png" alt="Les sections Detected In et Related To d'un panneau latéral de résultat, avec deux services mappés" style="width:70%;" >}}

{{< img src="code_security/runtime_context/side-panel-severity-breakdown.png" alt="L'onglet Severity Breakdown d'un panneau latéral de résultat, avec une ligne pour chaque risque d'exécution" style="width:100%;" >}}

### Sur la page Summary {#on-the-summary-page}

Sur la page [{{< ui >}}Code Security Summary{{< /ui >}}][5], le contexte d'exécution montre combien de résultats SAST et SCA se trouvent dans les services de production et dans les services exposés aux attaques, afin que vous puissiez suivre les risques à travers les dépôts et les équipes.

- Dans la section {{< ui >}}Code vulnerabilities{{< /ui >}}, sélectionnez {{< ui >}}Static (SAST){{< /ui >}} pour voir un entonnoir de résultats SAST : {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In your services{{< /ui >}}, {{< ui >}}In Production{{< /ui >}} et {{< ui >}}Exposed to Attacks{{< /ui >}}.
- Dans la section {{< ui >}}Library vulnerabilities{{< /ui >}}, un entonnoir montre les résultats SCA : {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In Production{{< /ui >}}, {{< ui >}}Exploit Available{{< /ui >}} et {{< ui >}}Exposed to Attacks{{< /ui >}}.
- Sous chaque entonnoir, le nombre de résultats est indiqué pour les risques d'exécution qui ne correspondent pas à des étapes de l'entonnoir, tels que {{< ui >}}Publicly Accessible{{< /ui >}}, {{< ui >}}Access to Sensitive Data{{< /ui >}} et {{< ui >}}Privileged Access{{< /ui >}}. Les risques sans résultats correspondants sont masqués.
- Dans la section {{< ui >}}Code vulnerabilities grouped{{< /ui >}}, sélectionnez {{< ui >}}Static (SAST){{< /ui >}} pour regrouper les résultats SAST par dépôt et par équipe.

{{< img src="code_security/runtime_context/summary-funnel.png" alt="L'entonnoir des vulnérabilités du code statique sur la page Code Security Summary" style="width:100%;" >}}

Cliquez sur une phase de l'entonnoir ou sur un nombre de risques pour ouvrir l'explorateur filtré sur ces résultats.

## Comment les résultats sont mappés aux services {#how-findings-are-mapped-to-services}

Datadog combine plusieurs sources pour mapper les résultats aux services, notamment les emplacements de code de Software Catalog, les données d'exécution de vos services, l'analyse de vos dépôts, Error Tracking et les noms de service. Un résultat peut être mappé à plusieurs services. Pour plus de détails sur chaque source et sur la façon de contrôler le mappage avec les emplacements de code de Software Catalog, consultez [Lier les résultats aux services et équipes Datadog][6].

Un mappage signifie que le fichier du résultat est lié au service. Cela ne confirme pas que le fichier fait partie de la version du service qui est déployée.

Pour les résultats d'IaC Security, un service mappé signifie que le fichier IaC se trouve dans le dépôt ou les fichiers de déploiement de ce service. Cela ne confirme pas que la mauvaise configuration est présente dans le service en cours d'exécution.

## Associer davantage de résultats aux services {#map-more-findings-to-services}

Les résultats sans service associé ne bénéficient d'aucun contexte d'exécution, donc associer davantage de votre code aux services vous permet de hiérarchiser davantage de résultats en fonction du risque. Utilisez l'une de ces méthodes, ou les deux :

- **Ajouter des emplacements de code dans le Software Catalog (recommandé)** : Ajoutez `codeLocations` à la définition du service dans le [Software Catalog][8]. C'est le seul moyen de contrôler explicitement l'association, et cela ne nécessite pas de redéploiement.
- **Signaler les métadonnées Git depuis vos services** : Configurez chaque service construit à partir du dépôt pour signaler les métadonnées Git, afin que Datadog puisse lier le service à son dépôt et associer les résultats automatiquement. Par exemple, définissez `DD_GIT_REPOSITORY_URL=github.com/<org>/<repo>` et `DD_GIT_COMMIT_SHA=$(git rev-parse HEAD)`, puis redéployez le service afin qu'il signale les nouvelles valeurs. Voir [Source Code Integration de Datadog][7].

Les modifications d'association peuvent prendre jusqu'à 24 heures pour s'appliquer à vos résultats.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/code_security/static_analysis/
[2]: /fr/security/code_security/software_composition_analysis/
[3]: /fr/security/code_security/secret_scanning/
[4]: /fr/security/code_security/iac_security/
[5]: https://app.datadoghq.com/security/code-security/summary
[6]: /fr/security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
[7]: /fr/integrations/guide/source-code-integration/
[8]: /fr/software_catalog/
[9]: /fr/security/code_security/software_composition_analysis/#datadog-severity-score
[10]: /fr/security/code_security/software_composition_analysis/#view-vulnerability-details