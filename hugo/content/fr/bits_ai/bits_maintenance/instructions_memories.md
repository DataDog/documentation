---
description: Apprenez à Bits Maintenance comment votre équipe effectue les mises à
  niveau grâce aux instructions de mise à niveau, et gérez les mémoires qu'il enregistre
  à partir de vos réponses.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentation
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentation
  text: Configurer Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentation
  text: Campagnes et plans Bits Maintenance
- link: /containers/monitoring/
  tag: Documentation
  text: Container Monitoring
title: Instructions de mise à niveau et mémoires
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Bits Maintenance est en Preview. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

Utilisez les instructions de mise à niveau et les mémoires pour apprendre à [Bits Maintenance][1] comment votre équipe travaille. Bits utilise ces informations lors de l'élaboration de [campagnes et plans][2] pour votre équipe.

## Instructions de mise à niveau {#upgrade-instructions}

Fournissez des instructions de mise à niveau à Bits Maintenance pour lui apprendre comment votre équipe effectue les mises à niveau, par exemple qui fait quoi, dans quel ordre, et quels dépôts ou flux de travail utiliser.

Bits Maintenance dispose d'instructions de mise à niveau par défaut, qu'il combine avec les instructions que vous fournissez pour élaborer des campagnes de mise à niveau. Affichez les instructions par défaut sur {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}} > {{< ui >}}View Default Instructions{{< /ui >}}.

### Ajouter des instructions de mise à niveau {#add-upgrade-instructions}

Pour ajouter des instructions de mise à niveau :
1. Accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}}.
1. Cliquez sur {{< ui >}}Create Instructions{{< /ui>}}.
1. Remplissez les champs :
    - {{< ui >}}Instructions name{{< /ui>}} : Saisissez un identifiant pour ces instructions de mise à niveau.
    - {{< ui >}}Match upgrades by tags (optional){{< /ui>}} : Pour définir le périmètre d'application de ces instructions de mise à niveau aux clusters, projets, espaces de noms ou environnements, sélectionnez une ou plusieurs balises. Laissez ce champ vide pour que ces instructions s'appliquent à toutes les mises à niveau.
    - {{< ui >}}Your runbook{{< /ui>}} : Décrivez votre processus de mise à niveau, par exemple qui fait quoi, dans quel ordre, et quels dépôts ou flux de travail utiliser.
1. Cliquez sur {{< ui >}}Create Draft for Review{{< /ui >}}.
    - Bits Maintenance analyse les instructions que vous avez saisies pour en faire un modèle de plan.

{{< img src="bits_ai/maintenance/upgrade_instructions.png" alt="Un ensemble d'instructions de mise à niveau nommé Platform Component Upgrades, affichant les étapes intégrées et personnalisées regroupées dans les sections Before the upgrade et Upgrade changes and merge gates" style="width:100%;" >}}

## Mémoires {#memories}

Pendant que Bits Maintenance crée ou exécute un plan, il peut s'interrompre pour vous poser une question. Si vous sélectionnez {{< ui >}}Remember this answer{{< /ui >}} lorsque vous répondez, Bits enregistre votre réponse en tant que mémoire afin que vous n'ayez pas à répondre à la même question une nouvelle fois.

Pour afficher les mémoires que Bits a collectées, ou pour supprimer une mémoire, accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Memories{{< /ui>}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_maintenance/
[2]: /fr/bits_ai/bits_maintenance/campaigns_plans/