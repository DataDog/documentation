---
description: Tutoriel étape par étape pour activer le traçage distribué d'une application
  Python exécutée sur le même host que le Datadog Agent.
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
title: Tutoriel - Activation du traçage pour une application Python sur le même host
  que le Datadog Agent
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage sur un exemple d'application Python installée sur un host. Dans ce scénario, vous installez un Datadog Agent sur le même host que l'application.

{{< img src="tracing/guide/tutorials/tutorial-python-host-overview.png" alt="Diagramme illustrant le scénario d'installation pour ce tutoriel" style="width:100%;" >}}

Pour d'autres scénarios, notamment les applications dans des conteneurs, l'Agent dans un conteneur et les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Python][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Python.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Python répondant aux [exigences du SDK][4]

## Installer l'Agent {#install-the-agent}

Si vous n'avez pas installé de Datadog Agent sur votre machine, accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] et sélectionnez votre système d'exploitation. Par exemple, sur la plupart des plateformes Linux, vous pouvez installer l'Agent en exécutant le script suivant, en remplaçant `<YOUR_API_KEY>` par votre [clé d'API Datadog][3] :

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

Pour envoyer des données vers un site Datadog autre que `datadoghq.com`, remplacez la variable d'environnement `DD_SITE` par [votre site Datadog][6].

Si un Datadog Agent est déjà installé sur le host, assurez-vous qu'il s'agit au moins de la version 7.28. La version minimale du Datadog Agent requise pour utiliser `ddtrace` afin de tracer des applications Python est documentée dans la [documentation destinée aux développeurs du SDK][7].

Vérifiez que l'Agent est en cours d'exécution et qu'il envoie des données à Datadog en accédant à [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], en utilisant éventuellement `Datadog` Source comme facette de filtrage, et en recherchant un événement confirmant l'installation de l'Agent sur le host :

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer affichant un message de Datadog indiquant que l'Agent a été installé sur un host." style="width:70%;" >}}

<div class="alert alert-info">Si après quelques minutes vous ne voyez pas votre host dans Datadog (sous <strong>Infrastructure > Hostmap</strong>), assurez-vous d'avoir utilisé la clé d'API correcte pour votre organisation, disponible sous <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>


## Installer et exécuter une application Python d'exemple {#install-and-run-a-sample-python-application}

Ensuite, installez une application d'exemple à tracer. L'exemple de code pour ce tutoriel est disponible sur [github.com/Datadog/apm-tutorial-python][9]. Clonez le dépôt git en exécutant :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Préparez et configurez l'exemple, puis installez ses dépendances Python avec Poetry ou pip. Exécutez l'une des commandes suivantes :

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry install
```

{{% /tab %}}
{{% tab "pip" %}}

```shell
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

{{% /tab %}}
{{< /tabs >}}

Démarrez l'application en exécutant :

{{% tabs %}}
{{% tab "Poetry" %}}

```shell
poetry run python -m notes_app.app
```

{{% /tab %}}

{{% tab "pip" %}}

```shell
python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

L'application d'exemple `notes_app` est une API REST basique qui stocke des données dans une base de données en mémoire. Ouvrez un autre terminal et utilisez `curl` pour envoyer quelques requêtes API :

`curl -X GET 'localhost:8080/notes'`
: Renvoie `{}` car il n'y a encore rien dans la base de données

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Ajoute une note avec la description `hello` et une valeur d'ID de `1`. Renvoie `( 1, hello)`.

`curl -X GET 'localhost:8080/notes?id=1'`
: Renvoie la note avec une valeur `id` de `1`: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Ajoute une note avec la description `otherNote` et une valeur d'ID de `2`. Renvoie `( 2, otherNote)`

`curl -X GET 'localhost:8080/notes'`
: Renvoie le contenu de la base de données: `{ "1": "hello", "2": "otherNote" }`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: Met à jour la valeur de description de la première note à `UpdatedNote`.

`curl -X DELETE 'localhost:8080/notes?id=1'`
: Supprime la première note de la base de données.

Exécutez d'autres appels API pour voir l'application en action. Lorsque vous avez terminé, tapez Ctrl+C pour arrêter l'application.

## Installer le traçage Datadog {#install-datadog-tracing}

Ensuite, installez le SDK en utilisant Poetry ou pip (version minimale 18). Depuis votre répertoire `apm-tutorial-python`, exécutez :

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry add ddtrace
poetry install

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
pip install ddtrace
```

