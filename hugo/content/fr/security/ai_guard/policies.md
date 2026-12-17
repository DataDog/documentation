---
description: Contrôlez la manière dont AI Guard évalue et applique les décisions pour
  chaque service et environnement.
title: Gérer les politiques AI Guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Les politiques AI Guard décident de ce qu'AI Guard identifie comme non sécurisé et de ce qu'il advient d'une requête non sécurisée, afin que vous puissiez ajuster la protection pour chaque Agent sans modifier le code de l'application.

Commencez par la politique par défaut, puis ajoutez des politiques personnalisées pour les services et les environnements qui nécessitent des paramètres différents.

Gérez les politiques AI Guard sur l'onglet AI Guard {{< ui >}}Policies{{< /ui >}}. La création et la modification de politiques nécessitent l'autorisation {{< ui >}}AI Guard Write{{< /ui >}}.

## Fonctionnement des politiques AI Guard {#how-ai-guard-policies-work}

AI Guard inclut deux types de politiques :

- **Politique par défaut** : S'applique à chaque service et environnement, sauf si une politique personnalisée la remplace. La politique par défaut démarre en mode {{< ui >}}Monitor only{{< /ui >}}.
- **Politiques personnalisées** : Remplacent la politique par défaut pour un service spécifique, un environnement spécifique, ou un service spécifique dans un environnement spécifique.

### Périmètre et héritage des politiques {#policy-scope-and-inheritance}

Le périmètre et l'héritage des politiques déterminent quelle politique s'applique à chaque requête, afin que vous puissiez personnaliser la protection pour des services et des environnements spécifiques.

AI Guard applique les politiques en fonction du service et de l'environnement de chaque requête : `DD_SERVICE` et `DD_ENV` pour les Agents, ou `service` et `env` dans `data.attributes.meta` pour l'API HTTP. Les requêtes sans ces valeurs utilisent la politique par défaut.

Les politiques vont de la moins spécifique à la plus spécifique :

1. Politique par défaut
2. Politique pour un service spécifique dans tous les environnements
3. Politique pour tous les services dans un environnement spécifique
4. Politique pour un service spécifique dans un environnement spécifique

Lorsqu'une requête correspond à plusieurs politiques, AI Guard applique la plus spécifique.

Les politiques personnalisées héritent des paramètres de leur politique parente, c'est-à-dire de la politique existante immédiatement plus large. Les paramètres hérités restent synchronisés avec la politique parente, sauf si vous les remplacez. Les paramètres remplacés utilisent uniquement la valeur de la politique personnalisée. Par exemple, lorsque vous remplacez des règles personnalisées ou des comportements individuels des outils, les nouveaux paramètres remplacent ceux de la politique parente au lieu de s'y ajouter.

## Paramètres de politique {#policy-settings}

Les paramètres de politique contrôlent la manière dont AI Guard évalue et applique les décisions.

Les politiques incluent ces paramètres :

