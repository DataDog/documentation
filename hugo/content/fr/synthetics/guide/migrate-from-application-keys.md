---
algolia:
  tags:
  - synthetics application key
  - synthetics access token
  - access_token_required
  - service access token
  - personal access token
description: Remplacez les clés d'application par des jetons d'accès au service, des
  jetons d'accès personnel ou la fédération d'identité de charge de travail pour créer,
  modifier et exécuter des tests Synthetic avec l'API, Terraform et datadog-ci.
further_reading:
- link: /account_management/service-access-tokens/
  tag: Documentation
  text: Les Jetons d'accès de service
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: Jetons d'accès personnels
- link: /account_management/org_settings/service_accounts/
  tag: Documentation
  text: Comptes de service
- link: /account_management/workload_identity_federation/
  tag: Documentation
  text: Fédération d'identités de charges de travail
- link: /continuous_testing/cicd_integrations/configuration
  tag: Documentation
  text: Configuration du Continuous Testing et de la CI/CD
title: Migrer des clés d'application vers des jetons d'accès
---
## Présentation {#overview}

<div class="alert alert-warning">À partir du <strong>18 janvier 2027</strong>, Datadog n'acceptera que les jetons d'accès ou la fédération d'identité de charge de travail (WIF) pour créer, modifier ou exécuter des tests Synthetic et des suites de tests avec l'API. Les requêtes qui utilisent des clés d'application pour ces opérations échouent avec une <code>403 access_token_required</code> erreur.</div>

Cela s'applique à [Terraform](#terraform), [`datadog-ci`](#datadog-ci) (`synthetics run-tests`, `synthetics deploy-tests`) et aux autres clients API. La connexion interactive à l'application Web Datadog et les clients basés sur OAuth ne sont pas affectés par ce changement.

Les jetons d'accès fonctionnent avec toutes les opérations de l'API Synthetics, vous pouvez donc migrer avant la date d'application. Pour choisir une solution de remplacement, consultez [Choisir un identifiant](#choose-a-credential).

### Êtes-vous concerné ? {#are-you-affected}

Ce changement vous concerne si vous utilisez des clés d'application pour créer, modifier ou exécuter des tests Synthetic ou des suites de tests via l'automatisation, notamment :

- Terraform (la ressource `datadog_synthetics_test`)
- `datadog-ci` et les intégrations CI basées sur celle-ci, telles que la [GitHub Action][5] et l'[extension Azure DevOps][6]
- [Clients de la Datadog API][7]
- Scripts personnalisés qui appellent l'[API Synthetics][8]

### Pourquoi ce changement {#why-this-change}

Les clés d'application ont une durée de vie longue par défaut et ne nécessitent pas de périmètres d'autorisation, ce qui en fait des cibles attrayantes pour les attaquants. Comme les tests Synthetic peuvent faire référence à des identifiants sensibles, Datadog exige des jetons d'accès avec des périmètres d'autorisation explicites pour les créer, les modifier et les exécuter. Cela renforce le principe du moindre privilège et réduit le risque d'accès non autorisé à des informations sensibles.

## Choisir un identifiant {#choose-a-credential}

| Cas d'utilisation | Identifiant recommandé | Pourquoi |
|---|---|---|
| Pipelines CI/CD sur une plateforme prise en charge par WIF, telle que GitHub Actions ou AWS | [Fédération d'identité de charge de travail][1] | Aucun secret stocké à faire pivoter ou à divulguer |
| Pipelines CI/CD, Terraform, tâches planifiées | [Jeton d'accès de service][2] | Détenu par un [compte de service][9], non lié à un utilisateur individuel ; expiration facultative |
| Scripts personnels et appels API ponctuels | [Jeton d'accès personnel][3] | Lié à votre compte utilisateur ; nécessite une expiration comprise entre 24 heures et un an |
| Utilisation interactive en ligne de commande | [Datadog Pup CLI][4] | Utilise OAuth via une connexion par navigateur ; non adapté à l'automatisation sans surveillance |

Datadog recommande les comptes de service pour l'automatisation. Un PAT cesse de fonctionner si son propriétaire change de rôle ou quitte l'organisation.

Les jetons d'accès de service et les jetons d'accès personnels sont des identifiants autonomes et ne nécessitent pas de clé d'API.

## Migrer vers un jeton d'accès de service {#migrate-to-a-service-access-token}

1. Dans [**Organization Settings** > **Service Accounts**][10], sélectionnez le compte de service utilisé par votre automatisation. Si vous n'en avez pas, [créez un compte de service][11].
2. [Créer un jeton d'accès de service][12] avec les périmètres Synthetics requis par votre automatisation, tels que `synthetics_read` et `synthetics_write`. Si votre automatisation gère également des variables globales ou des emplacements privés, ajoutez les périmètres correspondants, tels que `synthetics_global_variable_write` ou `synthetics_private_location_write`.
3. Remplacez la clé d'application par le nouveau jeton partout où la clé est configurée, comme dans la variable d'environnement `DD_APP_KEY` ou votre coffre de secrets CI. Consultez [Mettre à jour vos outils](#update-your-tools) pour les paramètres spécifiques aux outils.
4. Après avoir vérifié que votre automatisation fonctionne avec le nouveau jeton, [révoquez la clé d'application][13] si elle n'est pas utilisée ailleurs dans votre organisation Datadog. Si une clé d'API était associée à la clé d'application, vous pouvez également [révoquer la clé d'API][14] si aucun autre workflow ne la nécessite.

Pour utiliser un jeton d'accès personnel à la place, créez-en un depuis [**Personal Settings** > **Access Tokens**][15] et suivez les mêmes étapes. Pour plus de détails, consultez [Créer un jeton d'accès personnel][16].

## Mettre à jour vos outils {#update-your-tools}

### Terraform {#terraform}

Les jetons d'accès fonctionnent avec toutes les versions du [fournisseur Datadog Terraform][17]: définissez le jeton à la place de la clé d'application, dans l'argument `app_key` ou la variable d'environnement `DD_APP_KEY`.

À partir de la version 4.11.0, le fournisseur prend également en charge l'authentification native par jeton Bearer via l'argument `bearer_token` ou la variable d'environnement `DD_BEARER_TOKEN` :

```hcl
provider "datadog" {
  bearer_token = var.datadog_access_token
}
```

Pour exécuter Terraform sans identifiant stocké, consultez [Fédération d'identité de charge de travail][18].

### datadog-ci {#datadog-ci}

Les jetons d'accès fonctionnent avec toutes les versions de [`datadog-ci`][19]: définissez le jeton à la place de la clé d'application (`DD_APP_KEY` ou `DATADOG_APP_KEY`).

À partir de la version 5.29.0, vous pouvez également définir le jeton avec la variable d'environnement `DD_ACCESS_TOKEN` ou l'option `--accessToken`. Avec cette option, `datadog-ci` ne nécessite pas de clé d'API ou de clé d'application :

```shell
export DD_ACCESS_TOKEN="<ACCESS_TOKEN>"
datadog-ci synthetics run-tests --public-id abc-def-ghi
```

Pour les intégrations CI qui encapsulent `datadog-ci`, telles que [GitHub Action][5] et l'[extension Azure DevOps][6], définissez le jeton d'accès à la place de la clé d'application.

### API et clients API {#api-and-api-clients}

Transmettez le jeton d'accès en tant que jeton Bearer dans l'en-tête `Authorization`. Cette méthode ne nécessite pas de clé d'API :

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tests": [{"public_id": "abc-def-ghi"}]}'
```

Si vos scripts ou clients API envoient déjà l'en-tête `DD-APPLICATION-KEY`, vous pouvez transmettre le jeton d'accès dans cet en-tête à la place. Lorsqu'un jeton d'accès valide se trouve dans l'en-tête `DD-APPLICATION-KEY`, Datadog s'authentifie uniquement avec le jeton et n'évalue pas l'en-tête `DD-API-KEY`.

## Dépannage {#troubleshooting}

`403 access_token_required`
 : La requête a été authentifiée avec une clé d'application. Remplacez la clé d'application par un jeton d'accès, comme décrit dans [Migrer vers un jeton d'accès de service](#migrate-to-a-service-access-token).

`403 Forbidden` avec un jeton d'accès
 : Il manque au jeton un périmètre requis par l'opération. Modifiez le jeton pour ajouter les périmètres Synthetics manquants. Vous pouvez mettre à jour les périmètres d'un jeton existant sans en créer un nouveau.

Pour obtenir de l'aide concernant cette migration, contactez le [support Datadog][20].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/workload_identity_federation/
[2]: /fr/account_management/service-access-tokens/
[3]: /fr/account_management/personal-access-tokens/
[4]: https://github.com/DataDog/pup
[5]: /fr/continuous_testing/cicd_integrations/github_actions
[6]: /fr/continuous_testing/cicd_integrations/azure_devops_extension
[7]: /fr/extend/community/libraries/#api-and-dogstatsd-client-libraries
[8]: /fr/api/latest/synthetics/
[9]: /fr/account_management/org_settings/service_accounts/
[10]: https://app.datadoghq.com/organization-settings/service-accounts
[11]: /fr/account_management/org_settings/service_accounts/#create-service-account
[12]: /fr/account_management/service-access-tokens/#create-a-service-access-token
[13]: /fr/account_management/api-app-keys/#remove-application-keys
[14]: /fr/account_management/api-app-keys/#revoke-api-keys-or-remove-client-tokens
[15]: https://app.datadoghq.com/personal-settings/access-tokens
[16]: /fr/account_management/personal-access-tokens/#create-a-personal-access-token
[17]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[18]: /fr/account_management/workload_identity_federation/#run-the-datadog-terraform-provider-from-github-actions
[19]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics
[20]: /fr/help/