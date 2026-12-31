---
aliases:
- /fr/llm_observability/configure/ai_gateway/
description: Acheminez les requêtes LLM via Datadog AI Gateway pour contrôler l'accès
  aux modèles, le routage et les dépenses, et pour observer les requêtes dans Agent
  Observability.
further_reading:
- link: /llm_observability/
  tag: Documentation
  text: Agent Observability
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: Jetons d'accès personnels
- link: /account_management/org_settings/service_accounts/
  tag: Documentation
  text: Comptes de service
- link: /ai_gateway/getting_started/
  tag: Documentation
  text: Démarrer avec AI Gateway
- link: https://www.datadoghq.com/blog/govern-access-datadog-ai-gateway/
  tag: Blog
  text: Gouverner le trafic LLM et contrôler les dépenses avec Datadog AI Gateway
title: Passerelle IA
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en Preview.
{{< /callout >}}

Datadog AI Gateway vous permet de gouverner la façon dont votre organisation utilise les grands modèles de langage (LLM) en acheminant le trafic des agents et des applications via un endpoint unique. Comme chaque requête passe par un point de contrôle unique, vous pouvez :

- Appeler des modèles de plusieurs fournisseurs via un endpoint unique et un ensemble d'identifiants Datadog
- Donner aux appelants un identifiant de modèle stable avec des [règles de routage](/ai_gateway/routing/) et des solutions de secours ordonnées
- Contrôler quelles équipes, quels utilisateurs et quels comptes de service peuvent utiliser chaque modèle avec des [politiques d'accès](/ai_gateway/access_control/)
- Facturer l'utilisation de Claude Code et Codex à l'abonnement Claude ou ChatGPT de chaque utilisateur avec des [fournisseurs d'abonnement](/ai_gateway/providers/#use-subscription-providers)
- Suivre et plafonner les dépenses avec des [budgets](/ai_gateway/spend_controls/#set-budgets)
- Plafonner les requêtes, les jetons et les dépenses par minute avec des [limites de débit](/ai_gateway/spend_controls/#set-rate-limits)
- Évaluer les invites et les réponses avec des [garde-fous](/ai_gateway/security/#apply-guardrails) reposant sur AI Guard
- Enquêter sur les requêtes à l'aide de spans dans Agent Observability

## Démarrez {#get-started}

[Envoyez votre première requête](/ai_gateway/getting_started/) via AI Gateway et retrouvez-la dans Agent Observability.

## Guides de configuration {#configuration-guides}

| Tâche | Guide |
|---|---|
| Connecter des comptes de fournisseurs et découvrir des modèles | [Connecter des fournisseurs](/ai_gateway/providers/) |
| Authentifier les requêtes et choisir les formats de requête, les endpoints et les identifiants de modèle | [Envoyer des requêtes](/ai_gateway/requests/) |
| Connecter des agents de codage avec Trajectory, ou configurer des clients et des SDK | [Connecter des applications](/ai_gateway/applications/) |
| Créer des alias de modèle, répartir le trafic par session, acheminer par tâche et ajouter des solutions de secours | [Acheminer des requêtes](/ai_gateway/routing/) |
| Accorder l'accès aux modèles et aux règles de routage | [Contrôler l'accès aux modèles](/ai_gateway/access_control/) |
| Définir des budgets et des limites de débit | [Contrôler les dépenses et l'utilisation](/ai_gateway/spend_controls/) |
| Appliquer des garde-fous et contrôler le contenu enregistré des invites et des réponses | [Security et capture de données](/ai_gateway/security/) |
| Examiner l'utilisation et inspecter les requêtes | [Observer l'activité d'AI Gateway](/ai_gateway/observability/) |
| Planifier et exploiter votre passerelle | [Bonnes pratiques](/ai_gateway/best_practices/) |
| Diagnostiquer les requêtes échouées ou manquantes | [Dépannage](/ai_gateway/troubleshooting/) |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}