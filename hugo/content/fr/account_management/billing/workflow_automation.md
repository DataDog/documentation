---
title: Workflow Automation
---
## Présentation {#overview}

La facturation de [Workflow Automation][8] de Datadog est basée sur le nombre de **exécutions de workflow**. Une exécution est enregistrée chaque fois qu'un workflow publié est déclenché, quelle que soit sa méthode de déclenchement (manuelle, programmatique ou automatique), à l'exception des cas listés sous [Automatisations incluses](#included-automations).

## Résumé {#summary}
- **Métrique de facturation** : un coût est facturé pour chaque exécution avec engagement ou à la demande, selon votre plan de facturation. La tarification spécifique est disponible sur la [page de tarification de Workflow Automation][13].
- **Périmètre** : toutes les exécutions de workflows publiés sont facturées, indépendamment de leur succès ou de leur échec.
- **Visibilité** : les détails de l'utilisation et des coûts sont disponibles dans [Plan & Usage][1].
- **Automatisations incluses** : [Incident Management][9], [On-Call][10], [App Builder][11] et [Security][14] incluent des exécutions illimitées gratuites lorsqu'elles sont déclenchées par des événements provenant de ces produits.

## Modèle de tarification {#pricing-model}

### Définition d'une exécution de workflow {#definition-of-workflow-execution}
Une exécution de workflow correspond à un passage complet dans un workflow publié, quel que soit le nombre d'étapes, d'actions, d'itérations ou de tentatives qu'il inclut. La facturation est enregistrée une fois au démarrage d'une exécution. Les exécutions rejetées avant de démarrer (par exemple, en raison d'erreurs de validation de spécifications, de limites d'admission ou d'un workflow marqué comme inactif) ne sont pas facturées. Les exécutions peuvent être déclenchées via :
- Démarrages manuels dans l'interface utilisateur Datadog
- Déclencheurs API ou programmatiques
- Déclencheurs basés sur des événements (moniteurs, incidents, etc.)
- Workflows déclenchés par d'autres workflows
    - **Remarque** : lorsqu'un workflow en déclenche un autre, la facturation est déterminée par le déclencheur initial (racine) de la chaîne. Si le déclencheur racine est une source facturée (telle qu'un moniteur ou un appel API), chaque workflow de la chaîne est facturé. Si le déclencheur racine est une source gratuite (par exemple, Incident Management, On-Call, App Builder ou Security), toute la chaîne est gratuite, quelle que soit sa profondeur.

Les exécutions non publiées (test ou brouillon) ne sont **pas facturées**.

<div class="alert alert-info">
Les exécutions ayant échoué ne sont pas exemptées de facturation. Toutes les exécutions de workflows publiés sont facturées après leur démarrage effectif, indépendamment de leur succès ou de leur échec. Cela inclut les exécutions qui :
<ul>
    <li> Échouent en raison d'une erreur.
    <li> Sont interrompues ou annulées.
    <li> Dépassent le délai imparti en cours d'exécution.
</ul>
</div>

### Métriques de facturation {#billing-metrics}
Workflow Automation est facturé **par exécution**. Cela signifie que chaque exécution de workflow est comptabilisée dans votre facture.

Les deux options de facturation sont les exécutions avec engagement et les exécutions à la demande. Les exécutions avec engagement sont achetées à l'avance, tandis que les exécutions à la demande sont facturées au fur et à mesure. Les exécutions prépayées coûtent moins cher que les exécutions à la demande.

### Suivi de l'utilisation {#usage-tracking}
La source la plus fiable pour la facturation est votre [page Datadog Plan & Usage][1], où l'utilisation des exécutions est suivie en continu. Sous {{< ui >}}Products{{< /ui >}}, sélectionnez uniquement {{< ui >}}Workflow Runs{{< /ui >}} pour le filtre. Si vous disposez de plusieurs organisations Datadog, vous pouvez les filtrer sous {{< ui >}}Sub-Orgs{{< /ui >}}. Vous pouvez également filtrer davantage par équipe ou par tout autre tag dans l'onglet {{< ui >}}Usage Attribution{{< /ui >}}.

D'autres sources de suivi de l'utilisation qui n'incluent pas les métriques de facturation sont l'[API Workflow Automation][7] et le [dashboard Workflows Overview][2]. Via l'API, vous pouvez consulter des informations granulaires telles que [toutes les instances d'un workflow donné][12]. Le dashboard Workflows Overview est basé sur les métriques d'exécution, avant toute considération de facturation. De plus, le dashboard ne tient pas compte des particularités de la facturation, comme les automatisations incluses gratuitement.

## Automatisations incluses {#included-automations}
Les workflows déclenchés automatiquement ou manuellement par des événements provenant des produits suivants sont **gratuits** et inclus dans la tarification de leurs SKU respectifs :
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]

Cela signifie que si votre automatisation provient de l'un de ces services, ces exécutions **ne sont pas prises en compte** dans votre facturation de Workflow Automation. Par exemple, un workflow déclenché par la création d'un incident, un transfert d'astreinte ou un signal de sécurité n'entraîne aucun coût.

<div class="alert alert-info">
Les exécutions déclenchées par la sécurité sont gratuites pour tous les SKU et tous les plans tarifaires Datadog Security, y compris tous les plans tarifaires Cloud SIEM. Le déclencheur qui lance l'exécution détermine votre facturation, plutôt que votre SKU.
</div>

[1]: https://app.datadoghq.com/billing/usage?selected_cost_products=workflow_execution
[2]: https://app.datadoghq.com/dash/integration/30994/workflows-overview?fromUser=false&refresh_mode=sliding&from_ts=1760203373269&to_ts=1762885373269&live=true
[7]: /fr/api/latest/workflow-automation/
[8]: /fr/actions/workflows/
[9]: /fr/incident_response/incident_management/
[10]: /fr/incident_response/on-call/
[11]: /fr/actions/app_builder/
[12]: /fr/api/latest/workflow-automation/#list-workflow-instances
[13]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[14]: /fr/security/