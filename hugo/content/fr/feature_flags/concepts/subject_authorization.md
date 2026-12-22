---
description: Contrôlez quels sujets peuvent télécharger les attributions d'indicateurs
  de fonctionnalité pour un environnement.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: SDK côté client
- link: /feature_flags/concepts/evaluation_context/
  tag: Documentation
  text: Contexte d'évaluation
- link: /feature_flags/concepts/environments/
  tag: Documentation
  text: Environnements
title: Autorisation des sujets
---
## Présentation {#overview}

L'autorisation des sujets contrôle quels utilisateurs ou comptes peuvent télécharger les attributions d'indicateurs de fonctionnalité pour un environnement. Utilisez-la pour restreindre les requêtes d'attribution aux sujets authentifiés par votre application.

Ce paramètre contrôle l'accès aux attributions d'indicateurs. Votre backend reste responsable de la vérification de l'accès aux API et aux données de l'application.

<div class="alert alert-info">L'autorisation des sujets est disponible sur demande. Contactez votre représentant Datadog pour demander l'accès.</div>

## Fonctionnement {#how-it-works}

Votre backend émet un jeton JSON Web Token (JWT) signé pour un sujet authentifié et un environnement. Le SDK inclut ce jeton avec les requêtes d'attribution. Datadog valide le jeton et vérifie que son sujet et son environnement correspondent à la requête avant de renvoyer de nouvelles attributions d'indicateurs au SDK.

Le SDK envoie le JWT avec votre jeton client Datadog existant. Le jeton client identifie votre organisation Datadog ; le JWT autorise les téléchargements d'attributions pour le sujet et l'environnement demandés.

## Prérequis {#requirements}

- Accès à l'autorisation des sujets et aux fournisseurs OIDC personnalisés dans la fédération d'identité de charge de travail (WIF).
- L'autorisation **Workload Identity Federation Write** pour enregistrer un fournisseur OIDC personnalisé dans WIF, et l'autorisation **Feature Flag Environment Write** pour configurer l'environnement. Voir [Permissions and Access Control][7].
- Un backend qui émet des JWT signés et publie ses clés de signature publiques sur un endpoint JWKS.

### Clients pris en charge {#supported-clients}

| SDK | version minimale |
|-----|-----------------|
| [Android][12] (`dd-sdk-android-flags`) | `3.17.0` |
| [Browser][4] (`@datadog/openfeature-browser`) | `2.4.0` |
| [iOS][11] (`DatadogFlags`) | `3.23.0` |

Consultez [SDK clients][1] pour les instructions d'installation.

## Configurer l'autorisation des sujets {#set-up-subject-authorization}

Configurez l'autorisation des sujets dans cet ordre :

1. [Préparez les clés de signature et publiez un JWKS](#prepare-signing-keys-and-publish-a-jwks). Générez ou sélectionnez des clés de signature compatibles et publiez les clés publiques sur un endpoint HTTPS.
2. [Enregistrez un fournisseur OIDC](#register-an-oidc-provider). Enregistrez votre émetteur et l'URL JWKS dans Datadog et laissez le temps aux clés de se propager.
3. [Émettez des jetons de sujet](#issue-subject-tokens). Mettez à jour votre backend pour émettre des JWT pour les sujets authentifiés et l'environnement prévu.
4. [Configurez le client](#configure-the-client). Mettez à jour votre application pour obtenir un JWT et le fournir via le contexte d'évaluation du SDK.
5. [Activez l'autorisation via l'API](#enable-authorization-through-the-api). Associez le fournisseur à l'environnement et activez l'autorisation lors de la même mise à jour.
6. [Vérifiez l'autorisation](#verify-authorization). Confirmez que les requêtes valides aboutissent et que les requêtes avec des jetons manquants ou invalides sont rejetées.

### Préparer les clés de signature et publier un JWKS {#prepare-signing-keys-and-publish-a-jwks}

Générez une paire de clés de signature ou sélectionnez une paire existante qui répond aux exigences suivantes. Conservez les clés privées sur votre backend.

Publiez vos clés de signature publiques sur un endpoint JSON Web Key Set (JWKS), avec au maximum trois clés de signature compatibles. Chaque clé de signature doit utiliser RSA-2048 avec un exposant 65537 et un `kid` unique de 1 à 128 octets. S'il est présent, `use` doit être `sig`, et `key_ops` doit être `["verify"]`.

Définissez `alg` sur `PS256` ou `RS256` sur chaque clé de signature. Toutes les clés de signature compatibles dans le JWKS d'un fournisseur doivent déclarer le même algorithme. Un JWKS contenant à la fois des clés de signature `PS256` et `RS256` est rejeté. Les clés non RSA et les clés avec un `alg` manquant ou non pris en charge ne sont pas utilisées.

L'URL JWKS doit utiliser un nom de host DNS public et HTTPS sur le port 443, sans identifiants dans l'URL, chaînes de requête ni fragments. L'endpoint doit renvoyer les clés directement, sans redirection.

### Enregistrer un fournisseur OIDC {#register-an-oidc-provider}

Enregistrez un fournisseur OIDC personnalisé dédié dans la même organisation et sur le même site Datadog que votre environnement Feature Flags. Les noms des fournisseurs et les URL d'émetteur doivent être uniques au sein de votre organisation.

Pour enregistrer le fournisseur dans l'interface utilisateur :

1. Accédez à [**Organization Settings > Workload Identity Federation**][2] et cliquez sur l'onglet **OIDC Providers**.
2. Cliquez sur {{< ui >}}Add Provider{{< /ui >}} et saisissez ces paramètres :

   - **Name:** Un nom descriptif pour le fournisseur, tel que `Feature Flags Subject Authorization - Staging`.
   - **Issuer URL:** L'identifiant exact de l'émetteur que votre backend inclut dans la revendication `iss` du JWT, tel que `https://auth.example.com`.
   - **Key discovery:** Sélectionnez **Direct JWKS URL** (`direct_jwks`).
   - **URL JWKS :** L'endpoint HTTPS qui sert vos clés de signature publiques, tel que `https://auth.example.com/.well-known/jwks.json`.
   - **Org routing:** Sélectionnez **Org UUID in the token audience**.
   - **Audiences :** Une valeur unique, `datadog/<ORG_UUID>`. Trouvez l'UUID de l'organisation dans **Organization Settings > Workload Identity Federation**.
   - **Identity claim:** Utilisez la revendication `sub` par défaut. Les mappages de revendications d'identité personnalisés ne sont pas pris en charge.
   - **Required claims:** Ajoutez exactement un critère de correspondance de revendication :
     - **Claim name:** `feature_flags`
     - **Match:** **Exact**
     - **Value:** `true`

3. Cliquez sur {{< ui >}}Create Provider{{< /ui >}}.

Pour enregistrer le fournisseur via l'API, utilisez l'[API de création de fournisseur OIDC personnalisé][9] avec les mêmes paramètres.

L'URL de l'émetteur doit utiliser un nom de host DNS public et HTTPS sur le port 443, sans identifiants dans l'URL, chaînes de requête ni fragments.

Utilisez un émetteur dédié à votre organisation. Les émetteurs partagés qui nécessitent des revendications supplémentaires pour identifier votre organisation ne sont pas pris en charge.

Après avoir créé le fournisseur, récupérez et enregistrez son UUID :

- **Créé dans l'interface utilisateur :** Utilisez l'[API de liste des fournisseurs][10], trouvez le fournisseur correspondant à votre URL d'émetteur et copiez son `id`. Cette requête nécessite l'autorisation **Workload Identity Federation Read**.
- **Créé via l'API :** Copiez `data.id` depuis la [réponse de création du fournisseur][9].

Ce flux utilise directement l'enregistrement du fournisseur ; il ne nécessite pas de mappage d'identité WIF, de mappage d'admission ou d'échange de jetons.

Après avoir enregistré le fournisseur, attendez au moins 15 minutes que les clés de signature se propagent avant d'activer l'autorisation des sujets.

Les paramètres du fournisseur ne peuvent pas être modifiés. La suppression d'un fournisseur utilisé par un environnement sur lequel l'autorisation est activée peut entraîner le renvoi de `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` pour les requêtes d'attribution. Pour remplacer un fournisseur :

1. Désactivez l'autorisation sur les environnements concernés.
2. Supprimez le fournisseur.
3. Enregistrez le fournisseur de remplacement et prévoyez au moins 15 minutes pour la propagation des clés.
4. Mettez à jour l'émission de jetons de votre backend et actualisez les jetons de sujet dans les applications en cours d'exécution.
5. Activez l'autorisation avec le nouvel UUID de fournisseur.

### Émettre des jetons de sujet {#issue-subject-tokens}

Récupérez l'UUID de votre environnement Feature Flags avec l'[API List environments][3]. Utilisez cet UUID dans la revendication `environment_id` du jeton.

Après avoir authentifié un sujet, émettez un JWT depuis votre backend avec une signature `PS256` ou `RS256`. L'en-tête JWT n'accepte que ces champs :

- `alg` : définissez ce champ sur `PS256` ou `RS256`, conformément à la valeur `alg` déclarée par les clés de signature du fournisseur.
- `kid` : l'identifiant de la clé de signature, d'une longueur comprise entre 1 et 128 octets.
- `typ` : facultatif. S'il est inclus, définissez-le sur `JWT`.

Les champs d'en-tête supplémentaires sont rejetés.

Le jeton encodé complet doit être inférieur ou égal à 8 192 octets.

Par exemple, la charge utile JWT décodée contient :

```json
{
  "iss": "https://auth.example.com",
  "aud": "datadog/<ORG_UUID>",
  "sub": "user-123",
  "environment_id": "<ENVIRONMENT_ID>",
  "feature_flags": true,
  "iat": 1800000000,
  "exp": 1800003600
}
```

Remplacez les valeurs d'exemple comme suit :

- `iss` doit correspondre exactement à l'URL de l'émetteur enregistré.
- `aud` doit correspondre à l'audience du fournisseur.
- `sub` doit correspondre exactement au `targetingKey` du SDK et ne doit pas être vide.
- `environment_id` doit être l'UUID de l'environnement en minuscules, avec des traits d'union, tel que renvoyé par l'API List environments, et non le nom de l'environnement ni son paramètre de configuration dans le SDK.
- `feature_flags` doit être un booléen `true`.
- `iat` et `exp` sont des horodatages UNIX entiers requis en secondes. Définissez `iat` sur l'heure d'émission et `exp` sur une heure d'expiration ultérieure. S'il est présent, `nbf` doit être un entier antérieur à `exp`. Les jetons ne doivent pas être expirés, et `iat` et `nbf` ne doivent pas être dans le futur. Datadog autorise une tolérance d'horloge de 30 secondes pour ces vérifications.

Renvoyez le jeton signé à l'application authentifiée via votre session existante ou votre flux d'amorçage. Conservez la clé privée de signature sur votre backend. Un JWT est signé, pas chiffré. Omettez les secrets et les données personnelles inutiles.

### Configurer le client {#configure-the-client}

Mettez à jour votre application pour obtenir un jeton de sujet depuis votre backend et incluez-le dans l'attribut de contexte d'évaluation réservé `dd_assignment_token`. Remplacez-le par une mise à jour complète du contexte avant qu'il n'expire. Pour la configuration du SDK, le rafraîchissement des jetons et les changements de sujet, consultez les guides liés dans [Clients pris en charge](#supported-clients).

### Activer l'autorisation via l'API {#enable-authorization-through-the-api}

Déployez l'application prenant en charge les jetons avant d'activer l'autorisation sur son environnement. Une fois l'autorisation activée, les requêtes sans jeton valide sont rejetées, y compris les requêtes provenant d'anciennes applications qui n'en fournissent pas.

Utilisez l'[API Update environment][5] pour associer un fournisseur OIDC enregistré à l'environnement et activer l'autorisation de sujet dans la même mise à jour. Définissez ces attributs :

- `subject_authorization_state` : `enabled` ou `disabled`. Les environnements sont définis par défaut sur `disabled`.
- `subject_authorization_oidc_provider_id` : l'UUID de votre fournisseur OIDC personnalisé enregistré. Récupérez-le à partir de la [réponse de création du fournisseur][9] ou de l'[API List providers][10]. Requis lorsque l'autorisation est activée.

1. Récupérez les paramètres d'environnement actuels avec l'[API Get environment][6], en utilisant l'UUID de l'environnement.

2. Mettez à jour le même environnement avec l'[API Update environment][5]. Copiez les valeurs actuelles de `name`, `queries`, `is_production` et `require_feature_flag_approval` dans le corps de la requête et remplacez `<OIDC_PROVIDER_ID>` par l'UUID de votre fournisseur. Cet exemple active l'autorisation pour un environnement de production nommé `Production` :

   ```json
   {
     "data": {
       "type": "environments",
       "attributes": {
         "name": "Production",
         "queries": ["production"],
         "is_production": true,
         "require_feature_flag_approval": false,
         "subject_authorization_state": "enabled",
         "subject_authorization_oidc_provider_id": "<OIDC_PROVIDER_ID>"
       }
     }
   }
   ```

   Les mises à jour nécessitent `name` et `queries`. Incluez les valeurs actuelles de `is_production` et `require_feature_flag_approval` pour les conserver ; si vous omettez l'une ou l'autre, sa valeur est réinitialisée à `false`.

Configurez séparément la politique du fournisseur et de l'environnement pour chaque site Datadog. Utilisez les UUID d'organisation et d'environnement de ce site dans les revendications `aud` et `environment_id` du jeton.

Pour désactiver l'autorisation, répétez le processus de lecture et de mise à jour avec `subject_authorization_state` défini sur `disabled`. La désactivation conserve l'association du fournisseur. Pour effacer également l'association, définissez `subject_authorization_oidc_provider_id` sur `null` dans cette mise à jour.

### Vérifier l'autorisation {#verify-authorization}

Après avoir activé l'autorisation, envoyez de nouvelles demandes d'affectation avec le SDK configuré et vérifiez les réponses pour chaque cas :

| Jeton fourni | Réponse d'affectation attendue |
|----------------|------------------------------|
| Un jeton valide pour le sujet et l'environnement demandés | La demande d'affectation réussit. |
| Aucun jeton | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |
| Un jeton émis pour un sujet différent | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |

Les vérifications de rejet confirment que l'autorisation est appliquée. Inspectez la réponse réseau de la demande d'affectation plutôt que les valeurs des Feature Flags évalués, qui peuvent provenir d'affectations précédemment téléchargées. L'enregistrement de la politique d'environnement ne vérifie pas que les clés de signature ont été propagées.

Si les demandes d'affectation renvoient `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`, y compris les demandes sans jeton de sujet, Datadog ne peut pas accéder aux clés de signature utilisables pour le fournisseur. Vérifiez les paramètres du fournisseur et le JWKS, puis laissez le temps aux clés de se propager.

Pour les erreurs d'autorisation, consultez [Résoudre les problèmes de téléchargement des affectations](#troubleshoot-assignment-downloads).

## Rotation des clés de signature {#rotate-signing-keys}

Votre JWKS peut contenir jusqu'à trois clés de signature compatibles, telles que les clés de signature précédente, actuelle et suivante. Datadog utilise toutes les clés publiées pour valider les jetons.

1. Ajoutez la nouvelle clé publique à votre JWKS, en conservant les clés existantes. Utilisez un nouveau `kid` et la même valeur `alg` que les clés existantes.
2. Prévoyez au moins 15 minutes pour que les changements de clé se propagent.
3. Vérifiez les téléchargements d'affectations avec un jeton signé par la nouvelle clé, puis commencez à émettre des jetons de remplacement avec celle-ci.
4. Maintenez la publication des anciennes clés publiques jusqu'à l'expiration des jetons signés avec elles. Supprimez les clés lorsqu'elles ne sont plus nécessaires.

Pendant la rotation, une mise à jour JWKS invalide peut laisser des clés précédemment publiées en cours d'utilisation. Les jetons signés avec une nouvelle clé non publiée renvoient `401 ASSIGNMENT_AUTHORIZATION_FAILED`. Corrigez le JWKS, laissez le temps aux modifications de se propager et vérifiez les téléchargements d'affectations avec la nouvelle clé.

La suppression d'une clé n'invalide pas immédiatement les jetons signés avec celle-ci partout. Si Datadog ne peut pas actualiser le JWKS, les clés précédemment publiées peuvent rester utilisables. Contactez votre représentant Datadog si vous avez besoin d'aide pour révoquer une clé compromise.

Le changement d'algorithmes de signature nécessite le remplacement de toutes les clés de signature et peut interrompre les téléchargements d'affectations.

## Résoudre les problèmes de téléchargement des affectations {#troubleshoot-assignment-downloads}

- **`401 ASSIGNMENT_AUTHORIZATION_FAILED`:** Le jeton est manquant ou invalide. Vérifiez sa signature, `alg`, `kid`, l'émetteur, l'audience, le sujet, l'UUID d'environnement, le booléen `feature_flags` et les horodatages. Le `alg` du jeton doit correspondre aux clés de signature du fournisseur.
- **`503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`:** La configuration de vérification est indisponible. Vérifiez le fournisseur sélectionné et les paramètres pris en charge. Chaque clé de signature doit déclarer `alg` comme `PS256` ou `RS256`, et toutes les clés compatibles doivent utiliser le même algorithme. Laissez le temps aux clés de se propager et contactez votre représentant Datadog si les échecs persistent.
- **Erreurs de l'API d'environnement :** L'API d'environnement vérifie l'enregistrement du fournisseur, et non la compatibilité avec l'autorisation du sujet. Les identifiants de fournisseur inconnus ou mal formés renvoient `400`. Un registre de fournisseur indisponible renvoie `503`. Des paramètres de fournisseur non pris en charge peuvent entraîner le renvoi de `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` pour les demandes d'affectation. Pour `409`, vérifiez les détails de la réponse. Rechargez et réessayez en cas de conflits de politique d'autorisation, ou résolvez les noms d'environnement ou les requêtes en double.

### Échecs d'autorisation et rétablissement {#authorization-failures-and-recovery}

L'autorisation contrôle les nouveaux téléchargements ; la seule expiration du jeton ne supprime pas les affectations précédemment téléchargées. Après une réponse `401 ASSIGNMENT_AUTHORIZATION_FAILED`, ou tout autre échec de téléchargement d'une demande incluant un jeton, les SDK pris en charge gèrent les affectations en cache comme suit :

| Affectations disponibles | Comportement du SDK |
|-----------------------|--------------|
| Affectations en cache éligibles pour la même clé de ciblage | Continue de fournir ces affectations et passe dans un état obsolète. |
| Affectations pour une clé de ciblage différente, ou aucune affectation en cache éligible | Renvoie les valeurs par défaut fournies par l'application et passe dans un état d'erreur. |

Pour rétablir le fonctionnement, obtenez un jeton valide pour le sujet et l'environnement demandés et fournissez-le via une mise à jour complète du contexte d'évaluation. Un téléchargement réussi rétablit une évaluation normale sans recréer le client SDK ni le fournisseur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/client/
[2]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[3]: /fr/api/latest/feature-flags/#list-environments
[4]: /fr/feature_flags/client/javascript/#authorize-assignment-downloads
[5]: /fr/api/latest/feature-flags/update-an-environment/
[6]: /fr/api/latest/feature-flags/get-an-environment/
[7]: /fr/feature_flags/concepts/permissions/
[9]: /fr/api/latest/cloud-authentication/create-a-custom-oidc-provider/
[10]: /fr/api/latest/cloud-authentication/list-all-custom-oidc-providers/
[11]: /fr/feature_flags/client/ios/#authorize-assignment-downloads
[12]: /fr/feature_flags/client/android/#authorize-assignment-downloads