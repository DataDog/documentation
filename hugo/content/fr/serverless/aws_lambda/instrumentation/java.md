---
aliases:
- /fr/serverless/datadog_lambda_library/java/
- /fr/serverless/installation/java
- /fr/serverless/aws_lambda/installation/java
further_reading:
- link: /serverless/configuration
  tag: Documentation
  text: Configurer Serverless Monitoring
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: Documentation
  text: Dépannage de Serverless Monitoring
- link: serverless/custom_metrics/
  tag: Documentation
  text: Envoyer des Custom Metrics depuis des applications Serverless
title: Instrumenter des applications Java Serverless
---
<div class="alert alert-info">La version 67+ de Datadog Lambda Extension est optimisée pour réduire considérablement la durée des démarrages à froid. <a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">En savoir plus</a>.</div>

Pour instrumenter entièrement votre application Serverless avec le tracing distribué, vos fonctions Java Lambda doivent utiliser les runtimes Java 8 Corretto (`java8.al2`), Java 11 (`java11`), Java 17 (`java17`), Java 21 (`java21`) ou Java 25 (`java25`) avec au moins 1 024 Mo de mémoire.

Si vous avez précédemment configuré vos fonctions Lambda à l'aide du Datadog Forwarder, consultez [l'instrumentation à l'aide du Datadog Forwarder][9]. Sinon, suivez les instructions de ce guide pour effectuer l'instrumentation à l'aide de la Datadog Lambda Extension.

Si vous utilisez les couches Lambda Datadog `dd-trace-java:4` (ou une version antérieure) et `Datadog-Extension:24` (ou une version antérieure), suivez les [instructions spéciales pour la mise à niveau][10].

## Configuration {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Vous pouvez instrumenter votre application Java AWS Lambda directement dans Datadog. Accédez à la page [{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] et sélectionnez [{{< ui >}}Settings{{< /ui >}}][3]. Dans la section {{< ui >}}Remote Instrumentation{{< /ui >}}, sélectionnez l'onglet {{< ui >}}AWS Lambda{{< /ui >}}.

Pour plus d'informations, consultez [Instrumentation à distance pour AWS Lambda][1].

[1]: /fr/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

La CLI Datadog modifie les configurations des fonctions Lambda existantes pour activer l'instrumentation sans nécessiter de nouveau déploiement. C'est le moyen le plus rapide de commencer avec Datadog Serverless Monitoring.

1. Installer le client CLI Datadog

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

2. Si vous débutez avec le Serverless Monitoring de Datadog, lancez la CLI Datadog en mode interactif pour vous guider lors de votre première installation et démarrer rapidement, puis ignorez les autres étapes de cette page. Pour installer Datadog de manière permanente pour vos applications de production, ignorez cette étape et suivez les étapes restantes pour exécuter la commande CLI Datadog dans vos pipelines CI/CD _après_ votre déploiement normal.

    ```sh
    datadog-ci lambda instrument -i
    ```

3. Configurer les identifiants AWS

    La CLI Datadog nécessite un accès au service AWS Lambda et dépend du SDK JavaScript AWS pour [résoudre les identifiants][1]. Assurez-vous que vos identifiants AWS sont configurés en utilisant la même méthode que celle que vous utiliseriez lors de l'appel de l'interface de ligne de commande AWS.

4. Configurer le site Datadog

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (assurez-vous que le SITE correct est sélectionné sur la droite).

5. Configurer votre clé d'API Datadog

    Datadog recommande d'enregistrer la clé d'API Datadog dans AWS Secrets Manager pour plus de sécurité et une rotation facile. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). Assurez-vous que vos fonctions Lambda disposent de l'autorisation `secretsmanager:GetSecretValue` IAM requise.

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Instrumenter vos fonctions Lambda

    **Remarque** : Instrumentez d'abord vos fonctions Lambda dans un environnement de développement ou de pré-production. Si les résultats de votre instrumentation ne sont pas satisfaisants, vous pouvez exécuter `uninstrument` avec les mêmes arguments pour annuler les modifications.

    Pour instrumenter vos fonctions Lambda, lancez la commande suivante.

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="dd-trace-java" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names. Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

    Additional parameters can be found in the [CLI documentation][2].

[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/fr/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "Serverless Framework" %}}

Le [plug-in Serverless Datadog][1] configure vos fonctions de sorte à ce qu'elles envoient les métriques, les traces et les logs à Datadog via [Datadog Lambda Extension][2].

Pour installer et configurer le plug-in Serverless Datadog, suivez les étapes suivantes :

1. Installez le Datadog Serverless Plugin :

    ```sh
    serverless plugin install --name serverless-plugin-datadog
    ```

2. Mettez à jour votre `serverless.yml` :

    ```yaml
    custom:
      datadog:
        site: <DATADOG_SITE>
        apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (assurez-vous que le SITE correct est sélectionné sur la droite).
    - Remplacez `<DATADOG_API_KEY_SECRET_ARN>` par l'ARN du secret AWS où votre [clé d'API Datadog][3] est stockée en toute sécurité. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). L'autorisation `secretsmanager:GetSecretValue` est requise. Pour un test rapide, vous pouvez utiliser `apiKey` à la place et définir la clé d'API Datadog en texte brut.

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/fr/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/fr/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "AWS SAM" %}}

La [macro CloudFormation Datadog][1] transforme automatiquement votre modèle d'application SAM dans le but d'installer Datadog sur vos fonctions à l'aide des couches Lambda. De plus, elle configure vos fonctions de sorte à ce qu'elles envoient des métriques, des traces et des logs à Datadog via [Datadog Lambda Extension][2].

1. Installez le Datadog CloudFormation macro

    Exécutez la commande suivante avec vos [identifiants AWS][3] pour déployer une pile CloudFormation qui installe la ressource AWS de la macro. Vous n'avez besoin d'installer la macro **qu'une seule fois** pour une région donnée dans votre compte. Remplacez `create-stack` par `update-stack` pour mettre à jour la macro vers la dernière version.

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

2. Instrumentez vos fonctions Lambda

    Ajoutez la transformation `DatadogServerless` **après** la transformation `AWS::Serverless` sous la section `Transform` dans votre fichier `template.yml` pour SAM.

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          javaLayerVersion: {{< latest-lambda-layer-version layer="dd-trace-java" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (assurez-vous que le SITE correct est sélectionné sur la droite).
    - Remplacez `<DATADOG_API_KEY_SECRET_ARN>` par l'ARN du secret AWS où votre [clé d'API Datadog][4] est stockée en toute sécurité. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). L'autorisation `secretsmanager:GetSecretValue` est requise. Pour des tests rapides, vous pouvez utiliser `apiKey` à la place et définir la clé d'API Datadog en texte brut.

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/fr/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/fr/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="java" layer="dd-trace-java" layerParamTypescript="javaLayerVersion" layerParamPython="java_layer_version">}}
{{% /tab %}}

{{% tab "Image de conteneur" %}}

1. Installer la Datadog Lambda Extension

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`. Vous pouvez consulter une liste complète des tags possibles dans le [référentiel Amazon ECR][1].

2. Installer le client APM Java Datadog

    ```dockerfile
    RUN yum -y install tar wget gzip
    RUN wget -O /opt/java/lib/dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
    ```

3. Définir les variables d'environnement requises

    - Définissez `AWS_LAMBDA_EXEC_WRAPPER` sur `/opt/datadog_wrapper`.
    - Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (assurez-vous que le SITE correct est sélectionné sur la droite).
    - Définissez `DD_API_KEY_SECRET_ARN` sur l'ARN du secret AWS où votre [clé d'API Datadog][2] est stockée en toute sécurité. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). L'autorisation `secretsmanager:GetSecretValue` est requise. Pour des tests rapides, vous pouvez utiliser `DD_API_KEY` à la place et définir la clé d'API Datadog en texte brut.

[1]: https://gallery.ecr.aws/datadog/lambda-extension
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

Le module Terraform [`lambda-datadog`][1] encapsule la ressource [`aws_lambda_function`][2] et configure automatiquement votre fonction Lambda pour Datadog Serverless Monitoring en :

- Ajout des couches Datadog Lambda
- Redirection du Lambda handler
- Activation de la collecte et de l'envoi de métriques, de traces et de logs vers Datadog

```tf
module "lambda-datadog" {
  source  = "DataDog/lambda-datadog/aws"
  version = "4.10.0"

  environment_variables = {
    "DD_API_KEY_SECRET_ARN" : "<DATADOG_API_KEY_SECRET_ARN>"
    "DD_ENV" : "<ENVIRONMENT>"
    "DD_SERVICE" : "<SERVICE_NAME>"
    "DD_SITE": "<DATADOG_SITE>"
    "DD_VERSION" : "<VERSION>"
  }

  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_java_layer_version = {{< latest-lambda-layer-version layer="dd-trace-java" >}}

  # aws_lambda_function arguments
}
```

1. Remplacez la ressource `aws_lambda_function` par le module Terraform `lambda-datadog`. Ensuite, spécifiez `source` et `version` du module.

