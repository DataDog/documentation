---
description: Connectez Amazon Athena à Datadog Data Observability pour surveiller
  l'historique des requêtes, les échecs, les performances et les coûts.
further_reading:
- link: /data_observability/quality_monitoring/data_lakes/aws_glue/
  tag: Documentation
  text: AWS Glue
- link: /data_observability/lineage/
  tag: Documentation
  text: Lignage Data Observability
- link: /integrations/amazon-web-services/
  tag: Documentation
  text: Intégration AWS
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
title: Historique des requêtes Amazon Athena
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
La surveillance de l'historique des requêtes Amazon Athena est en Preview. Contactez votre représentant Datadog pour l'activer dans votre organisation.
{{< /callout >}}

## Présentation {#overview}

L'intégration Amazon Athena collecte l'historique des requêtes exécutées dans vos groupes de travail Athena. Utilisez-le pour :

- Suivez le volume de requêtes, les données analysées et la durée dans les différents groupes de travail et régions.
- Identifiez les requêtes en échec et celles dont l'exécution est longue.
- Estimez le coût de calcul des requêtes Athena.
- Créez un lignage entre les tables AWS Glue que vos requêtes lisent et écrivent.

{{< img src="data_observability/amazon_athena/query-history-explorer.png" alt="Requêtes Athena dans Data Observability, affichant les requêtes normalisées avec le groupe de travail, le nombre, la durée, les octets analysés et le coût estimé." style="width:100%;" >}}

Datadog collecte les métadonnées des requêtes à partir de l'API Athena. Il ne lit pas les résultats des requêtes et n'accède pas à l'emplacement des résultats de vos requêtes dans Amazon S3.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Un [compte AWS connecté dans Datadog][1].
- Des autorisations IAM pour modifier les politiques du rôle Datadog.
- (Recommandé) L'[intégration AWS Glue][2] configurée pour le même compte AWS, afin que Datadog puisse lier les requêtes à vos tables Glue dans le lignage.

## Ajoutez les autorisations IAM requises {#add-required-iam-permissions}

Attachez la politique suivante au rôle IAM Datadog configuré pour votre intégration AWS :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AthenaQueryHistory",
      "Effect": "Allow",
      "Action": [
        "athena:ListQueryExecutions",
        "athena:BatchGetQueryExecution",
        "athena:ListWorkGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

## Configurer l'historique des requêtes {#configure-query-history}

1. Accédez à [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][3].
2. Cliquez sur {{< ui >}}Configure{{< /ui >}} à côté d'Amazon Athena.
3. Sélectionnez un compte AWS existant déjà connecté à Datadog, ou ajoutez-en un nouveau. Pour obtenir de l'aide sur l'ajout d'un nouveau compte, consultez la [documentation de l'intégration AWS][1]. Cliquez ensuite sur {{< ui >}}Next{{< /ui >}}.
4. Activez le commutateur {{< ui >}}Athena query history{{< /ui >}}.
5. Cliquez sur {{< ui >}}Add AWS Region{{< /ui >}} et sélectionnez une région.
6. (Facultatif) Saisissez les noms des groupes de travail à surveiller dans cette région :
   - **Laissez la liste vide** pour découvrir et surveiller tous les groupes de travail de la région, y compris ceux créés ultérieurement.
   - **Saisissez un ou plusieurs noms de groupe de travail** pour surveiller uniquement ces groupes de travail.

   Datadog ne vérifie pas les noms de groupe de travail auprès d'AWS lors de la configuration ; assurez-vous donc que chaque nom correspond à un groupe de travail existant.
7. Répétez les étapes 5 et 6 pour chaque région supplémentaire.

   {{< img src="data_observability/amazon_athena/query-history-configuration.png" alt="Configuration d'Amazon Athena avec l'historique des requêtes activé, une région sélectionnée et les autorisations IAM requises." style="width:100%;" >}}

8. Cliquez sur {{< ui >}}Add Account{{< /ui >}}.

Pour arrêter la surveillance d'une région, supprimez-la de la configuration. Pour arrêter la surveillance de toutes les régions, désactivez le commutateur {{< ui >}}Athena query history{{< /ui >}}.

## Collecte de l'historique des requêtes {#how-query-history-is-collected}

- Datadog synchronise l'historique des requêtes toutes les heures pour chaque groupe de travail configuré.
- La première synchronisation collecte les requêtes soumises au cours des 24 dernières heures. Datadog ne récupère pas rétroactivement les requêtes plus anciennes.
- Datadog collecte les requêtes une fois qu'elles sont terminées : réussies, échouées ou annulées. L'historique des requêtes n'inclut pas les requêtes en file d'attente ou en cours.

Les requêtes collectées peuvent mettre plus d'une heure à apparaître, selon le moment où elles se terminent par rapport au planning de synchronisation.

### Données collectées {#collected-data}

Pour chaque requête, Datadog collecte :

- Le texte SQL, le type d'instruction, le catalogue et la base de données.
- Le groupe de travail, la région AWS et la version du moteur Athena.
- L'état final et, pour les requêtes ayant échoué, la catégorie et le type d'erreur.
- Les statistiques de durée, notamment la durée totale, le temps passé en file d'attente, le temps de planification et le temps d'exécution du moteur.
- Données analysées et, pour les requêtes de réservation de capacité, le nombre de DPU.
- Si Athena a réutilisé un résultat de requête précédent.

## Estimations de coût {#cost-estimates}

Datadog classe chaque requête selon le mode de facturation des ressources de calcul par Athena :

| Mode de facturation | Description |
|--------------|-------------|
| À la demande | Athena a facturé la requête en fonction des données analysées. |
| Réservation de capacité | La requête a été exécutée sur une capacité préallouée. |
| Inconnu | Athena n'a pas renvoyé suffisamment d'informations pour classer la requête. |

Selon le mode de facturation, Datadog indique deux mesures de coût :

- **Coût à la demande estimé** : Les frais de calcul estimés pour les requêtes facturées à la demande. Cette mesure n'est pas indiquée pour les requêtes de réservation de capacité, car le coût de la réservation n'est pas attribuable à une requête individuelle.
- **Équivalent à la demande** : Ce que la requête coûterait selon la tarification à la demande basée sur les données analysées. Cette mesure est indiquée aussi bien pour les requêtes à la demande que pour les requêtes de réservation de capacité. Utilisez-la pour comparer les charges de travail ou évaluer si un groupe de travail est adapté aux réservations de capacité. Elle ne représente pas les dépenses réelles.

Les deux mesures couvrent uniquement le calcul des requêtes Athena. Elles excluent les frais de capacité réservée, le stockage et les requêtes Amazon S3, le transfert de données, les frais AWS Glue Data Catalog, les frais de connecteur fédéré, ainsi que toute remise, crédit ou tarif négocié.

## Lignage {#lineage}

Datadog analyse le texte SQL des requêtes collectées pour établir un lignage entre les tables AWS Glue que chaque requête lit et écrit. Les requêtes sur le catalogue `AwsDataCatalog` par défaut sont liées aux tables correspondantes de l'[intégration AWS Glue][2]. Pour plus d'informations, consultez [Lignage][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/amazon-web-services/
[2]: /fr/data_observability/quality_monitoring/data_lakes/aws_glue/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /fr/data_observability/lineage/