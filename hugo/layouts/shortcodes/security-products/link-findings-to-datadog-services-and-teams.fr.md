Datadog associe les résultats d'analyse de code et de bibliothèques aux services et équipes Datadog afin d'acheminer automatiquement les résultats vers les responsables concernés. Cela permet une visibilité au niveau du service, des workflows fondés sur l'attribution des responsabilités et une remédiation plus rapide. Pour les résultats d'analyse statique de code, de Software Composition Analysis, de Secret Scanning et d'IaC Security, les services mappés fournissent également un [contexte d'exécution](/security/code_security/runtime_context/).

Pour déterminer les services auxquels appartient un résultat, Datadog combine les résultats de plusieurs sources de mappage. Chaque source peut mapper un résultat à un ou plusieurs services, et Datadog conserve chaque mappage valide au lieu de sélectionner une seule source ou un seul service :

- **Emplacements de code du Software Catalog (recommandés)** : le champ `codeLocations` dans vos définitions de service. Voir [Mappage à l'aide du Software Catalog](#mapping-using-the-software-catalog-recommended).
- **Données d'exécution de vos services** : les répertoires à partir desquels vos services chargent du code, que le traceur Datadog signale lorsque [l'autocomplétion et la recherche Dynamic Instrumentation](/tracing/trace_collection/dynamic_instrumentation/symdb/) sont activées. Disponible pour les services Java, Python et .NET.
- **Analyse de dépôt** : Datadog analyse les dépôts liés à vos services pour détecter les points d'entrée et les dépendances de chaque service. Datadog lit également les fichiers de déploiement qui font référence à un service, tels que les Dockerfiles et les manifestes YAML.
- **Error Tracking** : les chemins de fichiers dans les traces de pile qu'Error Tracking a collectées à partir de vos services au cours des 30 derniers jours. Les fichiers situés dans le même répertoire qu'un fichier dans une trace de pile sont associés au service qui a signalé l'erreur.
- **Inférence de service à partir des chemins de fichiers ou des noms de dépôts** : utilisée uniquement lorsqu'aucune des autres sources ne renvoie de mappage. Consultez [Inférence de service à partir des chemins de fichiers ou des noms de dépôts](#service-inference-from-file-paths-or-repository-names).

Un mappage signifie que le fichier du résultat est lié au service. Cela ne confirme pas que le fichier fait partie de la version déployée du service. Les mappages s'appliquent au niveau du répertoire, de sorte que les fichiers situés dans le même répertoire sont associés aux mêmes services. Pour les dépôts que Datadog identifie comme des forks, Datadog utilise uniquement les emplacements de code du Software Catalog.

<div class="alert alert-danger">
L'utilisation de définitions de service incluant des emplacements de code dans le Software Catalog est le seul moyen de contrôler explicitement la manière dont les résultats sont mappés aux services. Les emplacements de code ajoutent des mappages ; ils ne suppriment pas les mappages provenant des autres sources. Les autres sources ne sont pas configurables par l'utilisateur et dépendent des données d'autres produits Datadog, tels que l'APM et Source Code Integration.
</div>

### Mappage à l'aide du Software Catalog (recommandé) {#mapping-using-the-software-catalog-recommended}

Les services du Software Catalog identifient le contenu de leur base de code à l'aide du champ `codeLocations`. Ce champ est disponible dans le **Software Catalog [version de schéma `v3`][101]** et permet à un service de spécifier :

* une URL de dépôt

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
```

* un ou plusieurs chemins de code à l'intérieur de ce dépôt

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
```

Si vous souhaitez que tous les fichiers d'un dépôt soient associés à un service, vous pouvez utiliser le glob `**` comme suit :

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

