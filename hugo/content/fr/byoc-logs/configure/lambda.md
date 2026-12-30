---
aliases:
- /fr/cloudprem/configure/lambda/
description: Découvrir comment configurer le déchargement des recherches vers Lambda
  pour BYOC for Logs sur AWS
further_reading:
- link: /byoc-logs/configure/
  tag: Documentation
  text: Configurer BYOC for Logs
- link: /byoc-logs/operate/sizing/
  tag: Documentation
  text: Dimensionnez votre cluster
title: Déchargement de la recherche Lambda
---
<div class="alert alert-warning">Le déchargement des recherches vers Lambda est une fonctionnalité expérimentale.</div>

<div class="alert alert-info">Le déchargement des recherches vers Lambda est uniquement disponible sur AWS.</div>

## Présentation {#overview}

BYOC (Bring Your Own Cloud) for Logs peut décharger les opérations de recherche sur les nœuds feuilles vers AWS Lambda afin d'assurer une mise à l'échelle horizontale. Lorsque la file d'attente de recherche locale devient saturée, les partitions excédentaires sont automatiquement envoyées aux fonctions Lambda pour traitement.
Cela permet à BYOC de gérer les pics de trafic sans provisionner de nœuds de recherche supplémentaires.

## Validation au démarrage {#startup-validation}

Lorsqu'une configuration Lambda est définie, BYOC effectue une invocation à blanc au démarrage pour vérifier que :
- La fonction Lambda existe
- La version de la fonction correspond au binaire BYOC en cours d'exécution
- L'appelant a l'autorisation d'appeler la fonction

## Prérequis : autorisations IAM {#prerequisite-iam-permissions}

Le déchargement des recherches vers Lambda nécessite des autorisations spécifiques pour deux rôles IAM distincts :
- **Le rôle de nœud BYOC** : le rôle attaché aux nœuds Kubernetes (ou à l'identité de pod) exécutant BYOC. Le rôle est défini dans la section `serviceAccount` de votre `values.yaml`. Ce rôle a besoin d'autorisations pour appeler et déployer la fonction Lambda.
- **Le rôle d'exécution Lambda** : le rôle assumé par la fonction Lambda elle-même lors de l'exécution. Ce rôle a besoin d'un accès en lecture à vos données d'index dans S3. Son ARN doit être défini dans la clé `config.searcher.lambda.auto_deploy.execution_role_arn`. Pour plus de détails, consultez la section [Configuration](#configuration).

### Autorisations du nœud BYOC {#byoc-logs-node-permissions}

Le rôle IAM exécutant BYOC a besoin des autorisations suivantes pour appeler et déployer la fonction Lambda :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:PublishVersion",
        "lambda:ListVersionsByFunction",
        "lambda:DeleteFunction",
        "lambda:InvokeFunction",
        "lambda:TagResource"
      ],
      "Resource": "arn:aws:lambda:<REGION>:<ACCOUNT_ID>:function:cloudprem-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "<LAMBDA_EXECUTION_ROLE_ARN>",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": "lambda.amazonaws.com"
        }
      }
    }
  ]
}
```

Remplacez `<REGION>`, `<ACCOUNT_ID>` et `<LAMBDA_EXECUTION_ROLE_ARN>` par des valeurs correspondant à votre environnement.

### Rôle d'exécution Lambda {#lambda-execution-role}

La fonction Lambda nécessite son propre rôle d'exécution avec un accès en lecture à votre compartiment S3 :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::<YOUR_INDEX_BUCKET>/*"
    }
  ]
}
```

Le rôle d'exécution doit également disposer d'une politique de confiance permettant à Lambda de l'assumer :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Facultativement, pour capturer les logs Lambda dans CloudWatch, ajoutez les autorisations suivantes au rôle d'exécution :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:<REGION>:<ACCOUNT_ID>:*"
    }
  ]
}
```

## Configuration {#configuration}

<div class="alert alert-warning">La configuration du déchargement des recherches vers Lambda <strong>doit être valide</strong> pour que le moteur de recherche BYOC puisse démarrer.</div>

Après avoir configuré les [autorisations IAM](#prerequisite-iam-permissions), ajoutez une section `lambda` sous `config.searcher` dans le fichier de valeurs de votre chart Helm pour activer le déchargement des recherches vers Lambda :

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
config:
  searcher:
    lambda:
      function_name: cloudprem-search
      offload_threshold: 100
      auto_deploy:
        execution_role_arn: arn:aws:iam::123456789012:role/cloudprem-lambda-role
        invocation_timeout_secs: 15
{{< /code-block >}}

Remplacez `arn:aws:iam::123456789012:role/cloudprem-lambda-role` par le rôle d'exécution Lambda que vous avez créé.

Vous pouvez ensuite mettre à niveau la version déployée du chart Helm :

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

### Options de configuration Lambda {#lambda-configuration-options}

| Paramètre | Description | Par défaut |
| --- | --- | --- |
| `max_splits_per_invocation` | Nombre maximal de partitions à envoyer lors d'un seul appel Lambda. Doit être au moins égal à 1. | `10` |
| `offload_threshold` | Nombre de recherches locales en attente avant le déchargement vers Lambda. Définissez la valeur sur `0` pour décharger toutes les recherches vers Lambda. | `100` |
| `auto_deploy` | Configuration du déploiement automatique. Voir ci-dessous. | (aucun) |

### Options de configuration du déploiement automatique {#auto-deploy-configuration-options}

| Paramètre | Description | Par défaut |
| --- | --- | --- |
| `execution_role_arn` | **Requis.** ARN IAM du rôle d'exécution de la fonction Lambda. | |
| `memory_size` | Mémoire allouée à la fonction Lambda. Plus de mémoire donne accès à davantage de ressources CPU. | `5 GiB` |
| `invocation_timeout_secs` | Délai d'expiration pour les invocations Lambda en secondes. | `15` |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}