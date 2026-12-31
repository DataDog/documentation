---
algolia:
  tags:
  - cross-app access
  - XAA
  - Okta
  - Claude
  - Anthropic
  - ChatGPT
  - OpenAI
  - OIDC
  - AI agent
  - MCP
  - ID-JAG
  - Identity Assertion JWT Authorization Grant
  - Enterprise-Managed Authorization
  - managed authorization
  - managed authentication
  - SAML
description: Configurez Cross-App Access (XAA) afin que les agents IA puissent appeler
  la Datadog API au nom des utilisateurs que votre organisation a autorisés dans Okta,
  Claude, OpenAI ou un autre émetteur approuvé.
further_reading:
- link: /mcp_server/setup/
  tag: Documentation
  text: Configurez le Datadog MCP Server
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentation
  text: Accès mobile et tiers
- link: /account_management/saml/
  tag: Documentation
  text: Configurez l'authentification unique SAML
- link: https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/
  tag: Site externe
  text: Identity Assertion JWT Authorization Grant
- link: https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization
  tag: Site externe
  text: MCP Enterprise-Managed Authorization
title: Accès inter-applications
---
## Présentation {#overview}

Cross-App Access (XAA) permet aux agents IA d'appeler la Datadog API au nom des utilisateurs de votre organisation. Sans cela, chaque utilisateur autorise l'agent individuellement via un écran de consentement dans le navigateur. Grâce à lui, un administrateur accorde cet accès une seule fois, de manière centralisée, via un émetteur approuvé. Les utilisateurs agissent toujours en leur nom propre, de sorte que Datadog applique leurs autorisations et enregistre leurs actions dans l'Audit Trail comme d'habitude.

### Fonctionnement {#how-it-works}

Il existe trois rôles dans le flux XAA :

- **L'agent** est le client OAuth qui appelle la Datadog API. Le tableau {{< ui >}}Supported agents{{< /ui >}} de la page Cross-App Access répertorie les agents pris en charge par Datadog. N'importe lequel d'entre eux fonctionne avec Okta ou un émetteur personnalisé. L'émetteur Claude s'applique uniquement à l'agent Claude. L'émetteur OpenAI s'applique uniquement à l'agent ChatGPT.
- **L'émetteur approuvé** est le système qui se porte garant de l'utilisateur. Il s'agit de votre fournisseur d'identité SAML, de Claude via Claude Auto-Connect, ou d'OpenAI via l'autorisation gérée dans ChatGPT.
- **Datadog** possède les données, vérifie l'accès de l'utilisateur et émet le jeton d'accès utilisé par l'agent.

Étapes du flux XAA :

1. L'utilisateur demande à l'agent de récupérer des informations depuis Datadog.
2. L'agent demande à l'émetteur un jeton à courte durée de vie appelé ID-JAG (Identity Assertion JWT Authorization Grant), en désignant Datadog comme cible.
3. L'émetteur vérifie l'identité de l'utilisateur et renvoie un ID-JAG.
4. L'agent présente l'ID-JAG à Datadog.
5. Datadog vérifie la signature de l'émetteur, confirme que l'utilisateur existe dans votre organisation et renvoie un jeton d'accès limité aux autorisations de l'utilisateur et aux portées autorisées de l'agent.
6. L'agent appelle la Datadog API avec ce jeton d'accès.

Chaque produit nomme cette fonctionnalité différemment. Okta l'appelle Cross App Access, et Claude et ChatGPT l'appellent tous deux autorisation gérée. La spécification MCP l'appelle Enterprise-Managed Authorization. Tous ces noms décrivent le même échange.

### Autorisations et audit {#permissions-and-auditing}

Cross-App Access modifie la façon dont l'agent obtient un jeton, et non ce que l'utilisateur peut faire ou la façon dont Datadog l'enregistre.

- **Autorisations** : Le jeton d'accès contient les propres autorisations de l'utilisateur. L'agent ne peut ni lire ni modifier quoi que ce soit que l'utilisateur ne peut pas lire ou modifier.
- **Portées** : Le jeton est également limité aux portées que vous autorisez pour l'agent. L'accès effectif correspond au chevauchement des deux. Consultez la section [Contrôler les portées dans Datadog](#control-scopes-in-datadog).
- **Événements d'audit** : Datadog enregistre les autorisations Cross-App Access dans l'[Audit Trail][4]. Les actions que l'agent effectue par la suite sont attribuées à l'utilisateur.

### Choisir votre émetteur {#choose-your-issuer}

Votre choix d'émetteur détermine la suite de la configuration, alors faites-le avant de commencer.

| Si votre organisation                                                  | Utiliser                              | Ce que vous configurez                                                                       |
| --------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| Utilise Okta pour l'authentification unique SAML vers Datadog                          | **Okta**                         | Okta se porte garant des utilisateurs, et vous enregistrez l'agent en tant qu'agent IA dans Okta             |
| Souhaite que Claude gère la connexion, sans intervention du fournisseur d'identité | **Claude** (Claude Auto-Connect) | Claude est à la fois l'émetteur et l'agent, et Datadog fait correspondre les utilisateurs par adresse e-mail   |
| Souhaite que ChatGPT gère la connexion, sans intervention du fournisseur d'identité | **OpenAI**                       | OpenAI se porte garant des utilisateurs de l'agent ChatGPT, et Datadog les fait correspondre par adresse e-mail vérifiée |
| Utilise un autre fournisseur d'identité SAML capable d'émettre des ID-JAG            | **Émetteur personnalisé**                | Votre fournisseur d'identité se porte garant des utilisateurs, et vous configurez vous-même les revendications de jeton |

Vous pouvez faire confiance à plusieurs émetteurs. Si c'est le cas, terminez la configuration pour chacun d'eux.

## Prérequis {#prerequisites}

La configuration de XAA nécessite l'autorisation `org_management` dans Datadog, et chaque utilisateur de l'agent doit disposer d'un compte utilisateur Datadog dans votre organisation.

Les exigences pour l'agent dépendent de l'agent que vous utilisez. Pour Claude, votre organisation doit disposer d'un forfait Team ou Enterprise, et vous avez besoin d'un accès administrateur pour configurer l'autorisation gérée. Pour ChatGPT, votre espace de travail doit disposer d'un abonnement ChatGPT Business ou ChatGPT Enterprise, pour lesquels l'autorisation gérée est en version bêta. Vous devez également être propriétaire ou administrateur de l'espace de travail.

Les prérequis restants dépendent de votre émetteur.

{{< tabs >}}
{{% tab "Okta" %}}

- Votre organisation utilise Okta pour l'authentification unique SAML vers Datadog. L'émetteur Okta résout les utilisateurs via votre connexion SAML existante ; il ne fonctionne donc pas sans celle-ci. Voir [Configurer l'authentification unique SAML][1].
- Dans Okta, chaque utilisateur est affecté à la fois à l'application Okta pour votre agent et à l'application Okta pour Datadog.
- Vous disposez d'un accès Super administrateur Okta.

[1]: /fr/account_management/saml/

{{% /tab %}}

{{% tab "Claude" %}}

- L'adresse e-mail de chaque utilisateur dans Claude correspond à son identifiant utilisateur Datadog. Datadog fait correspondre les utilisateurs sur cette valeur ; un utilisateur dont les adresses diffèrent ne peut donc pas se connecter.

{{% /tab %}}

{{% tab "OpenAI" %}}

- L'adresse e-mail de chaque utilisateur dans ChatGPT correspond à son identifiant utilisateur Datadog. Datadog fait correspondre les utilisateurs sur cette valeur ; un utilisateur dont les adresses diffèrent ne peut donc pas se connecter.
- L'adresse e-mail de chaque utilisateur est vérifiée dans ChatGPT. Datadog rejette un ID-JAG avec une adresse e-mail non vérifiée ; par conséquent, un utilisateur dont l'adresse n'est pas vérifiée ne peut pas se connecter.
- Vous êtes propriétaire ou administrateur de l'espace de travail ChatGPT, et le plugin Datadog y est disponible.

{{% /tab %}}

{{% tab "Émetteur personnalisé" %}}

- Votre organisation utilise l'authentification unique SAML pour Datadog, et l'émetteur est votre fournisseur d'identité SAML. Datadog résout les utilisateurs via l'identité SAML contenue dans le jeton ; par conséquent, un émetteur personnalisé ne fonctionne pas sans celle-ci. Voir [Configurer l'authentification unique SAML][1].
- Votre émetteur renvoie des ID-JAG qui répondent aux exigences relatives aux jetons dans l'onglet **Émetteur personnalisé** de la section [Configurer votre émetteur](#set-up-your-issuer).

[1]: /fr/account_management/saml/

{{% /tab %}}
{{< /tabs >}}

## Configurer l'accès inter-applications dans Datadog {#configure-cross-app-access-in-datadog}

Commencez ici, avant de configurer l'émetteur. Datadog rejette les jetons pour les organisations qui n'ont pas activé Cross-App Access.

Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Cross-App Access{{< /ui >}}][1].

{{< img src="account_management/cross_app_access/cross-app-access-settings-2.png" alt="Page des paramètres Cross-App Access affichant le statut d'activation, la liste Allowed issuer URLs, l'Org UUID et le tableau Supported agents." style="width:100%;">}}

### Activer l'accès inter-applications {#enable-cross-app-access}

Cliquez sur {{< ui >}}Enable{{< /ui >}}. Ceci s'applique à l'ensemble de votre organisation. Cliquez sur {{< ui >}}Disable{{< /ui >}} pour désactiver l'accès inter-applications plus tard.

### Ajouter des émetteurs approuvés {#add-trusted-issuers}

Datadog accepte uniquement les ID-JAG provenant des émetteurs figurant dans la liste {{< ui >}}Allowed issuer URLs{{< /ui >}}. Ajoutez une entrée pour chaque émetteur que vous utilisez. La section [Configurer votre émetteur](#set-up-your-issuer) indique l'URL à saisir.

Chaque URL d'émetteur doit utiliser `https` et un nom de domaine complet en minuscules, et ne doit contenir ni adresse IP, ni port, ni nom d'utilisateur, ni requête, ni fragment. Datadog accepte un jeton uniquement lorsque sa revendication `iss` correspond exactement à l'URL de l'émetteur.

### Supprimer des émetteurs approuvés {#remove-trusted-issuers}

Pour cesser d'approuver un émetteur, supprimez-le de la liste {{< ui >}}Allowed issuer URLs{{< /ui >}}. Datadog cesse immédiatement d'accepter les nouveaux ID-JAG provenant de cet émetteur. Les jetons d'accès déjà émis par Datadog restent valides jusqu'à leur expiration. Pour révoquer l'accès avant l'expiration de ces jetons, révoquez l'accès de l'utilisateur à l'application dans [Accès mobile et tiers][2].

### Copiez l'UUID de votre organisation {#copy-your-organization-uuid}

Copiez la valeur dans le champ {{< ui >}}Org UUID{{< /ui >}}. L'émetteur envoie cette valeur en tant que revendication `aud_tenant`, qui indique à Datadog quelle organisation est ciblée par un jeton lorsque plusieurs organisations partagent un même émetteur.

### Copiez l'ID client de l'agent {#copy-the-agent-client-id}

Le tableau {{< ui >}}Supported agents{{< /ui >}} répertorie tous les agents pris en charge par Datadog pour Cross-App Access et l'ID client OAuth que chacun utilise. Certains émetteurs ont besoin de cet ID client ; l'onglet de l'émetteur dans la section [Configurer votre émetteur](#set-up-your-issuer) indique si le vôtre en a besoin. Datadog ajoute des agents à ce tableau au fur et à mesure qu'il les prend en charge ; vérifiez donc le tableau plutôt que de réutiliser un ID client provenant d'une autre source.

### Contrôler les périmètres dans Datadog {#control-scopes-in-datadog}

Datadog est le point d'application des périmètres, quel que soit l'émetteur que vous utilisez. Un périmètre qui n'est pas autorisé dans Datadog n'est jamais accordé, indépendamment de ce que demande le jeton.

Pour définir les périmètres autorisés pour l'agent dans Datadog :

1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][2]. Vous pouvez également cliquer sur {{< ui >}}Manage App{{< /ui >}} à côté de l'agent dans le tableau {{< ui >}}Supported agents{{< /ui >}} sur la page Cross-App Access.
2. Sélectionnez l'application de l'agent, puis sélectionnez l'onglet {{< ui >}}Scopes{{< /ui >}}.
3. Utilisez la case à cocher {{< ui >}}Allowed{{< /ui >}} pour chaque périmètre afin de contrôler ce que l'agent peut demander. Sélectionnez {{< ui >}}Automatically allow new scopes{{< /ui >}} pour accorder de nouveaux périmètres à mesure que l'agent les demande.
4. Cliquez sur {{< ui >}}Enable{{< /ui >}} pour enregistrer.

**Remarque** : l'ajout ou la suppression d'un périmètre affecte tous les utilisateurs de votre organisation, et la suppression d'un périmètre révoque les autorisations existantes qui en dépendent. Voir [Gestion des périmètres d'application][3].

## Configurer votre émetteur {#set-up-your-issuer}

Ouvrez l'onglet correspondant à l'émetteur que vous avez choisi dans la section [Choisir votre émetteur](#choose-your-issuer).

{{< tabs >}}
{{% tab "Okta" %}}

Utilisez Okta comme émetteur lorsque votre organisation se connecte déjà à Datadog via Okta. Pour la configuration côté Okta, consultez la [documentation d'Okta sur Cross-App Access][1].

#### Valeurs que vous échangez {#values-you-exchange}

| Valeur                     | Direction       | Où vous la saisissez                                                                                                    |
| ------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| UUID de l'organisation Datadog | Datadog vers Okta | Application Okta pour Datadog, onglet {{< ui >}}Machine Assignments{{< /ui >}} > {{< ui >}}Audience/tenant ID{{< /ui >}}  |
| ID client de l'agent           | Datadog vers Okta | Agent IA, onglet {{< ui >}}Resource connections{{< /ui >}}, dans le champ ID client pour votre application Okta pour Datadog |
| URL de l'émetteur Okta           | Okta vers Datadog | Voir la section [Ajouter des émetteurs approuvés](#add-trusted-issuers)                                                           |

L'UUID de l'organisation Datadog n'est pas le même que l'ID d'entreprise demandé par Okta ailleurs.

L'URL de l'émetteur Okta est l'URL de l'émetteur de votre propre tenant Okta, par exemple `https://<YOUR_OKTA_SUBDOMAIN>.okta.com` :

- L'URL doit contenir uniquement un schéma et un host, sans chemin ni barre oblique finale.
- Le host doit être un sous-domaine de `.okta.com`, `.oktapreview.com` ou `.okta-emea.com`. Datadog rejette le domaine apex, donc `example.okta.com` fonctionne mais `okta.com` ne fonctionne pas.
- Les serveurs d'autorisation personnalisés Okta, dont les URL d'émetteur contiennent un chemin tel que `/oauth2/default`, ne sont pas pris en charge.
- Si votre organisation Okta émet des jetons à partir d'un domaine personnalisé, suivez plutôt l'onglet **Émetteur personnalisé**.

#### Configurer Okta {#configure-okta}

Terminez les étapes suivantes dans la console d'administration Okta en tant que super administrateur. Le rôle d'administrateur de l'agent IA Okta n'a pas accès à cette configuration.

1. **Configurez l'application Okta pour Datadog en tant que serveur de ressources.** Sur cette application, ouvrez l'onglet {{< ui >}}Machine Assignments{{< /ui >}}, sélectionnez la tuile {{< ui >}}Callers{{< /ui >}} et cliquez sur {{< ui >}}Edit{{< /ui >}} à côté de {{< ui >}}Cross App Access (XAA){{< /ui >}}. Activez XAA. Définissez {{< ui >}}Audience/tenant ID{{< /ui >}} sur la valeur de la section [Copier l'UUID de votre organisation](#copy-your-organization-uuid).

1. **Enregistrez l'agent en tant qu'agent IA.** Accédez à {{< ui >}}Directory{{< /ui >}} > {{< ui >}}AI agents{{< /ui >}} et cliquez sur {{< ui >}}Register AI agent{{< /ui >}}. Saisissez un nom et une description. Sous {{< ui >}}User access and authentication{{< /ui >}} > {{< ui >}}App assigned to users to access this AI Agent{{< /ui >}}, sélectionnez l'application SAML existante de l'agent. L'agent apparaît ensuite dans la liste {{< ui >}}AI agents{{< /ui >}} avec le statut staged.

1. **Ajoutez les identifiants de l'agent.** Sous l'onglet {{< ui >}}Client registration{{< /ui >}} de l'agent IA, configurez la méthode d'enregistrement utilisée par l'agent. Consultez la [documentation d'Okta sur Cross-App Access][1] pour connaître les méthodes disponibles et les valeurs requises pour chacune.

1. **Connectez l'agent à l'application Okta pour Datadog.** Sous l'onglet {{< ui >}}Resource connections{{< /ui >}} de l'agent IA, cliquez sur {{< ui >}}Add resource connection{{< /ui >}} et sélectionnez l'application Okta pour Datadog en tant que {{< ui >}}Application instance{{< /ui >}}.

    1. Dans le champ de l'ID client, saisissez la valeur de la section [Copier l'ID client de l'agent](#copy-the-agent-client-id). Okta génère l'étiquette de ce champ à partir du nom de l'agent et du nom de votre application Okta pour Datadog.
    1. Définissez {{< ui >}}Scopes{{< /ui >}} sur {{< ui >}}Allow any scope{{< /ui >}}. Avec ce paramètre, Okta copie tous les périmètres demandés par l'agent dans le jeton, et Datadog décide de ce qu'il convient d'accorder. Consultez la section [Contrôler les périmètres dans Datadog](#control-scopes-in-datadog).
    1. Cliquez sur {{< ui >}}Add{{< /ui >}}.

    <div class="alert alert-warning">N'utilisez pas {{< ui >}}Allow specific scopes{{< /ui >}}. Okta rejette toute demande de jeton contenant un périmètre qui ne figure pas dans la liste. L'intégration échoue alors avec une erreur au lieu de revenir à un accès plus restreint.</div>

1. **Activez l'agent.** Sur la page de l'agent IA, sélectionnez {{< ui >}}Activate{{< /ui >}} dans le menu {{< ui >}}Actions{{< /ui >}} et attendez la confirmation d'Okta.

1. **Ajoutez l'URL de l'émetteur Okta à Datadog.** Consultez la section [Ajouter des émetteurs approuvés](#add-trusted-issuers).

1. **Ajoutez Datadog en tant que connecteur dans l'agent.** Les étapes dépendent de l'agent. Dans Claude, cliquez sur l'icône {{< ui >}}\+{{< /ui >}} en bas de n'importe quelle invite, puis cliquez sur {{< ui >}}Add Connector{{< /ui >}}. Recherchez **Datadog** dans le répertoire, activez le connecteur et terminez le flux de connexion. Utilisez le connecteur Datadog du répertoire, et non un connecteur personnalisé. Dans ChatGPT, configurez l'autorisation gérée pour le plugin Datadog et sélectionnez {{< ui >}}Okta{{< /ui >}} comme source d'identité. Cette option nécessite que les membres se connectent à ChatGPT via l'authentification unique SAML d'Okta.

#### Dépannage {#troubleshooting}

- Si l'échange de jetons échoue alors que chaque valeur semble correcte, confirmez que les identifiants de l'agent sont actifs sur l'onglet {{< ui >}}Client registration{{< /ui >}}. Okta n'émet aucun jeton tant qu'ils ne le sont pas, et c'est la cause la plus fréquente d'un échec lors de la première configuration.
- Si Okta rejette la demande de jeton avec une erreur de périmètre, confirmez que {{< ui >}}Scopes{{< /ui >}} est défini sur {{< ui >}}Allow any scope{{< /ui >}} plutôt que sur une liste de périmètres.
- Si Okta avertit que l'agent utilise une méthode obsolète pour la connexion des utilisateurs, consultez [les conseils d'Okta sur la configuration d'un agent IA pour accéder à une application avec XAA][2]. Un agent avec un lien SAML unique continue de fonctionner sans modification.
- Okta limite le nombre de jetons ID-JAG qu'il émet pour XAA dans Single Sign-On. Pour connaître la limite actuelle, consultez [les conseils d'Okta sur la configuration de la connexion d'un agent IA à une application avec XAA][2]. Contactez l'équipe chargée de votre compte Okta si votre utilisation dépasse cette limite.
- Si un utilisateur s'est connecté avant que vous n'activiez Cross-App Access, demandez-lui de se déconnecter de l'agent et de se reconnecter. Les sessions établies précédemment ne disposent pas du jeton d'identité dont l'agent a besoin.

[1]: https://help.okta.com/oie/en-us/content/topics/apps/apps-cross-app-access.htm
[2]: https://developer.okta.com/docs/guides/xaa-agent-to-app/main/

{{% /tab %}}

{{% tab "Claude" %}}

Utilisez Claude comme émetteur (Claude Auto-Connect) lorsque vous gérez le connecteur Datadog de manière centralisée dans Claude. Consultez [Autoriser les connecteurs MCP pour l'ensemble de votre organisation][1] dans le centre d'aide de Claude pour la partie de la configuration concernant Claude.

#### Valeurs que vous échangez {#values-you-exchange-1}

| Valeur                     | Direction         | Où vous la saisissez                                                                                                                  |
| ------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| UUID de l'organisation Datadog | Datadog vers Claude | Connecteur Datadog, {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}Claude-issued{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| URL de l'émetteur Claude         | Claude vers Datadog | Consultez la section [Ajouter des émetteurs approuvés](#add-trusted-issuers)                                                                         |

Claude n'a pas besoin de l'ID client de l'agent.

Pour trouver l'URL de l'émetteur Claude, ouvrez le connecteur Datadog dans Claude et accédez à {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}Claude-issued{{< /ui >}}. Le {{< ui >}}Issuer URL{{< /ui >}} qui y est affiché utilise le host `claude.ai` ou `identity.anthropic.com`, suivi du chemin d'accès à votre organisation Claude. Datadog rejette les sous-domaines de ces hosts. Copiez l'URL exactement telle que Claude l'affiche.

#### Configurer Claude {#configure-claude}

Effectuez les étapes suivantes dans Claude en tant qu'administrateur.

1. Dans Claude, accédez à [{{< ui >}}Organization settings{{< /ui >}} > {{< ui >}}Connectors{{< /ui >}}][2] et sélectionnez **Datadog**.
1. Sous l'onglet {{< ui >}}Configuration{{< /ui >}}, cliquez sur {{< ui >}}Set up{{< /ui >}} à côté de {{< ui >}}Managed authorization{{< /ui >}}.
1. À l'étape {{< ui >}}Connect{{< /ui >}}, sous {{< ui >}}Identity source{{< /ui >}}, sélectionnez {{< ui >}}Claude-issued{{< /ui >}}.
1. Dans le champ {{< ui >}}Tenant ID{{< /ui >}}, saisissez la valeur de la section [Copier l'UUID de votre organisation](#copy-your-organization-uuid).
1. Copiez le {{< ui >}}Issuer URL{{< /ui >}} affiché sous {{< ui >}}Claude-issued{{< /ui >}}, puis ajoutez-le à la liste {{< ui >}}Allowed issuer URLs{{< /ui >}} dans Datadog. Consultez la section [Ajouter des émetteurs approuvés](#add-trusted-issuers).
1. Cliquez sur {{< ui >}}Run test{{< /ui >}} et confirmez que chaque étape est validée.
1. À l'étape {{< ui >}}Roles{{< /ui >}}, sélectionnez qui reçoit le connecteur Datadog. Pour piloter avec une équipe, sélectionnez uniquement le rôle personnalisé de cette équipe et laissez les rôles intégrés décochés.
1. À l'étape {{< ui >}}Scopes{{< /ui >}}, sélectionnez les périmètres Datadog que Claude peut demander.
1. Cliquez sur {{< ui >}}Save & turn on{{< /ui >}}.

Les utilisateurs ayant les rôles sélectionnés reçoivent le connecteur Datadog la première fois qu'ils se connectent à Claude.

Les périmètres que vous sélectionnez à l'étape {{< ui >}}Scopes{{< /ui >}} limitent ce que Claude demande. Datadog n'accorde alors que les périmètres demandés qui sont également autorisés dans Datadog, et ignore tout autre périmètre demandé sans faire échouer la demande. Consultez la section [Contrôler les périmètres dans Datadog](#control-scopes-in-datadog).

#### Dépannage {#troubleshooting-1}

- Si une demande échoue et que l'Audit Trail affiche `Cross-app access authorization denied` avec la raison `user_not_resolved`, l'adresse e-mail de l'utilisateur dans Claude ne correspond pas à un identifiant d'utilisateur Datadog dans votre organisation. Mettez à jour l'adresse e-mail pour que les deux correspondent.
- Si un utilisateur s'est connecté avant que vous n'activiez Cross-App Access, demandez-lui de se déconnecter de Claude et de se reconnecter. Les sessions établies précédemment ne disposent pas du jeton d'identité dont l'agent a besoin.

[1]: https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization
[2]: https://claude.ai/admin-settings/connectors

{{% /tab %}}

{{% tab "OpenAI" %}}

Utilisez OpenAI comme émetteur lorsque ChatGPT est l'agent et que vous gérez le plugin Datadog de manière centralisée dans votre espace de travail ChatGPT. OpenAI émet l'ID-JAG et ChatGPT le présente, de sorte que les utilisateurs n'autorisent pas Datadog individuellement. Datadog fait correspondre chaque utilisateur à l'adresse e-mail vérifiée dans l'ID-JAG.

#### Valeurs que vous échangez {#values-you-exchange-2}

| Valeur                     | Direction          | Où vous la saisissez                                                                                                                 |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| UUID de l'organisation Datadog | Datadog vers ChatGPT | Plugin Datadog, {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}OpenAI{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| URL de l'émetteur OpenAI         | ChatGPT vers Datadog | Consultez la section [Ajouter des émetteurs approuvés](#add-trusted-issuers)                                                                           |

ChatGPT n'a pas besoin de l'ID client de l'agent. Il enregistre son propre client auprès de Datadog et définit lui-même la revendication `client_id`.

L'URL de l'émetteur OpenAI est limitée à un seul espace de travail ChatGPT. Elle prend la forme `https://auth.openai.com/issuers/<WORKSPACE_ID>`, où `<WORKSPACE_ID>` est l'UUID de l'espace de travail que vous configurez. ChatGPT affiche cette URL lors de la configuration. Copiez-la à partir de là plutôt que de la construire manuellement. Datadog applique ces règles à l'URL :

- Le chemin doit être `/issuers/` suivi de votre ID d'espace de travail, sans barre oblique finale ni segments de chemin supplémentaires.
- Datadog rejette le host seul `https://auth.openai.com` car tous les espaces de travail ChatGPT le partagent.
- Datadog rejette les sous-domaines de `auth.openai.com`.

#### Configurer ChatGPT {#configure-chatgpt}

Effectuez les étapes suivantes dans ChatGPT en tant que propriétaire ou administrateur d'espace de travail :

1. Dans ChatGPT, ouvrez votre menu de profil et accédez à {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}.
1. En haut de la page {{< ui >}}Plugins{{< /ui >}}, cliquez sur {{< ui >}}Set up{{< /ui >}}. Dans la liste, cliquez sur {{< ui >}}Set up{{< /ui >}} à côté de **Datadog**.
1. Sur la page du plugin Datadog, cliquez sur {{< ui >}}Set up{{< /ui >}} sous {{< ui >}}Managed authorization{{< /ui >}}.
1. Sur {{< ui >}}Choose an identity source{{< /ui >}}, sélectionnez {{< ui >}}OpenAI{{< /ui >}}, puis cliquez sur {{< ui >}}Continue{{< /ui >}}.
1. Copiez le {{< ui >}}Issuer URL{{< /ui >}} et ajoutez-le à la liste {{< ui >}}Allowed issuer URLs{{< /ui >}} dans Datadog. Consultez la section [Ajouter des émetteurs approuvés](#add-trusted-issuers).
1. Dans le champ {{< ui >}}Tenant ID{{< /ui >}}, saisissez la valeur de la section [Copier l'UUID de votre organisation](#copy-your-organization-uuid).
1. Cliquez sur {{< ui >}}Run test{{< /ui >}}. Lorsque le test réussit, cliquez sur {{< ui >}}Continue{{< /ui >}} si vous y êtes invité.
1. Sur ChatGPT Enterprise, choisissez {{< ui >}}Everyone with plugin access{{< /ui >}} ou {{< ui >}}Specific roles{{< /ui >}}. Sur ChatGPT Business, la connexion automatique s'applique à tous les utilisateurs ayant accès aux plugins.
1. Si ChatGPT affiche {{< ui >}}Installation{{< /ui >}}, sélectionnez {{< ui >}}Available to install{{< /ui >}} ou {{< ui >}}Installed by default{{< /ui >}}.
1. Cliquez sur {{< ui >}}Enable{{< /ui >}} ou {{< ui >}}Enable and install{{< /ui >}}.

Pour modifier les personnes qui se connectent ou pour désactiver cette option, sélectionnez **Datadog** dans {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}. Cliquez ensuite sur {{< ui >}}Manage{{< /ui >}} sous {{< ui >}}Managed authorization{{< /ui >}}.

Les utilisateurs qui ont déjà connecté Datadog dans ChatGPT via une autorisation individuelle passent à l'autorisation gérée lors de leur prochaine réauthentification.

#### Dépannage {#troubleshooting-2}

- Si Datadog rejette l'URL de l'émetteur lorsque vous l'ajoutez, confirmez que l'URL se termine par votre ID d'espace de travail. Le host `https://auth.openai.com` seul n'est pas une URL d'émetteur valide.
- Si une requête échoue et que l'Audit Trail affiche `Cross-app access authorization denied` avec le motif `user_not_resolved`, l'adresse e-mail de l'utilisateur dans ChatGPT ne correspond pas à un identifiant utilisateur Datadog dans votre organisation. Mettez à jour l'adresse e-mail pour que les deux correspondent.
- Si une requête échoue avec `invalid_grant` et le message `The assertion's email is not verified.`, l'adresse e-mail de l'utilisateur n'est pas vérifiée dans ChatGPT. Demandez à l'utilisateur de vérifier son adresse e-mail et de réessayer la requête.
- Si un utilisateur s'est connecté avant que vous n'activiez Cross-App Access, demandez-lui de se déconnecter de ChatGPT, puis de se reconnecter. Les sessions établies précédemment ne disposent pas du jeton d'identité dont l'agent a besoin.

{{% /tab %}}

{{% tab "Émetteur personnalisé" %}}

Un émetteur personnalisé est tout fournisseur d'identité autre qu'Okta, Claude ou OpenAI qui émet des ID-JAG pour les utilisateurs qui se connectent à votre organisation via SAML. Un émetteur personnalisé n'est pas une simple intégration OIDC : Datadog utilise la configuration OpenID de l'émetteur uniquement pour trouver ses clés de signature et identifie chaque utilisateur via l'identité SAML dans le jeton. Une organisation Okta qui émet des jetons à partir d'un domaine personnalisé est un émetteur personnalisé.

#### Valeurs que vous échangez {#values-you-exchange-3}

| Valeur                     | Direction         | Où vous la saisissez                                          |
| ------------------------- | ----------------- | ----------------------------------------------------------- |
| UUID de l'organisation Datadog | Datadog vers émetteur | La revendication `aud_tenant` de l'ID-JAG                        |
| ID client de l'Agent           | Datadog vers émetteur | La revendication `client_id` de l'ID-JAG                         |
| URL de l'émetteur personnalisé         | Émetteur vers Datadog | Voir la section [Ajouter des émetteurs approuvés](#add-trusted-issuers) |

L'URL de l'émetteur personnalisé est la valeur `issuer` issue du document `/.well-known/openid-configuration` de votre émetteur, saisie caractère par caractère, y compris tout chemin ou barre oblique finale. Datadog rejette les noms de host qui appartiennent à Datadog, les noms réservés à un usage interne tels que `.internal` ou `.local`, et les émetteurs partagés avec lesquels de nombreux locataires sans lien entre eux signent des jetons, tels que `https://accounts.google.com`.

#### Exigences relatives aux jetons {#token-requirements}

L'agent demande un ID-JAG à votre émetteur avec l'échange de jetons OAuth 2.0 ([RFC 8693][2]), en demandant le type de jeton `urn:ietf:params:oauth:token-type:id-jag`. L'agent présente ensuite l'ID-JAG à Datadog au moyen de l'octroi par assertion JWT ([RFC 7523][3]). Configurez votre émetteur et l'agent pour cet échange comme décrit dans leur documentation.

Configurez votre émetteur pour émettre des ID-JAG pour Datadog qui répondent à ces exigences :

- **Découverte** : l'émetteur publie `/.well-known/openid-configuration` sous l'URL de l'émetteur. Sa valeur `issuer` correspond à l'URL de l'émetteur que vous avez ajoutée dans Datadog, et son `jwks_uri` se trouve sur le même host que l'émetteur. Datadog doit pouvoir atteindre les deux via l'internet public. Publiez une clé de signature à l'adresse `jwks_uri` avant de signer tout jeton avec celle-ci.
- **Signature** : l'en-tête `typ` du jeton est `oauth-id-jag+jwt`. L'émetteur signe le jeton avec un algorithme asymétrique (RSA avec une clé de 2048 à 4096 bits, ECDSA ou EdDSA) en utilisant une clé qu'il publie au `jwks_uri`. Incluez un en-tête `kid` qui correspond à la clé.
- **Audience** : la revendication `aud` est l'URL du serveur d'autorisation Datadog pour votre site Datadog, {{< region-param key="mcp_xaa_issuer_url" code="true" >}}. La revendication `aud_tenant` est la valeur de la section [Copier l'UUID de votre organisation](#copy-your-organization-uuid).
- **Client** : la revendication `client_id` est l'ID client de l'agent provenant de la section [Copier l'ID client de l'agent](#copy-the-agent-client-id).
- **Utilisateur** : la revendication `sub_id` identifie l'utilisateur par son assertion SAML, avec `format` défini sur `saml-nameid`, `nameid` défini sur l'identifiant Datadog de l'utilisateur, `nameid_format` défini sur `urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress`, et `issuer` défini sur l'ID d'entité du fournisseur d'identité SAML configuré pour votre organisation Datadog. Datadog exige le format NameID `emailAddress` pour SAML ; consultez [Attributs pris en charge][1] dans la documentation SAML.
- **Durée de vie** : le jeton contient `exp`, `iat` et un `jti` unique. La valeur de la revendication `exp` se situe au plus 24 heures après `iat`. Datadog rejette un jeton expiré et un `jti` qu'il a déjà vu.

L'exemple suivant montre l'en-tête et la charge utile décodés d'un ID-JAG qui répond à ces exigences. Remplacez chaque espace réservé par votre propre valeur et remplacez `<DATADOG_AUTHORIZATION_SERVER_URL>` par {{< region-param key="mcp_xaa_issuer_url" code="true" >}}.

En-tête :

```json
{
    "typ": "oauth-id-jag+jwt",
    "alg": "RS256",
    "kid": "<YOUR_SIGNING_KEY_ID>"
}
```

Charge utile :

```json
{
    "iss": "<YOUR_ISSUER_URL>",
    "aud": "<DATADOG_AUTHORIZATION_SERVER_URL>",
    "aud_tenant": "<YOUR_DATADOG_ORG_UUID>",
    "client_id": "<AGENT_CLIENT_ID>",
    "sub_id": {
        "format": "saml-nameid",
        "nameid": "<USER_DATADOG_HANDLE>",
        "nameid_format": "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
        "issuer": "<YOUR_SAML_IDP_ENTITY_ID>"
    },
    "jti": "<UNIQUE_TOKEN_ID>",
    "iat": 1762300000,
    "exp": 1762300300
}
```

#### Dépannage {#troubleshooting-3}

- Si Datadog rejette le `issuer` SAML du jeton, vérifiez qu'il correspond exactement au fournisseur d'identité configuré dans les paramètres SAML de votre organisation Datadog. Un locataire de fournisseur d'identité peut héberger plusieurs applications pour Datadog, chacune avec son propre ID d'entité.
- Si l'utilisateur est introuvable, confirmez que `nameid` correspond exactement à l'identifiant Datadog de l'utilisateur.

[1]: /fr/account_management/saml/#supported-attributes
[2]: https://datatracker.ietf.org/doc/html/rfc8693
[3]: https://datatracker.ietf.org/doc/html/rfc7523

{{% /tab %}}
{{< /tabs >}}

## Vérifiez la configuration {#verify-the-configuration}

L'enregistrement de l'URL de l'émetteur dans Datadog ne confirme pas que la connexion fonctionne. Une fois l'émetteur configuré, connectez-vous à l'agent en tant qu'utilisateur remplissant les conditions préalables et exécutez une requête qui appelle Datadog. Un appel réussi confirme le chemin complet : l'émetteur crée le jeton, Datadog l'accepte et Datadog identifie l'utilisateur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/cross-app-access
[2]: https://app.datadoghq.com/organization-settings/oauth-applications
[3]: /fr/account_management/org_settings/mobile_third_party_access/#application-scope-management
[4]: /fr/account_management/audit_trail/