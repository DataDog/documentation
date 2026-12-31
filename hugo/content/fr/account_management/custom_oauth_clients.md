---
algolia:
  tags:
  - custom oauth clients
  - oauth
  - oauth2
  - authorization code
  - pkce
  - mcp
  - delegated auth
description: Créez des clients OAuth privés dans votre organisation Datadog afin que
  vos propres applications et agents IA puissent appeler la Datadog API et le serveur
  MCP avec des jetons à courte durée de vie et à périmètre restreint pour le compte
  de chaque utilisateur.
further_reading:
- link: /extend/authorization/oauth2_endpoints/
  tag: Documentation
  text: Référence des endpoints d'autorisation OAuth2
- link: /extend/authorization/oauth2_in_datadog/
  tag: Documentation
  text: OAuth2 dans Datadog
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: Jetons d'accès personnels
- link: /account_management/service-access-tokens/
  tag: Documentation
  text: Les Jetons d'accès de service
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentation
  text: Accès mobile et tiers
- link: /account_management/audit_trail/
  tag: Documentation
  text: Audit Trail
title: Clients OAuth personnalisés
---
{{< callout url="https://www.datadoghq.com/product-preview/custom-oauth-clients/" btn_hidden="false" header="Rejoignez la Preview !">}}
Les clients OAuth personnalisés sont en préversion pour une sélection d'organisations. Pour demander l'accès, remplissez le formulaire d'inscription.
{{< /callout >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Les clients OAuth personnalisés ne sont pas disponibles pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

Les clients OAuth personnalisés vous permettent de créer des clients OAuth 2.0 privés dans votre organisation Datadog. Utilisez-les pour connecter vos propres applications, outils internes et agents IA à la Datadog API et au [serveur MCP Datadog][1].

Les clients personnalisés sont différents des applications du Datadog Marketplace. Un client personnalisé appartient à l'organisation qui l'a créé. Il n'est pas partagé avec d'autres organisations, et seuls les utilisateurs de cette organisation peuvent l'autoriser. Les partenaires qui développent des applications pour d'autres clients Datadog doivent continuer à utiliser le [Datadog Marketplace][6].

Chaque utilisateur se connecte avec son propre compte Datadog et approuve l'accès demandé par le client. Le client obtient un jeton d'accès à courte durée de vie lié à cet utilisateur. Par rapport aux clés API et aux clés d'application :

- Chaque appel d'API est attribué à l'utilisateur qui l'a autorisé.
- Les jetons sont limités aux autorisations demandées par le client et détenues par l'utilisateur.
- Les jetons d'accès ont une courte durée de vie et le client les renouvelle à l'aide d'un jeton d'actualisation.
- Les administrateurs peuvent voir et désactiver chaque client personnalisé à un seul endroit.

### Flux pris en charge {#supported-flow}

Les clients OAuth personnalisés en préversion prennent en charge :

- Le [flux d'attribution par code d'autorisation][2], avec PKCE utilisant la méthode `S256`. PKCE est requis.
- Jetons d'actualisation.
- Clients confidentiels uniquement. Chaque client possède un secret client, il doit donc s'exécuter sur un backend capable de sécuriser ce secret.
- URI de redirection HTTPS exactes. Une URI de redirection HTTPS `localhost` fonctionne avec un port exact, tel que `https://localhost:8443/callback`.

Les éléments suivants ne sont pas pris en charge dans la préversion :

- Clients publics sans secret client.
- URI de redirection HTTP, y compris `http://localhost`.
- Gestion des clients via l'API publique ou Terraform. Utilisez Organization Settings.

## Prérequis {#prerequisites}

- Votre organisation est inscrite à la préversion.
- Votre organisation dispose d'un forfait Pro ou Enterprise.
- Vous disposez de l'autorisation **Custom OAuth Clients Manage** (`org_custom_oauth_clients_manage`). Voir [Permissions](#permissions).

### Limites {#limits}

| Forfait       | Clients personnalisés actifs par organisation |
|------------|----------------------------------------|
| Pro        | 3                                      |
| Enterprise | 10                                     |

Les organisations disposant d'autres forfaits ne peuvent pas créer de clients personnalisés. Les clients désactivés ne sont pas comptabilisés dans la limite.

## Créer un client {#create-a-client}

1. Dans Datadog, accédez à **Organization Settings** > **OAuth Clients** et ouvrez l'onglet **Custom Clients**.
2. Cliquez sur **New Client**.
3. Saisissez un **Name** et une **Description**. Les utilisateurs voient le nom sur la page de consentement.
4. Ajoutez jusqu'à 10 **Redirect URIs**. Chacune doit être une URI HTTPS absolue sans fragment (`#`). Datadog compare les URI de redirection exactement, y compris le port, le chemin et toute chaîne de requête.
5. Sélectionnez les **Scopes** que le client peut demander. Choisissez uniquement ce dont votre application a besoin. La liste inclut les périmètres d'API et le périmètre du serveur MCP pris en charge par les clients personnalisés.
6. Cliquez sur **Create**.
7. Copiez le **Client ID** et le **Client Secret**, puis conservez le secret dans un endroit sûr.

<div class="alert alert-warning">Le secret client n'est affiché qu'une seule fois. Si vous le perdez, créez un autre client, migrez votre application vers ce nouveau client, puis désactivez l'ancien.</div>

Les URI de redirection et le secret client ne peuvent pas être modifiés après la création du client. Pour les modifier, créez un autre client et désactivez l'ancien.

## Connecter votre application {#connect-your-app}

Votre application utilise son identifiant client et son secret pour exécuter le flux standard de code d'autorisation avec PKCE.

1. Envoyez l'utilisateur vers l'endpoint d'autorisation avec votre identifiant client, une URI de redirection exacte, les périmètres dont vous avez besoin, une valeur `state` et un `code_challenge` PKCE avec `code_challenge_method=S256`. Encodez chaque valeur en URL. Par exemple :

   ```text
   https://{{< region-param key="dd_full_site" >}}/oauth2/v1/authorize?response_type=code&client_id=<CLIENT_ID>&redirect_uri=https%3A%2F%2Fapp.example.com%2Foauth%2Fcallback&scope=dashboards_read%20monitors_read&state=<STATE>&code_challenge=<CODE_CHALLENGE>&code_challenge_method=S256
   ```

   Request only scopes the client has. If you leave out `scope`, or request only `mcp_all`, the consent page asks for all of the client's scopes. A scope the client doesn't have ends the flow with an `invalid_scope` error.

2. The user signs in to Datadog and reviews the consent page. It shows the client name and every scope the client requests.
3. After the user approves, Datadog redirects to your redirect URI with an authorization `code` and your `state` value. Check that `state` matches the value you sent before you continue.
4. Exchange the code for an access token and a refresh token at the token endpoint. Custom clients must use `/api/v2/oauth2/token`. Authenticate with your client ID and secret, and send the PKCE `code_verifier`. Use `--data-urlencode` so that values such as a redirect URI with a query string reach Datadog unchanged:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=authorization_code" \
     --data-urlencode "code=<AUTHORIZATION_CODE>" \
     --data-urlencode "redirect_uri=<REDIRECT_URI>" \
     --data-urlencode "code_verifier=<CODE_VERIFIER>"
   ```

   The example uses HTTP Basic authentication (`client_secret_basic`). You can instead send `client_id` and `client_secret` in the request body (`client_secret_post`). If a request includes both, Datadog uses the HTTP Basic credentials.

5. Call the Datadog API or the MCP server with the access token in the `Authorization: Bearer <ACCESS_TOKEN>` header.
6. When the access token expires, exchange the refresh token for a new access token:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=refresh_token" \
     --data-urlencode "refresh_token=<REFRESH_TOKEN>"
   ```

   Access tokens last 1 hour. Refresh tokens last 90 days. After a refresh token expires, the user must authorize the client again.

For the full list of request parameters and responses, see [OAuth2 authorization endpoints][4].

### Handle token errors 

If the token endpoint rejects a request, check the `error` value:

- `invalid_grant` or `invalid_scope`: The user's authorization has ended, for example because an admin removed one of its scopes or the refresh token expired. Send the user through authorization again instead of retrying the request.
- `invalid_client`: The client ID or secret is wrong, or the client is disabled. Retrying doesn't help.

## Manage clients 

The **Custom Clients** tab lists your organization's custom clients. For each client, it shows the status, client ID, number of scopes, creator, creation date, and the last time a user authorized it. Use the **Status** filter to show active or disabled clients.

{{< img src="account_management/custom_oauth_clients/custom-clients-list.png" alt="L'onglet Custom Clients dans Organization Settings, affichant un client personnalisé actif avec son identifiant client, ses périmètres, son créateur, sa date de création et sa dernière autorisation." style="width:100%;" >}}

Cliquez sur un client pour ouvrir ses détails. À partir de là, vous pouvez :

- **Modifier les périmètres** : ajoutez ou supprimez les périmètres que le client peut demander. Un client doit conserver au moins un périmètre. La suppression d'un périmètre révoque les autorisations des utilisateurs qui l'incluent ; ces utilisateurs doivent donc autoriser à nouveau le client. Les utilisateurs doivent également autoriser à nouveau le client pour accorder un périmètre que vous ajoutez.
- **Désactiver le client** : consultez la section [Désactiver un client](#disable-a-client).

### Désactiver un client {#disable-a-client}

La désactivation d'un client est permanente. Une fois le client désactivé :

- Les utilisateurs ne peuvent pas l'autoriser.
- Il ne peut pas obtenir de nouveaux jetons ni actualiser ceux existants. Les jetons d'accès déjà émis par Datadog cessent de fonctionner à leur expiration, voire plus tôt.
- Il ne peut pas être réactivé.

Le client désactivé reste dans la liste, ce qui vous permet de conserver son historique. Pour rétablir l'accès, créez un autre client.

## Autorisations {#permissions}

| Nom d'affichage | Nom de l'autorisation | Description |
|--------------|-----------------|-------------|
| Custom OAuth Clients Manage | `org_custom_oauth_clients_manage` | Créer des clients personnalisés, modifier leurs périmètres et les désactiver |
| Custom OAuth Clients Read | `org_custom_oauth_clients_read` | Afficher les clients personnalisés |

Le Datadog Admin Role dispose des deux autorisations par défaut. Le Datadog Standard Role et le Datadog Read Only Role ne disposent d'aucune de ces deux autorisations. Vous pouvez les ajouter à un [rôle personnalisé][3].

## Auditer vos clients {#audit-your-clients}

Datadog enregistre un événement dans [Audit Trail][5] lorsqu'un administrateur crée un client personnalisé, modifie ses portées ou le désactive. Il enregistre également un événement lorsqu'un utilisateur autorise un client. Les appels API effectués avec le jeton d'accès d'un client personnalisé sont attribués à l'utilisateur qui a autorisé le client.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/
[2]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.1
[3]: /fr/account_management/rbac/
[4]: /fr/extend/authorization/oauth2_endpoints/
[5]: /fr/account_management/audit_trail/
[6]: /fr/extend/integrations/marketplace_offering/