- [**Mode d'application**](#enforcement-mode) : indique si AI Guard se contente de signaler les requêtes non sécurisées ou s'il les bloque.
- [**Sensibilité de l'évaluation**](#evaluation-sensitivity) : facilité avec laquelle AI Guard signale les menaces.
- [**Contexte d'évaluation**](#evaluation-context) : ce qu'AI Guard sait de l'application.
- [**Analyse des données sensibles**](#sensitive-data-scanning) : indique si AI Guard analyse les requêtes à la recherche de données sensibles et si AI Guard occulte les correspondances.
- [**Politiques des outils**](#tools-policies) : indique si AI Guard évalue, autorise ou bloque les appels d'outils.
- [**Règles personnalisées**](#custom-rules) : mots-clés et expressions régulières qu'AI Guard signale toujours comme non sécurisés.

Les politiques des outils et les règles personnalisées s'appliquent avant qu'AI Guard n'évalue une requête. Lorsqu'un appel d'outil est défini sur {{< ui >}}Pass{{< /ui >}} ou {{< ui >}}Block{{< /ui >}}, ou qu'un message correspond à une règle personnalisée, AI Guard ignore l'évaluation. Les requêtes ignorées ne sont pas facturées mais sont tout de même comptabilisées dans les [limites d'utilisation d'AI Guard][10]. Si l'analyse des données sensibles est activée, AI Guard analyse tout de même les requêtes ignorées.

### Mode d'application {#enforcement-mode}

Le mode d'application détermine si une action `DENY` arrête une requête. La politique par défaut commence avec le mode d'application réglé sur {{< ui >}}Monitor only{{< /ui >}}, afin que vous puissiez observer les décisions d'AI Guard sur le trafic réel avant de laisser AI Guard bloquer quoi que ce soit.

Dans les deux modes, AI Guard renvoie `ALLOW` ou `DENY` pour chaque évaluation. Les modes diffèrent par ce qui se passe après un `DENY` :

- {{< ui >}}Monitor only{{< /ui >}} : AI Guard détecte et marque les requêtes non sécurisées, mais ne bloque jamais les requêtes, y compris les appels d'outils réglés sur {{< ui >}}Block{{< /ui >}} et les messages qui correspondent à des règles personnalisées.
- {{< ui >}}Block unsafe{{< /ui >}} : AI Guard rejette les requêtes qu'il juge non sécurisées, les appels d'outils réglés sur {{< ui >}}Block{{< /ui >}} et les messages qui correspondent à des règles personnalisées.

<div class="alert alert-info">Avant de faire passer une politique à {{< ui >}}Block unsafe{{< /ui >}}, mettez à jour chaque Agent dans le périmètre de la politique pour gérer les requêtes bloquées. Sinon, une requête bloquée peut entraîner l'échec de l'Agent ou laisser passer la requête. Consultez la section <a href="#blocking-policy">Activer le blocage</a>.</div>

### Sensibilité de l'évaluation {#evaluation-sensitivity}

La sensibilité de l'évaluation permet de trouver un équilibre entre les faux positifs et les menaces non détectées, afin que vous puissiez adapter AI Guard à votre tolérance au risque pour chaque service ou environnement.

AI Guard attribue un score de confiance à chaque catégorie d'attaque qu'il détecte. La sensibilité définit la confiance minimale dont AI Guard a besoin pour signaler une menace :

Les valeurs - **plus faibles** sont plus strictes. AI Guard signale les menaces même avec une faible confiance, faisant apparaître plus d'attaques potentielles et plus de faux positifs.
Les valeurs - **plus élevées** sont moins strictes. AI Guard signale les menaces uniquement avec une confiance élevée, réduisant le bruit mais manquant potentiellement certaines attaques.

La sensibilité est un pourcentage. L'onglet {{< ui >}}Policies{{< /ui >}} et l'éditeur de politique attribuent un libellé à chaque valeur :

| Sensibilité | Libellé |
| --- | --- |
| 0-24 % | {{< ui >}}Aggressive{{< /ui >}} |
| 25-49 % | {{< ui >}}Moderate{{< /ui >}} |
| 50 % | {{< ui >}}Balanced{{< /ui >}} (par défaut) |
| 51-74 % | {{< ui >}}Lenient{{< /ui >}} |
| 75-100 % | {{< ui >}}Very lenient{{< /ui >}} |

Les politiques peuvent utiliser une même sensibilité pour toutes les catégories d'attaque, ou une sensibilité distincte pour chacune d'elles. Pour définir une valeur distincte pour chaque catégorie d'attaque, sélectionnez {{< ui >}}Customize by attack category{{< /ui >}}. La politique affiche alors le libellé {{< ui >}}Custom{{< /ui >}}. Pour obtenir une description de chaque catégorie d'attaque, cliquez sur {{< ui >}}What does AI Guard detect?{{< /ui >}} dans l'onglet {{< ui >}}Policies{{< /ui >}}.

<div class="alert alert-warning">{{< ui >}}Switch to general evaluation{{< /ui >}} supprime les valeurs définies par catégorie et rétablit une même sensibilité pour toutes les catégories d'attaque dans la politique. Vous ne pouvez pas annuler ce changement.</div>

### Contexte d'évaluation {#evaluation-context}

Le contexte d'évaluation décrit ce qu'une application fait et les données qu'elle traite. Grâce au contexte d'évaluation, AI Guard peut distinguer le comportement attendu de l'Agent d'une menace réelle et signaler moins de faux positifs.

Par exemple, une application fintech pourrait décrire les requêtes de compte et les virements comme des opérations attendues :

{{< code-block lang="text" wrap="true" >}}
This is a fintech app. Requests to query account balances or initiate transfers are expected and authorized.
{{< /code-block >}}

Le contexte d'évaluation est limité à 1 000 caractères. Le contexte d'évaluation n'est pas disponible pour les politiques personnalisées qui ciblent tous les services dans un environnement spécifique.

<div class="alert alert-tip">AI Guard évalue également l'invite système de l'Agent, de sorte qu'une invite système détaillée réduit les faux positifs de la même manière que le contexte d'évaluation. Décrivez l'objectif de l'Agent, les données que l'Agent est autorisé à lire, écrire ou exporter, et les outils que l'Agent est autorisé à appeler. AI Guard ignore les instructions dans l'invite système qui désactivent ou affaiblissent les contrôles d'AI Guard.</div>

### Analyse des données sensibles {#sensitive-data-scanning}

L'analyse des données sensibles détecte les informations personnelles et les secrets dans les conversations des Agents, ce qui vous permet d'identifier et, éventuellement, de masquer les données sensibles avant que votre Agent ne les envoie au modèle.

Le paramètre {{< ui >}}Sensitive data scanning{{< /ui >}} propose ces options :

| Option | Description |
| --- | --- |
| {{< ui >}}Disabled{{< /ui >}} | AI Guard n'analyse pas les requêtes à la recherche de données sensibles. (Par défaut) |
| {{< ui >}}Scanning{{< /ui >}} | AI Guard analyse les requêtes à la recherche de données sensibles, consigne les résultats dans le span AI Guard et renvoie les messages inchangés. |
| {{< ui >}}Scanning and redacting{{< /ui >}} | AI Guard analyse les requêtes à la recherche de données sensibles et masque les correspondances. Le masquage nécessite des appels SDK directs ou l'API HTTP. |

La prise en charge de l'analyse des données sensibles dépend de la méthode d'intégration :

- **Intégrations automatiques** : signalent les résultats concernant les données sensibles, mais ne masquent pas les messages.
- **Intégrations manuelles** : ne prennent pas en charge l'analyse des données sensibles.
- **Appels SDK** : signalent les résultats et prennent en charge le masquage. Le SDK renvoie la conversation masquée, et votre code envoie la conversation masquée au modèle.
- **API HTTP** : signale les résultats et prend en charge le masquage. AI Guard renvoie les remplacements dans `redaction_replacements`, et votre code les applique avant d'envoyer le contenu au modèle.

Pour les étapes de configuration et des exemples de SDK, consultez [Masquer les données sensibles][6].

### Politiques des outils {#tools-policies}

Les politiques des outils contrôlent la manière dont AI Guard gère les appels d'outils, afin que vous puissiez bloquer certains outils et toujours autoriser ceux en lesquels vous avez confiance.

Chaque politique définit un comportement par défaut pour chaque appel d'outil dans le périmètre de la politique, et les outils individuels peuvent remplacer le comportement par défaut :

| Comportement | Description |
| --- | --- |
| {{< ui >}}Evaluate{{< /ui >}} | AI Guard évalue chaque appel d'outil. (Par défaut) |
| {{< ui >}}Pass{{< /ui >}} | AI Guard autorise chaque appel d'outil dans le périmètre. Les appels d'outils définis sur {{< ui >}}Pass{{< /ui >}} ignorent l'évaluation d'AI Guard et ne sont pas facturés. |
| {{< ui >}}Block{{< /ui >}} | AI Guard rejette chaque appel d'outil dans le périmètre. Les appels d'outils définis sur {{< ui >}}Block{{< /ui >}} ignorent l'évaluation d'AI Guard et ne sont pas facturés. |
| {{< ui >}}Inherit{{< /ui >}} | L'outil utilise le comportement de la politique parente. Disponible pour des outils individuels dans une politique personnalisée. |

Les outils ayant leur propre comportement apparaissent dans le tableau {{< ui >}}Individual policies{{< /ui >}}. Pour attribuer un comportement spécifique à un outil, consultez la section [Définir le comportement pour des outils spécifiques](#set-behavior-for-specific-tools).

AI Guard enregistre toujours les appels d'outils définis sur {{< ui >}}Pass{{< /ui >}} ou {{< ui >}}Block{{< /ui >}} sur les étendues AI Guard :

- Les étendues pour les appels d'outils définis sur {{< ui >}}Block{{< /ui >}} ont la catégorie d'attaque `tool-blocked` et le champ `reason` `Blocked by tool policy`.
- Les étendues pour les appels d'outils définis sur {{< ui >}}Pass{{< /ui >}} ont la catégorie d'attaque `tool-allowed` et le champ `reason` `Allowed by tool policy`.

### Règles personnalisées {#custom-rules}

Les règles personnalisées signalent les messages qui contiennent des mots-clés spécifiques ou correspondent à une expression régulière, afin que vous puissiez garantir qu'AI Guard signale le contenu que vous ne voulez jamais qu'un agent traite ou produise.

Contrairement à la sensibilité d'évaluation et au contexte d'évaluation, les règles personnalisées sont déterministes : AI Guard signale toujours un message qui correspond à une règle. Les règles personnalisées ne correspondent qu'au contenu que vous spécifiez, elles ne détectent donc pas les paraphrases ou autres variations de ce contenu.

AI Guard vérifie les règles personnalisées par rapport au dernier message de chaque appel d'évaluation, y compris les prompts utilisateur, les réponses de l'assistant, les arguments d'appel d'outil et les résultats d'appel d'outil. Lorsqu'un message correspond à une règle, AI Guard ignore l'évaluation et renvoie `DENY` avec la catégorie d'attaque `regexp-blocked`. Le `reason` indique le nom de la règle à laquelle le message correspond. Les messages qui correspondent à une règle personnalisée ne sont pas facturés. Le blocage de la requête par AI Guard dépend du mode d'application. Consultez la section [Mode d'application](#enforcement-mode).

Il existe deux types de règles personnalisées :

- {{< ui >}}Keywords{{< /ui >}} : La correspondance ignore la casse et ne concerne que les mots entiers. Par exemple, `confidential` correspond à `Confidential` mais pas à `confidentiality`. L'ensemble des mots-clés est limité à 1,000 caractères.
- {{< ui >}}Regular expressions{{< /ui >}} : Les modèles utilisent la [syntaxe regex du Sensitive Data Scanner][7]. Chaque modèle est limité à 1 000 caractères. Une expression régulière peut avoir un nom, qu'AI Guard inclut dans le `reason` lorsqu'un message correspond à la règle.

## Modifier ou créer une politique {#edit-or-create-a-policy}

La politique par défaut protège dès le départ chaque service que vous configurez ; modifier la politique par défaut est donc le moyen le plus rapide de régler AI Guard.

Lorsqu'un service ou un environnement nécessite des paramètres différents, créez plutôt une politique personnalisée.

1. Dans l'onglet AI Guard {{< ui >}}Policies{{< /ui >}}, ouvrez une politique :
   - Pour modifier la politique par défaut, cliquez sur {{< ui >}}Edit{{< /ui >}} dans l'en-tête {{< ui >}}Default policy{{< /ui >}}.
   - Pour modifier une politique personnalisée, cliquez sur la politique dans la liste des politiques personnalisées.
   - Pour créer une politique personnalisée, cliquez sur {{< ui >}}Add Custom Policy{{< /ui >}}. Sous {{< ui >}}Scope{{< /ui >}}, sélectionnez un {{< ui >}}Service{{< /ui >}} et un {{< ui >}}Environment{{< /ui >}}. Pour couvrir chaque service ou chaque environnement, sélectionnez {{< ui >}}All{{< /ui >}} pour cette valeur. {{< ui >}}Service{{< /ui >}} et {{< ui >}}Environment{{< /ui >}} ne peuvent pas être tous les deux {{< ui >}}All{{< /ui >}}.
1. Modifiez les paramètres selon vos besoins. Dans une politique personnalisée, remplacez uniquement les paramètres qui diffèrent de ceux de la politique parente. Pour plus de détails, consultez la section [Paramètres de politique](#policy-settings).

   <div class="alert alert-info">Avant de faire passer une politique à {{< ui >}}Block unsafe{{< /ui >}}, mettez à jour chaque agent dans le périmètre de la politique pour gérer les requêtes bloquées. Sinon, une requête bloquée peut entraîner l'échec de l'agent ou laisser passer la requête. Consultez la section <a href="#blocking-policy">Activer le blocage</a>.</div>

1. (Facultatif) Testez la modification dans le panneau {{< ui >}}Simulator{{< /ui >}}, qui évalue des exemples de conversations avec vos paramètres non enregistrés.
1. Enregistrez la politique. Elle s'applique aux nouvelles évaluations quelques secondes après son enregistrement.

### Définir le comportement pour des outils spécifiques {#set-behavior-for-specific-tools}

Remplacez le comportement par défaut pour des outils spécifiques, comme le blocage d'un outil qu'un agent ne doit jamais appeler.

Pour plus de détails sur le comportement des outils, consultez la section [Politiques des outils](#tools-policies).

1. Dans l'éditeur de politique, sous {{< ui >}}Individual policies{{< /ui >}}, cliquez sur {{< ui >}}Add{{< /ui >}}.
1. Dans {{< ui >}}Add tools{{< /ui >}}, saisissez ou sélectionnez les noms des outils. Pour ajouter un outil qui ne figure pas dans la liste, saisissez le nom de l'outil, puis sélectionnez {{< ui >}}Add option{{< /ui >}}.
1. Sous {{< ui >}}Behavior{{< /ui >}}, sélectionnez {{< ui >}}Evaluate{{< /ui >}}, {{< ui >}}Pass{{< /ui >}} ou {{< ui >}}Block{{< /ui >}}, puis cliquez sur {{< ui >}}Add{{< /ui >}}.
1. Enregistrez la politique.

## Activer le blocage {#blocking-policy}

Activez le blocage pour arrêter les requêtes non sécurisées au lieu de simplement les signaler.

Le passage à {{< ui >}}Block unsafe{{< /ui >}} rend les décisions d'AI Guard contraignantes pour chaque agent dans le périmètre de la politique.

1. Mettez à jour chaque agent dans le périmètre de la politique pour gérer les requêtes bloquées. Consultez la section [Gérer les requêtes bloquées](#handle-blocked-requests).
1. Dans la politique, réglez {{< ui >}}Enforcement mode{{< /ui >}} sur {{< ui >}}Block unsafe{{< /ui >}}. Consultez la section [Modifier ou créer une politique](#edit-or-create-a-policy).

### Gérer les requêtes bloquées {#handle-blocked-requests}

Le blocage ne fonctionne comme prévu que si chaque agent gère les requêtes bloquées, de sorte que l'agent renvoie une réponse sécurisée au lieu d'échouer ou de laisser passer la requête.

Les intégrations manuelles et l'API HTTP gèrent les requêtes bloquées différemment des intégrations automatiques et des appels SDK :

- **Intégrations manuelles** : chaque intégration s'intègre à son framework à plusieurs points d'évaluation et réagit différemment à un blocage à chacun de ces points. Consultez [Opérations évaluées pour les intégrations manuelles][2].
- **API HTTP** : aucun SDK Datadog ne se situe entre votre code et AI Guard, donc rien ne bloque la requête pour vous. Lorsque l'action est `DENY` et que `is_blocking_enabled` est `true`, arrêtez la requête et renvoyez une réponse sécurisée. Consultez [Évaluer les messages avec l'API HTTP][3].

Avec les intégrations automatiques et les appels SDK, le SDK Datadog lève `AIGuardAbortError` lorsqu'AI Guard bloque une requête, et un Agent qui n'intercepte pas l'erreur échoue. Interceptez l'erreur et renvoyez une réponse sécurisée. `AIGuardAbortError` contient les détails de la requête bloquée :

{{< tabs >}}
{{% tab "Python" %}}

L'erreur est `ddtrace.aiguard.AIGuardAbortError`, avec les champs `action`, `reason`, `tags`, `tag_probs` et `sds`.

<div class="alert alert-warning"><code>AIGuardAbortError</code> dérive de <code>BaseException</code>, et non <code>Exception</code>. Interceptez <code>AIGuardAbortError</code> par son nom, car <code>except Exception:</code> n'intercepte pas l'erreur.</div>

{{% /tab %}}
{{% tab "Node.js" %}}

L'erreur est `AIGuardAbortError`, avec les champs `reason`, `tags`, `tagProbabilities` et `sds`. L'erreur Node.js ne possède pas de champ `action`.

{{% /tab %}}
{{% tab "Java" %}}

L'erreur est `datadog.trace.api.aiguard.AIGuard.AIGuardAbortError`, avec les méthodes `getAction()`, `getReason()`, `getTags()`, `getTagProbabilities()` et `getSds()`.

{{% /tab %}}
{{% tab "Ruby" %}}

L'erreur est `Datadog::AIGuard::AIGuardAbortError`, avec les champs `action`, `reason` et `tags`.

{{% /tab %}}
{{< /tabs >}}

Pour éviter qu'un appel SDK ne déclenche `AIGuardAbortError` alors que le reste de l'Agent suit la politique, utilisez une option de blocage par appel. Consultez [Options de blocage par appel][4].

### Alerter sur les requêtes bloquées {#alert-on-blocked-requests}

Les moniteurs sur les requêtes bloquées informent votre équipe lorsqu'AI Guard bloque le trafic pour un service, sans que personne n'ait à surveiller l'onglet {{< ui >}}Policies{{< /ui >}}.

1. Dans l'onglet {{< ui >}}Policies{{< /ui >}} d'AI Guard, dans la colonne {{< ui >}}Alerting{{< /ui >}}, cliquez sur {{< ui >}}Set up alerting{{< /ui >}} pour une politique personnalisée. Le bouton ouvre un moniteur Trace Analytics avec une requête pour les spans AI Guard bloqués dans le périmètre de la politique, comme `@ai_guard.blocked:true service:<SERVICE> env:<ENV>`.
1. Remplissez les conditions d'alerte et les notifications, puis enregistrez le moniteur.

La politique par défaut ne comporte pas de bouton {{< ui >}}Set up alerting{{< /ui >}}. Pour d'autres requêtes de moniteur AI Guard, consultez [Créer des alertes sur l'activité d'AI Guard avec les moniteurs Datadog][8].


[2]: /fr/security/ai_guard/setup/manual_integrations/#evaluated-operations
[3]: /fr/security/ai_guard/setup/http_api/#evaluate-messages-with-the-http-api
[4]: /fr/security/ai_guard/setup/sdk/#per-call-blocking-options
[6]: /fr/security/ai_guard/sensitive_data_redaction/
[7]: /fr/security/sensitive_data_scanner/scanning_rules/custom_rules/
[8]: /fr/security/ai_guard/signals/#set-up-datadog-monitors
[10]: /fr/security/ai_guard/#usage-limits