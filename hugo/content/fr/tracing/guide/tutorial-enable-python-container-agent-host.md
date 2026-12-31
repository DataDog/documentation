---
description: Tutoriel étape par étape pour activer le traçage distribué d'une application
  Python conteneurisée avec le Datadog Agent sur un host.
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
title: Tutoriel - Activation du traçage pour une application Python dans un conteneur
  et un Agent sur un host
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage sur un exemple d'application Python installée dans un conteneur. Dans ce scénario, le Datadog Agent est installé sur un host.

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-host-overview.png" alt="Schéma illustrant le scénario d'installation pour ce tutoriel" style="width:100%;" >}}

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application et l'Agent dans des conteneurs, et les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Python][2] pour obtenir une documentation complète sur la configuration du traçage pour Python.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Python répondant aux [exigences du SDK][4]

## Installer l'Agent {#install-the-agent}

Si vous n'avez pas installé le Datadog Agent sur votre machine, accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] et sélectionnez votre système d'exploitation. Par exemple, sur la plupart des plateformes Linux, vous pouvez installer l'Agent en exécutant le script suivant, en remplaçant `<YOUR_API_KEY>` par votre [clé d'API Datadog][3] :

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

Pour envoyer des données vers un site Datadog autre que `datadoghq.com`, remplacez la variable d'environnement `DD_SITE` par [votre site Datadog][6].

Assurez-vous que votre Agent est configuré pour recevoir les données de trace provenant des conteneurs. Ouvrez son [fichier de configuration][15] et assurez-vous que `apm_config:` est décommenté, et que `apm_non_local_traffic` est décommenté et défini sur `true`.


Si vous avez déjà un Agent installé sur le host, assurez-vous qu'il s'agit au moins de la version 7.28. La version minimale du Datadog Agent requise pour utiliser `ddtrace` afin de tracer des applications Python est documentée dans la [documentation développeur du SDK][7].


## Installation de l'exemple d'application Python dockerisée {#install-the-sample-dockerized-python-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/Datadog/apm-tutorial-python][9]. Pour commencer, clonez le dépôt :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Le dépôt contient une application Python multi-services préconfigurée pour être exécutée dans des conteneurs Docker. L'exemple d'application est une application de notes basique avec une API REST pour ajouter et modifier des données.

### Démarrage et test de l'exemple d'application {#starting-and-exercising-the-sample-application}

1. Construisez le conteneur de l'application en exécutant :

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. Démarrez le conteneur :

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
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

   Vous pouvez également vérifier qu'elle est en cours d'exécution en affichant les conteneurs avec la commande `docker ps`.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données Postgres s'exécutant dans un autre conteneur. Envoyez-lui quelques commandes :

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{"1", "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### Arrêt de l'application {#stop-the-application}

Une fois que vous avez vu l'application s'exécuter, arrêtez-la afin de pouvoir activer le traçage sur celle-ci.

1. Arrêtez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. Supprimez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## Activation du traçage {#enable-tracing}

Maintenant que vous disposez d'une application Python fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Python à votre projet. Ouvrez le fichier `apm-tutorial-python/requirements.txt` et ajoutez `ddtrace` à la liste s'il n'y figure pas déjà :

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. Dans le Dockerfile de l'application de notes, `docker/host-and-containers/exercise/Dockerfile.notes`, modifiez la ligne CMD qui démarre l'application pour utiliser le package `ddtrace` :

   ```
   # Run the application with Datadog
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   Cela instrumente automatiquement l'application avec les services Datadog.

3. Appliquez des [Universal Service Tags][10], qui identifient les services tracés à travers différentes versions et environnements de déploiement, afin qu'ils puissent être corrélés dans Datadog et que vous puissiez les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Ajoutez les variables d'environnement suivantes dans le Dockerfile :

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Ajoutez des labels Docker correspondant aux Universal Service Tags. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

Pour vérifier que vous avez correctement configuré les éléments, comparez votre fichier Dockerfile avec celui fourni dans le fichier de solution du dépôt d'exemple, `docker/host-and-containers/solution/Dockerfile.notes`.

## Configuration du conteneur pour envoyer des traces à l'Agent {#configure-the-container-to-send-traces-to-the-agent}

1. Ouvrez le fichier compose pour les conteneurs, `docker/host-and-containers/exercise/docker-compose.yaml`.

2. Dans la section du conteneur `notes_app`, ajoutez la variable d'environnement `DD_AGENT_HOST` et spécifiez le nom de host du conteneur de l'Agent :
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```

3. **Sous Linux** : Ajoutez également un `extra_host` au fichier compose pour permettre la communication sur le réseau interne de Docker. La section `notes-app` de votre fichier compose devrait ressembler à ceci :

   ```yaml
     notes_app:
       container_name: notes
       restart: always
       build:
          context: ../../..
          dockerfile: docker/host-and-containers/exercise/Dockerfile.notes
       ports:
          - "8080:8080"
       depends_on:
          - db
       extra_hosts:                             # Linux only configuration
         - "host.docker.internal:host-gateway"  # Linux only configuration
      environment:
         - DB_HOST=test_postgres                 # the Postgres container
         - CALENDAR_HOST=calendar                # the calendar container
         - DD_AGENT_HOST=host.docker.internal    # the Agent running on the local machine using docker network
   ```


Pour vérifier que vous avez correctement configuré les éléments, comparez votre fichier `docker-compose.yaml` avec celui fourni dans le fichier de solution du dépôt d'exemple, `docker/host-and-containers/solution/docker-compose.yaml`.

## Démarrage de l'Agent {#start-the-agent}

Démarrez le service de l'Agent sur le host. La commande [dépend du système d'exploitation][14], par exemple :

