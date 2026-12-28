---
description: Tutoriel étape par étape pour activer le traçage distribué d'une application
  Python et du Datadog Agent s'exécutant dans des conteneurs séparés.
further_reading:
- link: /tracing/trace_collection/library_config/python/
  tag: Documentation
  text: Options de configuration supplémentaires du SDK
- link: /tracing/trace_collection/dd_libraries/python/
  tag: Documentation
  text: Instructions détaillées de configuration du SDK
- link: /tracing/trace_collection/compatibility/python/
  tag: Documentation
  text: Frameworks Python pris en charge pour l'instrumentation automatique
- link: /tracing/trace_collection/custom_instrumentation/python/
  tag: Documentation
  text: Configuration manuelle des traces et des spans
- link: https://github.com/DataDog/dd-trace-py
  tag: Code source
  text: Dépôt de code open source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage d'une application Python et du Datadog Agent
  dans des conteneurs
---
## Présentation {#overview}

Ce tutoriel vous explique étape par étape comment activer le traçage d'une application Python d'exemple installée dans un conteneur. Dans ce scénario, le Datadog Agent est également installé dans un conteneur.

{{< img src="tracing/guide/tutorials/tutorial-python-containers-overview.png" alt="Diagramme illustrant le scénario d'installation pour ce tutoriel" style="width:100%;" >}}

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application dans un conteneur et l'Agent sur un host, ainsi que pour les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Python][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Python.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Python répondant aux [exigences du SDK][4]

## Installez l'exemple d'application Python conteneurisée avec Docker {#install-the-sample-dockerized-python-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/Datadog/apm-tutorial-python][9]. Pour commencer, clonez le dépôt :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Le dépôt contient une application Python multi-service préconfigurée pour être exécutée dans des conteneurs Docker. L'exemple d'application est une application de notes basique dotée d'une API REST pour ajouter et modifier des données.

### Démarrage et test de l'application d'exemple {#starting-and-exercising-the-sample-application}

