---
title: Workflow Automation
---
## Modèle de tarification {#pricing-model}

Datadog [Workflow Automation][8] est facturé par exécution. Une exécution correspond à un passage complet d'un workflow publié, quel que soit le nombre d'étapes, d'actions, d'itérations ou de tentatives qu'il inclut. Vous pouvez déclencher une exécution manuellement dans l'interface utilisateur Datadog, par programmation avec l'API ou automatiquement avec des déclencheurs basés sur des événements.

La facturation de Workflow Automation est enregistrée une fois, au démarrage d'une exécution. Chaque exécution d'un workflow publié qui démarre est facturée, qu'elle réussisse ou qu'elle échoue. Pour plus d'informations sur les exécutions qui ne sont pas facturées, consultez la section [Exécutions de workflow exemptées de facturation](#workflow-runs-exempt-from-billing).

### Exécutions sous engagement et à la demande {#committed-and-on-demand-runs}
Vous êtes facturé par exécution sous engagement ou par exécution à la demande, selon votre plan de facturation. Les exécutions sous engagement sont achetées à l'avance et coûtent moins cher que les exécutions à la demande, qui sont facturées au fur et à mesure. Pour connaître la tarification, consultez la [page de tarification de Workflow Automation][13].

### Exécutions de workflow exemptées de facturation {#workflow-runs-exempt-from-billing}

Les exécutions suivantes ne sont pas facturées :
* Exécutions de workflows non publiés (test ou brouillon).
* Exécutions rejetées avant leur démarrage. Par exemple, une erreur de validation de spécification, une limite d'admission ou un workflow inactif peuvent entraîner le rejet d'une exécution.
* Exécutions déclenchées par un produit incluant Workflow Automation dans la tarification de sa référence (SKU). Consultez la section [Automatisations incluses](#included-automations).

<div class="alert alert-info">
Les exécutions ayant échoué ne sont pas exemptées de facturation. Cela inclut les exécutions qui :
<ul>
    <li> Échouent en raison d'une erreur.
    <li> Sont interrompues ou annulées.
    <li> Dépassent le délai imparti en cours d'exécution.
</ul>
</div>

### Automatisations incluses {#included-automations}
Les workflows déclenchés automatiquement ou manuellement par des événements provenant des produits suivants sont gratuits et inclus dans le prix de leur référence (SKU) respective :
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]
  <div class="alert alert-info">
  Les exécutions déclenchées par la sécurité sont gratuites pour toutes les références (SKU) et tous les plans tarifaires Datadog Security, y compris tous les plans tarifaires Cloud SIEM. Le déclencheur qui lance l'exécution détermine votre facturation, plutôt que votre référence (SKU).
  </div>

Si votre automatisation provient de l'un de ces produits, ces exécutions ne sont pas comptabilisées dans votre facture Workflow Automation. Par exemple, un workflow déclenché par la création d'un incident, un transfert d'astreinte ou un signal de sécurité n'entraîne aucun coût.

### Workflows déclenchés par d'autres workflows {#workflows-triggered-from-other-workflows}
Lorsqu'un workflow en déclenche un autre, la facturation est déterminée par le déclencheur initial (racine) de la chaîne. Si le déclencheur racine est une source facturée (telle qu'un monitor ou un appel API), chaque workflow de la chaîne est facturé. Si le déclencheur racine est une source gratuite (par exemple, Incident Management, On-Call, App Builder ou Security), l'intégralité de la chaîne est gratuite, quelle que soit sa profondeur.

### Workflows avec une étape Run Agent {#workflows-with-a-run-agent-step}
Une étape [**Run Agent**][15] ne modifie pas la facturation de l'exécution du workflow. Comme pour toute autre exécution de workflow, le déclencheur détermine si l'exécution est facturée ou gratuite. Par ailleurs, l'agent consomme des [AI Credits][16] à chaque exécution de l'étape, y compris dans les workflows gratuits mentionnés dans la section [Automatisations incluses](#included-automations).

## Suivi de l'utilisation {#usage-tracking}
La page [Plan & Usage][1] suit en continu l'utilisation des exécutions et applique les règles de facturation, de sorte que ses ventilations d'utilisation et de coûts reflètent votre facture.

Pour consulter votre utilisation de Workflow Automation :
1. Accédez à [Plan & Usage][1].
1. Sous {{< ui >}}Products{{< /ui >}}, sélectionnez uniquement {{< ui >}}Workflow Runs{{< /ui >}} pour le filtre.

   Si vous disposez de plusieurs organisations Datadog, vous pouvez les filtrer sous {{< ui >}}Sub-Orgs{{< /ui >}}. Vous pouvez également filtrer davantage par équipe ou par tout autre tag dans l'onglet {{< ui >}}Usage Attribution{{< /ui >}}.

Les sources suivantes indiquent l'activité d'exécution mais ne reflètent pas la facturation :
* [Workflow Automation API][7] : fournit des informations granulaires, telles que [toutes les instances d'un workflow donné][12].
* [Workflows Overview dashboard][2] : affiche les métriques d'exécution avant l'application des règles de facturation. Par exemple, il comptabilise les exécutions issues des automatisations répertoriées dans la section [Automatisations incluses](#included-automations), qui ne sont pas facturées ; ses totaux peuvent donc être supérieurs à votre utilisation facturée.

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
[15]: /fr/actions/agents/#agent-orchestration
[16]: /fr/account_management/billing/ai_credits/