---
description: Instrumentez vos instances Amazon EC2, vos fonctions AWS Lambda et vos
  clusters Amazon EKS directement depuis l'intégration AWS.
further_reading:
- link: https://docs.datadoghq.com/integrations/guide/aws-agent-installation-technical-reference/
  tag: Documentation
  text: Fonctionnement de l'instrumentation Datadog via l'intégration AWS
- link: /containers/guide/operator-eks-addon/
  tag: Documentation
  text: Installer le Datadog Operator en tant que module complémentaire Amazon EKS
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: Documentation
  text: Intégration AWS
- link: https://docs.datadoghq.com/integrations/guide/aws-manual-setup/
  tag: Documentation
  text: Guide de configuration manuelle AWS
- link: https://docs.datadoghq.com/agent/guide/why-should-i-install-the-agent-on-my-cloud-instances/
  tag: Documentation
  text: Pourquoi installer Datadog Agent sur vos instances cloud ?
- link: https://docs.datadoghq.com/agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
- link: https://docs.datadoghq.com/agent/configuration/
  tag: Documentation
  text: Configuration de l'Agent
- link: https://docs.datadoghq.com/serverless/aws_lambda/
  tag: Documentation
  text: Serverless Monitoring pour AWS Lambda
- link: https://docs.datadoghq.com/serverless/aws_lambda/configuration/
  tag: Documentation
  text: Configurer Serverless Monitoring pour AWS Lambda
- link: https://docs.datadoghq.com/serverless/aws_lambda/instrumentation/
  tag: Documentation
  text: Instrumentation d'AWS Lambda
- link: https://docs.datadoghq.com/serverless/aws_lambda/troubleshooting/
  tag: Documentation
  text: Dépannage de la surveillance AWS Lambda
- link: https://docs.datadoghq.com/account_management/workload_identity_federation/
  tag: Documentation
  text: Fédération d'identités de charges de travail
title: Installez l'instrumentation Datadog via l'intégration AWS
---
## Présentation {#overview}

L'[intégration AWS][1] collecte des métriques, des événements et des logs depuis Amazon CloudWatch sans rien installer sur vos ressources. L'instrumentation Datadog collecte des données de télémétrie depuis l'intérieur de vos charges de travail AWS que CloudWatch seul ne peut pas fournir, notamment des métriques au niveau du host, des traces distribuées (APM), des processus en direct et des logs détaillés.

Vous pouvez instrumenter vos charges de travail AWS directement depuis Datadog, sans vous connecter à chaque host ni redéployer chaque fonction. Activez l'instrumentation lors de la configuration de l'intégration AWS, ou à tout moment par la suite.

## Charges de travail prises en charge {#supported-workloads}

| Charge de travail | Ce que Datadog installe |
|---|---|
| Instances Amazon EC2 | Le Datadog Agent |
| Fonctions AWS Lambda | L'extension Lambda Datadog et, pour les runtimes pris en charge, la couche de tracing Datadog correspondant au runtime de la fonction |
| Clusters Amazon EKS | Le module complémentaire EKS Datadog Operator et le Datadog Agent |

Pour les fonctions Lambda, Datadog propose également l'instrumentation à distance, un produit distinct. Pour décider laquelle utiliser, consultez la section suivante.

<div class="alert alert-warning">Une fonction Lambda ne peut être gérée que par un seul produit d'instrumentation Datadog. Datadog ignore toute fonction déjà gérée par l'instrumentation à distance, ainsi que toute fonction que vous avez instrumentée vous-même.</div>

## Choisissez entre l'intégration AWS et l'instrumentation à distance {#choose-between-the-aws-integration-and-remote-instrumentation}

Datadog propose deux moyens d'ajouter l'instrumentation aux fonctions Lambda sans avoir à les redéployer vous-même :

- **L'instrumentation via l'intégration AWS**, couverte par ce guide, est entièrement gérée depuis Datadog. Datadog met à jour vos fonctions avec le rôle IAM de l'intégration AWS créé par la stack CloudFormation, et ne déploie aucune ressource de calcul dans votre compte.
- **[Instrumentation à distance][9]** déploie une fonction d'instrumentation Datadog, `datadog-remote-instrumenter`, dans votre propre compte. Cette fonction applique l'instrumentation et la maintient en place.

Les deux ajoutent la même extension Datadog Lambda et les mêmes couches de traçage, et les deux restaurent l'instrumentation qui est modifiée en dehors de Datadog. Ils diffèrent par l'endroit où le travail s'exécute, la manière dont les fonctions sont sélectionnées et ce que vous installez.

| Aspect | Instrumentation via l'intégration AWS | Instrumentation à distance |
|---|---|---|
| Charges de travail | Instances Amazon EC2, fonctions AWS Lambda et clusters Amazon EKS | Fonctions AWS Lambda |
| Ce qui s'exécute dans votre compte pour l'instrumentation Lambda | Aucune ressource de calcul Datadog. Datadog appelle les API AWS avec le rôle IAM d'intégration AWS créé par la pile CloudFormation | La fonction Lambda d'instrumentation |
| Périmètre de la configuration | Une pile CloudFormation par compte AWS | Une pile CloudFormation par compte et par région |
| Sélection des fonctions | Vous rédigez une requête sur les attributs des fonctions, sélectionnez des fonctions spécifiques ou ajoutez toutes les fonctions éligibles. Datadog affiche l'ensemble correspondant avant que vous n'enregistriez | Vous rédigez des règles de ciblage sur les noms et les tags des fonctions, avec des opérateurs logiques |
| Fonctions correspondant ultérieurement | Instrumentées automatiquement, qu'elles aient été créées après l'enregistrement de la règle ou qu'elles aient commencé à correspondre après un changement de tag | Instrumentées automatiquement lorsqu'elles correspondent à vos règles de ciblage |
| Comment les fonctions instrumentées s'authentifient | [Fédération d'identité de charge de travail][16], sans clé d'API Datadog sur la fonction | Une clé d'API Datadog avec Remote Configuration activé |
| Autorisations Datadog | Lecture des hosts et installation de l'Agent | Lecture et écriture de l'instrumentation AWS Serverless |
| Suppression de l'instrumentation | Supprimez-la de Datadog avant de supprimer la pile CloudFormation. La suppression de la pile ne supprime pas l'instrumentation | Supprimez la pile CloudFormation dans cette région |

