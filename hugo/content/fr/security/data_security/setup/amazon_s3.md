---
description: Analysez les compartiments Amazon S3 à la recherche de données sensibles
  avec Data Security, en utilisant des scanners Agentless déployés dans votre compte
  AWS.
disable_toc: false
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable/
  tag: Documentation
  text: Activer l'analyse Agentless
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
- link: /security/data_security/findings/
  tag: Documentation
  text: Étudier les résultats de Data Security
title: Configurer Data Security pour Amazon S3
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en Preview. Pour demander l'accès, remplissez le formulaire.
{{< /callout >}}

## Présentation {#overview}

Data Security analyse les compartiments Amazon S3 avec des scanners Agentless, des instances EC2 que vous déployez dans votre compte AWS. Les scanners lisent jusqu'à 1 000 fichiers par compartiment et envoient uniquement les métadonnées de correspondance à Datadog. Les données analysées ne quittent pas votre compte AWS. Data Security analyse chaque compartiment au maximum une fois tous les 7 jours.

Data Security analyse les fichiers CSV, JSON, Parquet et ZIP, les fichiers en texte brut, les fichiers Microsoft Office (tels que les fichiers DOCX, XLSX et PPTX) et les fichiers OpenDocument (tels que les fichiers ODT). Data Security ignore les images, les fichiers binaires et les autres formats.

## Prérequis {#prerequisites}

- Votre rôle Datadog dispose de l'autorisation Data Scanner Write.
- Les scanners disposent des autorisations suivantes sur les compartiments à analyser : `s3:GetObject`, `s3:ListBucket`, `kms:Decrypt` et `kms:GenerateDataKey`. Les modèles CloudFormation et le module Terraform fournis par Datadog les incluent.
- [Remote Configuration][1] est activé pour votre organisation et pour la clé d'API utilisée par les scanners.

## Coûts {#costs}

Les scanners s'exécutent dans votre compte AWS ; leurs coûts de calcul et de réseau apparaissent donc sur votre facture AWS. Pour les estimer, contactez votre [Datadog Customer Success Manager][5].

## Ajouter un compte AWS {#add-an-aws-account}

Si le compte AWS exécute déjà l'Agentless Scanning pour Cloud Security, vous n'avez pas besoin de l'ajouter. Sous l'onglet {{< ui >}}AWS{{< /ui >}} de la [page de configuration de Data Security][2], modifiez le compte. Sous {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}}, activez le commutateur {{< ui >}}Enabled{{< /ui >}}.

Pour ajouter un compte AWS :

1. Accédez à la [page de configuration de Data Security][2] et cliquez sur l'onglet {{< ui >}}AWS{{< /ui >}}.
1. Ajoutez un compte AWS. Choisissez l'une des méthodes suivantes :
   - {{< ui >}}CloudFormation{{< /ui >}}, pour un seul compte.
   - {{< ui >}}Manual setup{{< /ui >}}, avec le [module Terraform pour les scanners Agentless][3].
   - {{< ui >}}Multiple accounts{{< /ui >}}, avec un CloudFormation StackSet.
1. Suivez les étapes indiquées dans la boîte de dialogue. Pour plus de détails sur chaque méthode, consultez [Activer Agentless Scanning][4].

## Choisir les compartiments à analyser {#choose-the-buckets-to-scan}

Sous l'onglet {{< ui >}}AWS{{< /ui >}}, les groupes d'analyse définissent les compartiments analysés par Data Security. Dans un groupe d'analyse, utilisez les filtres {{< ui >}}Define resources to scan{{< /ui >}}, y compris les balises AWS, pour sélectionner les compartiments. L'aperçu répertorie les compartiments qui correspondent aux filtres.

## Désactiver l'analyse {#disable-scanning}

1. Accédez à la [page de configuration de Data Security][2] et cliquez sur l'onglet {{< ui >}}AWS{{< /ui >}}.
1. Modifiez le compte AWS. Sous {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}}, désactivez le commutateur {{< ui >}}Enabled{{< /ui >}}.

Pour supprimer les scanners de votre compte AWS, supprimez la pile CloudFormation ou les ressources Terraform qui les ont créés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/remote_configuration/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/aws
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner
[4]: /fr/security/cloud_security_management/setup/agentless_scanning/enable/
[5]: mailto:success@datadoghq.com