1. Construisez le conteneur de l'application en exécutant :

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. Démarrez le conteneur :

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   L'application est prête à être utilisée lorsque vous voyez la sortie suivante dans le terminal : 

   ```
   notes          |  * Debug mode: on
   notes          | INFO:werkzeug:WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
   notes          |  * Running on all addresses (0.0.0.0)
   notes          |  * Running on http://127.0.0.1:8080
   notes          |  * Running on http://192.168.32.3:8080
   notes          | INFO:werkzeug:Press CTRL+C to quit
   notes          | INFO:werkzeug: * Restarting with stat
   notes          | WARNING:werkzeug: * Debugger is active!
   notes          | INFO:werkzeug: * Debugger PIN: 143-375-699
   ```

   Vous pouvez également vérifier qu'elle est en cours d'exécution en affichant les conteneurs actifs avec la commande `docker ps`.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données Postgres s'exécutant dans un autre conteneur. Envoyez-lui quelques commandes :

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{”1”, "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### Arrêter l'application {#stop-the-application}

Une fois que vous avez vu l'application fonctionner, arrêtez-la afin de pouvoir activer le traçage sur celle-ci.

1. Arrêtez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. Supprimez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous avez une application Python fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Python à votre projet. Ouvrez le fichier `apm-tutorial-python/requirements.txt` et ajoutez `ddtrace` à la liste s'il n'y est pas déjà :

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. Dans le Dockerfile de l'application de notes, `docker/containers/exercise/Dockerfile.notes`, modifiez la ligne CMD qui démarre l'application pour utiliser le package `ddtrace` :

   ```
   # Run the application with Datadog 
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   Cela instrumente automatiquement l'application avec les services Datadog.

3. Appliquez les [Universal Service Tags][10], qui identifient les services tracés dans les différentes versions et les différents environnements de déploiement afin de pouvoir les corréler dans Datadog et les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour l'Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Ajoutez les variables d'environnement suivantes dans le Dockerfile :

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Ajoutez des étiquettes Docker qui correspondent aux Universal Service Tags. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution. 

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

Pour vérifier que vous avez correctement configuré les choses, comparez votre fichier Dockerfile avec celui fourni dans le fichier de solution du dépôt d'exemple, `docker/containers/solution/Dockerfile.notes`.

## Ajouter le conteneur Agent {#add-the-agent-container}

Ajoutez le Datadog Agent dans la section services du fichier `docker/containers/exercise/docker-compose.yaml` :

1. Ajoutez la configuration de l'Agent et spécifiez votre propre [clé d'API Datadog][3] et votre [site][6] :
   ```yaml
     datadog:
       container_name: dd-agent
       image: "registry.datadoghq.com/agent:latest"
       environment:
          - DD_API_KEY=<DD_API_KEY>
          - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
          - DD_APM_ENABLED=true    # Enable APM
       volumes: 
          - /var/run/docker.sock:/var/run/docker.sock:ro 
          - /proc/:/host/proc/:ro
          - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
   ```

2. Ajoutez la variable d'environnement `DD_AGENT_HOST` et indiquez le nom de host du conteneur Agent dans la section de chaque conteneur contenant du code que vous souhaitez surveiller, en l'occurrence le conteneur `notes_app` :
   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

Pour vérifier que vous avez correctement configuré les éléments, comparez votre fichier `docker-compose.yaml` avec celui fourni dans le fichier de solution du dépôt exemple, `docker/containers/solution/docker-compose.yaml`.

## Lancer les conteneurs pour voir le traçage automatique {#launch-the-containers-to-see-automatic-tracing}

Maintenant que le SDK est installé, redémarrez votre application et commencez à recevoir des traces. Exécutez les commandes suivantes :

```
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
```

Vous pouvez vérifier que l'Agent fonctionne en observant la sortie continue dans le terminal ou en ouvrant [Events Explorer][8] dans Datadog et en visualisant l'événement de démarrage de l'Agent :

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Événement de démarrage de l'Agent affiché dans Events Explorer" style="width:100%;" >}}

Une fois l'application en cours d'exécution, envoyez-lui quelques requêtes curl :

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

Attendez quelques instants et accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pouvez voir une liste de traces correspondant à vos appels API :

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

Si vous ne voyez pas de traces après plusieurs minutes, effacez tout filtre dans le champ Traces Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flamme qui montre combien de temps chaque span a pris et quels autres spans se sont produits avant qu'un span ne soit terminé. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes). 

La largeur d'une barre indique le temps nécessaire à l'exécution du span correspondant. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure. 

Le graphique en flamme pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="Un graphique en flamme pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="Un graphique en flamme pour une trace GET." style="width:100%;" >}}


## Ajouter une instrumentation personnalisée à l'application Python {#add-custom-instrumentation-to-the-python-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Python DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

Les étapes suivantes vous guident dans l'ajout d'annotations au code pour tracer quelques méthodes d'exemple.

1. Ouvrez `notes_app/notes_helper.py`.
2. Ajoutez l'importation suivante :
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. À l'intérieur de la classe `NotesHelper`, ajoutez un wrapper de traceur appelé `notes_helper` pour mieux voir comment fonctionne la méthode `notes_helper.long_running_process` :
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    Désormais, le traceur attribue automatiquement à la ressource le nom de la fonction enveloppée, ici `long_running_process`.

4. Reconstruisez les conteneurs en exécutant :
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
{{< /code-block >}}
4. Renvoyez quelques requêtes HTTP, plus précisément des requêtes `GET`.
5. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et affichez un graphique en flamme comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="Un graphique en flamme pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}
   
   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `get_notes` dispose d'un traçage personnalisé.

Pour plus d'informations, lisez [Instrumentation personnalisée][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Tracer une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_. 

Le projet d'exemple inclut une seconde application appelée `calendar_app` qui renvoie une date aléatoire chaque fois qu'elle est invoquée. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application calendrier pour obtenir une date à ajouter à la note.

1. Configurez l'application calendrier pour le traçage en ajoutant `dd_trace` à la commande de démarrage dans le Dockerfile, comme vous l'avez fait précédemment pour l'application Notes. Ouvrez `docker/containers/exercise/Dockerfile.calendar` et mettez à jour la ligne CMD comme suit :
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"] 
   ```

3. Appliquez les balises de service universelles, tout comme nous l'avons fait pour l'application Notes. Ajoutez les variables d'environnement suivantes dans le fichier `Dockerfile.calendar` :

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Ajoutez à nouveau des étiquettes Docker qui correspondent aux balises de service universelles, ce qui vous permettra également d'obtenir des métriques Docker une fois votre application en cours d'exécution. 

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. Ajoutez le nom de host du conteneur de l'Agent, `DD_AGENT_HOST`, au conteneur de l'application calendrier pour envoyer les traces au bon emplacement. Ouvrez `docker/containers/exercise/docker-compose.yaml` et ajoutez les lignes suivantes à la section `calendar_app` :

   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

   Pour vérifier que vous avez correctement configuré les choses, comparez votre configuration avec le Dockerfile et les fichiers `docker-config.yaml` fournis dans le répertoire `docker/containers/solution` du dépôt d'exemple.

5. Construisez l'application multi-services en redémarrant les conteneurs. Tout d'abord, arrêtez tous les conteneurs en cours d'exécution :
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml down
   ```

   Ensuite, exécutez les commandes suivantes pour les démarrer :
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

6. Envoyez une requête POST avec le paramètre `add_date` :

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. Dans Trace Explorer, cliquez sur cette dernière trace pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="Un graphique en flamme pour une trace distribuée." style="width:100%;" >}}

## Ajouter davantage d'instrumentation personnalisée {#add-more-custom-instrumentation}

Vous pouvez ajouter une instrumentation personnalisée en utilisant du code. Supposons que vous souhaitiez instrumenter davantage le service de calendrier pour mieux voir la trace :

1. Ouvrez `notes_app/notes_logic.py`. 
2. Ajoutez l'importation suivante

   ```python
   from ddtrace import tracer
   ```
3. À l'intérieur du bloc `try`, vers la ligne 28, ajoutez l'instruction `with` suivante :

   ```python
   with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
   ```
   Ce qui donne ceci :
   {{< code-block lang="python" >}}
def create_note(self, desc, add_date=None):
        if (add_date):
            if (add_date.lower() == "y"):
                try:
                    with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
                        self.nh.another_process()
                    note_date = requests.get(f"http://localhost:9090/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        note.id = self.db.create_note(note){{< /code-block >}}

4. Reconstruisez les conteneurs :
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

5. Envoyez d'autres requêtes HTTP, plus précisément des requêtes `POST`, avec l'argument `add_date`.
6. Dans Trace Explorer, cliquez sur l'une de ces nouvelles traces `POST` pour voir une trace personnalisée à travers plusieurs services :
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="Un graphique en flamme pour une trace distribuée avec une instrumentation personnalisée." style="width:100%;" >}}
   Notez le nouveau span intitulé `notes_helper.another_process`.

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage dans le package Python `ddtrace`. Lisez [Activer le mode débogage][13] pour en savoir plus.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/python/
[3]: /fr/account_management/api-app-keys/
[4]: /fr/tracing/trace_collection/compatibility/python/
[6]: /fr/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /fr/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/python/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode