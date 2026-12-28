---
description: Ajoutez des étiquettes de source d'image à vos Dockerfiles afin que Datadog
  puisse retracer les vulnérabilités des images de conteneur jusqu'au dépôt et au
  Dockerfile ayant servi à construire l'image.
further_reading:
- link: /security/cloud_security_management/vulnerabilities
  tag: Documentation
  text: Cloud Security Vulnerabilities
- link: /security/cloud_security_management/setup/ci_cd
  tag: Documentation
  text: Analyse d'images de conteneurs dans la CI/CD
- link: /integrations/guide/source-code-integration
  tag: Documentation
  text: Source Code Integration de Datadog
- link: /integrations/github/
  tag: Documentation
  text: Intégration GitHub
title: Lier les Container Images aux Dockerfiles
---
## Présentation {#overview}

Lorsque Datadog détecte une vulnérabilité sur une image de conteneur en cours d'exécution, il peut retracer la vulnérabilité jusqu'au dépôt et au Dockerfile ayant servi à construire l'image. Pour établir ce lien, Datadog lit les étiquettes de source d'image à partir des métadonnées de l'image.

Avec les étiquettes de source d'image en place, Datadog peut :
- Afficher un aperçu du Dockerfile dans le panneau Container Image Vulnerabilities
- Activer la remédiation basée sur la source, afin que vous puissiez corriger les problèmes dans le fichier qui les a introduits

## Étiquettes de source d'image {#image-source-labels}

Datadog utilise les étiquettes suivantes :

| Étiquette | Valeur | Exemple |
|-------|-------|---------|
| `org.opencontainers.image.source` | L'URL du dépôt | `https://github.com/org/repo` |
| `com.datadoghq.image.source_path` | Le chemin vers le Dockerfile, relatif à la racine du dépôt | `docker/api/Dockerfile` |

`org.opencontainers.image.source` est une [annotation d'image OCI][3] standard. `com.datadoghq.image.source_path` est spécifique à Datadog car la spécification OCI ne définit pas de champ pour le Dockerfile ayant servi à construire une image.

Datadog prend également en charge les étiquettes facultatives suivantes :

- `org.opencontainers.image.revision` (facultatif) : Le SHA du commit utilisé pour construire l'image. Cela fait pointer le lien vers le Dockerfile du commit ayant servi à construire l'image. Sans cela, Datadog renvoie vers le Dockerfile sur la branche par défaut du dépôt.
- `org.opencontainers.image.base.name` (facultatif) : Le nom de l'image de base, par exemple `ubuntu:22.04`. Datadog l'utilise pour améliorer les suggestions de remédiation des images de base.
- `org.opencontainers.image.base.digest` (facultatif) : L'empreinte de l'image de base.

## Choisir une méthode d'étiquetage {#choose-a-labeling-method}

| Méthode | Idéal pour |
|--------|----------|
| [Pull requests Datadog](#add-labels-with-datadog-pull-requests) | Dépôts GitHub. Datadog trouve vos Dockerfiles et ouvre des pull requests qui ajoutent les étiquettes. Aucune modification CI/CD requise. |
| [Étiquettes au moment de la construction](#add-labels-at-build-time) | Tout fournisseur Git. Définissez les étiquettes dans votre Dockerfile ou votre commande de construction, y compris la révision du commit. |

Vous pouvez combiner les deux méthodes. Par exemple, fusionnez les pull requests Datadog pour ajouter les étiquettes de source, puis ajoutez `org.opencontainers.image.revision` dans votre build CI.

## Ajouter des étiquettes avec des pull requests Datadog {#add-labels-with-datadog-pull-requests}

Datadog peut analyser vos dépôts GitHub à la recherche de Dockerfiles et ouvrir des pull requests qui ajoutent les étiquettes de source d'image. Les pull requests Datadog sont disponibles uniquement pour les dépôts GitHub.

### Prérequis {#prerequisites}

- L'[intégration GitHub][4] est configurée et Datadog GitHub App est installée sur les dépôts qui contiennent vos Dockerfiles. L'application GitHub nécessite les autorisations de dépôt suivantes :
  - **Contents** : Lecture et écriture
  - **Pull requests** : Lecture et écriture
- Votre compte utilisateur GitHub est connecté à Datadog et dispose d'un accès en écriture aux dépôts. Datadog ouvre des pull requests en votre nom.

### Créer des pull requests Datadog {#create-datadog-pull-requests}

1. Sur la [page de configuration de Cloud Security][5], recherchez votre compte GitHub et activez {{< ui >}}Dockerfile scanning{{< /ui >}}.
1. Cliquez sur {{< ui >}}Select Dockerfiles{{< /ui >}}. Un panneau latéral répertorie vos Dockerfiles, regroupés par dépôt, avec l'un des statuts suivants :
   - {{< ui >}}Need label{{< /ui >}} : Il manque au Dockerfile une ou deux étiquettes de source d'image, ou une étiquette a une valeur incorrecte.
   - {{< ui >}}In progress{{< /ui >}} : Une pull request Datadog pour le Dockerfile est ouverte.
   - {{< ui >}}Labeled{{< /ui >}} : La phase finale du build possède les deux étiquettes de source d'image.

   Pour trouver des Dockerfiles spécifiques, recherchez-les ou filtrez par dépôt ou par statut.
1. Sélectionnez les Dockerfiles à étiqueter, cliquez sur le bouton pour créer les pull requests (par exemple, {{< ui >}}Create 1 PR{{< /ui >}}), puis confirmez.
1. Examinez et fusionnez les pull requests dans GitHub. Datadog associe les vulnérabilités aux Dockerfiles pour les images construites après la fusion.

<div class="alert alert-info">Datadog regroupe les Dockerfiles sélectionnés par dépôt et ouvre des pull requests contenant jusqu'à 20 Dockerfiles chacune. Un dépôt contenant plus de 20 Dockerfiles sélectionnés fait l'objet de plusieurs pull requests. Vous pouvez sélectionner jusqu'à 100 Dockerfiles à la fois.</div>

## Ajouter des étiquettes au moment de la construction {#add-labels-at-build-time}

Vous pouvez définir les étiquettes vous-même avec n'importe quel fournisseur Git.

### Définir des étiquettes dans le Dockerfile {#set-labels-in-the-dockerfile}

Ajoutez les instructions `LABEL` à la phase de build finale :

```dockerfile
FROM gcr.io/distroless/base-debian12
LABEL org.opencontainers.image.source="https://github.com/org/repo"
LABEL com.datadoghq.image.source_path="docker/api/Dockerfile"
```

### Définir des étiquettes avec docker build {#set-labels-with-docker-build}

Transmettez les étiquettes avec `docker build --label` :

```bash
docker build \
  --file docker/api/Dockerfile \
  --label org.opencontainers.image.source="https://github.com/org/repo" \
  --label org.opencontainers.image.revision="$(git rev-parse HEAD)" \
  --label com.datadoghq.image.source_path="docker/api/Dockerfile" \
  -t myapp:latest .
```

La CLI Datadog Security peut également ajouter ces métadonnées au moment de l'analyse avec l'indicateur `--dockerfile`. Voir [Lier un Dockerfile à des vulnérabilités][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://specs.opencontainers.org/image-spec/annotations/
[4]: /fr/integrations/github/
[5]: https://app.datadoghq.com/security/configuration/csm/setup
[6]: /fr/security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities