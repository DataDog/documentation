---
further_reading:
- link: logs/log_configuration/attributes_naming_convention
  tag: Documentation
  text: En savoir plus sur les attributs standard de Log Management
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: Documentation
  text: Données collectées pour RUM Browser
- link: /tracing/trace_explorer/query_syntax/
  tag: Documentation
  text: Apprendre à explorer vos traces
title: Sémantique des tags de span
---
## Présentation {#overview}

Les [Datadog SDKs][1] prennent en charge l'instrumentation de diverses bibliothèques sans configuration supplémentaire.
Ces instrumentations génèrent des spans pour représenter des unités de travail logiques dans les systèmes distribués.
Chaque span se compose de [tags de span][2] pour fournir des informations supplémentaires sur l'unité de travail en cours dans le système. Les conventions de nommage décrivent le nom et le contenu qui peuvent être utilisés dans les événements de span.

<div class="alert alert-info">Pour trouver une liste complète de tous les tags de span, attributs réservés et conventions de nommage, consultez <a href="/standard-attributes/?product=apm">Default Standard Attributes.</a></div>

## Conventions de nommage des tags de span {#span-tag-naming-conventions}

Il existe une variété de tags de span pour décrire le travail effectué dans le système. Par exemple, il existe des tags de span pour décrire les domaines suivants :

- **Réservés** : Attributs toujours présents sur tous les spans.
- **Cœur** : Instrumentation utilisée et type d'opération.
- **Communications réseau** : Unités de travail correspondant aux communications réseau.
- **Requêtes HTTP** : Spans de client et de serveur HTTP.
- **Base de données** : Spans de base de données.
- **File d'attente de messages** : Spans de système de messagerie.
- **Appels de procédure à distance** : Spans correspondant aux appels de procédure à distance tels que RMI ou gRPC.
- **Erreurs** : Erreurs associées aux spans.

Pour plus d'informations, consultez [Default Standard Attributes][6].

## Tags de span et attributs de span {#span-tags-and-span-attributes}

Les tags de span et les attributs de span sont des concepts similaires mais distincts :

- [Les tags de span](#span-tags) fournissent un contexte lié au span. Par exemple, les tags de host ou de conteneur sur l'infrastructure où le service s'exécute.
- [Les attributs de span](#span-attributes) correspondent au contenu du span, collecté via une instrumentation automatique ou manuelle dans l'application.

### Tags de span {#span-tags}

Les tags de span fournissent un contexte lié au span. Par exemple, les tags de host ou de conteneur sur l'infrastructure où le service s'exécute. Voici d'autres exemples :

- **Tags de host** : `hostname`, `availability-zone`, `cluster-name`
- **Tags de conteneur** : `container_name`, `kube_deployment`, `pod_name`

La liste des tags ajoutés est disponible pour [Kubernetes][7], [Docker][8] et [Amazon ECS][9].

Les tags sont généralement enrichis à partir d'autres sources de données, comme les tags provenant du host, du conteneur ou de Catalog. Ces tags sont ajoutés au span pour décrire le contexte. Par exemple, les tags peuvent décrire les propriétés du host et du conteneur d'où provient le span, ou les propriétés des services à partir desquels le span est émis.

Pour trouver les tags de span dans Datadog, accédez à l'onglet {{< ui >}}Infrastructure{{< /ui >}} dans le panneau latéral Trace :

{{< img src="/tracing/attributes/span-tags.png" alt="Tags de span dans l'onglet Infrastructure." style="width:100%;" >}}

### Attributs de span {#span-attributes}

Les attributs de span correspondent au contenu du span, collecté via une instrumentation automatique ou manuelle dans l'application. Voici quelques exemples :

- `http.url`
- `http.status_code`
- `error.message`

Pour effectuer une requête sur les attributs de span, utilisez le caractère `@` suivi du nom de l'attribut dans la zone de recherche. Par exemple, `@http.url`.

Pour trouver des attributs de span dans Datadog, accédez à l'onglet {{< ui >}}Info{{< /ui >}} dans le panneau latéral Trace :

{{< img src="/tracing/attributes/span-attributes.png" alt="Attributs de span dans l'onglet Info." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/setup_overview/
[2]: /fr/glossary/#span-tag
[3]: https://opentelemetry.io/docs/reference/specification/trace/api/#spankind
[4]: /fr/tracing/setup_overview/configure_data_security/
[5]: /fr/tracing/trace_collection/library_config/
[6]: /fr/standard-attributes/?product=apm
[7]: /fr/containers/kubernetes/tag/
[8]: /fr/containers/docker/tag/
[9]: /fr/containers/amazon_ecs/tags/