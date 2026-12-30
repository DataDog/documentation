---
aliases:
- /fr/security/cloud_security_management/guide/frontier_group/ownership_agent
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_preferences
  tag: Documentation
  text: Configurer les préférences de propriété
- link: /security/cloud_security_management/guide/frontier_group
  tag: Documentation
  text: Cloud Security Frontier Group
- link: /security/cloud_security_management/misconfigurations
  tag: Documentation
  text: Mauvaises configurations de Cloud Security
title: Agent de propriété
---
## Présentation {#overview}

L'Ownership Agent analyse les ressources cloud qui présentent des résultats de sécurité et déduit qui est responsable de chacune d'elles. Pour chaque ressource, il produit un propriétaire suggéré — une équipe, un service ou un individu — accompagné d'un score de confiance, d'une brève explication et d'une liste des signaux de preuve utilisés.

Les suggestions de propriété apparaissent dans le panneau latéral Cloud Security lorsque vous consultez une mauvaise configuration ou un résultat. Vous pouvez corriger chaque suggestion en indiquant la bonne équipe, le bon service ou la bonne personne, ce qui améliore également les résultats des inférences futures.

## Sources de données {#data-sources}

L'Ownership Agent lit plusieurs sources de données et les combine en un ensemble de preuves classées. Il évalue les sources de données par ordre de priorité : les signaux plus forts et plus explicites l'emportent sur les signaux plus faibles ou déduits.

