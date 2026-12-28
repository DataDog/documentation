---
description: Définissez les actions de remédiation que Bits peut entreprendre, où
  elles s'appliquent et qui doit les approuver.
further_reading:
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Corrigez automatiquement les problèmes d'infrastructure avec Bits Autonomous
    Operations
site_support_id: bits_remediation
title: Bits Guardrails
---
Les garde-fous permettent aux administrateurs de définir les actions de remédiation que Bits peut entreprendre, où ces actions s'appliquent et qui doit les approuver. Par exemple, un garde-fou {{< ui >}}Ask{{< /ui >}} pour `rollbackDeployment` limité à `service:checkout` avertit les approbateurs prédéfinis avant que Bits n'annule un déploiement du service de validation des commandes.

Bits ne peut entreprendre une action de remédiation que lorsqu'un garde-fou couvre à la fois l'action et la ressource qu'elle cible. Si aucun garde-fou ne couvre une action, Bits peut recommander l'action mais ne peut pas l'exécuter. Pour plus d'informations sur la façon d'autoriser Bits à agir sur votre infrastructure, consultez [Infrastructure Actions][5].

Les garde-fous autorisent les actions via des [Execution Policies][2]. Lorsque vous créez un garde-fou {{< ui >}}Ask{{< /ui >}}, Datadog crée automatiquement une politique d'exécution `[Bits Guardrail]` correspondante.

## Prérequis {#requirements}

- La création de garde-fous nécessite les autorisations `guardrails_read` et `guardrails_write`. Activez-les dans [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][3].
- Pour approuver les actions couvertes par des garde-fous, les approbateurs doivent disposer des autorisations `bits_investigations_write` et `guardrails_read` dans leur rôle. Les approbateurs doivent également être désignés dans le garde-fou {{< ui >}}Ask{{< /ui >}}, individuellement ou par l'intermédiaire d'une équipe ou d'un rôle.

## Créer un garde-fou {#create-a-guardrail}

Pour créer un garde-fou :

1. Accédez à [{{< ui >}}Bits Guardrails{{< /ui >}}][1] et cliquez sur {{< ui >}}Create Guardrail{{< /ui >}}.
1. Sélectionnez le type d'infrastructure à cibler.
1. Sélectionnez une ou plusieurs actions disponibles que le garde-fou doit cibler. Par exemple, pour une intégration Kubernetes, vous pouvez sélectionner des actions telles que le retour en arrière des déploiements, l'application de correctifs aux objets Kubernetes ou leur suppression.
1. Ajoutez des tags qui identifient les ressources auxquelles le garde-fou s'applique, tels que `service:checkout`. Pour plus d'informations sur la façon dont plusieurs tags fonctionnent ensemble, consultez la section [À propos du ciblage des ressources avec des tags](#about-targeting-resources-with-tags).
1. Pour les actions et le périmètre sélectionnés, décidez quand Bits peut agir :
   - {{< ui >}}Allow{{< /ui >}} : Bits peut exécuter l'action sans approbation.
   - {{< ui >}}Ask{{< /ui >}} : Nécessite l'approbation de l'utilisateur avant que Bits n'exécute des actions. Choisissez au moins une équipe, un rôle ou une personne pouvant approuver.
   - {{< ui >}}Deny{{< /ui >}} : Bits peut recommander une action mais ne peut pas l'exécuter.
1. (Facultatif) Sélectionnez l'espace de travail et le canal Slack où Bits publie des messages. Cela nécessite l'[intégration Slack][4]. Pour un canal privé, invitez d'abord l'application Datadog dans le canal.

   La façon dont Bits utilise le canal dépend du type de garde-fou :
   - Pour un garde-fou {{< ui >}}Ask{{< /ui >}}, activez {{< ui >}}Notify when approval is needed{{< /ui >}}. Bits publie les demandes d'approbation sur le canal. Pour approuver depuis Slack, chaque approbateur doit lier son compte Slack à Datadog.
   - Pour un garde-fou {{< ui >}}Allow{{< /ui >}}, Bits publie une notification sur le canal lorsqu'il exécute une action sans approbation.
1. À l'étape de révision, saisissez un nom pour le garde-fou, puis enregistrez-le.

## À propos du ciblage des ressources avec des tags {#about-targeting-resources-with-tags}

Les tags que vous ajoutez à un garde-fou définissent son périmètre.

Les tags des garde-fous doivent respecter les exigences suivantes :

- Les tags doivent correspondre exactement aux tags de la ressource dans Datadog. Si les tags ne correspondent pas exactement, la ressource cible n'est pas couverte par le garde-fou.
- Les caractères génériques ne sont pas pris en charge.

Lorsque vous ajoutez deux tags ou plus, Bits utilise la logique suivante pour cibler les ressources :

- Si les tags ont la même clé mais des valeurs différentes, le garde-fou s'applique aux ressources qui ont _l'une_ des valeurs. Par exemple, si vous incluez les tags `env:staging` et `env:prod`, le garde-fou s'applique aux ressources dans `staging` ou `prod`.
- Si les tags ont des clés différentes, le garde-fou s'applique uniquement aux ressources qui ont _tous_ les tags. Par exemple, si vous incluez les tags `service:checkout` et `kube_deployment:checkout`, le garde-fou s'applique uniquement aux ressources qui possèdent les deux tags.

## À propos des garde-fous qui se recoupent {#about-overlapping-guardrails}

Si plusieurs garde-fous couvrent la même action et la même ressource, le garde-fou le plus restrictif s'applique. {{< ui >}}Deny{{< /ui >}} prévaut sur {{< ui >}}Ask{{< /ui >}}, et {{< ui >}}Ask{{< /ui >}} prévaut sur {{< ui >}}Allow{{< /ui >}}. Si plusieurs garde-fous {{< ui >}}Ask{{< /ui >}} couvrent la même action et la même ressource, tout approbateur désigné dans l'un de ces garde-fous peut approuver l'action.

Par exemple, supposons qu'un garde-fou {{< ui >}}Deny{{< /ui >}} soit limité à `env:prod` et qu'un garde-fou {{< ui >}}Ask{{< /ui >}} soit limité à `service:checkout` et `env:prod`. Pour les ressources `checkout` dans `prod`, le garde-fou {{< ui >}}Deny{{< /ui >}} s'applique.

[1]: https://app.datadoghq.com/bits/settings/guardrails
[2]: /fr/actions/execution_policies/
[3]: https://app.datadoghq.com/organization-settings/roles
[4]: /fr/integrations/slack/
[5]: /fr/bits_ai/bits_remediation/infrastructure_actions/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}