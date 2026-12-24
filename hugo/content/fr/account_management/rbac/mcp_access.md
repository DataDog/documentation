---
description: Contrôlez qui peut utiliser le Datadog MCP Server, si les agents peuvent
  écrire et quelles actions chaque client IA peut effectuer.
further_reading:
- link: /mcp_server/
  tag: Documentation
  text: Datadog MCP Server
- link: /mcp_server/setup/
  tag: Documentation
  text: Configurez le Datadog MCP Server
- link: /account_management/rbac/permissions/
  tag: Documentation
  text: Autorisations des rôles Datadog
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentation
  text: Accès mobile et tiers
title: Access Control pour MCP
---
Le [Datadog MCP Server][1] permet aux agents IA et aux clients tels que Claude Code, Cursor et ChatGPT de lire les données Datadog et d'agir sur celles-ci au nom d'un utilisateur connecté. Vous pouvez contrôler quels utilisateurs peuvent accéder au serveur MCP, s'ils peuvent écrire via celui-ci et quelles actions chaque client IA peut effectuer, même lorsque l'utilisateur peut effectuer ces actions ailleurs dans Datadog.

Datadog évalue l'accès MCP par couches. Une requête via le serveur MCP ne réussit que si chaque couche l'autorise :

| Couche | Contrôle | Périmètre | Par défaut |
|-------|---------|-------|---------|
| 1 | [{{< ui >}}MCP Access{{< /ui >}} paramètre d'organisation](#enable-or-disable-the-datadog-mcp-server) | Organisation entière | Activé |
| 2 | [{{< ui >}}MCP Write Access{{< /ui >}} paramètre d'organisation](#enable-or-disable-mcp-write-access) | Organisation entière | Désactivé |
| 3 | [Liste d'autorisation IP](#restrict-network-access) | Organisation entière | Désactivé |
| 4 | [{{< ui >}}MCP Read{{< /ui >}} et {{< ui >}}MCP Write{{< /ui >}} autorisations de rôle](#control-mcp-access-for-specific-users) | Par rôle | - Rôle Datadog Read Only : MCP Read<br>- Rôles Datadog Standard et Datadog Admin : MCP Read et MCP Write |
| 5 | [Périmètres d'application OAuth](#restrict-actions-for-a-specific-ai-client), ou [périmètres de jeton d'accès](#limit-connections-that-dont-use-oauth) pour les connexions qui n'utilisent pas OAuth | Par client IA (OAuth) ou par jeton | - OAuth : Tous les périmètres demandés sont autorisés<br>- Jetons d'accès : Périmètres sélectionnés lors de la création du jeton |
| 6 | [Contrôles d'accès Datadog standard](#standard-access-controls-apply-to-mcp) | Par utilisateur, ressource et jeu de données | Les mêmes que dans l'interface utilisateur et l'API Datadog |

Le serveur MCP n'accorde jamais à un utilisateur plus d'accès qu'il n'en possède déjà dans Datadog. Chaque couche ne peut que restreindre davantage l'accès.

## Activer ou désactiver le Datadog MCP Server {#enable-or-disable-the-datadog-mcp-server}

Le paramètre d'organisation {{< ui >}}MCP Access{{< /ui >}} détermine si les membres de votre organisation peuvent utiliser le Datadog MCP Server. Il est activé par défaut.

Lorsque {{< ui >}}MCP Access{{< /ui >}} est désactivé, aucun utilisateur ne peut accéder à une fonctionnalité MCP, quelles que soient ses autorisations de rôle.

Pour modifier ce paramètre, vous devez être administrateur de l'organisation.

1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2].
2. Activez ou désactivez {{< ui >}}MCP Access{{< /ui >}}.

## Activer ou désactiver l'accès en écriture MCP {#enable-or-disable-mcp-write-access}

Le paramètre d'organisation {{< ui >}}MCP Write Access{{< /ui >}} détermine si les agents peuvent créer, modifier ou supprimer des ressources via le serveur MCP. Elle est désactivée par défaut.

Lorsque {{< ui >}}MCP Write Access{{< /ui >}} est désactivé, le serveur MCP masque les outils d'écriture à tous les utilisateurs, quelles que soient leurs autorisations de rôle. Les outils de lecture restent disponibles pour les utilisateurs disposant de l'autorisation {{< ui >}}MCP Read{{< /ui >}}.

Pour modifier ce paramètre, vous devez être administrateur de l'organisation.

1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2].
2. Activez ou désactivez {{< ui >}}MCP Write Access{{< /ui >}}.

<div class="alert alert-info">L'activation de {{< ui >}}MCP Write Access{{< /ui >}} ne permet pas à tous les utilisateurs d'écrire. Chaque utilisateur a également besoin de l'autorisation {{< ui >}}MCP Write{{< /ui >}} et de l'autorisation d'écriture standard pour la ressource, comme {{< ui >}}Monitors Write{{< /ui >}}.</div>

## Restreindre l'accès réseau {#restrict-network-access}

Pour contrôler quels réseaux peuvent se connecter au Datadog MCP Server, activez la [liste d'autorisation IP][14]. Lorsque la liste d'autorisation IP est activée, les utilisateurs ne peuvent pas se connecter au serveur MCP depuis des adresses IP en dehors de la liste d'autorisation, même s'ils disposent des autorisations requises.

## Contrôler l'accès MCP pour des utilisateurs spécifiques {#control-mcp-access-for-specific-users}

Utilisez les autorisations de rôle pour accorder à certains utilisateurs un accès MCP différent de celui du reste de votre organisation. Pour désactiver l'accès MCP ou l'accès en écriture MCP pour tous les utilisateurs, utilisez plutôt les [paramètres d'organisation](#enable-or-disable-the-datadog-mcp-server).

Deux autorisations de rôle contrôlent l'accès MCP :

| Autorisation | Nom interne | Accorde |
|------------|---------------|--------|
| {{< ui >}}MCP Read{{< /ui >}} | `mcp_read` | Utiliser les outils MCP qui lisent des données. |
| {{< ui >}}MCP Write{{< /ui >}} | `mcp_write` | Utiliser les outils MCP qui créent ou modifient des ressources. Nécessite que {{< ui >}}MCP Write Access{{< /ui >}} soit activé pour l'organisation. |

Par défaut, le rôle Datadog Read Only dispose de {{< ui >}}MCP Read{{< /ui >}}, et les rôles Datadog Standard et Datadog Admin disposent à la fois de {{< ui >}}MCP Read{{< /ui >}} et {{< ui >}}MCP Write{{< /ui >}}.

Pour accorder à des utilisateurs spécifiques un accès MCP différent des rôles gérés, attribuez-leur un [rôle personnalisé][3]. Par exemple, pour permettre à un groupe d'utilisateurs d'écrire dans Datadog mais de ne lire qu'à travers le serveur MCP, créez un rôle personnalisé qui inclut {{< ui >}}MCP Read{{< /ui >}} mais pas {{< ui >}}MCP Write{{< /ui >}}, et attribuez-le à ces utilisateurs.

1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][4].
2. Sélectionnez un rôle personnalisé, ou cliquez sur {{< ui >}}New Role{{< /ui >}} pour en créer un.
3. Cliquez sur {{< ui >}}Edit Role{{< /ui >}}.
4. Sous {{< ui >}}MCP{{< /ui >}}, cochez ou décochez {{< ui >}}MCP Read{{< /ui >}} et {{< ui >}}MCP Write{{< /ui >}}.
5. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Restreindre les actions pour un client IA spécifique {#restrict-actions-for-a-specific-ai-client}

Chaque client IA qui se connecte au serveur MCP via OAuth, tel que Claude Code, est enregistré en tant qu'application OAuth dans votre organisation. Chaque application demande un ensemble de périmètres, qui correspondent aux autorisations Datadog.

Utilisez [Application Scope Management][5] pour supprimer des périmètres de l'application OAuth d'un client IA. Un périmètre supprimé bloque cette action via le client IA, même si l'utilisateur a l'autorisation de l'effectuer ailleurs dans Datadog. Par exemple, un utilisateur disposant de {{< ui >}}Dashboards Write{{< /ui >}} peut toujours modifier des dashboards dans l'interface utilisateur Datadog, mais ne peut pas les modifier via Claude Code si vous supprimez le périmètre `dashboards_write` de l'application OAuth Claude Code.

Les modifications de périmètre s'appliquent à chaque utilisateur de votre organisation qui utilise ce client IA.

### Prérequis {#prerequisites}

Vous avez besoin du rôle Datadog Admin ou d'un rôle disposant à la fois des autorisations {{< ui >}}Org Authorized Apps Read{{< /ui >}} (`org_authorized_apps_read`) et {{< ui >}}Org Authorized Apps Write{{< /ui >}} (`org_authorized_apps_write`).

### Gérer les périmètres {#manage-scopes}

1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][6].
2. Cliquez sur l'application OAuth pour le client IA que vous souhaitez restreindre.
3. Cliquez sur l'onglet {{< ui >}}Scopes{{< /ui >}}.
4. Décochez la case {{< ui >}}Allowed{{< /ui >}} pour chaque périmètre que vous souhaitez bloquer.
5. Décochez {{< ui >}}Automatically allow new scopes{{< /ui >}} afin que les périmètres demandés par le client IA à l'avenir soient bloqués jusqu'à ce qu'un administrateur les autorise.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.

**Remarque** : La suppression d'un périmètre révoque les autorisations existantes qui incluent ce périmètre. Les utilisateurs concernés doivent réautoriser le client IA pour retrouver l'accès avec les périmètres autorisés restants. L'ajout d'un périmètre ne l'ajoute pas aux autorisations existantes ; les utilisateurs doivent renouveler leur autorisation pour en bénéficier.

### Exemple : Autoriser les agents à écrire uniquement dans les Notebooks {#example-allow-agents-to-write-only-to-notebooks}

Pour permettre aux agents de lire des données dans tout Datadog mais d'écrire uniquement dans les Notebooks :

1. Activez {{< ui >}}MCP Write Access{{< /ui >}} pour votre organisation.
2. Confirmez que les utilisateurs disposent à la fois des autorisations {{< ui >}}MCP Read{{< /ui >}} et {{< ui >}}MCP Write{{< /ui >}}.
3. Sur l'application OAuth du client IA, gardez tous les périmètres de lecture et `notebooks_write` autorisés, et décochez la case {{< ui >}}Allowed{{< /ui >}} pour tous les autres périmètres d'écriture.
4. Décochez {{< ui >}}Automatically allow new scopes{{< /ui >}}, puis cliquez sur {{< ui >}}Save{{< /ui >}}.

Les utilisateurs peuvent toujours effectuer d'autres actions d'écriture dans l'interface utilisateur de Datadog, sous réserve des autorisations de leur rôle.

### Limiter les connexions qui n'utilisent pas OAuth {#limit-connections-that-dont-use-oauth}

Les périmètres d'application restreignent les connexions MCP qui s'authentifient via OAuth. Un utilisateur qui configure un client IA avec un jeton d'accès personnel ou de service, ou avec une clé d'API et une clé d'application, contourne les périmètres de l'application OAuth. Cette connexion dispose alors de l'accès associé au jeton ou à la clé.

Lorsqu'un client IA ne peut pas utiliser OAuth, par exemple sur un serveur ou dans un environnement CI, connectez-le avec un jeton d'accès :

- Utilisez un [jeton d'accès personnel (PAT)][7] pour un utilisateur individuel. Chaque PAT nécessite des périmètres et une date d'expiration, de sorte que le jeton ne confère que les autorisations dont l'agent a besoin et cesse de fonctionner à son expiration.
- Utilisez un [jeton d'accès de service (SAT)][17] pour un [compte de service][8] qui ne dispose que des autorisations requises. Sélectionnez uniquement les périmètres dont l'agent a besoin. Les SAT peuvent être créés sans expiration, définissez donc une date d'expiration à moins que le workflow ne nécessite un jeton à longue durée de vie.

<div class="alert alert-warning">Datadog ne recommande pas les clés d'API et les clés d'application pour les connexions MCP. Par défaut, les clés d'application ne sont associées à aucun périmètre et n'expirent jamais. Si un client IA utilise une clé d'API et une clé d'application, remplacez-les par un PAT ou un SAT.</div>

Pour limiter les personnes pouvant créer ces identifiants, restreignez les [autorisations][16] {{< ui >}}User App Keys{{< /ui >}} et {{< ui >}}Org App Keys Write{{< /ui >}}. Ces autorisations contrôlent les PAT ainsi que les clés d'application. La création de SAT nécessite également {{< ui >}}Service Account Write{{< /ui >}}.

## Ne jamais communiquer d'identifiants dans les conversations avec des agents IA {#keep-credentials-out-of-ai-agent-conversations}

Ne partagez jamais un jeton, une clé d'API ou une clé d'application avec un agent IA. Cela inclut le fait de coller un identifiant dans une invite, ou de demander à un agent de l'écrire dans un fichier de configuration. Tout ce que vous envoyez à un agent devient une partie de son contexte. L'agent peut le répéter dans sa sortie, l'écrire dans des fichiers ou des logs, ou l'envoyer à son fournisseur de modèle.

Au lieu de cela :

- **Utilisez OAuth** là où votre client IA le prend en charge. Le client obtient et stocke les identifiants pour vous, de sorte que vous ne manipulez jamais de secret.
- **Saisissez vous-même les jetons dans la configuration de votre client MCP**, et non via l'agent. Si votre client peut lire les valeurs d'en-tête à partir de variables d'environnement, stockez le jeton dans une variable d'environnement ou un gestionnaire de secrets et faites-y référence dans la configuration.
- **Dans les environnements CI et autres environnements automatisés**, stockez le jeton dans le magasin de secrets de la plateforme et injectez-le lors de l'exécution.

Si une information d'identification est exposée à un agent, révoquez-la et créez-en une nouvelle. Consultez [Que faire si une clé d'API ou une clé d'application a été exposée][18].

## Les contrôles d'accès standard s'appliquent à MCP {#standard-access-controls-apply-to-mcp}

En plus des contrôles spécifiques à MCP sur cette page, le serveur MCP applique les mêmes contrôles d'accès que ceux qui s'appliquent à l'utilisateur partout ailleurs dans Datadog. Le serveur MCP appelle les API Datadog avec les informations d'identification de l'appelant : celles de l'utilisateur connecté, ou celles du compte de service lorsque la connexion utilise un SAT. En conséquence :

- **Autorisations de rôle** : un utilisateur a besoin de l'autorisation standard pour la ressource sous-jacente en plus de {{< ui >}}MCP Read{{< /ui >}} ou {{< ui >}}MCP Write{{< /ui >}}. Par exemple, la création d'un monitor via le serveur MCP nécessite {{< ui >}}Monitors Write{{< /ui >}}. Consultez [Contrôle d'accès basé sur les rôles][9].
- **Jeux de données restreints** : le [Data Access Control][10] et les [requêtes de restriction de logs][11] limitent les logs, spans et autres données de télémétrie que le serveur MCP renvoie à un utilisateur.
- **Ressources restreintes** : les [contrôles d'accès granulaires][12] sur les dashboards, monitors, Notebooks et autres ressources s'appliquent aux requêtes MCP. Un utilisateur ne peut pas afficher ou modifier une ressource via le serveur MCP s'il ne peut pas l'afficher ou la modifier dans l'interface Datadog.

## Auditer l'activité MCP {#audit-mcp-activity}

Chaque appel d'outil du serveur MCP est enregistré dans l'[Audit Trail][13] avec le nom de l'outil, les arguments, l'identité de l'utilisateur et le client. Consultez [Suivre les appels d'outils dans l'Audit Trail][15].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/
[2]: https://app.datadoghq.com/organization-settings/mcp
[3]: /fr/account_management/rbac/?tab=datadogapplication#custom-roles
[4]: https://app.datadoghq.com/organization-settings/roles
[5]: /fr/account_management/org_settings/mobile_third_party_access/#application-scope-management
[6]: https://app.datadoghq.com/organization-settings/oauth-applications
[7]: /fr/account_management/personal-access-tokens/
[8]: /fr/account_management/org_settings/service_accounts/
[9]: /fr/account_management/rbac/
[10]: /fr/account_management/rbac/data_access/
[11]: /fr/logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[12]: /fr/account_management/rbac/granular_access/
[13]: /fr/account_management/audit_trail/
[14]: /fr/account_management/org_settings/ip_allowlist/
[15]: /fr/mcp_server/#track-tool-calls-in-audit-trail
[16]: /fr/account_management/rbac/permissions/#api-and-application-keys
[17]: /fr/account_management/service-access-tokens/
[18]: /fr/account_management/api-app-keys/#what-to-do-if-an-api-or-application-key-was-exposed