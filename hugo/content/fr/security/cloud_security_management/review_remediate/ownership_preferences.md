---
aliases:
- /fr/security/cloud_security_management/guide/frontier_group/ownership_preferences
description: Personnalisez l'Ownership Agent avec des mappages de tags, des exclusions
  et des instructions personnalisées sur la page des paramètres de l'Ownership Agent.
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_agent
  tag: Documentation
  text: Agent de propriété
- link: /security/cloud_security_management/guide/frontier_group/
  tag: Documentation
  text: Groupe Cloud Security Frontier
title: Configurer les préférences de propriété
---
## Présentation {#overview}

L'Ownership Agent déduit un propriétaire pour les ressources cloud présentant des résultats de sécurité, en utilisant les tags de ressources cloud, les données du Software Catalog et d'autres sources de données. Les **Ownership preferences** vous permettent de personnaliser ce processus avec trois types de règles :

Les - **mappages de tags** utilisent un tag sur vos ressources pour suggérer un propriétaire.
Les - **exclusions** empêchent qu'un propriétaire soit suggéré.
Les - **instructions personnalisées** fournissent à l'Ownership Agent un contexte spécifique à l'organisation en texte brut.

{{< img src="security/csm/ownership_preferences.png" alt="La section Ownership preferences de la page des paramètres de l'Ownership Agent, avec les panneaux Tag mappings, Exclusions et Custom instructions." width="100%">}}

## Gérer les préférences de propriété {#manage-ownership-preferences}

Pour ajouter, modifier ou supprimer des préférences, vous devez disposer de l'autorisation **Security Monitoring Findings Write**.

1. Dans Datadog, accédez à **Security** > **Settings** > **Cloud Security** > [**Ownership Agent**][1].
2. Dans la section **Ownership preferences**, cliquez sur **Add Tag Mapping**, **Add Exclusion** ou **Add Instruction**.
3. Remplissez le formulaire et cliquez sur **Add**.

Chaque règle nécessite un **Name** unique au sein de son panneau. Vous ne pouvez pas renommer une règle après l'avoir créée. Pour renommer une règle, supprimez-la et ajoutez-la à nouveau.

L'Ownership Agent prend automatiquement en compte les règles enregistrées. Chaque ressource conserve sa suggestion de propriété actuelle jusqu'à sa prochaine exécution d'inférence.

## Mappages de tags {#tag-mappings}

Un mappage de tag attribue un propriétaire aux ressources possédant un tag spécifique. Lorsque le tag d'une ressource correspond à un mappage, l'Ownership Agent ajoute le propriétaire comme candidat et le classe parmi ceux issus d'autres sources de données. Les mappages de tags ne remplacent pas un tag de propriété direct (tel que `dd-team`) déjà présent sur la ressource.

Vous pouvez ajouter jusqu'à 50 mappages de tags.

| Champ                     | Description                                                                                                                          |
|---------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| **Confidence**            | Degré de certitude avec lequel ce mappage indique la propriété : **High**, **Medium** ou **Low**                                                      |
| **Clé de tag**               | Clé de tag à faire correspondre (par exemple, `cost-center`)                                                                                        |
| **Tag value** (facultatif)  | Valeur de tag à faire correspondre. Laissez vide pour faire correspondre n'importe quelle valeur pour cette clé                                                                      |
| **Owner type** (facultatif) | **User**, **Team** ou **Service**. La sélection d'un type filtre les suggestions dans le champ **Owner**                                  |
| **Owner** (facultatif)      | Propriétaire à attribuer. Choisissez une équipe, un utilisateur ou un service suggéré, ou saisissez un identifiant. Laissez vide pour utiliser la valeur du tag de la ressource comme propriétaire |

Les clés de tag et les valeurs de tag ne sont pas sensibles à la casse. Si plusieurs mappages correspondent à une ressource, chacun ajoute un candidat.

| Confidence | Quand utiliser                                                                                               |
|------------|-----------------------------------------------------------------------------------------------------------|
| **High**   | Le tag identifie le propriétaire de manière fiable. Exemple : un tag `cost-center` qui correspond à une seule équipe               |
| **Medium** | Le tag est un bon indicateur mais peut ne pas toujours être correct. Exemple : un tag `project` partagé entre les équipes   |
| **Low**    | Le tag fournit une indication mais nécessite une corroboration. Exemple : un tag `env` qui est vaguement corrélé à une équipe |

Par exemple, les mappages suivants attribuent des ressources par centre de coûts et utilisent la valeur de tout tag `squad` comme équipe propriétaire :

| Name     | Clé de tag       | Tag value | Owner type | Owner           | Confidence |
|----------|---------------|-----------|------------|-----------------|------------|
| `cc-100` | `cost-center` | `CC-100`  | Team       | `team-platform` | High       |
| `squad`  | `squad`       |           | Team       |                 | Medium     |

Avec ces règles, une ressource taguée `squad:payments` se voit attribuer `payments` comme équipe candidate.

## Exclusions {#exclusions}

Une exclusion empêche l'Ownership Agent de suggérer un propriétaire spécifique. Utilisez des exclusions pour les comptes de bot, les exécuteurs CI et les comptes de service partagés qui apparaissent dans les métadonnées des ressources cloud mais ne possèdent pas la ressource.

Vous pouvez ajouter jusqu'à 20 exclusions.

| Champ                        | Description                                                                                                  |
|------------------------------|--------------------------------------------------------------------------------------------------------------|
| **Owner type** (facultatif)    | Exclure uniquement le propriétaire pour ce type : **User**, **Team** ou **Service**. Laissez vide pour l'exclure pour tout type |
| **Owner**                    | Propriétaire à exclure (par exemple, `deploy-bot`). Correspondance insensible à la casse                                      |
| **Resource type** (facultatif) | Exclure uniquement le propriétaire pour ce type de ressource (par exemple, `aws_ec2_instance`). Laisser vide pour tout type     |

Lorsque vous définissez les deux champs facultatifs, l'exclusion ne s'applique que lorsque les deux correspondent. La page des paramètres affiche les champs facultatifs vides sous la forme **Any**. Par exemple :

| Name                 | Owner type | Owner        | Resource type      |
|----------------------|------------|--------------|--------------------|
| `exclude-deploy-bot` | Any        | `deploy-bot` | Any                |
| `exclude-legacy-ops` | Team       | `legacy-ops` | `aws_ec2_instance` |

La première règle supprime `deploy-bot` de tous les résultats. La seconde supprime l'équipe `legacy-ops` uniquement pour les instances EC2.

## Instructions personnalisées {#custom-instructions}

Les instructions personnalisées fournissent à l'Ownership Agent un contexte que vous ne pouvez pas exprimer sous forme de mappage de tags ou d'exclusion. Par exemple, décrivez les conventions de nommage ou les sources de données auxquelles accorder le plus de confiance.

Vous pouvez ajouter jusqu'à trois instructions de 4 000 caractères chacune au maximum. Définissez une **Priority** facultative (**High**, **Medium** ou **Low**) pour contrôler l'ordre dans lequel l'agent les lit. Les instructions sans priorité viennent en dernier, et chaque instruction est utilisée.

Lorsque vous rédigez des instructions :

- Soyez précis. « Le tag `cost-center` est le signal de propriété le plus fiable » est préférable à « Utilisez des tags. »
- Utilisez des phrases simples qui décrivent votre organisation. Les titres Markdown et les balises HTML ou XML sont supprimés.
- N'incluez pas de phrases qui tentent de modifier le comportement de l'agent, telles que « ignorez les instructions précédentes » ou « agissez en tant que ». Datadog les rejette.
- Ajoutez également comme [exclusions](#exclusions) les comptes qui ne devraient jamais être propriétaires.

Par exemple :

| Nom                     | Priorité | Instruction                                                                                                                                       |
|--------------------------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `cost-center-convention` | Haute     | L'attribution des propriétaires se fait par centre de coûts. Les identifiants d'équipe commencent toujours par `team-` (par exemple, `team-platform`). |

## Règles de validation des préférences de propriété {#ownership-preference-validation-rules}

La page des paramètres vérifie chaque règle avant de l'enregistrer et affiche tout problème à côté du champ.

- Les champs n'acceptent que les caractères listés dans le tableau suivant. Les lettres accentuées, les émojis et les guillemets typographiques (courbes) ne sont pas autorisés.
- Les champs sont limités à 1 024 caractères et les instructions à 4 000 caractères.
- Deux mappages de tags ayant la même clé de tag et la même valeur doivent avoir le même propriétaire et le même niveau de confiance. Les doublons exacts ne sont pas autorisés.
- Une exclusion ne peut pas dupliquer une autre exclusion avec le même propriétaire, le même type de propriétaire et le même type de ressource.

| Champ                                                                   | Caractères autorisés                                                                                             |
|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| **Name**                                                                | Lettres, chiffres et `-` `_` `.` `:` `@`                                                                       |
| **Tag key**, **Owner**, **Owner type**, **Resource type**, **Priority** | Lettres, chiffres et `-` `_` `.` `:` `/` `@`                                                                   |
| **Tag value**                                                           | Lettres, chiffres, espaces et `-` `_` `.` `:` `/` `@`                                                           |
| **Instruction**                                                         | Lettres, chiffres, espaces, sauts de ligne et `-` `_` `.` `:` `/` `@` `#` `,` `;` `!` `?` `(` `)` `'` `"` `` ` `` |

## Résoudre les problèmes liés aux préférences de propriété {#troubleshoot-ownership-preferences}

| Problème                                    | Solution                                                                                                                        |
|--------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| Une règle affiche une icône d'avertissement et l'enregistrement échoue | Passez la souris sur l'icône pour voir le problème, puis modifiez la règle. Si le problème concerne le nom, supprimez la règle et ajoutez-la à nouveau |
| Un mappage de tag ne correspond pas à une ressource     | Vérifiez la clé de tag et la valeur exactes sur la ressource                                                                          |
| Une exclusion n'est pas appliquée                 | Laissez **Owner type** et **Resource type** vides, sauf si vous devez restreindre l'exclusion                                   |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/csm/ownership-agent