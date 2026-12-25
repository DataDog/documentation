---
description: Utilisez Bits Investigation depuis des assistants IA, des applications
  et la ligne de commande avec des outils MCP, l'API Bits AI et pup.
title: MCP, API, CLI
---
Utilisez Bits Investigation depuis des assistants IA, des applications et la ligne de commande pour rechercher et lire des investigations existantes, déclencher de nouvelles investigations et orienter les investigations en cours avec un contexte supplémentaire.

## Prérequis {#requirements}

Le déclenchement et l'orientation des investigations nécessitent `Bits Investigations Write` [l'autorisation][1]. La recherche et la récupération d'investigations nécessitent `Bits Investigations Read`.

## Datadog MCP Server {#datadog-mcp-server}

L'ensemble d'outils `investigator` du Datadog Model Context Protocol (MCP) Server comprend des outils de lecture permettant de rechercher et de consulter les investigations existantes et leurs résultats. Il permet également aux assistants IA de déclencher des investigations pour des alertes de moniteur, des incidents ou une description en langage naturel, et d'orienter une investigation en cours avec un contexte supplémentaire.

Pour les outils disponibles, les autorisations requises et des exemples d'invites, consultez [Investigations dans la référence des outils MCP][2].

### Configuration et test {#setup-and-testing}

Entrez l'invite suivante dans votre assistant IA pour vérifier la disponibilité des outils et essayer une investigation. Pour les détails de configuration, consultez [Configuration du Datadog MCP Server][3].

{{< code-block lang="text" wrap="true" >}}
Check whether Bits Investigation tools, such as trigger_bits_ai_investigation, are available. If they aren't available, help me set them up by following https://docs.datadoghq.com/mcp_server/setup/. The investigator toolset is included in toolsets=all.

Once the tools are available, help me find a monitor that is currently alerting and trigger a Bits investigation to figure out what's wrong.
{{< /code-block >}}

## Bits AI API {#bits-ai-api}

Utilisez l'API Bits AI pour déclencher, lister et récupérer des investigations depuis des applications et des scripts d'automatisation. Pour les paramètres de requête, l'authentification et des exemples de code, consultez la [référence de l'API Bits AI][4].

## Pup CLI {#pup-cli}

Utilisez [pup][5], l'outil de ligne de commande Datadog, pour lister, récupérer et déclencher des investigations : `pup investigations list`, `pup investigations get` et `pup investigations trigger`. La commande trigger accepte une requête d'investigation à partir d'un fichier JSON avec `--file`.

Exécutez `pup investigations --help` pour connaître l'utilisation et les options de la commande.

[1]: /fr/account_management/rbac/permissions/#bits-ai
[2]: /fr/mcp_server/tools/#investigations
[3]: /fr/mcp_server/setup/
[4]: /fr/api/latest/bits-ai/
[5]: https://github.com/DataDog/pup