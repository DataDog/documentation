---
further_reading:
- link: https://www.datadoghq.com/blog/faster-visibility-into-aws-lambda-functions
  tag: Blog
  text: Obtenez une visibilité plus rapide sur les fonctions AWS Lambda grâce à l'instrumentation
    à distance
title: Instrumentation à distance pour AWS Lambda
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Cette fonctionnalité n'est pas prise en charge pour le site Datadog que vous avez sélectionné. ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="serverless/lambda/svl_lambda_remote.png" alt="Page AWS Remote Instrumentation dans Datadog, affichant une zone Scope functions to instrument using tags et les fonctions disponibles pour l'instrumentation à distance." style="width:100%;" >}}

Vous pouvez utiliser l'instrumentation à distance pour ajouter rapidement une instrumentation à vos fonctions AWS Lambda et les maintenir instrumentées de manière sécurisée.

L'_instrumenteur_ est une fonction Lambda qui garantit que vos fonctions cibles disposent de l'extension Lambda Datadog et de la bibliothèque Lambda Datadog. L'instrumenteur garantit également que vos fonctions restent instrumentées et peuvent envoyer des données de télémétrie à Datadog.

L'instrumenteur doit être déployé dans chaque région et compte où vous souhaitez instrumenter des fonctions.

### Prérequis {#prerequisites}

- L'[intégration Datadog-AWS][1] est configurée et la [collecte de ressources][2] est activée.
- Votre compte utilisateur dispose des autorisations suivantes :
   - Serverless AWS Instrumentation Read
   - Serverless AWS Instrumentation Write
- Votre clé d'API doit disposer d'un [accès à Remote Configuration][4]

  {{<img src="agent/remote_config/RC_Key_updated.png" alt="Bouton « Activer » pour les propriétés de la clé d'API dotées de la fonctionnalité Remote Configuration." width="90%" style="center">}}



## Configuration {#setup}

1. Sur la page {{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}, sélectionnez [{{< ui >}}Settings{{< /ui >}}][3]. Dans la section {{< ui >}}Remote Instrumentation{{< /ui >}}, sélectionnez l'onglet {{< ui >}}AWS Lambda{{< /ui >}}.

1. Dans la modale {{< ui >}}Select AWS Region and Launch CloudFormation{{< /ui >}} :
   - Cliquez sur {{< ui >}}Select API Key{{< /ui >}} pour sélectionner la clé d'API Datadog à utiliser pour envoyer des données à votre compte AWS.
   - Utilisez le menu déroulant {{< ui >}}Select a region{{< /ui >}} pour choisir la région où vous souhaitez activer l'instrumentation.

1. Cliquez sur {{< ui >}}Launch CloudFormation Template{{< /ui >}}. Vous êtes invité à déployer le modèle dans votre environnement. Le lancement du modèle peut prendre quelques minutes.

   <div class="alert alert-info">Datadog recommande de toujours tester l'instrumentation à distance sur des fonctions de développement avant de passer aux environnements de préproduction et de production.</div>

   La pile CloudFormation déploie la fonction instrumenteur, **datadog-remote-instrumenter**, dans votre compte et votre région. La pile crée également un CloudTrail et quelques ressources connexes.

1. Une fois la fonction instrumenteur déployée, sélectionnez les fonctions à instrumenter. Vous pouvez sélectionner des fonctions par nom de fonction, par tags ou par des combinaisons de tags. Consultez la section [Sélection des fonctions](#selecting-functions) pour plus de détails.

   Une fois vos sélections terminées, cliquez sur {{< ui >}}Next{{< /ui >}}.

1. Confirmez vos sélections de fonctions.

   Vous pouvez également définir les versions des couches et activer ou désactiver la journalisation et le traçage. Ces paramètres sont utilisés pour toute instrumentation future et restent fixes jusqu'à ce que vous les mettiez à jour manuellement. L'application des mises à jour peut prendre quelques minutes.

Une fois votre configuration définie, l'instrumenteur instrumente automatiquement toutes les fonctions qui répondent désormais aux règles de ciblage que vous avez configurées. L'instrumenteur maintient également vos fonctions instrumentées. Si les couches Datadog ou les variables d'environnement d'une fonction correspondante sont modifiées en dehors de l'instrumentation à distance, l'instrumenteur réinstrumente automatiquement votre fonction.

### Sélection des fonctions {#selecting-functions}
Vous pouvez sélectionner des fonctions par :
- Nom de la fonction
- Tags de ressources AWS
- Tags configurés dans `DD_TAGS`

La correspondance des tags ne tient pas compte de la casse.

Pour activer l'instrumentation pour plusieurs fonctions à la fois, vous pouvez appliquer un tag personnalisé (par exemple, `dd_serverless_instrument:true`) à toutes les fonctions que vous souhaitez instrumenter, et utiliser ce tag pour sélectionner toutes les fonctions souhaitées.

#### Opérateurs logiques {#logical-operators}

Vous pouvez utiliser des opérateurs logiques sur vos tags :
- `OR` : utilisez un opérateur d'union pour sélectionner plusieurs tags avec la même clé
  - **Exemple** : `name:(app-staging OR app-prod)`
- `AND` : utilisez un opérateur d'intersection pour sélectionner plusieurs tags avec des clés différentes
  - **Exemple** : `name:app-staging AND team:engineering`
- `!` : utilisez un opérateur de négation pour exclure des tags ou des noms de fonction
  - **Exemple** : `team:engineering AND !function_name:lambda-name`

## Fonctions ignorées {#skipped-functions}
Les fonctions qui possèdent déjà des couches Datadog ou des variables d'environnement sont considérées comme instrumentées manuellement. Les fonctions instrumentées manuellement sont marquées `manual` et ignorées par l'instrumenteur à distance afin d'éviter tout conflit de couches.

Datadog recommande une taille de mémoire d'au moins 256 MB pour les fonctions Lambda instrumentées. L'instrumenteur à distance n'émet pas d'avertissement et n'ignore pas les fonctions plus petites. Pour les ignorer, ne les sélectionnez pas. Pour plus d'informations, consultez [Instrumenter des applications AWS Lambda : exigences de mémoire][7].

## Vérification {#verification}

Une fois que la fonction Lambda de l'instrumenteur à distance a appliqué l'instrumentation à vos fonctions, la colonne d'état affiche un état {{< ui >}}Instrumented{{< /ui >}}. Vous pouvez également confirmer que vos fonctions sont instrumentées en ouvrant AWS Console et en vous assurant que deux couches (l'extension Lambda Datadog et une couche de traçage Datadog) ont été ajoutées à chaque fonction sélectionnée.

## Mise à niveau vers une nouvelle version {#upgrading-to-a-new-version}

1. Recherchez la pile CloudFormation [datadog-remote-instrument][5] (si vous ne l'avez pas renommée).
2. Recherchez la version actuelle du modèle de pile dans l'onglet {{< ui >}}Template{{< /ui >}}.
   ```yaml
   Mappings:
     Constants:
      DdRemoteInstrumentApp:
        Version: <TEMPLATE_VERSION>
   ```
   Notez la valeur de la version du modèle, telle que `1.10.0`, au cas où vous rencontreriez des problèmes avec la nouvelle version et auriez besoin d'effectuer une restauration.
3. Mettez à jour la pile à l'aide de l'URL du modèle `https://datadog-cloudformation-template.s3.amazonaws.com/aws/remote-instrument/latest.yaml`. Vous pouvez également remplacer `latest` par une version spécifique, telle que `1.10.0`, si nécessaire. Consultez la [page des versions][6] pour connaître les nouvelles fonctionnalités et les correctifs. Assurez-vous d'examiner les jeux de modifications avant d'appliquer la mise à jour.


## Suppression de l'instrumentation {#removing-instrumentation}

La suppression de la pile CloudFormation dans une région supprime automatiquement l'instrumentation de toutes les fonctions de cette région.

## Dépannage {#troubleshooting}

Si vous rencontrez des problèmes liés aux rôles IAM, assurez-vous de disposer des autorisations nécessaires pour créer des ressources pour les services suivants :

- EventBridge
- S3
- CloudTrail
- Lambda

[1]: /fr/integrations/amazon_web_services
[2]: https://app.datadoghq.com/integrations/amazon-web-services?panel=resource-collection
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
[4]: /fr/agent/remote_config/?tab=configurationyamlfile#setup
[5]: https://console.aws.amazon.com/cloudformation/home#/stacks?filteringText=datadog-remote-instrument
[6]: https://github.com/DataDog/serverless-remote-instrumentation/releases
[7]: /fr/serverless/aws_lambda/instrumentation/#memory-requirements

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}