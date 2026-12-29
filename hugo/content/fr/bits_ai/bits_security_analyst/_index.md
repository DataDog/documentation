---
aliases:
- /fr/bits_ai/bits_ai_security_analyst
description: Découvrez comment Bits Security Analyst enquête de manière autonome sur
  les signaux Cloud SIEM et vous aide à y répondre.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: Blog
  text: Automatisez les investigations Cloud SIEM avec Bits AI Security Analyst
- link: https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026
  tag: Blog
  text: 'Nouveautés dans Cloud SIEM : enquêtes assistées par IA, renseignement sur
    les menaces amélioré et opérations de sécurité évolutives'
- link: https://www.datadoghq.com/blog/cloud-security-investigation-ai/
  tag: Blog
  text: Comment enquêter sur une compromission d'identifiants Cloud avec Bits Security
    Analyst
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: Blog
  text: Évaluez, optimisez et sécurisez votre pile d'IA Google Cloud avec Datadog.
title: Bits Security Analyst
---
## Présentation {#overview}

Bits Security Analyst est un agent IA autonome qui enquête de bout en bout sur les signaux Cloud SIEM. Il interroge les signaux de sécurité et les logs, et utilise un raisonnement basé sur les données pour recommander un verdict sur chaque signal. Lorsqu'il parvient à une conclusion, il suggère comment réagir, de l'ajustement d'une règle générant trop d'alertes à l'exécution d'une action d'atténuation. En réduisant l'effort manuel et la fatigue des analystes, Bits Security Analyst rend les opérations de sécurité plus fluides et plus efficaces.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="L'explorateur de signaux Cloud SIEM, sur l'onglet Bits Security Analyst" style="width:100%;" >}}

### Fonctionnalités clés {#key-capabilities}

- **Enquêtes autonomes** : lorsqu'une règle de détection est activée pour Bits Security Analyst, Bits enquête sur chaque signal éligible qu'elle génère et marque le signal comme Benign, Suspicious ou Malicious, avec les preuves étayant le verdict.
- **Contexte de l'organisation** : les sources de connaissances permettent à Bits de connaître votre environnement, vos politiques et la manière dont votre équipe gère des situations spécifiques.
- **Prise de contact avec les utilisateurs** : Bits peut envoyer un message à l'utilisateur impliqué dans un signal pour confirmer s'il a effectué l'activité, et utiliser la réponse comme preuve.
- **Réponse** : Bits suggère les prochaines étapes pour chaque enquête, y compris l'ajustement des règles et les actions d'atténuation que vous pouvez exécuter depuis l'enquête.
- **Accès programmatique** : récupérez les enquêtes via l'API ou depuis des agents IA connectés au Datadog MCP Server.

## Démarrez {#get-started}

1. Consultez les [prérequis](#prerequisites).
2. [Configurez Bits Security Analyst][1] et choisissez les règles sur lesquelles il doit enquêter.
3. Ajoutez des [identifiants][2] pour les sources de logs qui en ont besoin, comme CrowdStrike ou SentinelOne.
4. Ajoutez des [sources de connaissances][3] afin que les enquêtes reflètent votre organisation.

### Prérequis {#prerequisites}

- Votre organisation doit utiliser une version de Cloud SIEM autre que la version héritée. Si vous avez besoin d'aide, contactez l'[assistance Datadog][4].
- Pour configurer Bits Security Analyst, vous devez disposer de **Bits Security Analyst Config Write**, l'[autorisation][5] requise.

## Fonctionnalités {#features}

{{< whatsnext desc="Découvrez comment utiliser Bits Security Analyst :" >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/configure" >}}<u>Configurer Bits Security Analyst</u> : activez Bits, choisissez des règles, connectez des sources tierces et configurez la prise de contact avec les utilisateurs.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/investigate_signals" >}}<u>Enquêter avec Bits Security Analyst</u> : examinez les enquêtes, les verdicts, les preuves, la prise de contact avec les utilisateurs et les notifications.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/knowledge_sources" >}}<u>Sources de connaissances</u> : fournissez à Bits du contexte sur l'organisation, du contexte situationnel et des compétences.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/respond" >}}<u>Répondre à l'aide de Bits Security Analyst</u> : ajustez les règles qui génèrent trop d'alertes, exécutez des actions d'atténuation et utilisez des workflows d'atténuation personnalisés.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/mcp_api" >}}<u>API et MCP</u> : accédez aux enquêtes par programmation.{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[2]: /fr/bits_ai/bits_security_analyst/configure#connect-third-party-sources
[3]: /fr/bits_ai/bits_security_analyst/knowledge_sources
[4]: /fr/help
[5]: /fr/account_management/rbac/permissions#cloud-security-platform