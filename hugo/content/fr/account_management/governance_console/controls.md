---
description: Utiliser les contrôles de la Governance Console pour appliquer des configurations
  cohérentes et les bonnes pratiques de l'organisation dans un environnement Datadog
further_reading:
- link: https://www.datadoghq.com/blog/governance-console/
  tag: Blog
  text: Centraliser la gestion de l'observabilité avec la Datadog Governance Console
title: Contrôles
---
## Présentation {#overview}
Les contrôles de la Governance Console vérifient et font respecter les normes de l'organisation. Vous pouvez utiliser ces contrôles pour automatiser les tâches d'hygiène et de qualité qui nécessitent généralement un effort manuel, comme la gestion des clés d'API inutilisées ou l'application des normes de marquage.

## Utilisation des contrôles {#using-controls}

1. Sur la page [Controls][1] de la Governance Console, sélectionnez un contrôle. 
2. {{< ui >}}Configure detection{{< /ui >}}.

   Sous {{< ui >}}Scope detections{{< /ui >}}, saisissez les paramètres pour définir le comportement du contrôle. Les valeurs par défaut de Datadog sont basées sur les meilleures pratiques, mais vous pouvez ajuster la valeur de chaque paramètre pour assouplir ou renforcer la norme pour votre organisation.

   <div class="alert alert-info">Si vous utilisez plusieurs sous-organisations Datadog, le comportement et la portée des contrôles sont définis par organisation et ne s'étendent pas à l'ensemble des organisations.</div>

   Pour vérifier votre configuration, utilisez l'onglet {{< ui >}}Manual Mitigation{{< /ui >}} pour voir ce qui est détecté par ce contrôle.

   Si un contrôle détecte moins d'actifs que prévu, vérifiez s'il exclut les actifs sans historique d'utilisation. Par défaut, les contrôles {{< ui >}}Unused API Keys{{< /ui >}} et {{< ui >}}Unused Application Keys{{< /ui >}} ignorent les clés sans historique d'utilisation. Le contrôle {{< ui >}}Unused Dashboards{{< /ui >}} ignore également les dashboards sans historique de consultation. Pour inclure ces actifs, réglez {{< ui >}}Include Keys Without Usage History{{< /ui >}} ou {{< ui >}}Include Dashboards Without View History{{< /ui >}} sur {{< ui >}}True{{< /ui >}}. Le contrôle signale alors un actif sans historique une fois que celui-ci existe depuis plus longtemps que le seuil d'inactivité du contrôle.

3. {{< ui >}}Configure notifications{{< /ui >}}.
   
   Sous {{< ui >}}Notify users{{< /ui >}}, sélectionnez les destinataires et la fréquence des notifications. L'e-mail de notification récapitule les détections identifiées par le contrôle et non résolues. Il contient un lien vers ce contrôle dans la Governance Console pour vous permettre de les examiner et d'y remédier.
   


4. {{< ui >}}Configure automatic enforcement{{< /ui >}}.

   Lorsque {{< ui >}}Enforce control{{< /ui >}} est désactivé, un contrôle nécessite une atténuation manuelle. L'activation de {{< ui >}}Enforce control{{< /ui >}} permet d'appliquer automatiquement les mesures de mise en conformité. L'automatisation permet aux administrateurs d'effectuer les tâches de nettoyage sans examiner ni appliquer chaque modification manuellement.

   Pour {{< ui >}}Select automated mitigation{{< /ui >}}, sélectionnez une méthode d'atténuation. Si vous sélectionnez {{< ui >}}Manual{{< /ui >}} (par défaut), le contrôle détecte les actifs non conformes et vous pouvez agir manuellement en fonction de ces détections. Voir [atténuation manuelle](#manual-mitigation).

   Si vous sélectionnez {{< ui >}}Workflow{{< /ui >}}, recherchez et sélectionnez un Datadog Workflow existant à exécuter lorsque le contrôle détecte des actifs non conformes. Voir [atténuation par workflow](#workflow-mitigation).

   Après avoir sélectionné un workflow, utilisez {{< ui >}}Edit{{< /ui >}} pour afficher ou modifier le workflow complet, ou {{< ui >}}Change Associated Workflow{{< /ui >}} pour sélectionner un workflow différent.

   Pour différer l'atténuation, saisissez un nombre de jours sous {{< ui >}}Remediation Delay{{< /ui >}}. Vous pouvez différer la remédiation jusqu'à 1 semaine. Cela laisse aux administrateurs davantage de temps pour prendre d'autres mesures avant l'application automatique des mesures de mise en conformité.

## Atténuation manuelle {#manual-mitigation}

Utilisez l'onglet {{< ui >}}Manual Mitigation{{< /ui >}} pour afficher toutes les détections. 

{{< img src="account_management/governance_console/manual-mitigation-2.png" alt="L'onglet Manual Mitigation, qui affiche une liste de détections dans laquelle vous pouvez effectuer des recherches. Chaque détection propose trois options : Delay mitigation, Ignore detection et Mitigate now." style="width:100%;" >}}

Survolez chaque détection pour voir les options :
- {{< ui >}}Delay mitigation{{< /ui >}} : Différer l'atténuation de cet actif jusqu'à 1 semaine. Cela accorde un délai supplémentaire à l'administrateur ou au propriétaire pour effectuer des actions complémentaires avant que l'application automatisée n'ait lieu.
- {{< ui >}}Ignore detection{{< /ui >}} : Ignorer cette détection et ne plus en tenir compte pour l'atténuation.
- {{< ui >}}Mitigate now{{< /ui >}} : Les actifs non conformes font l'objet de mesures d'atténuation conformément à la configuration du contrôle. Cette action ne s'applique qu'une fois et ne concerne pas les détections futures. L'atténuation nécessite l'autorisation associée pour modifier cet actif. Si le contrôle est configuré avec une atténuation par workflow, un écran de confirmation s'ouvre au lieu d'appliquer immédiatement les mesures d'atténuation. Voir [atténuation par workflow](#workflow-mitigation).

## Atténuation par workflow {#workflow-mitigation}

Utilisez {{< ui >}}Workflow{{< /ui >}} comme type d'atténuation pour connecter un contrôle à un Datadog Workflow existant. Au lieu de vous appuyer sur les actions automatisées intégrées de Datadog, vous pouvez déclencher votre propre workflow de remédiation lorsqu'un contrôle détecte des actifs non conformes.

Lorsqu'un contrôle est configuré avec un workflow, celui-ci s'exécute automatiquement si {{< ui >}}Enforce control{{< /ui >}} est activé. Vous pouvez également exécuter le workflow à la demande depuis l'onglet {{< ui >}}Manual Mitigation{{< /ui >}}.

Pour exécuter manuellement une atténuation par workflow :

1. Dans l'onglet {{< ui >}}Manual Mitigation{{< /ui >}}, sélectionnez une ou plusieurs détections.
2. Cliquez sur {{< ui >}}Mitigate now{{< /ui >}}.
3. Examinez l'écran de confirmation, qui affiche les détections sélectionnées et le workflow qui sera exécuté.
4. Saisissez `Mitigate Detections` dans la zone de texte, puis cliquez sur {{< ui >}}Mitigate Detections{{< /ui >}} pour exécuter le workflow sur les détections sélectionnées.

Le statut d'exécution du workflow apparaît à côté de chaque détection dans l'onglet {{< ui >}}Manual Mitigation{{< /ui >}}.

## Tous les contrôles disponibles {#all-available-controls}

Les contrôles sont organisés par domaine d'utilisation : sécurité, optimisation des coûts et hygiène des données.

{{% collapse-content title="Security" level="h3" expanded=false id="security" %}}

Les contrôles de Security détectent et corrigent les configurations susceptibles d'accroître le risque d'incident de sécurité dans votre compte Datadog.

{{< account_management/governance_controls usage_concern="Security" >}}
{{% /collapse-content %}}

{{% collapse-content title="Optimisation des coûts" level="h3" expanded=false id="cost-optimization" %}}

Les contrôles d'optimisation des coûts détectent et corrigent les configurations susceptibles d'entraîner une augmentation des dépenses pour une utilisation à faible valeur ajoutée.

{{< account_management/governance_controls usage_concern="Cost Optimization" >}}
{{% /collapse-content %}}

{{% collapse-content title="Hygiène des données" level="h3" expanded=false id="data-hygiene" %}}

Les contrôles d'hygiène des données détectent et corrigent les configurations susceptibles d'accroître le nombre d'actifs de faible qualité ou dont le propriétaire n'est pas clairement défini.

{{< account_management/governance_controls usage_concern="Data Hygiene" >}}
{{% /collapse-content %}}

[1]: https://app.datadoghq.com/governance/controls

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}