{{% /tab %}}
{{< /tabs >}}

## Lancer l'application Python avec une instrumentation automatique {#launch-the-python-application-with-automatic-instrumentation}

Pour commencer à générer et à collecter des traces, redémarrez l'application d'exemple d'une manière légèrement différente de la fois précédente. Exécutez :

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 poetry run ddtrace-run python -m notes_app.app

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 ddtrace-run python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

Cette commande définit les variables d'environnement `DD_SERVICE`, `DD_VERSION` et `DD_ENV` pour activer [Unified Service Tagging][10], permettant la corrélation des données dans Datadog.

Utilisez `curl` pour envoyer à nouveau des requêtes à l'application :

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `( 1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=newNote'`
: `( 2, newNote)`

`curl -X GET 'localhost:8080/notes'`
: `{ "1": "hello", "2": "newNote" }`

Patientez quelques instants et consultez votre interface utilisateur Datadog. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]). La liste Traces affiche quelque chose comme ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-host-traces.png" alt="La vue Traces affiche les données de trace provenant du host." style="width:100%;" >}}

Si vous ne voyez pas de traces, effacez tout filtre dans le champ Traces Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` et vous verrez un graphique en flammes indiquant la durée de chaque span et les autres spans survenus avant la fin de celui-ci. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à l'exécution du span. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Le graphique en flammes d'une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-host-post-flame.png" alt="Un graphique en flammes pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-python-host-get-flame.png" alt="Un graphique en flammes pour une trace GET." style="width:100%;" >}}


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

    Désormais, le traceur étiquette automatiquement la ressource avec le nom de la fonction qu'il enveloppe, en l'occurrence `long_running_process`.

4. Renvoyez quelques requêtes HTTP, en particulier des requêtes `GET`.
5. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flammes comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-python-host-custom-flame.png" alt="Un graphique en flammes pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `get_notes` dispose d'un traçage personnalisé.

Pour plus d'informations, lisez [Custom Instrumentation][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Le traçage d'une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple inclut une seconde application appelée `calendar_app` qui renvoie une date aléatoire à chaque invocation. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application de calendrier pour obtenir une date à ajouter à la note.

1. Démarrez l'application de calendrier en exécutant :

   {{< tabs >}}
   {{% tab "Poetry" %}}

   ```shell
   DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
   poetry run ddtrace-run python -m calendar_app.app

   ```

   {{% /tab %}}
   {{% tab "pip" %}}

   ```shell
   DD_SERVICE=calendar DD_ENV=dev DD_VERSION=0.1.0 \
   ddtrace-run python -m calendar_app.app
   ```
   
   {{% /tab %}}
   {{< /tabs >}}

2. Envoyez une requête POST avec le paramètre `add_date` :

   `curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
   : `(2, hello_again with date 2022-11-06)`


3. Dans Trace Explorer, cliquez sur cette dernière trace pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-python-host-distributed.png" alt="Un graphique en flammes pour une trace distribuée." style="width:100%;" >}}

## Ajouter davantage d'instrumentation personnalisée {#add-more-custom-instrumentation}

Vous pouvez ajouter une instrumentation personnalisée en utilisant du code. Supposons que vous souhaitiez instrumenter davantage le service de calendrier pour mieux voir la trace :

1. Ouvrez `notes_app/notes_logic.py`.
2. Ajoutez l'importation suivante :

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

4. Envoyez davantage de requêtes HTTP, spécifiquement des requêtes `POST`, avec l'argument `add_date`.
5. Dans Trace Explorer, cliquez sur l'une de ces nouvelles traces `POST` pour voir une trace personnalisée à travers plusieurs services :
   {{< img src="tracing/guide/tutorials/tutorial-python-host-cust-dist.png" alt="Un graphique en flammes pour une trace distribuée avec une instrumentation personnalisée." style="width:100%;" >}}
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
[10]: /fr/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/python/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode