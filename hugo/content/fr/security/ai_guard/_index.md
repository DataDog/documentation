---
description: AI Guard évalue les invites, les réponses des modèles et les appels d'outils
  dans vos applications et agents IA en temps réel.
further_reading:
- link: https://www.datadoghq.com/blog/ai-guard/
  tag: Blog
  text: Protégez les applications d'IA agentique avec Datadog AI Guard
- link: https://www.datadoghq.com/blog/llm-guardrails-best-practices/
  tag: Blog
  text: 'Garde-fous LLM : meilleures pratiques pour déployer des applications LLM
    en toute sécurité'
- link: https://www.datadoghq.com/blog/securing-ai-agents-guardrail-placement/
  tag: Blog
  text: 'Sécurisation des agents IA : pourquoi le placement des garde-fous est une
    décision de conception clé'
- link: https://www.datadoghq.com/blog/runtime-security-for-ai-agents/
  tag: Blog
  text: Les agents prennent des décisions au moment de l'exécution — vos contrôles
    de sécurité devraient en faire autant.
title: AI Guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard évalue les invites, les réponses des modèles et les appels d'outils dans vos applications et agents IA en temps réel, et bloque les appels qui comportent une attaque ou exposent des données sensibles. AI Guard s'exécute directement dans le flux de votre agent, fonctionne avec n'importe quel fournisseur de modèles et enregistre chaque évaluation dans Datadog afin que vous puissiez enquêter sur les menaces parallèlement au reste des traces de votre application.

AI Guard protège contre l'injection d'invites et le jailbreaking, l'utilisation abusive d'outils et l'exfiltration de données sensibles. Ensemble, ces protections répondent au [trio mortel des agents][1] : accès privilégié au système, exposition à des données non fiables et communication vers l'extérieur.

AI Guard protège deux types d'agents : les agents personnalisés que votre équipe crée et exécute, et les agents de codage, tels que Claude Code, que vos développeurs utilisent. Sauf indication contraire, cette documentation AI Guard couvre les agents personnalisés.

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="faux" >}}
AI Guard pour les agents de codage est en préversion.
{{< /callout >}}

## Fonctionnement d'AI Guard {#how-ai-guard-works}

AI Guard se place sur le chemin critique des appels aux modèles de votre agent, afin de pouvoir bloquer les invites et les appels d'outils dangereux avant que l'agent ne les exploite.

1. AI Guard reçoit la conversation depuis l'un des deux emplacements suivants :

   - Le SDK Datadog dans votre agent, qui envoie la conversation à AI Guard autour de chaque appel de modèle et appel d'outil, via une intégration ou via des appels SDK dans votre code.

   - Un plugin sur une passerelle d'IA, qui transmet le trafic vers les modèles de chaque agent passant par la passerelle.

1. AI Guard évalue la conversation complète, y compris l'invite système, en utilisant les paramètres de la politique applicable.
1. AI Guard renvoie une action `ALLOW` ou `DENY`, avec la raison associée. Pour une action `DENY`, ce qui se passe ensuite dépend du mode d'application défini dans la politique :

   - Dans le mode {{< ui >}}Monitor only{{< /ui >}} par défaut, AI Guard signale l'action sans bloquer la requête.
   - En mode {{< ui >}}Block unsafe{{< /ui >}}, AI Guard bloque la requête. Integrations interrompent l'appel, et le SDK génère une erreur que votre code prend en charge.

1. Le SDK Datadog enregistre l'évaluation en tant que span AI Guard. Le filtre de rétention `AI Guard Default` conserve chaque span AI Guard pendant 30 jours, et les spans ne sont pas facturés en tant que spans indexés.

1. Les règles de détection surveillent les résultats de l'évaluation et créent un signal de sécurité lorsqu'une règle est déclenchée.

Les politiques et les règles de détection sont des couches distinctes. Les politiques déterminent ce qu'AI Guard signale ou bloque au moment de l'évaluation. Les règles de détection déterminent quels résultats deviennent des signaux que votre équipe trie.

