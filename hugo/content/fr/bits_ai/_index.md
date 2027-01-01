---
aliases:
- /fr/bits_ai/query_examples/
description: Découvrez Bits AI, votre coéquipier agentique dans Datadog, qui automatise
  les workflows de développement, de sécurité et d'exploitation.
disable_toc: false
further_reading:
- link: /account_management/billing/ai_credits/
  tag: Documentation
  text: Crédits IA
- link: /mcp_server/
  tag: Documentation
  text: Obtenez des analyses d'observabilité provenant d'agents IA avec Datadog MCP
    Server
- link: https://www.datadoghq.com/blog/bits-ai-sre/
  tag: Blog
  text: Présentation de Bits Investigation, votre coéquipier IA d'astreinte
- link: https://www.datadoghq.com/blog/bits-ai-dev-agent/
  tag: Blog
  text: Identifiez automatiquement les problèmes et générez des correctifs avec Bits
    Code
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: Blog
  text: Automatisez les investigations Cloud SIEM avec Bits AI Security Analyst
- link: https://www.datadoghq.com/blog/introducing-bits-assistant/
  tag: Blog
  text: Recherchez et agissez dans Datadog pour résoudre les problèmes plus rapidement
    avec Bits Chat
- link: https://www.datadoghq.com/blog/how-to-use-ai-more-effectively/
  tag: Blog
  text: 'Comment utiliser les outils d''IA plus efficacement : conseils des ingénieurs
    Datadog'
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Détecter et corriger les problèmes de production de manière autonome avec
    Bits AI
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Corriger automatiquement les problèmes d'infrastructure avec Bits Autonomous
    Operations
- link: https://www.datadoghq.com/product/ai/bits-ai-agents/
  tag: Page du produit
  text: Agents Bits AI
title: Bits AI
---
## Présentation {#overview}

Bits AI est votre coéquipier agentique dans Datadog. Bits vous assiste dans vos flux de travail opérationnels en matière de développement, de sécurité et de DevOps, et peut agir de manière autonome en tant que premier intervenant d'astreinte. Vous pouvez discuter et collaborer avec Bits en temps réel, ou lui déléguer des tâches telles que l'investigation d'alertes, la correction de code ou le triage de sécurité.

Dans Datadog, Bits AI est le point central pour travailler avec Bits. Depuis Bits AI, vous pouvez :

- Discuter avec Bits pour effectuer des recherches et agir dans Datadog en langage naturel
- Assigner Bits pour travailler de manière autonome dans votre environnement
- Créer des automatisations personnalisées qui exécutent des agents selon un planning ou en réponse à un déclencheur
- Gérer les paramètres et l'utilisation de Bits AI pour votre organisation

Découvrez la tarification de Bits AI sur [AI Credits][1].

## Bits Chat {#bits-chat}

Utilisez Bits Chat pour effectuer des recherches et agir dans Datadog en langage naturel. Par exemple, demandez à Bits d'enquêter sur un incident, d'explorer vos données de télémétrie, de créer un dashboard ou de lancer des requêtes sur vos données avec DDSQL.

Bits Chat utilise votre rôle Datadog pour récupérer des données ; il ne peut donc accéder qu'aux ressources que vous avez l'autorisation de consulter ou de modifier.

Pour plus d'informations, consultez [Bits Chat][2].

## Autonomous Ops {#autonomous-ops}

Bits Autonomous Operations (Autonomous Ops) vous permet d'assigner Bits en tant que premier intervenant d'astreinte pour vos systèmes. Vous définissez un ou plusieurs périmètres que Bits doit surveiller. Lorsqu'un problème survient dans un périmètre, Bits l'évalue. Ensuite, Bits décide s'il doit gérer le problème ou le confier à quelqu'un de votre équipe, en fonction des [garde-fous][11] que vous avez définis.

Pour chaque problème, Bits :

1. Évalue l'alerte pour déterminer si une intervention est nécessaire.
1. Recherche la cause première.
1. Recommande les prochaines étapes et peut prendre des mesures de remédiation dans le cadre des garde-fous que vous définissez.
1. Vérifie que le problème est résolu.

Pour plus d'informations, consultez [Bits Autonomous Operations][8].

## Automatisations personnalisées {#custom-automations}

Les automatisations personnalisées orchestrent les agents créés avec [Bits Agent Builder][10] pour effectuer des tâches spécifiques.

Vous pouvez créer une automatisation personnalisée pour presque n'importe quelle tâche dans Datadog nécessitant une étape d'agent. Par exemple, une automatisation personnalisée peut envoyer sur le canal Slack de votre équipe un résumé quotidien des taux d'erreur pour un service. Ou bien, une automatisation personnalisée peut examiner les logs pour chaque nouveau signal de sécurité, décider si le signal est un faux positif, puis avertir l'équipe si le signal nécessite un suivi.

Pour créer et gérer des automatisations personnalisées dans Datadog, accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Custom Automations{{< /ui >}}][12]. À partir de là, vous pouvez créer des automatisations, les activer ou les désactiver, examiner chaque exécution d'automatisation et gérer les agents que vos automatisations utilisent.

Vous pouvez également créer et gérer des automatisations personnalisées avec [Bits Chat][2] ou avec un agent de codage.

<div class="alert alert-info">Pour un agent préconfiguré qui gère le travail opérationnel en cours, utilisez <a href="#autonomous-ops">Autonomous Ops</a> au lieu d'une automatisation personnalisée.</div>

## Paramètres {#settings}

Utilisez Settings pour contrôler ce que Bits sait de votre organisation, comment Bits se connecte à vos outils et comment votre équipe utilise Bits :

Les paramètres - **Knowledge**, tels que Bits.md, les compétences et les mémoires, fournissent à Bits un contexte sur votre organisation.
Les paramètres - **Administration** contrôlent les intégrations, les garde-fous, l'historique des actions, l'utilisation des crédits et les limites de débit.

Pour plus d'informations, consultez [Bits AI Settings][4].

## Fonctionnalités {#features}

{{< whatsnext desc="Découvrez comment utiliser Bits AI :" >}}
   {{< nextlink href="bits_ai/bits_investigation" >}}Enquêtez sur les alertes avec Bits Investigation{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_code" >}}Automatisez les correctifs de code avec Bits Code{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_security_analyst" >}}Triez les signaux de menaces de sécurité avec Bits Security Analyst{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_chat" >}}Explorez vos données d'observabilité avec Bits Chat{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_data_analysis" >}}Explorez vos données métier dans un langage naturel avec Bits Data Analysis{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_detection" >}}Surveillez de manière autonome les dégradations de service impactantes avec Bits Detection{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_remediation" >}}Agissez sur les causes profondes avec Bits Remediation{{< /nextlink >}}
{{< /whatsnext >}}

## Disponibilité {#availability}

Bits AI n'est pas pris en charge sur les [sites Datadog][13] US1-FED et US2-FED.

Les produits utilisant des crédits IA, tels que Bits Chat, Bits Investigation et Bits Code, ne sont pas pris en charge pour les clients du Federal Risk and Authorization Management Program (FedRAMP). Pour plus de détails, consultez la section [Availability][14] de la page AI Credits.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/billing/ai_credits/
[2]: /fr/bits_ai/bits_chat/
[4]: /fr/bits_ai/bits_settings/
[8]: /fr/bits_ai/bits_autonomous_operations/
[10]: /fr/actions/agents/
[11]: /fr/bits_ai/bits_remediation/guardrails/
[12]: https://app.datadoghq.com/bits/automations/activity
[13]: /fr/getting_started/site/
[14]: /fr/account_management/billing/ai_credits/#availability