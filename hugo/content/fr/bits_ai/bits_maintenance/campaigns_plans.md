---
description: Découvrez comment Bits Maintenance utilise des campagnes et des plans
  pour déployer des mises à niveau de logiciels open source sur vos clusters Kubernetes
  par phases dans un ordre défini.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentation
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentation
  text: Configurer Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentation
  text: Instructions et mémoires de mise à niveau de Bits Maintenance
- link: /containers/monitoring/
  tag: Documentation
  text: Container Monitoring
title: Campagnes et plans
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Bits Maintenance est en Preview. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

[Bits Maintenance][1] organise les mises à niveau en campagnes et en plans. Une [campagne](#campaigns) effectue une mise à niveau en plusieurs phases. Chaque phase comprend une ou plusieurs [installations](#installations) d'un projet logiciel, et chaque installation possède son propre [plan](#plans). Un plan utilise les [instructions de mise à niveau][7] de votre équipe et répertorie les étapes que Bits suit pour mettre à niveau cette installation.

## Campagnes {#campaigns}

Bits Maintenance crée une campagne pour coordonner le déploiement de plusieurs [installations](#installations) d'un projet logiciel sur votre parc en suivant des phases dans un ordre défini.

Une campagne peut mettre à niveau un projet logiciel sur de nombreux clusters, ou plusieurs projets logiciels sur un seul cluster.

{{< img src="bits_ai/maintenance/campaigns.png" alt="La page Campaigns de Bits Maintenance, affichant les mises à niveau recommandées pour Argo CD, cert-manager et ExternalDNS, ainsi qu'une liste des campagnes actives avec leur activité Bits et la progression des phases" style="width:100%;" >}}

### Installations {#installations}

Une installation est une instance d'un projet logiciel pris en charge déployée dans un cluster Kubernetes. Bits Maintenance suit ensemble les charges de travail qui composent cette instance. Par exemple, le contrôleur, le webhook et l'injecteur d'autorité de certification (CA) déployés par une `cert-manager`release Helm comptent comme une seule installation.

### Campagnes de projet ou campagnes de cluster {#project-campaigns-vs-cluster-campaigns}

Il existe deux types de campagnes : les campagnes de projet et les campagnes de cluster. Chaque type indique le point de départ de la campagne :

- **Campagne de projet** : Commencez par choisir un projet logiciel et mettez à niveau ses installations sur tous les clusters ou sur certains d'entre eux.
    - Les campagnes de projet peuvent définir un [ordre de déploiement][3] — par exemple, les clusters de développement d'abord, puis la préproduction, puis la production.
- **Campagne de cluster** : Commencez par choisir un cluster et mettez à niveau tous les projets logiciels qui y sont déployés ou certains d'entre eux.

### Créer une campagne {#create-a-campaign}

Pour créer une campagne dans Datadog :
1. Accédez à [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Campaigns{{< /ui >}}][5].
1. Cliquez sur {{< ui >}}Create Campaign{{< /ui>}}.
1. Choisissez un [type de campagne](#project-campaigns-vs-cluster-campaigns) : {{< ui >}}Project{{< /ui>}} ou {{< ui >}}Cluster{{< /ui>}}.
1. Remplissez les champs requis, puis cliquez sur {{< ui >}}Create Campaign{{< /ui>}}.

## Plans {#plans}

Un plan décrit la mise à niveau d'une [installation](#installations) d'un projet logiciel. Chaque plan comporte plusieurs étapes. Les étapes courantes d'un plan incluent les vérifications préalables, les périodes de stabilisation (soaks), les étapes de validation de fusion des pull requests et les vérifications postérieures. Bits utilise vos [instructions de mise à niveau][7] lors de la création de plans pour les adapter à la manière de travailler spécifique de votre organisation.

Le [profil opérationnel][4] détermine si Bits a besoin de votre approbation avant d'exécuter un plan.

Vous pouvez afficher les étapes du plan dans un diagramme de workflow interactif :

{{< img src="bits_ai/maintenance/plan_steps.png" alt="L'onglet Steps d'un plan Bits Maintenance pour mettre à niveau AWS Load Balancer Controller de 2.17.1 vers 3.4.3, montrant un diagramme des étapes du workflow comprenant une vérification préalable, une pull request d'infrastructure en tant que code (IaC), une étape de validation de fusion et une période de stabilisation" style="width:100%;" >}}

Pendant qu'un plan est en attente d'approbation, vous pouvez ajouter [des étapes personnalisées](#custom-steps) et supprimer n'importe quelle étape, à l'exception des vérifications préalables et postérieures.

### Étapes personnalisées {#custom-steps}

Une étape personnalisée peut être :
- **Human** : Nécessite qu'une personne effectue une action avant que le plan ne se poursuive.
- **Workflow** : Exécute un [Datadog Workflow][2] et attend qu'il se termine avant que le plan ne se poursuive.

Datadog enregistre chaque étape personnalisée que vous créez, afin que vous puissiez la réutiliser dans d'autres plans.

Pour ajouter une étape personnalisée à un plan :
1. Accédez à [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Plans{{< /ui>}}][6].
1. Sélectionnez un plan en attente d'approbation.
1. Cliquez sur {{< ui >}}Revise Plan{{< /ui>}}.
1. Dans le diagramme de workflow interactif, survolez une flèche et cliquez sur {{< ui >}}Insert custom step{{< /ui>}}.
1. Ajoutez une étape personnalisée existante que votre équipe a déjà créée, ou créez-en une :
    - Pour ajouter une étape personnalisée existante, sélectionnez-la, puis cliquez sur {{< ui >}}Add Step{{< /ui>}}.
    - Pour créer une étape personnalisée :
        1. Cliquez sur {{< ui >}}Create Custom Step{{< /ui>}}.
        1. Sélectionnez {{< ui >}}Human{{< /ui>}} ou {{< ui >}}Workflow{{< /ui>}}, puis remplissez les champs.
        1. Cliquez sur {{< ui >}}Create and Add Step{{< /ui>}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_maintenance/
[2]: /fr/actions/workflows/
[3]: /fr/bits_ai/bits_maintenance/setup/#step-5-optional-create-a-rollout-order
[4]: /fr/bits_ai/bits_maintenance/setup/#step-4-recommended-create-an-operational-profile
[5]: https://app.datadoghq.com/bits-ai/maintenance/campaigns
[6]: https://app.datadoghq.com/bits-ai/maintenance/plans
[7]: /fr/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions