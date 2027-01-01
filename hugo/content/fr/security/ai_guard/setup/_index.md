---
aliases:
- /fr/security/ai_guard/onboarding/
description: Configurez AI Guard pour évaluer et bloquer les prompts, réponses et
  appels d'outils non sécurisés dans vos agents IA.
further_reading:
- link: https://www.datadoghq.com/blog/detect-when-your-ai-agent-copies-a-self-replicating-prompt-injection/
  tag: Blog
  text: Détectez quand votre agent IA copie une injection de prompt auto-réplicable
title: Configurer AI Guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Configurez AI Guard pour commencer à évaluer les prompts, réponses et appels d'outils des agents afin de détecter les menaces. Après la configuration, la politique par défaut surveille chaque évaluation, et vous pouvez [commencer à bloquer les requêtes non sécurisées][1] lorsque vous êtes prêt.

AI Guard se connecte aux agents IA via des intégrations automatiques, des intégrations manuelles, le SDK ou l'API HTTP. La configuration varie selon la méthode d'intégration :

- **Intégrations automatiques, intégrations manuelles et SDK** : Effectuez toutes les étapes. À l'étape 3, choisissez la méthode adaptée au langage et aux bibliothèques de votre agent.
- **API HTTP** : Confirmez les autorisations à l'étape 1 et créez les clés à l'étape 2, puis suivez les instructions de l'[API HTTP][8]. Les étapes restantes ne s'appliquent pas à l'API HTTP.

AI Guard protège chaque agent en tant que service distinct. Effectuez ces étapes pour chaque service que vous souhaitez protéger.

## 1. Vérifier les prérequis {#prerequisites}

Vérifiez que vous disposez des autorisations Datadog, du Datadog Agent et de la version du SDK Datadog dont AI Guard a besoin. L'API HTTP nécessite uniquement les autorisations.

### Autorisations {#permissions}

Certaines étapes de configuration nécessitent des autorisations Datadog spécifiques. Un administrateur peut avoir besoin de créer un rôle avec ces autorisations et de vous l'attribuer :

| Autorisation | ID | Type | Description |
| --- | --- | --- | --- |
| {{< ui >}}AI Guard Evaluate{{< /ui >}} | `ai_guard_evaluate` | Write | Requis pour appeler l'API d'évaluation AI Guard et pour créer une clé d'application avec le périmètre `ai_guard_evaluate`. |
| {{< ui >}}AI Guard View{{< /ui >}} | `ai_guard_view` | Read | Requis pour afficher l'interface utilisateur d'AI Guard, y compris les signaux, les spans et les paramètres en lecture seule. |
| {{< ui >}}AI Guard Write{{< /ui >}} | `ai_guard_write` | Write | Requis pour modifier la configuration d'AI Guard, notamment les politiques, les règles personnalisées et l'analyse des données sensibles. |
| {{< ui >}}Security Notification Rules Read{{< /ui >}} | `security_monitoring_notification_profiles_read` | Read | Requis pour afficher les règles de notification pour les signaux de sécurité AI Guard. |
| {{< ui >}}Security Notification Rules Write{{< /ui >}} | `security_monitoring_notification_profiles_write` | Write | Requis pour créer et modifier les règles de notification pour les signaux de sécurité AI Guard. |
| {{< ui >}}Security Rules Read{{< /ui >}} | `security_monitoring_rules_read` | Read | Requis pour afficher les règles de détection AI Guard. |
| {{< ui >}}Security Rules Write{{< /ui >}} | `security_monitoring_rules_write` | Write | Requis pour créer et modifier les règles de détection AI Guard. |
| {{< ui >}}Security Signals Read{{< /ui >}} | `security_monitoring_signals_read` | Read | Requis pour afficher les signaux de sécurité AI Guard. |
| {{< ui >}}Security Signals Write{{< /ui >}} | `security_monitoring_signals_write` | Write | Requis pour effectuer le triage des signaux de sécurité AI Guard. |
| {{< ui >}}User Access Manage{{< /ui >}} | `user_access_manage` | Write | Requis uniquement pour restreindre l'accès aux spans AI Guard avec Data Access Control. |

### Datadog Agent et SDK Datadog {#datadog-agent-and-datadog-sdk}

Les intégrations automatiques, les intégrations manuelles et le SDK s'exécutent sur le SDK Datadog et envoient les données AI Guard via le Datadog Agent. L'Agent doit être en cours d'exécution et accessible depuis votre application. L'API HTTP ne nécessite ni Datadog Agent ni SDK Datadog.

AI Guard nécessite ces versions minimales du SDK Datadog :

| Langage | SDK Datadog | Version minimale |
| --- | --- | --- |
| Python | `dd-trace-py` | 4.13.0 |
| Node.js | `dd-trace-js` | 5.122.0 ou 6.11.0 |
| Java | `dd-trace-java` | 1.54.0 |
| Ruby | `dd-trace-rb` | 2.44.0 |

Certaines fonctionnalités nécessitent une version ultérieure, comme l'évaluation des réponses en streaming et le masquage des données sensibles. Chaque page liste ses propres exigences.

Pour profiter de toutes les fonctionnalités d'AI Guard, utilisez la dernière version du SDK Datadog pour votre langage.

<div class="alert alert-info">
<p>Par défaut, l'exécution du SDK Datadog et de l'Agent active d'autres produits Datadog, qui sont facturés séparément d'AI Guard :</p>
<ul>
<li>Le SDK Datadog envoie des traces APM complètes.
<ul>
<li>Pour désactiver le traçage APM tout en conservant AI Guard, définissez <code>DD_APM_TRACING_ENABLED=false</code>. Les spans AI Guard atteignent toujours Datadog, et le <code>AI Guard Default</code> filtre de rétention les conserve pendant 30 jours sans les facturer en tant que spans indexés.</li>
<li>Ne définissez pas <code>DD_TRACE_ENABLED=false</code>, car ce paramètre désactive également les spans et les intégrations AI Guard.</li>
</ul>
</li>
<li>L'Agent transmet les données d'Infrastructure Monitoring. Pour désactiver Infrastructure Monitoring, définissez <code>DD_INFRASTRUCTURE_MODE=none</code>. Ce paramètre nécessite l'Agent 7.77.0 ou une version ultérieure.</li>
</ul>
</div>

## 2. Créer des clés d'API et d'application {#create-keys}

AI Guard authentifie chaque évaluation avec une clé d'API Datadog et une clé d'application ; votre application a donc besoin des deux avant de pouvoir envoyer des évaluations.

1. Créez une clé d'API et une clé d'application. Consultez [Clés d'API et d'application][2].
1. Lorsque vous ajoutez des [périmètres][3] à la clé d'application, ajoutez le périmètre `ai_guard_evaluate`. L'utilisateur qui crée la clé d'application doit disposer de l'autorisation {{< ui >}}AI Guard Evaluate{{< /ui >}}.
1. Stockez les deux clés là où votre application lit ses variables d'environnement. Chaque page d'intégration répertorie les variables à définir.

## 3. Instrumenter votre application {#instrumentation}

Instrumentez chaque agent IA avec la méthode d'intégration qui correspond à son langage et à ses bibliothèques, afin qu'AI Guard puisse évaluer le trafic du modèle.

AI Guard identifie chaque agent protégé par ses valeurs `DD_SERVICE` et `DD_ENV`, et applique des politiques par service et par environnement. Utilisez le même nom de service que celui que l'agent signale à l'APM. L'onglet {{< ui >}}Discover{{< /ui >}} d'AI Guard répertorie les services d'agents IA de votre organisation et indique ceux qu'AI Guard protège, en fonction du nom du service.

### Trouver le langage et les bibliothèques de l'agent {#find-the-agent-language-and-libraries}

Si vous ne savez pas quel langage ou quelles bibliothèques d'IA un agent utilise, consultez sa page de service APM.

1. Dans {{< ui >}}APM{{< /ui >}}, ouvrez la page de service de l'agent.
1. Repérez l'icône du langage à côté du nom du service.
1. Ouvrez le menu déroulant {{< ui >}}operation{{< /ui >}}. Les opérations telles que `openai.request`, `anthropic.request`, `langchain.request` ou `litellm.request` indiquent quelles bibliothèques d'IA l'agent appelle.

### Choisir une méthode d'intégration {#choose-an-integration-method}

La méthode d'intégration appropriée dépend de la manière dont un agent accède à son modèle, ainsi que du langage et des bibliothèques qu'il utilise. Choisissez la première méthode d'intégration qui s'applique à l'agent :

1. Si le trafic du modèle de l'agent passe par LiteLLM Proxy, utilisez l'[intégration LiteLLM Proxy][4].
1. Si l'agent utilise l'un de ces frameworks d'IA ou bibliothèques clientes, utilisez l'[intégration automatique][5] ou l'[intégration manuelle][6] correspondante :

   | Framework ou bibliothèque | Langage | Méthode |
   | --- | --- | --- |
   | LangChain | Python | Intégration automatique |
   | SDK OpenAI | Python, Node.js | Intégration automatique |
   | SDK Anthropic | Python, Node.js | Intégration automatique |
   | AI SDK | Node.js | Intégration automatique |
   | RubyLLM | Ruby | Intégration automatique |
   | Amazon Strands | Python | Intégration manuelle |

1. Si aucune intégration ne couvre le framework de l'agent, mais que l'agent est écrit en Python, Node.js, Java ou Ruby, utilisez le [SDK][7].
1. Si aucun de ces cas ne s'applique, utilisez l'[API HTTP][8]. Les évaluations par API HTTP ne créent pas de spans ; elles n'apparaissent donc sur aucune page AI Guard dans Datadog et ne génèrent aucun signal. Ignorez les étapes de configuration restantes et suivez plutôt les instructions de l'API HTTP.

## 4. (Facultatif) Limiter l'accès aux spans AI Guard {#limit-access}

Vous pouvez limiter l'accès aux spans AI Guard, car ils peuvent contenir des informations sensibles : les prompts, les réponses et les données d'appels d'outils de vos agents.

Vous devez disposer de l'autorisation {{< ui >}}User Access Manage{{< /ui >}} pour effectuer cette tâche.

1. Dans {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}, créez un jeu de données restreint dont le périmètre est limité à {{< ui >}}APM data{{< /ui >}}.
1. Appliquez le filtre `resource_name:ai_guard`.
1. Accordez l'accès au jeu de données à des rôles ou des équipes spécifiques.

## Vérifier la configuration {#verify}

Confirmez qu'AI Guard évalue le trafic des agents provenant des intégrations automatiques, des intégrations manuelles et du SDK.

Les évaluations de l'API HTTP n'apparaissent ni dans l'onglet {{< ui >}}Discover{{< /ui >}} ni dans l'onglet {{< ui >}}Investigate{{< /ui >}}. Pour vérifier une configuration d'API HTTP, consultez [Vérifier la configuration de l'API HTTP][10].

1. Envoyez plusieurs requêtes via l'agent.
1. Dans AI Guard, vérifiez la configuration :
   - Sur l'onglet {{< ui >}}Discover{{< /ui >}}, recherchez le service de l'agent. Une fois ses évaluations arrivées, le service apparaît sous {{< ui >}}Protected by AI Guard{{< /ui >}}.
   - Sur l'onglet {{< ui >}}Investigate{{< /ui >}}, confirmez que les évaluations de l'agent apparaissent.

## Dépannage : les spans AI Guard n'apparaissent pas {#troubleshooting-ai-guard-spans-dont-appear}

Si les spans AI Guard pour l'agent n'apparaissent pas, vérifiez ces causes dans l'ordre :

1. **AI Guard n'est pas activé.** Définissez `DD_AI_GUARD_ENABLED=true`. La variable est définie par défaut sur `false`, et lorsqu'elle n'est pas définie :
   - Les intégrations automatiques n'évaluent rien.
   - Les appels SDK dans Node.js, Java et Ruby renvoient `ALLOW` sans appeler AI Guard.
   - Les intégrations manuelles et les appels SDK Python continuent d'effectuer des évaluations, mais les spans AI Guard n'incluent pas les messages évalués.
1. **Les clés sont invalides ou ne disposent pas du périmètre requis.** Si les appels d'évaluation échouent avec une erreur 401, confirmez que la clé d'API et la clé d'application sont valides. Si les appels d'évaluation échouent avec une erreur 403, confirmez que la clé d'application possède le périmètre `ai_guard_evaluate`.
1. **L'Agent n'est pas accessible.** Confirmez que le Datadog Agent est en cours d'exécution et que votre application peut s'y connecter.
1. **Le filtre de rétention par défaut est désactivé ou modifié.** Le filtre de rétention `AI Guard Default` conserve les spans AI Guard. Si le filtre est désactivé ou si sa requête ne correspond plus aux spans AI Guard, les spans n'apparaissent pas. Réactivez ou restaurez le filtre. Pour plus de détails, consultez la section [Filtres de rétention par défaut][11] de la page de rétention des traces.
1. **Le service ou l'environnement n'est pas défini.** Confirmez que `DD_SERVICE` et `DD_ENV` sont définis, afin qu'AI Guard puisse faire correspondre l'agent à sa politique et l'afficher dans Discover.

Pour confirmer que le SDK Datadog atteint AI Guard, vérifiez la métrique `datadog.ai_guard.evaluations` pour votre service. Si la métrique est supérieure à zéro mais que les spans n'apparaissent pas, la cause est la rétention des spans, et non AI Guard.

[1]: /fr/security/ai_guard/policies/#blocking-policy
[2]: /fr/account_management/api-app-keys/
[3]: /fr/account_management/api-app-keys/#scopes
[4]: /fr/security/ai_guard/setup/manual_integrations/#litellm-proxy
[5]: /fr/security/ai_guard/setup/automatic_integrations/
[6]: /fr/security/ai_guard/setup/manual_integrations/
[7]: /fr/security/ai_guard/setup/sdk/
[8]: /fr/security/ai_guard/setup/http_api/
[10]: /fr/security/ai_guard/setup/http_api/#verify
[11]: /fr/tracing/trace_pipeline/trace_retention/#default-retention-filters

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}