macOS
: `launchctl start com.datadoghq.agent`

Linux
: `sudo service datadog-agent start`

Vérifiez que l'Agent est en cours d'exécution et envoie des données à Datadog en accédant à [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], en filtrant éventuellement par la facette Source `Datadog`, et en recherchant un événement qui confirme l'installation de l'Agent sur le host :

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer affichant un message de Datadog indiquant que l'Agent a été installé sur un host." style="width:70%;" >}}

<div class="alert alert-info">Si après quelques minutes vous ne voyez pas votre host dans Datadog (sous {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}}), assurez-vous d'avoir utilisé la clé d'API correcte pour votre organisation, disponible sur <a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a>.</div>


## Lancement des conteneurs pour observer le traçage automatique {#launch-the-containers-to-see-automatic-tracing}

Maintenant que le SDK est installé et que l'Agent est en cours d'exécution, redémarrez votre application pour commencer à recevoir des traces. Exécutez les commandes suivantes :

```
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
```

Avec l'application en cours d'exécution, envoyez-lui quelques requêtes curl :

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

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flamme indiquant la durée de chaque span et les autres spans survenus avant sa fin. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à son exécution. Une barre située plus bas dans le graphique représente un span qui se termine pendant la durée de vie du span représenté par une barre située plus haut.

Le graphique en flamme pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="Un graphique en flamme pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="Un graphique en flamme pour une trace GET." style="width:100%;" >}}


## Ajouter une instrumentation personnalisée à l'application Python {#add-custom-instrumentation-to-the-python-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API DD Trace pour Python de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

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

    Désormais, le traceur attribue automatiquement à la ressource le nom de la fonction qu'il enveloppe, dans ce cas, `long_running_process`.

4. Reconstruisez les conteneurs en exécutant :
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}
4. Renvoyez quelques requêtes HTTP, en particulier des requêtes `GET`.
5. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flamme comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="Un graphique en flamme pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `get_notes` dispose d'un traçage personnalisé.

Pour plus d'informations, lisez [Custom Instrumentation][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Tracer une seule application est un bon point de départ, mais l'intérêt du traçage est de voir le flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet exemple inclut une seconde application appelée `calendar_app` qui renvoie une date aléatoire à chaque invocation. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application calendrier pour obtenir une date à ajouter à la note.

1. Configurez l'application calendrier pour le traçage en ajoutant `dd_trace` à la commande de démarrage dans le Dockerfile, comme vous l'avez fait précédemment pour l'application notes. Ouvrez `docker/host-and-containers/exercise/Dockerfile.calendar` et mettez à jour la ligne CMD comme suit :
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"]
   ```

3. Appliquez les balises de service universelles, tout comme nous l'avons fait pour l'application de notes. Ajoutez les variables d'environnement suivantes dans le fichier `Dockerfile.calendar` :

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Encore une fois, ajoutez des étiquettes Docker qui correspondent aux balises de service universelles, vous permettant également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. Comme vous l'avez fait précédemment pour l'application de notes, ajoutez le nom de host du conteneur de l'Agent, `DD_AGENT_HOST`, au conteneur de l'application de calendrier afin qu'il envoie les traces au bon emplacement. Ouvrez `docker/host-and-containers/exercise/docker-compose.yaml` et ajoutez les lignes suivantes à la section `calendar_app` :

   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   Si vous utilisez Linux, ajoutez également `extra_host` :

   ```yaml
       extra_hosts:
         - "host.docker.internal:host-gateway"
   ```


   Pour vérifier que vous avez correctement configuré les choses, comparez votre configuration avec les fichiers Dockerfile et `docker-config.yaml` fournis dans le répertoire `docker/host-and-containers/solution` du dépôt d'exemple.

5. Créez l'application multiservice en redémarrant les conteneurs. Tout d'abord, arrêtez tous les conteneurs en cours d'exécution :
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
   ```

   Ensuite, exécutez les commandes suivantes pour les démarrer :
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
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
                    note_date = requests.get(f"https://{CALENDAR_HOST}/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        return self.db.create_note(note){{< /code-block >}}

4. Reconstruisez les conteneurs :
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
   ```

5. Envoyez quelques requêtes HTTP supplémentaires, plus précisément des requêtes `POST`, avec l'argument `add_date`.
6. Dans Trace Explorer, cliquez sur l'une de ces nouvelles traces `POST` pour voir une trace personnalisée à travers plusieurs services :
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="Un graphique en flamme pour une trace distribuée avec une instrumentation personnalisée." style="width:100%;" >}}
   Notez le nouveau span intitulé `notes_helper.another_process`.

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage dans le paquet Python `ddtrace`. Lisez [Activer le mode débogage][13] pour en savoir plus.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/python/
[3]: /fr/account_management/api-app-keys/
[4]: /fr/tracing/trace_collection/compatibility/python/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /fr/getting_started/site/
[7]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /fr/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/python/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /fr/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /fr/agent/configuration/agent-configuration-files/?tab=agentv6v7