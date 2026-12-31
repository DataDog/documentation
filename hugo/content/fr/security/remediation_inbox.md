---
further_reading:
- link: /security/security_inbox
  tag: Documentation
  text: Security Inbox
- link: /incident_response/work_management/
  tag: Documentation
  text: Work Management
- link: /bits_ai/bits_code/
  tag: Documentation
  text: Bits Code
- link: /security/code_security/software_composition_analysis/
  tag: Documentation
  text: Software Composition Analysis
- link: /security/cloud_security_management/vulnerabilities/
  tag: Documentation
  text: Cloud Security Vulnerabilities
products:
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
title: Boîte de réception de remédiation
---
{{< product-availability >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">La boîte de réception de remédiation n'est pas disponible sur le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

## Présentation {#overview}

La boîte de réception de remédiation regroupe vos résultats de [Software Composition Analysis][3] (SCA) et de [Cloud Security Vulnerabilities][20] selon le correctif qui les résout, par exemple une mise à niveau de paquet dans un dépôt ou une mise à niveau d'image de conteneur. Chaque groupe est une **remédiation**. Au lieu de trier les résultats un par un, votre équipe peut donner la priorité aux correctifs qui résolvent les résultats les plus critiques.

À partir d'une remédiation, vous pouvez examiner son impact, attribuer un responsable, suivre le travail dans un **dossier de remédiation** dans [Work Management][2] et générer une pull request avec l'IA.

La boîte de réception de remédiation est l'onglet **Remediations** de [Security Inbox][1]. Pour l'ouvrir, accédez à [Security Inbox > Remediations][11].

{{< img src="security/remediation_inbox/remediations_tab.png" alt="L'onglet Remediations de Security Inbox, qui répertorie les mises à jour de paquets avec les résultats que chacune résout, son périmètre et son statut de suivi." width="100%">}}

Un workflow typique dans la boîte de réception de remédiation :

1. Filtrez la boîte de réception pour afficher les remédiations dont votre équipe est responsable. Consultez la section [Filtrer les remédiations](#filter-remediations).
1. Ouvrez la remédiation la mieux classée pour examiner son impact. Consultez la section [Comment les remédiations sont priorisées](#how-remediations-are-prioritized).
1. Attribuez un responsable et créez un dossier ou un ticket pour suivre le travail.
1. Corrigez le problème avec l'IA ou associez une pull request que vous avez ouverte vous-même.
1. Suivez la remédiation jusqu'à ce que ses résultats soient résolus et que le dossier soit fermé.

## Prérequis {#prerequisites}

Vous avez besoin de l'un des éléments suivants :

- Résultats de vulnérabilités de bibliothèques SCA
- Résultats de Cloud Security Vulnerabilities sur des images de conteneur exécutées en production

Vous avez également besoin des [autorisations][13] pour les actions que vous effectuez :

| Action | Autorisations requises |
|---|---|
| Afficher les remédiations | `security_monitoring_findings_read` ou `appsec_vm_read`, et `cases_read` |
| Créer des dossiers, attribuer des responsables et lier des pull requests | `security_monitoring_findings_read` ou `appsec_vm_read`, et `cases_write` |
| Générer des correctifs avec Bits Code | `security_monitoring_findings_read` ou `appsec_vm_read`, `cases_write` et `bits_dev_write` (Bits Code Write) |

Pour activer les fonctionnalités optionnelles, telles que les correctifs générés par IA et la gestion de tickets par des tiers, consultez la section [Activer les fonctionnalités de remédiation](#enable-remediation-capabilities).

## Comment les résultats sont regroupés en remédiations {#how-findings-are-grouped-into-remediations}

Une remédiation regroupe les résultats ouverts qu'un seul changement résout :

| Produit | Remédiation | Exemple |
|---|---|---|
| Software Composition Analysis | Mettre à jour un paquet dans un dépôt | Mettre à jour `lodash` dans `my-org/web-app` |
| Cloud Security Vulnerabilities | Mettre à niveau une image de conteneur ou un paquet dans un dépôt | Mettre à niveau `alpine` vers `3.20.3` dans le `Dockerfile` de `my-org/web-app` |

Chaque remédiation liste les vulnérabilités (CVE et avis) qu'elle corrige, les résultats et fichiers affectés, ainsi que les propriétaires du code de ces fichiers.

Chaque remédiation dispose d'un correctif disponible, mais l'IA ne peut pas générer tous les correctifs. Pour les correctifs que l'IA ne peut pas générer, [créez un dossier ou un ticket](#create-a-case-or-ticket) ou [associez une pull request](#link-a-pull-request) que vous avez ouverte vous-même.

## Comment les remédiations sont priorisées {#how-remediations-are-prioritized}

Les remédiations sont classées selon les résultats qu'elles corrigent :

1. Nombre de résultats critiques
1. Nombre de résultats de gravité élevée, lorsque le nombre de résultats critiques est égal
1. Nombre total de résultats, lorsque les deux décomptes sont égaux

Par exemple, une remédiation qui résout 5 résultats critiques est mieux classée qu'une remédiation qui résout 2 résultats critiques et 50 résultats de gravité élevée.

La disponibilité d'un exploit n'affecte pas le classement. Pour vous concentrer sur les vulnérabilités exploitables, filtrez par **Risk**.

## Explorer les remédiations {#explore-remediations}

### Statut de la remédiation {#remediation-status}

Les remédiations sont réparties dans des onglets de statut. La boîte de réception s'ouvre sur **To Triage**.

| Statut | Signification |
|---|---|
| To Triage | Aucune mesure n'a été prise. Aucun dossier n'est joint. |
| Open | Un dossier est joint et le travail n'a pas commencé. |
| In Progress | Un dossier est joint et le travail est en cours. |
| Closed | La remédiation ne comporte aucun résultat non résolu. |

Le statut d'une remédiation suit le statut de son dossier de remédiation. Consultez la section [Cycle de vie de la remédiation](#remediation-lifecycle).

### Tableau de remédiation {#remediation-table}

Chaque ligne correspond à une remédiation, avec les colonnes suivantes :

- **Remediation** : le changement à effectuer, tel que le paquet ou l'image à mettre à jour et la version cible.
- **Impact** : les résultats et vulnérabilités que le correctif résout, par gravité, et si certains disposent d'un exploit connu.
- **Périmètre** : où le correctif s'applique (dépôt et fichiers, ou image) et les propriétaires du code ou les équipes responsables.
- **Tracking** : le responsable, le dossier de remédiation ou le ticket synchronisé, et les pull requests associées.

### Filtrer les remédiations {#filter-remediations}

Utilisez la barre de filtre pour vous concentrer sur les remédiations sur lesquelles votre équipe peut agir. Les filtres s'appliquent aux résultats associés à chaque remédiation ; une remédiation n'apparaît donc que si au moins l'un de ses résultats correspond. Vous pouvez filtrer par :

- **Ownership** : filtrez par équipe, propriétaire du code, dépôt ou service pour voir les correctifs dont votre équipe est responsable.
- **Risk** : filtrez par gravité ou disponibilité d'un exploit pour vous concentrer sur les correctifs les plus urgents.
- **Finding type** : filtrez par type de résultat.
- **Vulnerability** : filtrez par CVE ou par paquet pour suivre un problème spécifique dans votre environnement.
- **Triage** : filtrez par responsable du dossier de remédiation pour voir les remédiations qui vous sont assignées.

Cliquez sur **Edit Filters** pour ajouter ou supprimer des filtres de la barre.

## Voir les détails de la remédiation {#view-remediation-details}

Cliquez sur une remédiation pour ouvrir son panneau latéral :

- **Know before you remediate** : un résumé généré par IA expliquant pourquoi le correctif est important et ce qu'il modifie, ainsi que les options pour y remédier avec l'IA. Si les fonctionnalités d'IA ne sont pas disponibles pour votre organisation, Datadog affiche un résumé de l'impact à la place. Consultez la section [Remédier avec l'IA](#remediate-with-ai).
- **Ticketing, Assignee, and PRs** : le dossier de remédiation, son responsable et les pull requests associées regroupées par statut (Draft, Open, Merged, Closed), avec leurs auteurs.
- **Vulnerabilities** : les vulnérabilités que le correctif résout, avec leur niveau de gravité, le nombre de résultats et leur responsable. Développez une vulnérabilité pour voir les fichiers affectés.
- **View findings** : ouvrez les résultats de la remédiation dans l'explorateur SCA ou Cloud Security Vulnerabilities.

{{< img src="security/remediation_inbox/side_panel.png" alt="Le panneau latéral d'une remédiation de mise à jour de paquet, affichant son résumé, les options Fix with Bits Code, Copy fix prompt et Fix with Cursor, les détails de gestion des tickets et du responsable, ainsi que les vulnérabilités que le correctif résout." width="100%">}}

## Agir sur une remédiation {#act-on-a-remediation}

L'affectation d'un responsable, l'ajout d'un ticket ou le lancement d'un correctif crée le cas de remédiation dans [Work Management][2]. Une remédiation possède au plus un cas de remédiation, qui stocke son responsable, son ticket et ses correctifs.

### Affecter un responsable {#assign-an-owner}

Dans la colonne **Tracking** ou dans le panneau latéral, sélectionnez un responsable. Si la remédiation ne possède pas encore de cas, Datadog en crée un.

### Créer un cas ou un ticket {#create-a-case-or-ticket}

1. Dans la colonne **Tracking** ou dans le panneau latéral, cliquez sur **Add Ticket**.
1. Sélectionnez **Work Management**, **Jira**, **ServiceNow** ou **Linear**.
1. Pour Jira, ServiceNow ou Linear, sélectionnez un modèle ou créez-en un dans la boîte de dialogue.

   Le modèle définit l'emplacement de création du ticket, tel que l'espace et le type de ticket Jira, le tableau et le groupe d'affectation ServiceNow, ou l'équipe Linear.
1. Si vous le souhaitez, modifiez le [projet][5] Work Management lié et le responsable.
1. Cliquez sur **Créer**.

Datadog crée le cas de remédiation dans le projet que vous avez sélectionné, ou dans le projet **Security Remediation** par défaut. Pour Jira, ServiceNow et Linear, Datadog crée également le ticket et le lie au cas.

Pour ajouter un ticket à une remédiation qui possède déjà un cas :

1. Ouvrez le menu à côté du cas et sélectionnez **Route to app**.
1. Sélectionnez **Jira**, **ServiceNow** ou **Linear**.
1. Sélectionnez un modèle, puis cliquez sur **Confirm**.

Le ticket apparaît dans la colonne **Tracking** et dans le panneau latéral de la remédiation.

### Remédiation avec l'IA {#remediate-with-ai}

Dans la section **Know before you remediate** du panneau latéral, choisissez l'une des options suivantes :

- **Fix with Bits Code** : [Bits Code][6] ouvre une session de code sur le dépôt et prépare une pull request. Datadog lie la session et sa pull request à la remédiation via un cas enfant. Nécessite la [configuration de Bits Code][8].
- **Copy fix prompt** : Copiez un prompt avec le contexte de la correction à utiliser avec votre propre agent de codage.
- **Fix with Cursor** : Ouvrez le prompt de correction dans Cursor.

**Remarque** : Pour les remédiations Cloud Security Vulnerabilities, ces options ne sont disponibles que pour les images liées au Dockerfile qui les génère. Consultez [Lier des images de conteneur aux Dockerfiles][21].

Pour permettre à votre agent de codage de mettre à jour le cas de remédiation pendant qu'il travaille, configurez le [Datadog MCP Server][15] avec l'ensemble d'outils `cases`. L'ensemble d'outils n'est pas activé par défaut, ajoutez donc `cases` au paramètre `toolsets`, par exemple `toolsets=core,cases`.

Pour vérifier les correctifs SCA de votre agent de codage, configurez le [Code Security MCP Server][7]. Le serveur analyse à nouveau votre code local et confirme que les problèmes détectés sont résolus avant que vous ne validiez vos modifications.

### Lier une pull request {#link-a-pull-request}

Si vous avez corrigé le problème en dehors de Datadog, cliquez sur **Link PR** dans le panneau latéral et saisissez l'URL de la pull request GitHub. Datadog lie la pull request à la remédiation via un cas enfant, et son statut apparaît dans la boîte de réception. Seules les pull requests GitHub sont prises en charge.

## Suivre la progression de la remédiation {#track-remediation-progress}

Datadog enregistre chaque correctif, qu'il s'agisse d'une session Bits Code ou d'une pull request liée, en tant que cas enfant du cas de remédiation. Les cas enfants peuvent avoir leurs propres responsables, ce qui permet à plusieurs personnes de travailler sur des parties d'une même remédiation.

Tant qu'une pull request liée est ouverte ou à l'état de brouillon, le panneau latéral affiche **PR opened — awaiting merge**. Une fois la pull request fusionnée, les résultats restent ouverts jusqu'à ce que l'analyse suivante confirme la correction. La fréquence d'analyse dépend du produit, et les mises à jour de statut peuvent prendre jusqu'à une heure pour apparaître après l'analyse.

Les résultats appartenant à un cas de remédiation affichent le cas lié dans les explorateurs SCA et Cloud Security Vulnerabilities ainsi que dans le panneau latéral des résultats, afin que toute personne enquêtant sur un résultat puisse voir qu'une correction est déjà en cours.

### Cycle de vie de la remédiation{#remediation-lifecycle}

Datadog met à jour automatiquement le statut des cas de remédiation :

- Un cas de remédiation passe à **In Progress** lorsqu'une correction commence, comme une session Bits Code ou une pull request liée.
- Un cas de remédiation se ferme lorsque la remédiation ne comporte aucun résultat ouvert. Les résultats quittent une remédiation lorsqu'ils sont corrigés, ignorés ou expirés. Un résultat expire lorsque les analyses ne le détectent plus et qu'aucune correction n'a été enregistrée.
- Un cas de remédiation fermé, y compris un cas fermé manuellement, est rouvert si la remédiation comporte à nouveau des résultats ouverts dans un délai de 30 jours.

## Activer les fonctionnalités de remédiation{#enable-remediation-capabilities}

Fix with Bits Code, le statut des pull requests et les pull requests liées ne sont pris en charge que pour les dépôts GitHub.

| Fonctionnalité| Ce qu'elle permet| Comment l'activer|
|---|---|---|
| Tickets tiers| Créez des tickets Jira, ServiceNow ou Linear à partir des remédiations. | Configurez l'intégration [Jira][17], [ServiceNow][18] ou [Linear][19]. Voir [Créer un cas ou un ticket](#create-a-case-or-ticket). |
| Résumé par IA | Le résumé **Know before you remediate**. | Disponible par défaut. Non disponible pour les organisations ayant désactivé les fonctionnalités d'IA ou ayant activé la conformité HIPAA. |
| Fix with Bits Code | Pull requests générées par IA à partir d'une remédiation. | [Configurez Bits Code][8], connectez vos dépôts GitHub et activez le commutateur **AI Products** dans les [contrôles d'administration des crédits IA][16]. |
| Statut de la pull request | Statut et auteurs des pull requests liées. | Installez l'[intégration GitHub][9] et donnez à Datadog l'accès au dépôt. |
| Propriétaires du code | Propriétaires et équipes pour chaque remédiation. | Ajoutez un fichier `CODEOWNERS` à vos dépôts et configurez [Source Code Integration][10]. |
| Vérification de la correction par votre agent de codage | Vérifiez les corrections SCA avant de valider. | Configurez le [Code Security MCP Server][7]. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/security_inbox/
[2]: /fr/incident_response/work_management/
[3]: /fr/security/code_security/software_composition_analysis/
[5]: /fr/incident_response/work_management/projects/
[6]: /fr/bits_ai/bits_code/
[7]: /fr/security/code_security/dev_tool_int/mcp_server/
[8]: /fr/bits_ai/bits_code/setup/
[9]: /fr/integrations/github/
[10]: /fr/source_code/
[11]: https://app.datadoghq.com/security/issues?si-tab=remediation
[13]: /fr/account_management/rbac/permissions/
[15]: /fr/mcp_server/setup/
[16]: /fr/account_management/billing/ai_credits/#admin-controls
[17]: /fr/integrations/jira/
[18]: /fr/integrations/servicenow/
[19]: /fr/integrations/linear/
[20]: /fr/security/cloud_security_management/vulnerabilities/
[21]: /fr/security/cloud_security_management/setup/dockerfile_labels/