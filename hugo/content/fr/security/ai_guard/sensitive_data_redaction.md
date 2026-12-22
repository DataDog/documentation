---
aliases:
- /fr/security/ai_guard/setup/sensitive_data_redaction/
description: Masquez les informations personnelles et les secrets des messages évalués
  par AI Guard, avant que les messages n'atteignent le modèle.
further_reading:
- link: /security/ai_guard/setup/
  tag: Documentation
  text: Configurer AI Guard
- link: /security/ai_guard/setup/sdk/
  tag: Documentation
  text: SDK AI Guard
- link: /security/sensitive_data_scanner/scanning_rules/
  tag: Documentation
  text: Règles d'analyse des données sensibles
title: Masquer les données sensibles
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard utilise le Sensitive Data Scanner pour identifier les données sensibles, telles que les informations personnellement identifiables (PII), les identifiants et les secrets, dans les messages évalués par AI Guard. Les données correspondantes peuvent être hachées, remplacées par un texte personnalisé ou partiellement expurgées avant d'être envoyées au modèle. Pour remplacer chaque correspondance par une étiquette ou `****`, utilisez l'action **Redact** et saisissez la valeur comme texte de remplacement.

<div class="alert alert-warning">Le masquage des données sensibles ne fonctionne qu'avec les appels directs au SDK et l'API HTTP. Les intégrations automatiques, telles qu'OpenAI ou Anthropic, signalent les résultats du Sensitive Data Scanner, mais ne masquent pas les messages que votre application envoie au modèle. Les intégrations manuelles ne prennent pas en charge l'analyse des données sensibles. Pour masquer les données sensibles, appelez directement le SDK ou utilisez l'API HTTP, puis envoyez le contenu masqué au modèle. Consultez <a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a> et <a href="/security/ai_guard/setup/http_api/">HTTP API</a>.</div>

## Versions du SDK prises en charge {#supported-sdk-versions}

| Langage   | Version minimale     |
|------------|---------------------|
| Python     | dd-trace-py 4.14.0  |
| JavaScript | dd-trace-js 6.13.0  |
| Java       | dd-trace-java 1.67.0 |
| Ruby       | dd-trace-rb 2.44.0  |

## Configuration {#setup}

Pour activer la rédaction de données sensibles, configurez les règles de rédaction pour AI Guard, activez l'analyse des données sensibles pour votre service et appliquez les remplacements renvoyés par AI Guard.

### 1. Configurer les règles de rédaction {#1-configure-redaction-rules}

Les règles du Sensitive Data Scanner pour AI Guard sont configurées au niveau de l'organisation. Pour choisir les données qu'AI Guard doit masquer et comment elles sont remplacées :

1. Accédez à {{< ui >}}Security{{< /ui >}} > {{< ui >}}Sensitive Data Scanner{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}AI Guard{{< /ui >}}][1].
1. Créez ou modifiez un groupe d'analyse AI Guard et activez les règles pour les données sensibles que vous souhaitez détecter.

{{< img src="security/ai_guard/ai_guard_sds_configuration.png" alt="L'onglet AI Guard sur la page de configuration Sensitive Data Scanner" style="width:100%;" >}}

Sous {{< ui >}}Action on Match{{< /ui >}}, sélectionnez ce qui se passe lorsque la règle correspond à des données sensibles :

{{< img src="security/ai_guard/ai_guard_action_on_match_options.png" alt="Options d'action de Sensitive Data Scanner en cas de correspondance : Hachage, Masquage, Masquage partiel, Dissimulation et Aucune action" style="width:100%;" >}}

- **Hachage** : remplace définitivement toute la valeur correspondante par un jeton haché.
- **Masquage** : remplace définitivement toute la valeur correspondante par le texte de remplacement que vous spécifiez.
- **Masquage partiel** : occulte définitivement seule une partie de la valeur correspondante.
- **Dissimulation** : masque la valeur correspondante dans Datadog, mais préserve la valeur sous-jacente afin que les utilisateurs disposant des autorisations nécessaires puissent la révéler.
- **Aucune action** : laisse la valeur correspondante inchangée.

Pour remplacer des données sensibles par une valeur exacte avant qu'elles ne soient envoyées au modèle, sélectionnez **Redact** et saisissez un texte de remplacement tel que `[sensitive_data]` ou `****`.

{{< img src="security/ai_guard/ai_guard_redact_replacement_text.png" alt="L'action Redact sélectionnée avec un champ de texte de remplacement personnalisé" style="width:100%;" >}}

Les tags catégorisent la détection mais ne modifient pas le contenu correspondant.

<div class="alert alert-info">Cette configuration s'applique à l'ensemble de votre organisation. Les règles ne sont appliquées qu'aux services pour lesquels l'analyse des données sensibles est activée.</div>

### 2. Activer l'analyse des données sensibles pour un service {#2-enable-sensitive-data-scanning-for-a-service}

L'activation des règles de Sensitive Data Scanner pour AI Guard ne suffit pas en soi. Une fois les règles activées, vous devez également activer l'analyse des données sensibles sur le service AI Guard que vous souhaitez protéger :

1. Accédez à {{< ui >}}Security{{< /ui >}} > {{< ui >}}AI Guard{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Services{{< /ui >}}][2].
1. Modifiez la politique par défaut ou la politique du service et de l'environnement que vous souhaitez protéger.
1. Sous {{< ui >}}Sensitive data scanning{{< /ui >}}, sélectionnez l'une des options suivantes, puis enregistrez la politique :
   - {{< ui >}}Disabled{{< /ui >}} : AI Guard n'analyse pas les requêtes à la recherche de données sensibles.
   - {{< ui >}}Scanning{{< /ui >}} : AI Guard analyse les requêtes à la recherche de données sensibles et signale les résultats sur l'AI Guard span, mais renvoie les messages inchangés.
   - {{< ui >}}Scanning and redacting{{< /ui >}} : AI Guard analyse les requêtes à la recherche de données sensibles et expurge les correspondances, en suivant l'action configurée pour chaque règle.

{{< img src="security/ai_guard/ai_guard_sensitive_data_scanning.png" alt="Une politique de service AI Guard avec les options Désactivé, Analyse, et Analyse et expurgation pour l'analyse des données sensibles" style="width:100%;" >}}

La politique de service active ou désactive la configuration complète de Sensitive Data Scanner pour ce service. Configurez les données détectées et expurgées sur la [page de configuration d'AI Guard dans Sensitive Data Scanner][1].

Lorsque {{< ui >}}Scanning and redacting{{< /ui >}} est activé, AI Guard expurge le dernier message de la conversation évaluée.

<div class="alert alert-info">Comme le contexte de la conversation est construit de manière incrémentielle, AI Guard ne réanalyse pas l'historique de la conversation. Le remplacement des messages dans votre application par leurs versions expurgées relève de la responsabilité de votre implémentation du SDK. Voir <a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a>.</div>

### 3. Appliquez les remplacements d'expurgation avec le SDK {#3-apply-redaction-replacements-with-the-sdk}

Lorsque le SDK évalue des messages, la réponse d'évaluation inclut un remplacement entièrement expurgé et son chemin pour chaque valeur qu'une règle configurée modifie. Le SDK applique ces remplacements à une copie de la conversation évaluée et la renvoie avec le résultat de l'évaluation. Transmettez cette conversation au modèle et conservez-la dans l'état de votre application, afin que les données sensibles ne quittent pas votre application et ne soient pas réintroduites au tour suivant.

AI Guard analyse uniquement le dernier message de chaque appel d'évaluation et utilise les messages précédents comme contexte. Cela inclut une invite utilisateur, une réponse de l'assistant, des arguments d'appel d'outil ou un résultat d'appel d'outil lorsqu'il s'agit du dernier message évalué. Les messages précédents de la conversation ne sont pas réanalysés, le résultat contient donc la conversation complète que vous avez transmise, avec seul le dernier message expurgé. L'application des remplacements ne modifie pas les objets de message appartenant à votre application.

La manière dont vous lisez la conversation expurgée dépend du langage du SDK :

{{< tabs >}}
{{% tab "Python" %}}
<div class="alert alert-info">Le masquage des données sensibles nécessite dd-trace-py v4.14.0 ou une version ultérieure.</div>

Lorsque l'analyse et le masquage des données sensibles sont activés pour votre service, le résultat de l'évaluation contient l'intégralité de la conversation que vous avez transmise, avec les données sensibles du dernier message masquées. Lisez-le à partir de la clé `messages` :

from ddtrace.aiguard import Message, new_ai_guard_client

client = new_ai_guard_client()

messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# L'intégralité de la conversation, avec les données sensibles du dernier message masquées {#the-full-conversation-with-the-sensitive-data-in-the-last-message-replaced}
redacted_messages = result.messages

```

The `evaluate` method never modifies the messages you pass to it. When a replacement applies, it returns a redacted copy of the conversation; otherwise, it returns the same list object.

To inspect what Sensitive Data Scanner matched, read the `sds` key. Each finding reports the rule that matched, its category, and the location of the match in the messages you sent:

```py
for finding in result.sds:
    print(finding["rule_display_name"])  # for example, Social Security Number
    print(finding["rule_tag"])           # for example, social_security_number
    print(finding["category"])           # for example, pii
    print(finding["location"]["path"])   # for example, messages[1].content
```

Chaque résultat comporte également `matched_text`, ainsi que les décalages `start_index` et `end_index_exclusive` de la correspondance dans la valeur à `location.path`. Comme `matched_text` peut contenir des données sensibles, ne le consignez pas dans les logs.

Comme AI Guard ne réanalyse pas les messages des tours précédents, remplacez la conversation dans votre application par sa version masquée avant de l'envoyer au modèle et avant de construire le tour suivant :

```py
messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages

answer = call_model(messages)
messages.append(Message(role="assistant", content=answer))
```

Sur le chemin de blocage, une décision `DENY` déclenche l'exception `AIGuardAbortError`, qui ne contient aucun message. Dans ce cas, la conversation masquée est signalée uniquement dans le span AI Guard.
{{% /tab %}}
{{% tab "Node.js" %}}
<div class="alert alert-info">Le masquage des données sensibles nécessite dd-trace-js v6.13.0 ou une version ultérieure.</div>

Lorsque l'analyse et le masquage des données sensibles sont activés pour votre service, le résultat de l'évaluation contient la conversation complète que vous avez transmise, avec les données sensibles du dernier message remplacées. Lisez-le à partir de `messages` :

```javascript
import tracer from 'dd-trace';

const messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// The full conversation, with the sensitive data in the last message replaced
const redactedMessages = result.messages
```

La méthode `evaluate` applique les remplacements à une copie de la conversation, de sorte que vos propres objets de message ne sont jamais modifiés.

Pour inspecter ce que le Sensitive Data Scanner a trouvé, lisez `sds`. Chaque résultat indique la règle ayant détecté une correspondance, sa catégorie et l'emplacement de cette correspondance dans les messages que vous avez envoyés :

```javascript
for (const finding of result.sds) {
  console.log(finding.rule_display_name) // for example, Social Security Number
  console.log(finding.rule_tag)          // for example, social_security_number
  console.log(finding.category)          // for example, pii
  console.log(finding.location.path)     // for example, messages[1].content
}
```

Chaque résultat comporte également `matched_text`, ainsi que les décalages `start_index` et `end_index_exclusive` de la correspondance dans la valeur à `location.path`. Comme `matched_text` peut contenir des données sensibles, ne le consignez pas dans les logs.

Comme AI Guard ne réanalyse pas les messages des tours précédents, remplacez la conversation dans votre application par sa version masquée avant de l'envoyer au modèle et avant de construire le tour suivant :

```javascript
import tracer from 'dd-trace';

let messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = result.messages

const answer = await callModel(messages)
messages.push({ role: 'assistant', content: answer })
```

Lorsque le blocage est activé, une décision `DENY` rejette la promesse avec `AIGuardAbortError`, qui ne contient aucun message. Dans ce cas, AI Guard ne signale la conversation masquée que sur le span AI Guard.
{{% /tab %}}
{{% tab "Java" %}}
<div class="alert alert-info">Le masquage des données sensibles nécessite dd-trace-java v1.67.0 ou une version ultérieure.</div>

Lorsque l'analyse et le masquage des données sensibles sont activés pour votre service, le résultat de l'évaluation contient la conversation complète que vous avez transmise, avec les données sensibles du dernier message remplacées. Lisez-le avec `getMessages()` :

```java
import datadog.trace.api.aiguard.AIGuard;

final List<AIGuard.Message> messages = Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
);

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// The full conversation, with the sensitive data in the last message replaced
final List<AIGuard.Message> redactedMessages = evaluation.getMessages();
```

La méthode `evaluate` applique les remplacements à une copie de la conversation, de sorte que ni votre liste ni vos objets de message ne sont modifiés. Lorsqu'aucun remplacement ne s'applique, elle renvoie la même liste que celle que vous avez transmise.

Pour inspecter ce que le Sensitive Data Scanner a trouvé, utilisez `getSds()`. Chaque résultat indique la règle ayant détecté une correspondance, sa catégorie et l'emplacement de cette correspondance dans les messages que vous avez envoyés :

```java
for (final Object entry : evaluation.getSds()) {
    final Map<String, Object> finding = (Map<String, Object>) entry;
    final Map<String, Object> location = (Map<String, Object>) finding.get("location");

    System.out.println(finding.get("rule_display_name")); // for example, Social Security Number
    System.out.println(finding.get("rule_tag"));          // for example, social_security_number
    System.out.println(finding.get("category"));          // for example, pii
    System.out.println(location.get("path"));             // for example, messages[1].content
}
```

Chaque résultat comporte également `matched_text`, ainsi que les décalages `start_index` et `end_index_exclusive` de la correspondance dans la valeur à `location.path`. Comme `matched_text` peut contenir des données sensibles, ne le consignez pas dans les logs.

Comme AI Guard ne réanalyse pas les messages des tours précédents, remplacez la conversation dans votre application par sa version masquée avant de l'envoyer au modèle et avant de construire le tour suivant :

```java
import datadog.trace.api.aiguard.AIGuard;

List<AIGuard.Message> messages = new ArrayList<>(Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
));

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = new ArrayList<>(evaluation.getMessages());

final String answer = callModel(messages);
messages.add(AIGuard.Message.message("assistant", answer));
```

Lorsque le blocage est activé, une décision `DENY` lève l'exception `AIGuard.AIGuardAbortError`, qui ne contient aucun message. Dans ce cas, AI Guard ne signale la conversation masquée que sur le span AI Guard.
{{% /tab %}}
{{% tab "Ruby" %}}
<div class="alert alert-info">Le masquage des données sensibles nécessite dd-trace-rb v2.44.0 ou une version ultérieure.</div>

Lorsque l'analyse et le masquage des données sensibles sont activés pour votre service, le résultat de l'évaluation contient la conversation complète que vous avez transmise, dans laquelle les données sensibles du dernier message ont été remplacées. Lisez-le avec `messages` :

```ruby
result = Datadog::AIGuard.evaluate(
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
)

# The full conversation, with the sensitive data in the last message replaced
redacted_messages = result.messages
```

Pour inspecter ce que le Sensitive Data Scanner a détecté, lisez `sds_findings`. Chaque résultat indique la règle ayant détecté une occurrence, sa catégorie et l'emplacement de cette occurrence dans les messages que vous avez envoyés. Le champ `redaction_replacements` répertorie chaque remplacement appliqué par AI Guard, avec son `path` et son `replacement`. Comme les résultats peuvent contenir des données sensibles, ne les consignez pas dans les logs.

Comme AI Guard ne réanalyse pas les messages des tours précédents, remplacez la conversation dans votre application par sa version masquée avant de l'envoyer au modèle et avant de construire le tour suivant :

```ruby
messages = [
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
]

result = Datadog::AIGuard.evaluate(*messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages.dup

answer = call_model(messages)
messages << Datadog::AIGuard.message(role: :assistant, content: answer)
```

Lorsque le blocage est activé, une décision `DENY` déclenche `Datadog::AIGuard::AIGuardAbortError`, qui ne contient aucun message. Dans ce cas, AI Guard ne signale la conversation masquée que sur le span AI Guard.
{{% /tab %}}
{{< /tabs >}}

Pour désactiver la rédaction dans le traceur tout en conservant la détection et le signalement, définissez `DD_AI_GUARD_REDACTION_ENABLED=false` dans l'environnement de votre application. L'évaluation continue de s'exécuter et les résultats sont toujours signalés, mais le SDK renvoie les messages inchangés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/configuration/ai-guard
[2]: https://app.datadoghq.com/security/ai-guard/settings/services