<div class="alert alert-warning">L'instrumentation via l'intégration AWS n'est pas une instrumentation à distance, et vous la supprimez différemment. Ne suivez pas les étapes de suppression de l'instrumentation à distance pour les fonctions instrumentées via l'intégration AWS : la suppression de la pile CloudFormation laisse l'instrumentation en place et supprime les autorisations dont Datadog a besoin pour la supprimer. Voir <a href="#remove-datadog-instrumentation">Supprimer l'instrumentation Datadog</a>.</div>

Les deux produits déploient une pile CloudFormation dans votre compte. La pile pour l'instrumentation à distance crée également un journal CloudTrail et des ressources de support. Pour ce que la pile de ce guide crée, y compris les ressources EventBridge qui envoient des événements de changement à Datadog, consultez [Comment fonctionne l'instrumentation Datadog via l'intégration AWS][6].

Utilisez l'instrumentation via l'intégration AWS lorsque vous souhaitez instrumenter des instances EC2, des fonctions Lambda et des clusters EKS à partir d'un seul endroit, ou lorsque vous souhaitez restreindre la liste des fonctions par région, environnement d'exécution et taille de mémoire.

Utilisez l'instrumentation à distance lorsque vous souhaitez effectuer une correspondance sur les tags dans `DD_TAGS`. Les deux produits peuvent correspondre aux tags de ressources AWS.

## Prérequis {#prerequisites}

Pour toutes les charges de travail, confirmez ce qui suit :

- **Accès CloudFormation** : vous pouvez approuver une stack CloudFormation dans le compte AWS cible. L'instrumentation déploie une pile dans votre compte, vous (ou un membre de votre équipe) avez donc besoin d'une autorisation pour l'examiner et la créer. Pour connaître les autorisations requises et les raisons pour lesquelles elles sont nécessaires, consultez la section [Autorisations AWS requises](#required-aws-permissions).
- **Autorisations Datadog** : L'affichage des règles d'instrumentation nécessite l'autorisation **Hosts Read**. La création, la modification ou la suppression de règles nécessite l'autorisation **Agent Install**.

### Instances Amazon EC2 {#amazon-ec2-instances}

- **Agent SSM** : l'[Agent AWS Systems Manager (SSM)][2] doit déjà être présent sur les instances cibles. Datadog installe l'Agent via SSM et ne peut pas installer l'Agent SSM pour vous ; les instances créées à partir d'AMI personnalisées sans l'Agent SSM ne sont donc pas éligibles. Datadog signale ces instances afin que vous puissiez y remédier.
- **Plateformes prises en charge** : Linux (x86_64 et arm64) et Windows (x86_64). macOS et Windows sur arm64 ne sont pas pris en charge.
- **Partition AWS** : l'instance doit se trouver dans la partition `aws` commerciale. Les instances dans les partitions AWS GovCloud ou AWS China ne sont pas prises en charge.
- **Accès à AWS Secrets Manager** : chaque instance lit sa clé d'API Datadog depuis Secrets Manager en utilisant son propre rôle IAM. Datadog accorde cet accès au rôle, mais une limite d'autorisations, une politique de contrôle de service (SCP) ou une politique d'endpoint VPC peut toujours le bloquer. Chacun de ces éléments, s'il s'applique, doit autoriser `secretsmanager:GetSecretValue` sur `arn:aws:secretsmanager:*:<ACCOUNT_ID>:secret:/datadog/ec2-instrumenter/*`. Les instances sans accès à Internet nécessitent un [endpoint VPC Secrets Manager][19].

### Fonctions AWS Lambda {#aws-lambda-functions}

- **Collecte de ressources** : [Resource collection][10] doit être activée sur l'intégration AWS. Datadog l'utilise pour lister vos fonctions et prévisualiser celles auxquelles une règle correspond.
- **Partition AWS** : La fonction doit se trouver dans la partition `aws` commerciale. Les fonctions dans les partitions AWS GovCloud ou AWS Chine ne sont pas prises en charge, car l'instrumentation Lambda s'authentifie via [Workload Identity Federation][16], qui ne prend pas en charge ces partitions.
- **Type de package** : La fonction doit utiliser le type de package Zip. Les fonctions d'image de conteneur ne sont pas prises en charge, car l'instrumentation Datadog est distribuée sous forme de couches Lambda, que les fonctions d'image de conteneur ne peuvent pas utiliser.
- **Architecture** : La fonction doit utiliser une architecture unique, soit `x86_64` ou `arm64`.
- **Lambda@Edge** : La fonction ne doit pas être une fonction Lambda@Edge. Datadog exclut à la fois les réplicas et les fonctions qu'ils répliquent.
- **Nombre de couches** : AWS limite une fonction à cinq couches. Datadog ajoute deux couches, ou une pour les runtimes OS uniquement, la fonction doit donc disposer de l'espace nécessaire pour les accueillir après ses couches existantes.
- **Runtimes pris en charge** :

  | Runtime | Versions |
  |---|---|
  | Node.js | 16.x, 18.x, 20.x, 22.x, 24.x, 26.x |
  | Python | 3.8, 3.9, 3.10, 3.11, 3.12, 3.13, 3.14 |
  | Ruby | 3.2, 3.3, 3.4, 4.0 |
  | Java | 8 (`java8` et `java8.al2`), 11, 17, 21, 25 |
  | .NET | 6, 8, 10 |
  | OS uniquement | `provided.al2` et `provided.al2023` (couche d'extension uniquement, pas de couche de traçage) |

Datadog marque toute fonction qui ne remplit pas ces conditions comme inéligible dans l'aperçu de la règle, afin que vous puissiez voir ce qui est exclu avant d'appliquer une règle.

### Clusters Amazon EKS {#amazon-eks-clusters}

- **Partition AWS** : le cluster doit se trouver dans la partition `aws` commerciale. Les clusters dans les partitions AWS GovCloud ou AWS China ne sont pas pris en charge.
- **Version de Kubernetes** : le cluster doit exécuter Amazon EKS Kubernetes 1.27 ou une version ultérieure.
- **Accès à AWS Marketplace** : le compte AWS doit être en mesure d'accepter l'accord pour le module complémentaire Datadog Operator EKS. La configuration CloudFormation gère cet accord unique au niveau du compte.
- **Version de module complémentaire prise en charge** : la version `v0.1.31-eksbuild.1` ou ultérieure du module complémentaire Datadog Operator EKS doit être disponible pour la région AWS, la version de Kubernetes et la version de la plateforme EKS du cluster.
- **Module complémentaire Datadog Operator existant** : le cluster ne doit pas avoir de module complémentaire `datadog_operator` que Datadog n'a pas installé.
- **Module complémentaire AWS Secrets Store CSI Driver Provider existant** : si le module complémentaire `aws-secrets-store-csi-driver-provider` est déjà installé, sa configuration doit définir `secrets-store-csi-driver.syncSecret.enabled` sur `true`. Datadog ne modifie pas la configuration d'un module complémentaire existant.
- **Association Pod Identity existante** : le compte de service `datadog-agent/datadog-ascp-sync` ne doit pas avoir d'association Pod Identity existante, sauf si elle correspond à une association précédemment créée par Datadog.
- **Clusters pris en charge** : le cluster doit être dans l'état `ACTIVE`, toutes les charges de travail doivent s'exécuter sur des nœuds basés sur Amazon EC2, et au moins un nœud doit exécuter Linux. D'autres nœuds EC2 peuvent exécuter Linux ou Windows. Les clusters avec des profils EKS Fargate ne sont pas pris en charge.

Datadog marque comme inéligibles dans l'aperçu de la règle les clusters situés dans une partition AWS non prise en charge, les clusters avec des profils EKS Fargate et les clusters exécutant des versions de Kubernetes antérieures à 1.27. Datadog vérifie les prérequis restants lors de l'instrumentation.

## Autorisations AWS requises {#required-aws-permissions}

{{% aws-agent-installation %}}

Les sections suivantes listent les autorisations que toutes les charges de travail partagent, suivies des autorisations spécifiques à chaque charge de travail.

### Modifier les autorisations de notification {#change-notification-permissions}

Ces autorisations permettent à Datadog de réagir aux changements apportés à vos ressources AWS. Elles s'appliquent à toutes les charges de travail :

| Autorisation | Pourquoi Datadog en a besoin |
|---|---|
| `events:PutRule`, `events:PutTargets`, `events:DescribeRule`, `events:ListTargetsByRule`, `events:RemoveTargets`, `events:DeleteRule` | Configurez les notifications de changement qui permettent à Datadog de réagir aux changements de ressources |
| `iam:GetRole`, `iam:PassRole` | Lire et transmettre le rôle inter-région EventBridge. Les deux sont limités au rôle `datadog-eventbridge-cross-region-role`, et `iam:PassRole` est en outre limité au service EventBridge |

### Autorisations Amazon EC2 {#amazon-ec2-permissions}

| Autorisation | Pourquoi Datadog en a besoin |
|---|---|
| `ec2:DescribeInstances` | Trouver vos instances et vérifier lesquelles correspondent à votre règle (état, tags, système d'exploitation, architecture) |
| `ssm:DescribeInstanceInformation` | Confirmer que le SSM Agent est en cours d'exécution avant que Datadog ne tente quoi que ce soit |
| `ssm:GetDocument`, `ssm:CreateDocument`, `ssm:UpdateDocument`, `ssm:UpdateDocumentDefaultVersion` | Publier le script d'installation dans votre compte et le maintenir à jour |
| `ssm:SendCommand`, `ssm:ListCommandInvocations` | Exécutez l'installation et confirmez lorsqu'elle se termine |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret` | Stockez la clé d'API afin qu'elle ne soit jamais transmise dans une commande |
| `iam:CreateRole`, `iam:CreateInstanceProfile`, `iam:AddRoleToInstanceProfile`, `iam:AttachRolePolicy`, `iam:PutRolePolicy`, `iam:PassRole`, `ec2:AssociateIamInstanceProfile`, et les autorisations de lecture correspondantes `Get` et `List` | Donnez à une instance l'accès minimal dont elle a besoin au cas où elle n'aurait pas de rôle IAM : accessible par Systems Manager, et capable de lire son propre secret de clé d'API |
| `iam:Detach*`, `iam:Delete*`, `iam:RemoveRoleFromInstanceProfile`, `ec2:Disassociate*`, `ec2:DescribeIamInstanceProfileAssociations` | Annulez proprement les ressources ci-dessus lors de la désinstallation |
| `ecs:ListClusters`, `ecs:ListContainerInstances` | Reconnaître les instances de conteneur Amazon Elastic Container Service (ECS) afin que Datadog les ignore (elles sont gérées au niveau du cluster) |

`iam:CreateRole` et `iam:PassRole` sont les autorisations les plus sensibles. `iam:CreateRole` est restreint aux noms de rôle correspondant à `datadog-ec2-instrumenter/datadog-ssm-*` dans votre compte, et `iam:PassRole` est en outre restreint au service Amazon EC2.

### Autorisations AWS Lambda {#aws-lambda-permissions}

| Autorisation | Pourquoi Datadog en a besoin |
|---|---|
| `lambda:ListFunctions` | Trouvez les fonctions dans votre compte et votre région |
| `cloudfront:ListDistributions` | Identifier les fonctions Lambda@Edge afin que Datadog les ignore |
| `lambda:GetFunctionConfiguration`, `lambda:ListTags` | Lire la configuration et les tags d'une fonction pour vérifier quelles fonctions correspondent à votre règle |
| `lambda:UpdateFunctionConfiguration` | Ajouter les couches et les variables d'environnement Datadog, et les supprimer lors de la désinstallation |
| `lambda:GetLayerVersion` | Satisfaire à l'exigence AWS selon laquelle chaque couche soumise lors d'une mise à jour de fonction doit être autorisée, y compris vos propres couches inchangées |

L'instrumentation Lambda ne nécessite ni Secrets Manager, ni Systems Manager, ni autorisations d'écriture IAM. Les lectures et mises à jour des fonctions sont limitées aux fonctions Lambda de votre propre compte.

### Autorisations Amazon EKS {#amazon-eks-permissions}

Datadog utilise les autorisations suivantes pour l'instrumentation EKS :

| Autorisation | Pourquoi Datadog en a besoin |
|---|---|
| `eks:DescribeCluster`, `eks:ListFargateProfiles` | Lire le statut du cluster sélectionné et exclure les clusters avec des profils Fargate |
| `eks:DescribeAddonVersions` | Sélectionner une version de module complémentaire Datadog Operator qui prend en charge les versions Kubernetes et de plateforme EKS du cluster |
| `eks:CreateAddon`, `eks:DescribeAddon`, `eks:UpdateAddon`, `eks:DescribeUpdate`, `eks:DeleteAddon`, `eks:TagResource` | Installer et gérer les modules complémentaires Datadog Operator, AWS Secrets Store CSI Driver Provider et EKS Pod Identity Agent |
| `eks:CreatePodIdentityAssociation`, `eks:DescribePodIdentityAssociation`, `eks:ListPodIdentityAssociations`, `eks:DeletePodIdentityAssociation` | Donner au compte de service de synchronisation des identifiants l'accès à son rôle IAM à périmètre limité |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret`, `secretsmanager:TagResource`, `secretsmanager:DeleteSecret` | Créer les secrets de clé d'API et de jeton d'accès au service spécifiques au cluster, réutiliser ceux existants créés par Datadog et supprimer les copies appartenant à Datadog lors de la désinstallation |
| `secretsmanager:PutSecretValue`, `secretsmanager:UpdateSecretVersionStage` | Stocker et activer un jeton d'accès au service de remplacement dans son secret |
| `iam:GetRole`, `iam:CreateRole`, `iam:PutRolePolicy`, `iam:PassRole`, `iam:TagRole`, `iam:DeleteRolePolicy`, `iam:DeleteRole` | Créer le rôle de synchronisation des identifiants, définir son périmètre en le limitant aux secrets de clé d'API et de jeton d'accès au service du cluster, le transmettre à EKS Pod Identity et supprimer le rôle lors de la désinstallation |
| `iam:SimulatePrincipalPolicy` | Confirmer que le rôle d'intégration AWS dispose des autorisations d'instrumentation EKS requises avant l'installation |

Datadog crée le rôle de synchronisation des identifiants avec une limite d'autorisations. Sa politique en ligne ne peut lire que les secrets de clé d'API et de jeton d'accès au service pour le cluster sélectionné. `iam:CreateRole` est limité aux noms de rôle correspondant à `dd-eks-ascp-sync-*` dans votre compte, et `iam:PassRole` est limité à EKS Pod Identity (`pods.eks.amazonaws.com`).

## Fonctionnement {#how-it-works}

Une **règle d'instrumentation** est la sélection **Scope to** enregistrée pour un compte AWS. Elle détermine les ressources que Datadog instrumente automatiquement, y compris les ressources qui correspondent ultérieurement à la sélection. Datadog évalue la sélection, instrumente chaque ressource couverte au sein de votre propre compte et la maintient instrumentée :

1. Vous rédigez une requête décrivant les ressources à couvrir, sélectionnez des ressources spécifiques ou ajoutez toutes les ressources éligibles.
1. Datadog évalue la règle par rapport à votre compte et enregistre les ressources qu'elle couvre.
1. Datadog instrumente chaque ressource couverte : sur EC2, en installant l'Agent via AWS Systems Manager ; sur Lambda, en ajoutant les couches Datadog et les variables d'environnement à la fonction ; sur EKS, en installant le Datadog Operator et l'Agent.

   Pour EKS, Datadog ajoute également les modules complémentaires EKS prérequis manquants et complète la configuration IAM requise, puis stocke la clé d'API ainsi qu'un jeton d'accès au service spécifique au cluster dans AWS Secrets Manager.

1. Datadog maintient l'instrumentation sur les ressources couvertes. Pour EC2 et Lambda, il restaure l'instrumentation manquante. Pour EKS, le Datadog Operator maintient les ressources de l'Agent dans chaque cluster couvert.

Vous approuvez une pile CloudFormation, une seule fois, lors de la configuration initiale. Pour EKS, la pile gère également l'accord AWS Marketplace à accepter une seule fois pour le Datadog Operator. Après cela, l'instrumentation s'exécute automatiquement depuis Datadog, sans nouveau modèle CloudFormation à lancer.

Pour obtenir tous les détails techniques et de sécurité, y compris les ressources AWS créées par Datadog, le mécanisme d'instrumentation et la manière dont Datadog maintient l'instrumentation en place, consultez [Fonctionnement de l'instrumentation Datadog via l'intégration AWS][6].

### Choisissez la manière dont votre règle fait correspondre les ressources {#choose-how-your-rule-matches-resources}

Comme Datadog réévalue la règle au fil du temps, la requête que vous rédigez détermine comment la couverture se comporte à mesure que votre infrastructure évolue.

**Pour couvrir les ressources au fur et à mesure de leur apparition**, faites correspondre les tags et les attributs déjà présents dans votre infrastructure, tels que `env:prod`. Toute ressource correspondante est instrumentée, y compris les ressources créées ou dont les tags ont été modifiés après l'enregistrement de la règle. Utilisez cette option lorsque vous souhaitez que les nouvelles ressources correspondantes soient surveillées automatiquement sans mettre à jour la règle.

**Pour couvrir un ensemble fixe**, sélectionnez les ressources individuellement dans la liste des ressources. La règle ne correspond qu'aux ressources que vous avez sélectionnées, de sorte que les ressources qui apparaissent ultérieurement ne sont pas ajoutées.

**Lorsqu'un ensemble fixe est trop volumineux pour être sélectionné individuellement**, faites correspondre un tag que vous contrôlez, tel que `datadog:true`. Appliquez ce tag uniquement aux ressources que vous souhaitez instrumenter. La couverture ne change alors que lorsque vous modifiez les tags, de sorte que votre infrastructure en tant que code détermine quelles ressources sont couvertes.

<div class="alert alert-warning">
La couverture fonctionne dans les deux sens. Lorsqu'une ressource cesse de correspondre à la règle, Datadog en supprime l'instrumentation. Un changement de tag effectué dans AWS peut donc supprimer la surveillance d'une ressource sans que personne ne modifie la règle dans Datadog.
</div>

### Bonnes pratiques pour les règles et les tags {#best-practices-for-rules-and-tags}

**Faites correspondre les tags que votre équipe possède.** Lorsqu'une règle correspond à un tag qu'une autre équipe contrôle, cette équipe peut ajouter ou supprimer la surveillance en changeant les tags, sans ouvrir Datadog. Conserver le tag et la règle sous le même contrôle permet de laisser la décision aux personnes qui en sont responsables.

**Évitez les tags qui changent au cours des opérations normales.** Les tags qui changent lors d'une promotion d'environnement, d'un déploiement ou d'un modèle d'autoscaling peuvent faire entrer et sortir des ressources de la couverture. Faites correspondre les attributs qui restent stables pendant toute la durée de vie de la ressource.

**Traitez la règle comme la configuration complète du compte.** Chaque compte AWS possède une règle par type de ressource. Chaque modification redéfinit le périmètre de toute la couverture pour ce type de ressource au lieu de s'ajouter à la couverture existante. Examinez les ressources correspondantes avant d'enregistrer.

**Définissez des exceptions avec des exclusions.** Lorsqu'une règle générale couvre des ressources que vous souhaitez ignorer, excluez-les de la même règle au lieu de passer à une liste sélectionnée individuellement. Les exclusions permettent de garder la règle lisible et de préserver la couverture automatique pour tout le reste.

## Ce que Datadog modifie sur une fonction Lambda {#what-datadog-changes-on-a-lambda-function}

<div class="alert alert-warning">L'instrumentation Lambda modifie vos fonctions. Datadog met à jour la configuration de chaque fonction couverte par la règle : il ajoute des couches, définit des variables d'environnement et, selon l'environnement d'exécution, modifie le gestionnaire ou définit un wrapper d'exécution. L'extension Datadog et, lorsque l'environnement d'exécution en dispose, la couche de traçage s'exécutent dans votre fonction : elles augmentent donc la consommation de mémoire et le temps processeur à chaque invocation, ainsi que la durée du démarrage à froid. Datadog ne modifie ni la mémoire allouée à une fonction ni son délai d'exécution maximal : une fonction disposant de peu de marge peut donc manquer de mémoire ou dépasser ce délai après l'ajout de l'instrumentation.</div>

### Fonctions disposant de peu de mémoire {#functions-with-low-memory}

Les nouvelles règles Lambda excluent les fonctions disposant de moins de 256 Mo de mémoire. L'option **Exclude low-memory functions** est sélectionnée par défaut et ajoute `@memory_size:>=256` à la requête de la règle. Choisir **Install on all resources** lors de la configuration de l'intégration AWS crée une règle Lambda avec le même filtre. Les règles enregistrées sans le filtre couvrent les fonctions de toute taille de mémoire.

Avant d'inclure une fonction proche de sa limite de mémoire ou de durée d'exécution, augmentez la mémoire qui lui est allouée ou son délai d'exécution maximal, ou excluez-la de la règle. Les couches Datadog comptent également dans le quota AWS relatif à la taille totale décompressée d'une fonction et de ses couches : il est donc impossible de les ajouter à une fonction proche de ce quota. Pour les comptes de production, essayez d'abord une règle sur un petit ensemble de fonctions et vérifiez leur consommation de mémoire ainsi que leur durée d'exécution avant d'étendre la portée de la règle.

### Modifications de configuration {#configuration-changes}

Datadog préserve vos couches et variables d'environnement existantes. Les exceptions sont `DD_TRACE_ENABLED` et `DD_SERVERLESS_LOGS_ENABLED`, que Datadog définit pour correspondre aux paramètres APM et Logs de la règle. Pour les fonctions Node.js et Python, Datadog redirige le gestionnaire vers le gestionnaire Datadog et conserve votre gestionnaire d'origine dans une variable d'environnement. Datadog enregistre exactement ce qu'il a modifié, de sorte que la désinstallation restaure votre configuration d'origine. Pour connaître les couches, variables d'environnement et modifications de gestionnaire spécifiques effectuées par Datadog, consultez [What Datadog changes on a function][17] dans la documentation technique.

**Aucune clé d'API Datadog n'est écrite dans votre fonction.** L'extension s'authentifie avec le rôle d'exécution de la fonction via [Workload Identity Federation][16], de sorte qu'aucune information d'identification Datadog n'est stockée dans votre compte pour l'instrumentation Lambda. Datadog configure cette authentification pour vous, il n'y a donc rien à configurer.

Pour ajuster ce que l'extension collecte, définissez les variables d'environnement Datadog standard sur la fonction. Pour la liste complète, consultez [Configure Serverless Monitoring for AWS Lambda][14]. Pour savoir ce que l'instrumentation collecte et les fonctionnalités de surveillance Lambda qu'elle active, consultez [Serverless Monitoring for AWS Lambda][13].

## Installer l'instrumentation Datadog {#install-datadog-instrumentation}

<div class="alert alert-info">Cette fonctionnalité est disponible uniquement pour les clients en période d'essai et ceux qui l'ont activée pendant leur période d'essai. Cela s'applique à la fois à la configuration de l'intégration AWS et à Fleet Automation.</div>

Vous pouvez démarrer l'instrumentation à partir de deux points d'entrée, selon le degré de contrôle que vous souhaitez avoir sur les ressources instrumentées :

- **Configuration de l'intégration AWS** : Lorsque vous [configurez l'intégration AWS][5], activez **Grant Datadog permission to manage installations** sur la [page d'intégration AWS][7], en plus de la collecte des logs et des ressources. Choisissez ensuite comment installer :
  - **Select resources later** (par défaut) : La pile CloudFormation accorde les autorisations dont Datadog a besoin pour EC2, Lambda et EKS, mais Datadog n'installe rien. Sélectionnez les ressources plus tard sur la page AWS Install Agents.
  - **Install on all resources** : Sélectionnez les charges de travail que vous souhaitez. Datadog instrumente toutes les ressources éligibles pour ces charges de travail et continue d'instrumenter les ressources éligibles à mesure qu'elles apparaissent. Pour Lambda, cela couvre les fonctions avec au moins 256 Mo de mémoire. Voir [Fonctions disposant de peu de mémoire](#functions-with-low-memory).
- **Fleet Automation (instrumenter des ressources spécifiques)** : Ouvrez la [AWS Install Agents page][8] à tout moment pour sélectionner les ressources spécifiques que vous souhaitez.

Lorsque vous choisissez **Install on all resources**, sous **Select platforms to instrument**, sélectionnez une ou plusieurs des options suivantes : **EC2 Instances**, **EKS Clusters** ou **Lambda Functions** :

{{< img src="integrations/amazon_web_services/aws-agent-installation-setup-platforms.png" alt="L'étape Add resource-level observability de la configuration AWS, avec l'installation de la télémétrie activée pour EC2, EKS et Lambda." style="width:80%;" >}}

Pour installer à partir de la page d'installation des agents AWS :

1. Sélectionnez la charge de travail que vous souhaitez instrumenter : **EC2 Instances**, **Lambda Functions** ou **EKS Clusters**.
1. Rédigez une requête décrivant les ressources à couvrir, sélectionnez des ressources spécifiques dans la liste ou ajoutez toutes les ressources éligibles. Pour Lambda, vous pouvez restreindre la liste par région, environnement d'exécution et taille de mémoire. Les nouvelles règles Lambda excluent les fonctions avec moins de 256 Mo de mémoire, sauf si vous décochez **Exclude low-memory functions**.
1. Examinez l'aperçu des ressources correspondantes. Les ressources que Datadog ne peut pas instrumenter apparaissent comme inéligibles, avec le motif.
1. Pour Lambda, définissez les versions des couches et activez ou désactivez APM et Logs. Ces paramètres s'appliquent à chaque fonction couverte par la règle et restent en vigueur jusqu'à ce que vous modifiiez la règle.
1. Examinez la pile CloudFormation générée, puis continuez vers AWS et créez-la. Datadog ne vous le demande qu'une seule fois.
1. Retournez à Datadog. L'instrumentation se déroule automatiquement et Datadog signale la progression à mesure que les ressources sont instrumentées.

Pour EKS, la configuration CloudFormation définit les autorisations requises, la règle EventBridge qui envoie les événements de changement de cluster à Datadog et l'accord AWS Marketplace. Vous n'avez pas besoin d'appliquer de manifestes Kubernetes ou d'exécuter des commandes Helm pour ce workflow.

## Vérifier l'instrumentation {#verify-instrumentation}

Le statut « instrumenté » ne confirme pas que la télémétrie est bien reçue. Une fois que l'Agent est opérationnel ou que la configuration Lambda est appliquée, la télémétrie apparaît en quelques minutes aux endroits suivants :

- **EC2** : Les agents nouvellement installés apparaissent dans la [Liste d'infrastructure][3] et sur la Hostmap. Fleet Automation répertorie les mêmes agents dans la Fleet View.
- **Lambda** : Les fonctions instrumentées apparaissent sur la page [Serverless][11] et leurs traces apparaissent dans [APM][12]. Si une fonction est instrumentée mais que sa télémétrie n'arrive pas, consultez [Dépannage de la surveillance AWS Lambda][15].

### Vérifier l'instrumentation EKS {#verify-eks-instrumentation}

Un statut d'instrumentation actif sur la [page d'installation des agents AWS][8] confirme que Datadog Operator a terminé le workflow d'installation. Vérifiez séparément l'état de santé de la charge de travail de l'Agent et la télémétrie :

- Confirmez que les modules complémentaires `datadog_operator`, `aws-secrets-store-csi-driver-provider` et `eks-pod-identity-agent` sont dans l'état `ACTIVE` dans Amazon EKS.
- Ouvrez [Fleet View][20], passez à la vue Kubernetes et recherchez le cluster.
- Ouvrez [Kubernetes Explorer][21] et confirmez que le cluster, les nœuds et les charges de travail attendus apparaissent.

Si vous avez accès à l'API Kubernetes, confirmez que la ressource `DatadogAgent` et les pods de l'Agent existent :

```shell
kubectl get datadogagent datadog-agent -n datadog-agent
kubectl get pods -n datadog-agent
```

## Gérer les ressources instrumentées {#manage-instrumented-resources}

Utilisez la [AWS Install Agents page][8] dans Fleet Automation pour gérer les ressources que vous avez instrumentées via l'intégration AWS.

Depuis cette page, vous pouvez :

- Afficher les ressources instrumentées et leur état.
- Instrumenter de nouvelles ressources dans votre environnement AWS.
- Supprimez l'instrumentation des ressources que vous ne souhaitez plus surveiller.

La règle est la source de vérité. Pour arrêter la couverture, mettez à jour la règle. Sur EC2 et Lambda, si vous supprimez vous-même l'instrumentation d'une ressource couverte, Datadog la restaure. Pour EC2, gérez la configuration de l'Agent et les mises à niveau de version via [Fleet Automation][4]. Pour Lambda, modifiez la règle pour changer les versions des couches ou pour activer ou désactiver l'APM et les Logs.

Pour EKS, maintenez le module complémentaire Datadog Operator installé tant que le cluster est couvert par une règle. L'Operator maintient les ressources de l'Agent dans le cluster, mais Datadog ne recrée pas automatiquement un module complémentaire Operator supprimé manuellement une fois l'installation terminée.

## Supprimer l'instrumentation Datadog {#remove-datadog-instrumentation}

Pour supprimer l'instrumentation, retirez les ressources d'une règle, modifiez la requête de la règle ou supprimez la règle. La suppression d'une règle retire l'instrumentation de tout ce que la règle couvrait.

- **EC2** : Datadog supprime le Datadog Agent ainsi que tout rôle IAM ou profil d'instance qu'il a créé pour chaque instance.
- **Lambda** : Datadog supprime les couches qu'il a ajoutées et restaure les variables d'environnement et le gestionnaire dont la fonction disposait auparavant. Les couches et les variables d'environnement que vous avez ajoutées vous-même sont laissées en place.
- **EKS** : Datadog supprime les ressources gérées de l'Agent et le module complémentaire Operator, révoque le Service Access Token, supprime l'association Pod Identity et le rôle IAM à portée limitée qu'il a créés, et supprime les secrets d'identification appartenant à Datadog. Pour connaître l'ordre de suppression et les ressources que Datadog conserve, consultez [Supprimer l'instrumentation Datadog][23] dans la référence technique.

<div class="alert alert-danger">Supprimez l'instrumentation dans Datadog avant de supprimer la pile CloudFormation ou de supprimer l'intégration AWS. Contrairement à l'instrumentation à distance, la suppression de la pile ne supprime pas l'instrumentation. Elle supprime les autorisations que Datadog utilise pour désinstaller, donc l'instrumentation reste sur vos ressources et Datadog ne peut plus la supprimer.</div>

Pour supprimer toute instrumentation d'un compte AWS :

1. Ouvrez la [page d'installation des agents AWS][8] et sélectionnez le compte.
1. Sélectionnez **Lambda Functions** et cliquez sur **Remove all**. Répétez l'opération pour **EC2 Instances** et **EKS Clusters**.
1. Examinez le résumé et cliquez sur **Uninstall Datadog**.
1. Attendez que Datadog signale que les ressources ne sont plus instrumentées. Ce n'est qu'ensuite que vous pourrez supprimer la pile CloudFormation ou supprimer l'intégration AWS, si vous le souhaitez toujours.

Si la pile est déjà supprimée, Datadog ne peut pas effectuer le nettoyage. Sur la page AWS Install Agents, cliquez tout de même sur **Remove all** et **Uninstall Datadog** afin que Datadog n'instrumente pas à nouveau les ressources si la pile est recréée. Supprimez ensuite l'instrumentation vous-même :

- **EC2** : [Désinstallez l'Agent][24] de chaque instance, puis supprimez les ressources AWS listées dans [Créé selon les besoins, pour les instances EC2][25]. Laissez `AmazonSSMManagedInstanceCore` attaché au rôle existant d'une instance, sauf si vous savez que Datadog l'a ajouté, car Systems Manager en a besoin pour accéder à l'instance.
- **Lambda** : restaurez vos fonctions à partir de votre infrastructure en tant que code, ou manuellement. Pour nettoyer une fonction manuellement, effectuez ces modifications en une seule mise à jour : restaurez le gestionnaire d'origine à partir de `DD_LAMBDA_HANDLER` (Node.js et Python), supprimez `AWS_LAMBDA_EXEC_WRAPPER` (Java et .NET), supprimez les couches Datadog, supprimez `DD_SITE`, `DD_ORG_UUID` et `DD_LAMBDA_HANDLER`, et restaurez `DD_TRACE_ENABLED` et `DD_SERVERLESS_LOGS_ENABLED` aux valeurs qu'ils avaient auparavant, ou supprimez-les si la fonction ne les avait pas définis. Une fonction dont le gestionnaire ou le wrapper pointe toujours vers une couche Datadog supprimée échoue à chaque invocation. Pour la liste complète des modifications, consultez [Ce que Datadog modifie sur une fonction][17].
- **EKS** : restaurez la pile CloudFormation avec les autorisations d'instrumentation EKS, puis répétez le workflow de suppression ci-dessus. Cela permet à Datadog de supprimer les ressources gérées dans l'ordre requis et de révoquer le Service Access Token. Si vous ne pouvez pas restaurer la pile, contactez le [support Datadog][26].

## Dépannage {#troubleshooting}

### L'Agent SSM n'est pas présent sur une instance EC2 {#the-ssm-agent-is-not-present-on-an-ec2-instance}

L'installation de l'Agent sur EC2 repose sur l'Agent AWS Systems Manager (SSM), que Datadog ne peut pas installer pour vous. Datadog signale toute instance qui en est dépourvue comme inéligible, y compris celles créées à partir d'AMI personnalisées. Installez l'Agent SSM sur l'instance, puis réessayez. Consultez [Travailler avec SSM Agent][2] dans la documentation AWS.

### Une erreur de permission ou IAM se produit {#a-permission-or-iam-error-occurs}

Si l'instrumentation ne peut pas se terminer en raison d'autorisations manquantes, Datadog affiche une notification renvoyant à la ressource CloudFormation qui nécessite la nouvelle autorisation. Mettez à jour votre stack existante pour accorder les [autorisations requises](#required-aws-permissions). Vous n'avez pas besoin de créer une nouvelle stack. Cela s'applique également aux piles existantes qui n'accordent pas les autorisations nouvellement requises, telles que `eks:DescribeAddonVersions`.

### Une installation EC2 échoue avec une erreur AccessDeniedException renvoyée par Secrets Manager {#an-ec2-installation-fails-with-accessdeniedexception-from-secrets-manager}

Une limite d'autorisations, une SCP ou une politique d'endpoint VPC empêche l'instance de lire sa clé d'API Datadog. Consultez l'exigence Secrets Manager dans les [prérequis EC2](#amazon-ec2-instances).

### Une fonction Lambda est ignorée car déjà instrumentée {#a-lambda-function-is-skipped-as-already-instrumented}

Datadog ignore toute fonction qui comporte des couches Datadog, un gestionnaire Datadog ou des variables d'environnement Datadog que Datadog n'a pas appliquées. Ignorer ces fonctions permet d'éviter les conflits de couches et de configuration. Pour gérer la fonction depuis l'intégration AWS à la place, supprimez l'instrumentation Datadog existante. Datadog instrumente alors la fonction automatiquement.

Les fonctions gérées par [instrumentation à distance][9] sont également ignorées, et Datadog vous indique laquelle des deux situations s'applique. Une fonction ne peut être gérée que par un seul produit d'instrumentation Datadog.

### Une fonction Lambda dépasse la limite de couches {#a-lambda-function-exceeds-the-layer-limit}

AWS limite une fonction à cinq couches, et Datadog ajoute deux couches, ou une seule pour les runtimes OS uniquement. Lorsqu'une fonction comporte déjà suffisamment de couches pour que l'instrumentation dépasse la limite, Datadog le signale et s'arrête au lieu de réessayer. Supprimez une couche de la fonction pour libérer de l'espace. Datadog instrumente alors la fonction automatiquement.

### Une fonction Lambda utilise un wrapper d'exécution non-Datadog {#a-lambda-function-uses-a-non-datadog-execution-wrapper}

Ensembles d'instrumentation Java et .NET `AWS_LAMBDA_EXEC_WRAPPER`. Lorsqu'une fonction définit déjà cette variable sur une valeur autre que le wrapper Datadog, Datadog ignore la fonction plutôt que d'écraser votre wrapper. Pour instrumenter la fonction via l'intégration AWS, supprimez le wrapper personnalisé de la fonction. Si la fonction a besoin de son propre wrapper, instrumentez-la vous-même ; consultez [Instrumenting AWS Lambda][18].

### Une fonction Lambda avec moins de 256 MB de mémoire n'est pas instrumentée {#a-lambda-function-with-less-than-256-mb-of-memory-is-not-instrumented}

Les nouvelles règles Lambda excluent ces fonctions par défaut ; elles apparaissent donc comme exclues plutôt qu'inéligibles. Pour les inclure, décochez **Exclude low-memory functions** dans la règle. Consultez [Fonctions disposant de peu de mémoire](#functions-with-low-memory) avant de procéder.

### Une fonction Lambda apparaît comme inéligible {#a-lambda-function-appears-as-ineligible}

Datadog marque une fonction comme inéligible lorsqu'elle ne répond pas aux [prérequis Lambda](#aws-lambda-functions). Les raisons les plus courantes sont un type de package d'image de conteneur, un runtime ou une architecture non pris en charge, une fonction en dehors de `aws` la partition commerciale, et les fonctions Lambda@Edge. Les réplicas Lambda@Edge et les fonctions qu'ils répliquent sont tous deux exclus.

### Un module complémentaire EKS requis est incompatible ou présente un problème de fonctionnement {#a-required-eks-add-on-is-incompatible-or-unhealthy}

Datadog installe le module complémentaire `datadog_operator` et installe ou réutilise les modules complémentaires prérequis `aws-secrets-store-csi-driver-provider` et `eks-pod-identity-agent`. Chaque module complémentaire doit atteindre l'état `ACTIVE` avant que l'instrumentation puisse se terminer.

Si l'instrumentation signale une erreur de module complémentaire, ouvrez l'onglet **Add-ons** du cluster dans la console Amazon EKS, sélectionnez le module complémentaire concerné et examinez ses **Health issues**. Résolvez le problème signalé. Si un module complémentaire `aws-secrets-store-csi-driver-provider` existant est affecté, définissez `secrets-store-csi-driver.syncSecret.enabled` sur `true` dans sa configuration. Datadog réessaie l'instrumentation lors de la réconciliation suivante. Pour plus d'informations, consultez [FAQs: Amazon EKS add-ons][22] dans le centre de connaissances AWS re:Post.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/fr/integrations/amazon_web_services/
[2]: https://docs.aws.amazon.com/systems-manager/latest/userguide/ssm-agent.html
[3]: https://app.datadoghq.com/infrastructure
[4]: https://docs.datadoghq.com/fr/agent/fleet_automation/
[5]: https://docs.datadoghq.com/fr/getting_started/integrations/aws/
[6]: https://docs.datadoghq.com/fr/integrations/guide/aws-agent-installation-technical-reference/
[7]: https://app.datadoghq.com/integrations/amazon-web-services
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=aws
[9]: https://docs.datadoghq.com/fr/serverless/aws_lambda/remote_instrumentation/
[10]: https://docs.datadoghq.com/fr/integrations/amazon_web_services/#resource-collection
[11]: https://app.datadoghq.com/functions
[12]: https://app.datadoghq.com/apm/traces
[13]: https://docs.datadoghq.com/fr/serverless/aws_lambda/
[14]: https://docs.datadoghq.com/fr/serverless/aws_lambda/configuration/
[15]: https://docs.datadoghq.com/fr/serverless/aws_lambda/troubleshooting/
[16]: https://docs.datadoghq.com/fr/account_management/workload_identity_federation/
[17]: https://docs.datadoghq.com/fr/integrations/guide/aws-agent-installation-technical-reference/#what-datadog-changes-on-a-function
[18]: https://docs.datadoghq.com/fr/serverless/aws_lambda/instrumentation/
[19]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html
[20]: https://app.datadoghq.com/fleet?view_by=clusters
[21]: https://app.datadoghq.com/orchestration/overview/pod
[22]: https://repost.aws/knowledge-center/eks-managed-add-on
[23]: /fr/integrations/guide/aws-agent-installation-technical-reference/#remove-datadog-instrumentation
[24]: /fr/agent/guide/how-do-i-uninstall-the-agent/
[25]: /fr/integrations/guide/aws-agent-installation-technical-reference/#created-as-needed-for-ec2-instances
[26]: /fr/help/