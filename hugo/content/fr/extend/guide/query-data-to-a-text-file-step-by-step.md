---
aliases:
- /fr/developers/faq/query-data-to-a-text-file-step-by-step
- /fr/developers/guide/query-data-to-a-text-file-step-by-step/
title: Effectuer une requête sur les données et les enregistrer dans un fichier texte,
  étape par étape
---
Cet article explique comment configurer un environnement pour tirer le meilleur parti de la Datadog API et indique comment extraire ou envoyer des événements, des métriques et des moniteurs depuis [l'API publique de Datadog][1] vers un fichier local.

Prérequis : Python et `pip` installés sur votre machine locale. Les utilisateurs de Windows peuvent consulter [Installer Python 2 sur Windows][2].

1. Ouvrez un terminal.
2. Vérifiez le répertoire : `pwd` sur macOS, `dir` sur Windows.
3. Créez un nouveau dossier : `mkdir <NAME_OF_THE_FOLDER>`.
4. Entrez dans le dossier : `cd <NAME_OF_THE_FOLDER>`.
5. Téléchargez le script [api_query_data.py][3] dans le dossier créé à l'étape 3 et modifiez-le :
   1. Remplacez `<YOUR_DD_API_KEY>` et `<YOUR_DD_APP_KEY>` par vos [clés de la Datadog API et de l'application][4].
   1. Remplacez `system.cpu.idle` par une métrique que vous souhaitez récupérer. Une liste de vos métriques est affichée dans le [Datadog Metrics Catalog][5].
   1. Si vous le souhaitez, remplacez `*` par un host pour filtrer les données. Une liste de vos hosts est affichée dans la [Datadog Infrastructure List][6].
   1. Si vous le souhaitez, modifiez la période de collecte des données. Le paramètre actuel est de 3 600 secondes (une heure). **Remarque** : si vous exécutez le script trop souvent, vous risquez d'atteindre les [limites de la Datadog API][7].
   1. Enregistrez votre fichier et confirmez son emplacement.

Une fois ce qui précède terminé :

1. Il est recommandé de créer un environnement virtuel dans lequel installer les paquets Python. Un gestionnaire d'environnement virtuel est [virtualenv][8].
2. Créez un nouvel environnement virtuel dans le répertoire que vous avez créé précédemment en exécutant `virtualenv venv`.
3. Activez l'environnement en exécutant `source venv/bin/activate` (Mac/Linux) ou `> \path\to\env\Scripts\activate` (Windows).
4. Exécutez `pip install datadog` pour installer le [paquet de la Datadog API][9]. Cela permet au fichier Python d'interagir avec la Datadog API.
5. Dans le terminal, exécutez le script : `python api_query_data.py`.

En cas de succès, vos données s'affichent dans le terminal et un fichier est créé dans votre dossier sous le nom `out.txt`.

Consultez d'autres exemples dans la [documentation de Datadog API][1].

[1]: /fr/api/
[2]: http://docs.python-guide.org/en/latest/starting/install/win
[3]: /fr/resources/python/api_query_data.py
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://app.datadoghq.com/metric/catalog
[6]: https://app.datadoghq.com/infrastructure
[7]: /fr/api/latest/rate-limits/
[8]: https://virtualenv.pypa.io/en/stable
[9]: https://pypi.org/project/datadog