2. Définissez les arguments `aws_lambda_function` :

   Tous les arguments disponibles dans la ressource `aws_lambda_function` sont disponibles dans ce module Terraform. Les arguments définis en tant que blocs dans la ressource `aws_lambda_function` sont redéfinis en tant que variables avec leurs arguments imbriqués.

   Par exemple, dans `aws_lambda_function`, `environment` est défini comme un bloc avec un argument `variables`. Dans le module Terraform `lambda-datadog`, la valeur de `environment_variables` est transmise à l'argument `environment.variables` dans `aws_lambda_function`. Voir [inputs][3] pour une liste complète des variables de ce module.

3. Remplissez les espaces réservés des variables d'environnement :

   - Remplacez `<DATADOG_API_KEY_SECRET_ARN>` par l'ARN du secret AWS où votre clé d'API Datadog est stockée en toute sécurité. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). L'autorisation `secretsmanager:GetSecretValue` est requise. Pour des tests rapides, vous pouvez utiliser à la place la variable d'environnement `DD_API_KEY` et définir votre clé d'API Datadog en texte brut.
   - Remplacez `<ENVIRONMENT>` par l'environnement de la fonction Lambda, tel que `prod` ou `staging`
   - Remplacez `<SERVICE_NAME>` par le nom du service de la fonction Lambda
   - Remplacez `<DATADOG_SITE>` par {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le [site Datadog][4] correct est sélectionné sur cette page).
   - Remplacez `<VERSION>` par le numéro de version de la fonction Lambda

4. Sélectionnez les versions de la couche Lambda de l'extension Datadog et de la couche Lambda Java de Datadog à utiliser. Si vous laissez ce champ vide, les dernières versions des couches seront utilisées.

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_java_layer_version = {{< latest-lambda-layer-version layer="dd-trace-java" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /fr/getting_started/site/
{{% /tab %}}
{{% tab "Custom" %}}

1. Installer le traceur Datadog

    [Configurez les couches][1] pour votre fonction Lambda à l'aide de l'ARN, en respectant le format suivant :

    ```sh
    # Use this format for Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}

    # Use this format for Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

2. Installez la Datadog Lambda Extension

    [Configurez les couches][1] pour votre fonction Lambda à l'aide de l'ARN, en respectant le format suivant :

    ```sh
    # Use this format for x86-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for x86-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

3. Définir les variables d'environnement requises

    - Définissez `AWS_LAMBDA_EXEC_WRAPPER` sur `/opt/datadog_wrapper`.
    - Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (assurez-vous que le SITE correct est sélectionné sur la droite).
    - Définissez `DD_API_KEY_SECRET_ARN` sur l'ARN du secret AWS où votre [clé d'API Datadog][2] est stockée en toute sécurité. La clé doit être stockée sous forme de chaîne en texte brut (pas un blob JSON). L'autorisation `secretsmanager:GetSecretValue` est requise. Pour des tests rapides, vous pouvez utiliser `DD_API_KEY` à la place et définir la clé d'API Datadog en texte brut.

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## Conformité FIPS {#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda et VPC {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

## Quelle est la prochaine étape ? {#whats-next}

- Ajoutez des tags personnalisés à votre télémétrie en utilisant la variable d'environnement `DD_TAGS`
- Configurez [la collecte des charges utiles][14] pour capturer les charges utiles JSON des requêtes et des réponses de vos fonctions
- Si vous utilisez Datadog Lambda Extension, désactivez les logs Lambda du Datadog Forwarder
- Consultez [Configurer Serverless Monitoring pour AWS Lambda][5] pour découvrir d'autres fonctionnalités

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/functions
[2]: https://docs.datadoghq.com/fr/metrics/dogstatsd_metrics_submission/
[3]: /fr/tracing/custom_instrumentation/java/
[4]: /fr/serverless/guide/troubleshoot_serverless_monitoring/
[5]: /fr/serverless/configuration/
[6]: /fr/agent/guide/private-link/
[7]: /fr/getting_started/site/
[8]: /fr/agent/configuration/proxy/
[9]: /fr/serverless/guide/datadog_forwarder_java
[10]: /fr/serverless/guide/upgrade_java_instrumentation
[11]: /fr/security/application_security/serverless/
[12]: https://github.com/DataDog/datadog-lambda-extension
[13]: https://github.com/DataDog/datadog-lambda-extension/issues
[14]: /fr/serverless/aws_lambda/configuration?tab=datadogcli#collect-the-request-and-response-payloads