Le schéma de ce champ est décrit dans le [modèle d'entité du Software Catalog][102].

Datadog parcourt toutes les définitions du Software Catalog et vérifie si le chemin de fichier du résultat correspond. Pour qu'un résultat soit mappé à un service via `codeLocations`, il doit contenir un chemin de fichier. 

Certains résultats peuvent ne pas contenir de chemin de fichier. Dans ces cas, Datadog ne peut pas évaluer `codeLocations` pour ce résultat, et ce mécanisme est ignoré.

<div class="alert alert-danger">
Les services définis avec un schéma v2.x du Software Catalog ne prennent pas en charge codeLocations. Les définitions existantes peuvent être mises à niveau vers le schéma v3 dans le Software Catalog. Une fois la migration terminée, les modifications peuvent prendre jusqu'à 24 heures pour s'appliquer aux résultats. Si vous ne parvenez pas à effectuer la mise à niveau vers la v3, Datadog mappe les résultats avec les autres sources décrites dans cette section. Celles-ci reposent sur des heuristiques moins précises ; la précision peut donc varier en fonction du produit Code Security et de votre utilisation d'autres fonctionnalités Datadog.
</div>

#### Exemple (schéma v3) {#example-v3-schema}

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

#### Résultat SAST {#sast-finding}

Si une vulnérabilité apparaissait dans `github.com/org/myrepo` à `/src/billing/models/payment.py`, Datadog ajouterait `billing-service` comme service propriétaire en utilisant `codeLocations` pour `billing-service`. Si votre service définit un `owner` (voir ci-dessus), alors Datadog lie également cette équipe au résultat. Dans ce cas, le résultat serait lié au `billing-team`.

#### Résultat SCA {#sca-finding}

Si une bibliothèque était déclarée dans `github.com/org/myrepo` à `/go.mod`, Datadog ne la ferait pas correspondre à `billing-service` par les emplacements de code.

En revanche, si elle était déclarée dans `github.com/org/billing-service` à `/go.mod`, Datadog la ferait correspondre à `billing-service` grâce au motif glob générique `“**”`. Par conséquent, Datadog lierait le résultat au `billing-team`.

<div class="alert alert-info">
Datadog associe un résultat à chaque service dont les emplacements de code correspondent au chemin du fichier associé au résultat.
</div>

### Inférence de service à partir des chemins de fichiers ou des noms de dépôts {#service-inference-from-file-paths-or-repository-names}

Lorsqu'aucune des autres sources de mappage ne renvoie de service, Datadog inspecte les modèles de nommage dans le dépôt et les chemins de fichiers.

Datadog évalue si :

  - Le chemin de fichier contient des identifiants correspondant à un service connu.
  - Le nom du dépôt correspond à un nom de service.

Lorsqu'il utilise le chemin du fichier associé au résultat, Datadog effectue une recherche inversée sur chaque segment du chemin jusqu'à ce qu'il trouve un service correspondant ou ait épuisé toutes les possibilités. 

Par exemple, si un résultat apparaît dans `github.com/org/checkout-service` à `/foo/bar/baz/main.go`, Datadog prend le dernier segment du chemin, `main`, et vérifie si un service du Software Catalog porte ce nom. S'il y a une correspondance, le résultat est attribué à ce service. Sinon, le processus se poursuit avec `baz`, puis `bar`, et ainsi de suite.

Lorsque toutes les possibilités ont été examinées, Datadog vérifie si le nom du dépôt, `checkout-service`, correspond au nom d'un service du Software Catalog. Si aucune correspondance n'est trouvée, Datadog ne parvient pas à lier votre résultat à l'aide du Software Catalog.

Ce mécanisme permet aux résultats d'être attribués à un service lorsqu'aucune autre source de mappage ne s'applique.

### Lier les résultats aux équipes via Code Owners {#link-findings-to-teams-through-code-owners}

Si Datadog lie votre résultat à un service, l'équipe responsable de ce service (si elle est définie) est automatiquement associée à ce résultat. 

Que Datadog parvienne ou non à lier un résultat à un service (et à une équipe Datadog), il utilise les informations `CODEOWNERS` du dépôt associé à ce résultat pour lier les équipes Datadog et GitHub à vos résultats.

<div class="alert alert-info">
Vous devez mapper avec précision vos équipes de fournisseur Git à vos <a href="https://docs.datadoghq.com/account_management/teams/">Datadog Teams</a> pour que l'attribution d'équipe fonctionne correctement.
</div>