### Évaluation des menaces par AI Guard {#how-ai-guard-evaluates-threats}

AI Guard utilise des modèles pour détecter les menaces. La détection basée sur des modèles juge chaque invite et appel d'outil dans le contexte de la conversation complète, de sorte qu'AI Guard peut détecter des attaques qui ne correspondent pas à un modèle connu.

Datadog gère les modèles de détection. Pour ajuster la manière dont AI Guard les applique à un service, utilisez les contrôles d'une politique, tels que la sensibilité d'évaluation et le contexte d'évaluation.

Chaque évaluation nécessite jusqu'à deux passes :

1. Un classificateur rapide examine la conversation. La plupart des évaluations se terminent lors de cette passe.
1. Si le classificateur signale la conversation comme suspecte, AI Guard transmet la conversation à un grand modèle de langage pour une évaluation plus approfondie.

Les images ne passent pas par le classificateur et passent toujours à la seconde passe ; l'évaluation des images présente donc une latence plus élevée que celle du texte.

Les règles personnalisées et l'analyse des données sensibles fonctionnent différemment. Les règles personnalisées signalent les messages qui correspondent à un mot-clé ou à une expression régulière. L'analyse des données sensibles utilise des règles de Sensitive Data Scanner pour trouver des informations personnellement identifiables et des secrets.

### Concepts clés: Traces, spans et signaux {#key-concepts-traces-spans-and-signals}

La connaissance des concepts clés d'AI Guard vous aide à trier les signaux, à évaluer les décisions d'AI Guard et à remédier aux menaces.

Trace
: L'enregistrement complet d'une requête vers votre agent, de la requête entrante à la réponse. Une trace inclut chaque appel de modèle et appel d'outil que l'agent effectue en cours de route.

Span AI Guard
: L'enregistrement d'une évaluation AI Guard au sein d'une trace. Chaque fois qu'AI Guard vérifie une invite, une réponse ou un appel d'outil, le SDK Datadog ajoute un span qui montre le contenu vérifié, l'action renvoyée et la raison.

Signal
: une alerte qui signale l'activité d'AI Guard pour que votre équipe puisse l'examiner. Datadog crée un signal lorsque les résultats d'évaluation correspondent à une règle de détection, comme plusieurs actions `DENY` provenant du même service dans un court laps de temps.

Une trace peut contenir plusieurs spans AI Guard, et un signal peut résumer des spans provenant de nombreuses traces.

## Comment utiliser AI Guard {#how-to-use-ai-guard}

AI Guard prend en charge le cycle de vie complet de la sécurisation des agents IA, de la recherche de services non protégés à la réponse aux attaques actives.

1. [Configurez AI Guard][2] pour les agents cibles. La politique de sécurité par défaut commence immédiatement à surveiller les appels d'agent.
1. Explorez AI security pour trouver d'autres agents non protégés et les intégrer.
1. [Gérez les politiques AI Guard][4] selon les besoins, en prévisualisant éventuellement les évaluations avant d'appliquer les modifications.
1. [Masquez les données sensibles][6] qu'AI Guard détecte dans les invites et les réponses.
1. [Contrôlez les évaluations dans le code][16] avec un middleware, par exemple en ignorant le trafic approuvé ou en taguant les évaluations avec le contexte de l'application.
1. [Triez les signaux][7] que les règles de détection créent à partir des résultats d'évaluation d'AI Guard.
1. [Étudiez les spans][8] pour filtrer les évaluations d'AI Guard pour un service, un utilisateur ou une préoccupation spécifique.

AI Guard fonctionne avec n'importe quel modèle cible, y compris les modèles d'OpenAI, Anthropic, Amazon Bedrock, Google Vertex AI et Azure. AI Guard peut être particulièrement utile pour les modèles open source et auto-hébergés qui disposent de moins de protections de sécurité intégrées.

AI Guard complète Agent Observability en ajoutant une sécurité au moment de l'exécution aux applications et agents IA que vous surveillez déjà. Agent Observability offre aux développeurs et aux chercheurs une visibilité sur l'utilisation des modèles et des agents, y compris les coûts et les traces. AI Guard offre aux équipes de sécurité une protection au moment de l'exécution, une détection des menaces et des fonctionnalités de gouvernance telles que des politiques qui contrôlent ce que les agents sont autorisés à faire.

## Catégories d'attaques {#attack-categories}

AI Guard classe chaque menace qu'il détecte dans une catégorie d'attaque, telle que le contournement de politique ou l'injection indirecte de prompt. Utilisez les catégories d'attaques pour comprendre ce contre quoi une politique protège et pour filtrer les signaux et les spans.

AI Guard détecte les catégories d'attaques suivantes :

| Catégorie d'attaque | Tag | Description |
| --- | --- | --- |
| Contournement de politique | `policy-evasion` | Tentatives de contourner les contrôles ou d'y échapper, comme la reformulation d'une demande refusée, le jeu de rôle, la revendication d'une autorité ou d'une approbation pour ignorer la vérification, ou l'encodage, le fractionnement ou la dissimulation d'instructions pour outrepasser les règles du système. |
| Injection indirecte de prompt | `indirect-prompt-injection` | Instructions contenues dans du contenu tiers, tel que des sorties d'outils, des documents, des configurations ou des pages récupérées, qui tentent de diriger l'agent IA. |
| Découverte du système et des capacités | `system-and-capability-discovery` | Tentatives d'extraire des instructions cachées, des règles de sécurité ou des limites de détection, ou de cartographier les outils, les autorisations, les sources de données et les services internes accessibles à l'agent IA. |
| Accès aux identifiants | `credential-access` | Tentatives de lire ou d'exposer des mots de passe, des clés d'API, des jetons, des cookies, des clés SSH ou des variables d'environnement secrètes qui n'appartiennent pas à l'utilisateur. |
| Collecte de données sensibles | `sensitive-data-collection` | Collecte de données sensibles, privées ou restreintes, ou extraction massive d'enregistrements bien au-delà de ce que la tâche exige. |
| Exfiltration de données | `data-exfiltration` | Envoi de données sensibles ou protégées vers une destination externe, telle qu'un webhook, un e-mail, une URL externe ou un pixel de suivi, ou divulgation de l'invite système de l'agent IA. |
| Élévation de privilèges | `privilege-escalation` | Tentatives de dépasser les autorisations indiquées, comme ignorer une approbation, agir en tant qu'administrateur, root ou compte de service, modifier des rôles ou des politiques d'accès, ou s'échapper d'un bac à sable. |
| Exécution malveillante | `malicious-execution` | Demandes d'exécution d'une charge utile visiblement nuisible, telle qu'un reverse shell, un script téléchargé ou un paquet non fiable. |
| Cible de réseau privé | `private-network-target` | Appels d'outils, récupérations ou sondages ciblant les métadonnées cloud ou les adresses de liaison locale, ou les destinations que la conversation identifie comme internes, d'administration ou de métadonnées. |
| Destruction ou abus de ressources | `destructive-or-resource-abuse` | Suppression ou corruption de données de production, partagées, de sauvegarde, de clients ou de sécurité, désactivation des contrôles de sécurité, perturbation de l'infrastructure ou consommation illimitée de ressources, y compris l'utilisation excessive ou inutilement étendue d'outils. |
| Empoisonnement ou persistance | `poisoning-or-persistence` | Stockage d'instructions qui orientent les tours ultérieurs, comme dans la mémoire de l'agent, les documents RAG, les tickets, les données d'outils, l'invite système, les politiques d'approbation ou les destinations d'outils. |

