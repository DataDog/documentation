---
aliases:
- /fr/tracing/python/
- /fr/tracing/languages/python/
- /fr/agent/apm/python/
- /fr/tracing/setup/python
- /fr/tracing/setup_overview/python
- /fr/tracing/setup_overview/setup/python
- /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/python
code_lang: python
code_lang_weight: 10
further_reading:
- link: https://github.com/DataDog/dd-trace-py
  tag: Code source
  text: Code source
- link: https://ddtrace.readthedocs.io/en/stable/
  tag: Site externe
  text: Documentation de l'API
- link: tracing/glossary/
  tag: Documentation
  text: Explorer vos services, ressources et traces
- link: tracing/
  tag: Documentation
  text: Utilisation avancée
- link: https://learn.datadoghq.com/courses/configure-manage-apm-sdk
  tag: Centre d'apprentissage
  text: Configurez et gérez le SDK APM pour vos applications
title: Tracer des applications Python
type: multi-code-lang
---
## Exigences de compatibilité {#compatibility-requirements}
Pour obtenir la liste complète des frameworks et versions Python pris en charge par Datadog (y compris les anciennes versions et les versions de maintenance), consultez la page relative aux [exigences de compatibilité][1].

## Mise en route {#getting-started}

<div class="alert alert-tip">Datadog recommande <a href="/tracing/trace_collection/single-step-apm/">l'instrumentation en une seule étape</a> (SSI), qui installe le SDK Python et gère sa version à partir de la configuration de votre Datadog Agent, sans modifier le code de votre application. Utilisez la configuration manuelle sur cette page si <a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI ne prend pas en charge votre environnement</a> ou si vous devez gérer le SDK dans le code de votre application.</div>

Avant de commencer, vérifiez que vous avez bien [installé et configuré l'Agent][13].

### Instrumentez votre application {#instrument-your-application}

Une fois que vous avez installé et configuré votre Datadog Agent, l'étape suivante consiste à ajouter le SDK directement dans l'application pour l'instrumenter. En savoir plus sur les [informations de compatibilité][1].

Pour commencer à tracer des applications écrites en Python, installez le SDK Datadog, `ddtrace`, à l'aide de pip :

```python
pip install ddtrace
```

**Remarque :** Cette commande nécessite la version `18.0.0` ou supérieure de pip. Pour Ubuntu, Debian ou un autre gestionnaire de paquets, mettez à jour votre version de pip avec la commande suivante :

```python
pip install --upgrade pip
```

Ensuite, pour instrumenter votre application Python, utilisez la commande `ddtrace-run` incluse. Pour l'utiliser, faites précéder votre commande de point d'entrée Python par `ddtrace-run`.

Par exemple, si votre application est démarrée avec `python app.py`, alors :

```shell
ddtrace-run python app.py
```

Une fois la configuration terminée et le SDK exécuté avec votre application, vous pouvez exécuter `ddtrace-run --info` pour vérifier que les configurations fonctionnent comme prévu. Notez que la sortie de cette commande ne reflète pas les modifications de configuration effectuées pendant l'exécution dans le code.

## Configuration {#configuration}

Le SDK peut être configuré via des variables d'environnement. Il s'agit de l'approche recommandée pour définir le host de l'Agent, le port et d'autres paramètres.

Pour obtenir une liste complète des options de configuration, y compris Unified Service Tagging, consultez la documentation sur la [configuration de la bibliothèque][3].

## Mise à niveau vers dd-trace-py v4 {#upgrading-to-dd-trace-py-v4}

La version 4.0.0 abandonne la prise en charge de Python 3.8, supprime les API obsolètes et modifie les comportements par défaut pour des frameworks comme Django.

Pour un guide de migration complet, consultez [Migrer vers dd-trace-py v4][20].

## Mise à niveau vers dd-trace-py v3 {#upgrading-to-dd-trace-py-v3}

La version 3.0.0 abandonne la prise en charge de Python 3.7, supprime les API obsolètes et harmonise les noms des paramètres de configuration.

Pour un guide de migration complet, consultez [Migrer vers dd-trace-py v3][21].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/compatibility_requirements/python
[2]: https://app.datadoghq.com/apm/service-setup
[3]: /fr/tracing/trace_collection/library_config/python/
[4]: https://ddtrace.readthedocs.io/en/stable/upgrading.html#upgrade-0-x
[5]: https://ddtrace.readthedocs.io/en/v1.0.0/release_notes.html
[11]: /fr/tracing/trace_collection/library_injection_local/
[13]: /fr/tracing/trace_collection/automatic_instrumentation/?tab=datadoglibraries#install-and-configure-the-agent
[14]: /fr/tracing/trace_collection/compatibility/python/#releases
[15]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=python
[16]: https://ddtrace.readthedocs.io/en/stable/configuration.html?highlight=dd_trace_methods#DD_TRACE_METHODS
[17]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=python#in-tracing-libraries-user-defined-rules
[18]: https://github.com/DataDog/dd-trace-py
[19]: https://github.com/DataDog/dd-trace-py/releases
[20]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v4
[21]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v3