| Priorité | Signal                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | **Tags de propriétaire**                 | Tags de ressource cloud avec des clés telles que `owner`, `dd-team` ou `team`. Un tag de propriété explicite est le signal le plus fort.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2        | **Préférences de propriété**      | Mappages de tags, exclusions et instructions personnalisées que vous définissez sur [Ownership Agent settings page](https://app.datadoghq.com/security/configuration/csm/ownership-agent). Elles servent de règles prioritaires à l'échelle de l'organisation. Datadog évalue les préférences de propriété parallèlement aux tags directs. En savoir plus sur [Configurer les préférences de propriété](/security/cloud_security_management/review_remediate/ownership_preferences/). |
| 3        | **Software Catalog**           | Données de propriété d'équipe provenant du Datadog Software Catalog, mises en correspondance avec les tags de service, d'application ou de composant de la ressource.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 4        | **Logs d'audit cloud**           | L'identité de l'utilisateur ou du principal ayant créé la ressource, extraite des logs d'audit du fournisseur cloud (par exemple, AWS CloudTrail). Les comptes d'automatisation et les principaux de CI sont filtrés.                                                                                                                                                                                                                                                                                                                                                                                   |
| 5        | **Catalogue des conteneurs et des hosts** | Métadonnées de registre et de host pour les images de conteneur et les machines virtuelles faisant office de hosts, y compris les étiquettes d'image et les annotations de host.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 6        | **Modèles de nommage**            | Heuristiques qui déduisent la propriété à partir des noms de ressources, des identifiants de service ou des valeurs de tag qui correspondent aux conventions de nommage d'équipe connues.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Types de ressources pris en charge {#supported-resource-types}

L'Ownership Agent traite les types de ressources suivants :

- **AWS** : `aws_cloudformation_stack`, `aws_cloudfront_distribution`, `aws_cognito_user_pool`, `aws_dynamodb`, `aws_ec2_instance`, `aws_ec2_settings`, `aws_ecr_repository`, `aws_ecs_cluster`, `aws_ecs_service`, `aws_elbv2_load_balancer`, `aws_iam_account`, `aws_iam_policy`, `aws_iam_role`, `aws_iam_role_inline_policy`, `aws_iam_user`, `aws_lambda_function`, `aws_rds_cluster`, `aws_rds_instance`, `aws_s3_bucket`, `aws_secretsmanager_secret`, `aws_security_group`, `aws_subnet`, `aws_vpc`
- **Azure** : `azure_virtual_machine_instance`
- **GCP** : `gcp_compute_instance`
- **AWS, Azure, GCP** : `host`, `host_image`
- **Registres de conteneurs** (Docker, ECR et autres) : `image`

## Examiner et corriger la propriété {#review-and-correct-ownership}

### Afficher une suggestion {#view-a-suggestion}

Lorsque vous ouvrez un résultat dans [Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) ou Vulnerabilities Explorer, le panneau latéral affiche le propriétaire suggéré sous **Ownership**. Chaque suggestion inclut :

- L'identifiant et le type du propriétaire suggéré (équipe, utilisateur ou service)
- Un score de confiance (élevé, moyen ou faible)
- Une explication d'une à deux phrases sur la raison pour laquelle l'Agent a choisi ce propriétaire
- Les signaux de preuve qui ont contribué au résultat

### Modifier la suggestion {#edit-suggestion}

En cliquant sur l'icône en forme de crayon edit owner à côté d'un propriétaire suggéré, vous pouvez attribuer le bon propriétaire au résultat.

### Retours {#feedback}

Vous pouvez fournir des retours plus détaillés en cliquant sur thumbs down après avoir survolé le score de confiance, notamment pour préciser si l'explication est incorrecte ou incomplète.

| Action          | Ce qu'elle fait                                                                           |
| --------------- | -------------------------------------------------------------------------------------- |
| **Thumbs up**   | Marque la suggestion comme exacte. Le signal positif est enregistré pour de futurs ajustements.   |
| **Thumbs down** | Marque la suggestion comme inexacte. Le signal négatif est enregistré pour de futurs ajustements. |
| **Add details** | La correction est enregistrée pour de futurs ajustements.                                          |

### Impact sur l'évaluation {#impact-on-evaluation}

Les corrections et les commentaires sont essentiels pour régler l'agent. Ils influent également sur le comportement de l'Ownership Agent pour cette ressource à l'avenir.

## Attribution automatique d'équipe {#automatic-team-assignment}

Par défaut, les inférences de propriété à haut degré de confiance sont appliquées au tag `team` des résultats de Cloud Security. Les propriétaires inférés deviennent alors disponibles dans d'autres fonctionnalités Datadog, notamment le [serveur Datadog MCP](/mcp_server/) et le routage automatique des notifications.

Pour ajuster le seuil de confiance ou désactiver l'attribution automatique d'équipe, utilisez la [page des paramètres de propriété](https://app.datadoghq.com/security/configuration/csm/ownership-agent).

## Interroger la propriété dans l'explorateur {#query-ownership-in-the-explorer}

Vous pouvez filtrer les résultats par propriétaire inféré dans [Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) ou Vulnerabilities Explorer à l'aide des facettes suivantes :

| Facette                     | Description                                     | Exemple                                               |
| ------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `Ownership > Owner`       | L'identifiant du propriétaire suggéré ou conservé         | `@_dd.ownership.inference.owner_handle:team-platform` |
| `Ownership > Owner type`  | Le type de propriétaire : `team`, `service` ou `user` | `@_dd.ownership.inference.owner_type:team`            |
| `Ownership > Confidence`  | Le score de confiance numérique (0 à 1) :<br>&bull; élevé : &ge;0,85<br>&bull; moyen : &ge;0,60 et &lt;0,85<br>&bull; faible : &lt;0,60 | `@_dd.ownership.inference.confidence:>=0.85`          |
| `Ownership > Explanation` | L'explication de l'inférence               | `@_dd.ownership.inference.explanation:*tag*`          |

**Exemples de requêtes**

Pour trouver tous les résultats attribués à une équipe spécifique :

```
@_dd.ownership.inference.owner_handle:team-platform
```

Pour trouver des suggestions avec un degré de confiance élevé :

```
@_dd.ownership.inference.confidence:>=0.85
```

Pour trouver les résultats attribués à des utilisateurs spécifiques :

```
@_dd.ownership.inference.owner_type:user
```

Les facettes de propriété peuvent être combinées avec tout autre filtre d'explorateur, tel que le type de ressource, le compte cloud ou la gravité de la règle.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}