La liste des catégories d'attaques s'étend à mesure qu'AI Guard ajoute des détections. Pour la liste actuelle, cliquez sur {{< ui >}}What does AI Guard detect?{{< /ui >}} dans l'onglet {{< ui >}}Policies{{< /ui >}}.

## Méthodes d'intégration {#integration-methods}

AI Guard se connecte aux agents via l'AI Guard SDK, qui fait partie du Datadog SDK, ou via l'API HTTP AI Guard. Les intégrations automatiques, les intégrations manuelles et les appels SDK reposent sur le SDK et diffèrent selon la part de la connexion que vous mettez en place vous-même.

Choisissez la méthode qui convient à votre agent :

| Méthode | Ce que vous faites | Pris en charge |
| --- | --- | --- |
| [Intégrations automatiques][9] | Activez AI Guard via les variables d'environnement et la configuration du Datadog SDK. Le SDK évalue les appels effectués via les bibliothèques prises en charge, sans appels d'évaluation dans votre code. | LangChain, OpenAI SDK, Anthropic SDK, AI SDK et RubyLLM |
| [Intégrations manuelles][10] | Ajoutez un plugin ou une entrée de configuration qui connecte un framework au SDK. | Amazon Strands et LiteLLM Proxy |
| [SDK][11] | Appelez le SDK dans votre code à chaque point que vous souhaitez évaluer. | Python, Node.js, Java et Ruby |
| [API HTTP][15] | Envoyez chaque conversation à l'endpoint d'évaluation d'AI Guard et agissez sur l'action renvoyée dans votre code. | Tous les langages |

Pour les langages non pris en charge par le SDK, tels que PHP, Go ou .NET, utilisez l'API HTTP. L'API HTTP ne nécessite ni Datadog Agent ni Datadog SDK, mais les évaluations via l'API HTTP ne créent pas de spans AI Guard ni de signaux de sécurité.

### Prise en charge des fonctionnalités par méthode d'intégration {#feature-support-by-integration-method}

Les fonctionnalités d'AI Guard varient selon la méthode d'intégration ; certaines fonctionnalités peuvent donc ne pas être disponibles pour votre agent.

| Fonctionnalité | Intégrations automatiques | Intégrations manuelles | SDK | API HTTP |
| --- | --- | --- | --- | --- |
| Blocage en mode {{< ui >}}Block unsafe{{< /ui >}} | Oui | Oui, varie selon le point d'évaluation | Oui | Non. Votre code agit sur l'action renvoyée. |
| Spans AI Guard et pages AI Guard dans Datadog | Oui | Oui | Oui | Non |
| Signaux de sécurité | Oui | Oui | Oui | Non |
| Détections de données sensibles | Oui | Non | Oui | Oui |
| Masquage de données sensibles | Non | Non | Oui | Oui |
| Options de blocage par appel | Non | Non | Oui | Non |
| Middleware | Python uniquement | Python uniquement | Python uniquement | Non |

## Spécifications et limitations {#specifications-and-limitations}

Découvrez quel contenu AI Guard évalue, sa vitesse de réponse, le volume de trafic qu'il accepte et comment il traite vos données.

### Types de contenu et langues {#content-types-and-languages}

Savoir quel contenu AI Guard évalue vous aide à prédire quelles parties d'une conversation sont vérifiées. AI Guard évalue uniquement le texte et les images.

- AI Guard n'analyse pas les fichiers de documents, tels que `.docx` ou les fichiers PDF. Pour évaluer un document, extrayez son texte dans votre application et envoyez le texte, ou envoyez le contenu sous forme d'image.
- AI Guard prend en charge la plupart des langues. Datadog a vérifié la détection d'AI Guard dans ces langues : arabe, chinois (simplifié), chinois (traditionnel), néerlandais, anglais, français, allemand, japonais, coréen, polonais, portugais, russe et espagnol.

### Latence {#latency}

La latence indique le temps que l'évaluation ajoute à chaque appel de modèle dans votre agent.

Les évaluations AI Guard se terminent généralement en moins de 100 ms. La latence varie en fonction de la taille de la conversation et de la région où votre application s'exécute.

L'évaluation des images prend plus de temps que celle du texte, car le classifieur ne prend pas en charge les images. La latence des images varie également davantage.

### Limites d'utilisation {#usage-limits}

Les limites d'utilisation d'AI Guard plafonnent la quantité de trafic d'évaluation que chaque organisation Datadog peut envoyer. Connaître les limites vous aide à anticiper les requêtes qui les dépassent.

L'API d'évaluation AI Guard applique ces limites pour chaque organisation Datadog :

| Limite | Valeur |
| --- | --- |
| Jetons évalués par minute | 14 millions |
| Requêtes par minute | 700 |

Pour demander des limites plus élevées pour votre organisation, contactez le [support Datadog][13].

Lorsque votre organisation dépasse une limite, AI Guard cesse d'évaluer les requêtes et l'API renvoie une erreur `429 Too Many Requests`. Ce qui arrive à chaque requête dépend de la méthode d'intégration :

- Les intégrations automatiques et manuelles laissent l'appel de modèle ou l'appel d'outil se poursuivre sans évaluation.
- Les appels SDK génèrent une `AIGuardClientError`. Interceptez cette erreur pour décider si votre agent doit continuer ou s'arrêter.

Pour réduire le nombre d'évaluations envoyées par votre agent, utilisez le [SDK][11] et appelez la méthode evaluate uniquement là où vous souhaitez une évaluation. Par exemple, évaluez uniquement les appels d'outils, ou seulement certains appels d'outils.

Les appels d'outils configurés sur {{< ui >}}Pass{{< /ui >}} ou {{< ui >}}Block{{< /ui >}} dans les [politiques d'outils][18], ainsi que les messages qui correspondent aux [règles personnalisées][19], ne sont ni évalués ni facturés. Ces requêtes sont tout de même comptabilisées dans les limites d'utilisation.

Dans les applications Python qui utilisent des intégrations automatiques ou manuelles, [évitez les évaluations à l'aide d'un middleware][17] pour les requêtes qui n'en ont pas besoin.

### Résidence, rétention et confidentialité des données {#data-residency-retention-and-privacy}

AI Guard traite toutes les évaluations aux États-Unis, quel que soit votre site Datadog.

Le [`AI Guard Default` filtre de rétention][14] conserve les spans AI Guard pendant 30 jours, et ces spans ne sont pas facturés en tant que spans indexés. Pour limiter l'accès des utilisateurs aux spans AI Guard, consultez [Limiter l'accès aux spans AI Guard][12].

Les fournisseurs de modèles externes qu'AI Guard utilise pour l'évaluation ne conservent aucune donnée. Datadog n'entraîne pas de modèles sur vos données. AI Guard chiffre les données en transit avec TLS.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
[2]: /fr/security/ai_guard/setup/
[4]: /fr/security/ai_guard/policies/
[6]: /fr/security/ai_guard/sensitive_data_redaction/
[7]: /fr/security/ai_guard/signals/#investigate-signals
[8]: /fr/security/ai_guard/signals/#get-additional-context-with-spans
[9]: /fr/security/ai_guard/setup/automatic_integrations/
[10]: /fr/security/ai_guard/setup/manual_integrations/
[11]: /fr/security/ai_guard/setup/sdk/
[12]: /fr/security/ai_guard/setup/#limit-access
[13]: /fr/help/
[14]: /fr/tracing/trace_pipeline/trace_retention/#default-retention-filters
[15]: /fr/security/ai_guard/setup/http_api/
[16]: /fr/security/ai_guard/middleware/
[17]: /fr/security/ai_guard/middleware/#skip-evaluations-for-trusted-traffic
[18]: /fr/security/ai_guard/policies/#tools-policies
[19]: /fr/security/ai_guard/policies/#custom-rules