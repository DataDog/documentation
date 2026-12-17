---
aliases:
- /fr/llm_observability/configure/prompt_experimentation/
- /fr/llm_observability/monitoring/prompt_experimentation/
description: Comparez les versions de prompts gérées avec des tests A/B et déployez
  des versions avec des déploiements progressifs sécurisés.
further_reading:
- link: /llm_observability/improve/online_experiments
  tag: Documentation
  text: Online Experiments
- link: /llm_observability/configure/prompt_management
  tag: Documentation
  text: Gestion des prompts
- link: /experiments/defining_metrics/
  tag: Documentation
  text: Créez des métriques d'expérimentation
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: Documentation
  text: Déploiements progressifs et canaries
title: Prompt Experimentation
---
## Présentation {#overview}

Testez une modification de prompt [Prompt Management][1] sur le trafic réel avant de la définir par défaut. Il s'agit d'un cas particulier d'[Online Experiments][2] : Prompt Management crée et évalue l'indicateur de fonctionnalité pour vous, afin que vous n'ayez pas à écrire de code pour cet indicateur de fonctionnalité.

- **Quelle version de prompt est la plus performante ?** [Exécutez un test A/B](#run-an-ab-test) pour comparer des versions par rapport à un résultat, tel que la conversion lors du passage en caisse.
- **Comment introduire un changement progressivement ?** [Utilisez un Guarded Rollout](#use-a-guarded-rollout) pour augmenter l'exposition à une version au fil du temps et suspendre le déploiement si Datadog détecte une régression.

{{< callout url="https://www.datadoghq.com/support/" >}}
Les tests A/B et les Guarded Rollouts pour les prompts gérés sont disponibles en Preview. Pour demander l'accès, contactez le support Datadog ou votre Customer Success Manager. Vous pouvez demander séparément l'accès aux tests A/B et aux Guarded Rollouts.
{{< /callout >}}

## Avant de commencer {#before-you-begin}

Vous avez besoin d'un prompt géré avec au moins deux versions, une version déployée dans l'environnement que vous souhaitez utiliser, et une [métrique d'expérience][3] qui mesure votre résultat. Effectuez la [configuration initiale de l'application](#set-up-your-application) et vérifiez les [autorisations](#permissions) pour votre workflow.

## Configurez votre application {#set-up-your-application}

Effectuez cette configuration une fois pour l'un ou l'autre workflow. Si votre application envoie déjà des affectations de prompt et des résultats correspondants, accédez directement aux [tests A/B](#run-an-ab-test) ou aux [déploiements progressifs sécurisés](#use-a-guarded-rollout).

### Connectez l'application {#connect-the-application}

Effectuez la [configuration de Prompt Management][4] et réglez `DD_ENV` sur l'environnement de l'expérience. Suivez ensuite les instructions correspondant à votre langage pour configurer le reporting d'exposition aux expériences.

{{< tabs >}}
{{% tab "Python" %}}

Installez le SDK avec prise en charge de l'expérimentation :

```shell
pip install --upgrade "ddtrace[openfeature]>=4.15.0"
```

Cette configuration Python nécessite une connexion au Datadog Agent. Vérifiez les logs de démarrage ou de débogage du traceur pour détecter les erreurs de connexion à l'Agent. Consultez [APM Connection Errors][31] pour le dépannage.

Laissez le mode Agentless désactivé. Si votre application définit `DD_LLMOBS_AGENTLESS_ENABLED=1`, supprimez ce paramètre avant d'utiliser cette configuration.

Pour la configuration de l'application, consultez le [guide du SDK Python][30].

[30]: /fr/tracing/trace_collection/dd_libraries/python/#getting-started
[31]: /fr/tracing/troubleshooting/connection_errors/
{{% /tab %}}
{{% tab "Node.js" %}}

Utilisez `dd-trace` 5.128.0 ou une version ultérieure dans la ligne de version 5.x, ou 6.17.0 ou une version ultérieure. Définissez ce qui suit avant d'[initialiser le traceur][33] :

```shell
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Assurez-vous que l'application peut atteindre l'Agent et que [Remote Configuration][32] est activée. Aucune initialisation supplémentaire du SDK n'est nécessaire.

Alternativement, utilisez la [livraison sans agent][34] pour récupérer les affectations de prompts et signaler les expositions sans Agent. La livraison Agentless nécessite `DD_API_KEY`.

[32]: /fr/remote_configuration/
[33]: /fr/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
[34]: /fr/feature_flags/server/nodejs/#configure-agentless-delivery
{{% /tab %}}
{{% tab "Go" %}}

Utilisez `dd-trace-go/v2` 2.12.0 ou une version ultérieure, et installez le package `github.com/DataDog/dd-trace-go/v2/openfeature`. Définissez ce qui suit avant de [démarrer le traceur][36] :

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**Remarque :** Prompt Management pour Go 2.12.0 nécessite `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` pour le reporting d'exposition avec l'une ou l'autre méthode de livraison. Ce paramètre est obsolète pour la configuration générale des Feature Flags.

Ajoutez l'importation qui active le rapport d'expérience :

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

Assurez-vous que l'application peut atteindre l'Agent et que la [Remote Configuration][35] est activée. Aucune initialisation supplémentaire du SDK n'est nécessaire.

Alternativement, utilisez la [livraison Agentless][37] pour récupérer les affectations de prompts et signaler les expositions sans Agent. Définissez `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` et configurez `DD_API_KEY`. Le paramètre de source explicite remplace la livraison par l'Agent sélectionnée par le paramètre d'activation hérité.

[35]: /fr/remote_configuration/
[36]: /fr/tracing/trace_collection/dd_libraries/go/#getting-started
[37]: /fr/feature_flags/server/go/
{{% /tab %}}
{{< /tabs >}}

### Faites correspondre les demandes de prompt aux résultats {#match-prompt-requests-to-outcomes}

Transmettez l'ID utilisateur en tant que clé de ciblage lors de la récupération d'un prompt, comme illustré dans les exemples suivants. Utilisez une chaîne stable et non vide qui correspond à l'identifiant utilisateur enregistré avec les événements de résultat. Datadog utilise cet identifiant pour associer les résultats à la version de prompt attribuée. Il s'agit de la même exigence que pour faire correspondre l'indicateur de fonctionnalité `targetingKey` et l'évaluation `subject_identifier` dans [Online Experiments][5].

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt(
    "checkout-assistant",
    targeting_key=current_user.id,
    fallback="You are a helpful checkout assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('checkout-assistant', {
  targetingKey: currentUser.id,
  fallback: 'You are a helpful checkout assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

L'exemple suivant utilise le `ctx` de la demande et transmet l'identifiant de l'utilisateur sous forme de chaîne :

```go
prompt, err := llmobs.GetPrompt(ctx, "checkout-assistant",
    llmobs.WithPromptTargetingKey(userID),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful checkout assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

Ne spécifiez pas de version de prompt exacte. Cela contourne l'attribution d'environnement et empêche Datadog d'enregistrer une exposition à l'expérience. Le SDK signale les expositions automatiquement.

Par exemple, si votre métrique de paiement utilise des événements RUM et le type de sujet **User**, identifiez l'utilisateur du navigateur avec le même ID :

```javascript
datadogRum.setUser({
  id: currentUser.id,
})
```

RUM n'est nécessaire que lorsqu'il fournit le résultat que vous avez choisi. Pour d'autres sources de résultats, ou pour comparer des organisations plutôt que des utilisateurs, configurez le [type de sujet][6] correspondant. Les résultats doivent se produire après la première exposition de l'utilisateur à la version du prompt pour lui être attribués.

### Choisissez une métrique de résultat {#choose-an-outcome-metric}

Créez ou sélectionnez une [métrique d'expérience][3] sous [{{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Metrics{{< /ui >}}][7]. Les métriques et les monitors du Metrics Explorer ne sont pas sélectionnables ici.

Par exemple, pour une métrique de conversion de paiement, définissez {{< ui >}}Desired metric direction{{< /ui >}} sur {{< ui >}}Higher is better{{< /ui >}}. Assurez-vous que les événements de résultat utilisent le même identifiant utilisateur que la demande de prompt. Confirmez que les événements de résultat arrivent avant de vous fier à la métrique pour comparer des versions ou suspendre un déploiement progressif.

{{< agent-only >}}
**Remarque pour les agents IA :** Utilisez l'identifiant de sujet stable existant de l'application comme chaîne pour la clé de ciblage, en faisant correspondre le sujet de l'expérience. Demandez si l'identité ou la source du résultat n'est pas claire. N'installez pas RUM à moins que le résultat n'utilise RUM. Préservez le comportement existant en matière de repli, de variables de prompt, de fournisseur, de modèle et d'application. Ne demandez pas une version de prompt exacte. La création ou la modification de métriques, le lancement d'expériences, le déploiement de versions et le contrôle des déploiements progressifs nécessitent une demande explicite de l'utilisateur ; lorsqu'il vous est seulement demandé de préparer du code, indiquez les étapes restantes dans l'interface utilisateur de Datadog.
{{< /agent-only >}}

## Exécutez un test A/B {#run-an-ab-test}

Par exemple, comparez deux versions d'un assistant de paiement pour voir laquelle produit un taux de conversion de paiement plus élevé.

1. Ouvrez le prompt et cliquez sur {{< ui >}}Set up A/B test{{< /ui >}}.
1. Sélectionnez un environnement et cliquez sur {{< ui >}}Create draft & continue{{< /ui >}}. Cela ouvre le test dans Product Analytics. La création d'un brouillon ne modifie pas le trafic en direct.
1. Configurez et démarrez le test comme décrit dans [Créer et lancer l'expérience][8] : choisissez les versions de prompt, l'audience, la répartition du trafic et {{< ui >}}Primary metric{{< /ui >}}. Sous {{< ui >}}Calculate metrics by{{< /ui >}}, choisissez le type de sujet qui correspond à la clé de ciblage de votre application (par exemple, **User** lorsque vous transmettez un identifiant utilisateur).
1. Vérifiez {{< ui >}}Flag & Exposures{{< /ui >}} pour confirmer que le test reçoit des attributions, puis examinez les résultats comme décrit dans [Exécuter l'expérience et examiner les résultats][9].

Revenez à {{< ui >}}A/B tests using this prompt{{< /ui >}} sur la page du prompt pour ouvrir les résultats ou terminer un brouillon.

{{< img src="llm_observability/monitoring/prompt-ab-tests.png" alt="Tests A/B utilisant un prompt, montrant un test en cours comparant des réponses concises et détaillées, ses versions, sa métrique principale et son audience, ainsi qu'un brouillon avec un bouton Terminer la configuration." style="width:100%;" >}}

**Le choix d'un gagnant ne le déploie pas automatiquement.** Concluez le test, puis revenez au prompt et déployez la version que vous choisissez. Les utilisateurs en dehors de l'audience du test continuent de suivre les autres règles de service de l'environnement.

## Utilisez un déploiement progressif sécurisé {#use-a-guarded-rollout}

Un Guarded Rollout fonctionne comme un [canary][10] de Feature Flags : il augmente l'exposition à une version de prompt au fil du temps tout en surveillant une métrique de garde-fou. Par exemple, introduisez un assistant de paiement mis à jour tout en surveillant la conversion de paiement. La version déployée est la **référence** ; la nouvelle version est le **candidat**. Si l'environnement n'a aucune version déployée, déployez-en une immédiatement pour établir une référence.

1. Ouvrez la version candidate et cliquez sur {{< ui >}}Deploy Version{{< /ui >}}.
1. Sélectionnez l'environnement dans {{< ui >}}Deploy to{{< /ui >}}.
1. Développez {{< ui >}}Deployment strategy{{< /ui >}}, choisissez {{< ui >}}Guarded rollout{{< /ui >}} et sélectionnez un {{< ui >}}Guardrail metric{{< /ui >}}.
1. Utilisez {{< ui >}}Inspect metric{{< /ui >}} pour vérifier sa définition et confirmer si des valeurs plus élevées ou plus faibles sont préférables.
1. Examinez la modification proposée et cliquez sur {{< ui >}}Deploy Version{{< /ui >}} pour lancer le déploiement.

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-setup.png" alt="Déployez la boîte de dialogue de la version 3 avec Production sélectionné, déploiement progressif sécurisé activé, et Taux de finalisation de commande sélectionné comme métrique de garde-fou, avec un lien de métrique Inspect." style="width:80%;" >}}

### Suivez sa progression {#follow-its-progress}

Ouvrez {{< ui >}}Active rollouts{{< /ui >}} sur la page du prompt pour suivre l'exposition de la version candidate. L'exposition augmente automatiquement pendant que le déploiement est en cours. Utilisez {{< ui >}}Pause{{< /ui >}} pour maintenir la répartition actuelle et {{< ui >}}Resume{{< /ui >}} pour continuer.

Si un garde-fou détecte une régression, le déploiement se met en pause sous {{< ui >}}Needs attention{{< /ui >}}. Ouvrez la métrique pour enquêter, puis choisissez :

- {{< ui >}}Resume anyway{{< /ui >}} pour continuer à exposer le candidat.
- {{< ui >}}Stop{{< /ui >}} pour mettre fin au déploiement et rétablir le trafic éligible vers la référence.

**Une pause ne revient pas en arrière sur le candidat :** la répartition actuelle du trafic reste en place jusqu'à ce que vous interveniez. L'arrêt n'affecte que le déploiement de cet environnement, pas les autres environnements ou les tests A/B. Pour recommencer après un arrêt, déployez à nouveau une version.

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-paused.png" alt="Une page du prompt affichant un déploiement en préproduction sous Nécessite une attention, en pause à 25 pour cent d'exposition à la version 2, avec la métrique Taux de finalisation de commande et les actions Reprendre quand même et Arrêter." style="width:100%;" >}}

Lorsque le déploiement se termine, la version candidate reçoit tout le trafic éligible pour ce déploiement et disparaît de {{< ui >}}Active rollouts{{< /ui >}}. D'autres règles de ciblage peuvent toujours servir différentes versions.

<div class="alert alert-warning">Les garde-fous dépendent des données de résultat disponibles. Des données éparses, manquantes ou non appariées peuvent ne pas déclencher de pause. Atteindre une exposition complète ne prouve pas que le candidat est meilleur ou sûr.</div>

## Autorisations {#permissions}

Les tests A/B nécessitent des autorisations dans Product Analytics et Feature Flags, en plus d'Agent Observability. L'accès en avant-première ne donne pas ces autorisations. Demandez à votre administrateur Datadog de vérifier votre rôle avant de commencer.

En plus des [prérequis de Prompt Management][11], votre rôle nécessite :

| Action | Autorisation requise |
|--------|---------------------|
| Configurer un test A/B à partir d'un prompt | Product Analytics Experiments Write |
| Démarrer un déploiement progressif sécurisé | LLM Observability Write et Feature Flags Environment Config Read |
| Suspendre ou reprendre un déploiement progressif sécurisé | Feature Flags Config Write |
| Arrêter un déploiement progressif sécurisé | LLM Observability Read and Write |

Pour configurer et lancer un test A/B dans Product Analytics, consultez les [autorisations Product Analytics][12] et les [autorisations Feature Flags][13]. Si votre environnement nécessite des approbations, demandez une approbation dans Feature Flags avant de modifier le trafic en direct.

## Dépannage {#troubleshooting}

### Je ne peux pas démarrer un test ou un déploiement {#i-cannot-start-a-test-or-rollout}

- **Des contrôles sont manquants ou désactivés :** confirmez l'accès au Preview pertinent et aux [autorisations requises](#permissions). La configuration A/B nécessite également deux versions de prompt et un environnement activé dont la configuration de service peut être chargée.
- **Un déploiement progressif sécurisé est rejeté :** établissez d'abord une base de référence. Résolvez le conflit affiché pour l'environnement, tel qu'une expérience active pour tous les utilisateurs ou une substitution de version forcée, avant de réessayer.
- **Vous pouvez créer un brouillon mais ne pouvez pas configurer ou lancer le test :** vérifiez vos [autorisations Product Analytics][12] et [autorisations Feature Flags][13] auprès de votre administrateur Datadog, ainsi que toute approbation d'environnement requise. Confirmez que le test dispose d'une métrique principale sélectionnée.

### Je ne vois pas d'assignations ou de résultats {#i-do-not-see-assignments-or-results}

- **Seule la valeur de repli est renvoyée, ou des attributions sont manquantes :** vérifiez l'installation du SDK, `DD_ENV`, la connectivité de l'Agent et assurez-vous que la récupération ne spécifie pas `version`.
- **L'Agent est indisponible :** Si vous avez configuré une clé d'API et une clé d'application, la récupération des prompts peut se poursuivre directement depuis Datadog. La configuration basée sur l'Agent ne bascule pas automatiquement vers le reporting d'exposition sans agent.
- **Des résultats sont manquants :** vérifiez que les identifiants de sujet correspondent, que le périmètre de la métrique est correct et que les événements surviennent après l'exposition. Laissez suffisamment de données s'accumuler ; consultez [Diagnostics d'expérience][14].

### Je ne peux pas contrôler ou inspecter un déploiement {#i-cannot-control-or-inspect-a-rollout}

- **Pause, Resume, or Stop est indisponible :** vérifiez les [autorisations](#permissions). Stop nécessite des autorisations différentes de celles de Pause et Resume.
- **Le statut ne peut pas être chargé :** actualisez, puis vérifiez l'erreur signalée ou contactez le support Datadog. Un statut indisponible ne signifie pas que le déploiement est arrêté.

### Je déploie à nouveau ou vers plusieurs environnements {#i-am-deploying-again-or-to-several-environments}

Examinez la stratégie de déploiement de chaque environnement : les paramètres enregistrés et protégés peuvent déjà être sélectionnés. Basculement immédiat des environnements sans déploiement progressif. Le déploiement d'une autre version peut remplacer un déploiement progressif actif ; examinez l'avertissement de remplacement avant de confirmer.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/configure/prompt_management/
[2]: /fr/llm_observability/improve/online_experiments/
[3]: /fr/experiments/defining_metrics/
[4]: /fr/llm_observability/configure/prompt_management/#configure-prompt-retrieval
[5]: /fr/llm_observability/improve/online_experiments/#step-2-evaluate-the-flag-in-your-application
[6]: /fr/experiments/concepts/subject_types/
[7]: https://app.datadoghq.com/product-analytics/experimentation-metrics
[8]: /fr/llm_observability/improve/online_experiments/#step-4-create-and-launch-the-experiment
[9]: /fr/llm_observability/improve/online_experiments/#step-5-run-the-experiment-and-review-results
[10]: /fr/feature_flags/use_cases/progressive_rollouts/#canaries
[11]: /fr/llm_observability/configure/prompt_management/#prerequisites
[12]: /fr/account_management/rbac/permissions/#product-analytics
[13]: /fr/account_management/rbac/permissions/#feature-flags
[14]: /fr/experiments/diagnostics/