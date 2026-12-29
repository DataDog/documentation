<!--
This partial contains Java traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Configuration {% #setup-otel-java %}

{% alert level="info" %}
OpenTelemetry est pris en charge en Java dans les versions ultérieures à la version 1.24.0.
{% /alert %}

Pour configurer OpenTelemetry afin d'utiliser le fournisseur de traces Datadog :

1. Si vous n'avez pas encore lu les instructions pour l'auto-instrumentation et la configuration, commencez par les [Instructions de configuration Java][100].

2. Assurez-vous de ne dépendre que de l'API OpenTelemetry (et non du SDK OpenTelemetry).

3. Définissez la propriété système `dd.trace.otel.enabled` ou la variable d'environnement `DD_TRACE_OTEL_ENABLED` sur `true`.

## Ajout de tags de span {% #adding-span-tags-otel-java %}

### Ajouter des tags de span personnalisés {% #add-custom-span-tags-otel-java %}

Ajoutez des tags personnalisés à vos spans correspondant à toute valeur dynamique au sein de votre code d'application, telle que `customer.id`.

```java
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setAttribute("user-name", "Some User");
}
```

### Ajout global de tags à tous les spans {% #adding-tags-globally-otel-java %}

La propriété `dd.tags` vous permet de définir des tags sur tous les spans générés pour une application. Ceci est utile pour regrouper les statistiques de vos applications, centres de données ou tout autre tag que vous souhaitez voir dans Datadog.

```shell
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
    -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
    -jar <YOUR_APPLICATION_PATH>.jar
```

### Définition d'erreurs sur un span {% #setting-errors-on-span-otel-java %}

Pour définir une erreur sur un span, utilisez la méthode `setStatus` :

```java
import static io.opentelemetry.api.trace.StatusCode.ERROR;
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setStatus(ERROR, "Some error details...");
}
```

### Définition de tags et d'erreurs sur un span racine à partir d'un span enfant {% #setting-tags-errors-root-span-otel-java %}

Lorsque vous souhaitez définir des tags ou des erreurs sur le span racine depuis un span enfant, vous pouvez utiliser l'API Context d'OpenTelemetry :

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Context;
import io.opentelemetry.context.ContextKey;
import io.opentelemetry.context.Scope;

public class Example {

  private final static ContextKey<Span> CONTEXT_KEY =
    ContextKey.named("opentelemetry-traces-local-root-span");

  public void begin() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span parentSpan = tracer.spanBuilder("begin").startSpan();
    try (Scope scope = parentSpan.makeCurrent()) {
      createChildSpan();
    } finally {
      parentSpan.end();
    }
  }

  private void createChildSpan() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span childSpan = tracer.spanBuilder("child-span").startSpan();
    try {
      Span rootSpan = Context.current().get(CONTEXT_KEY);
        if (null != rootSpan) {
          rootSpan.setAttribute("my-attribute", "my-attribute-value");
          rootSpan.setStatus(StatusCode.ERROR, "Some error details...");
        }
    } finally {
      childSpan.end();
    }
  }

}
```

## Ajout de spans {% #adding-spans-otel-java %}

Si vous n'utilisez pas d'[instrumentation de framework prise en charge][101], ou si vous souhaitez plus de profondeur dans les [traces][102] de votre application, vous pouvez ajouter une instrumentation personnalisée à votre code pour obtenir des graphiques en flammes complets ou pour mesurer les temps d'exécution de certaines parties du code.

S'il n'est pas possible de modifier le code de l'application, utilisez la variable d'environnement `dd.trace.methods` pour détailler ces méthodes.

Si vous avez des annotations `@Trace` existantes ou similaires, ou si vous préférez utiliser des annotations pour compléter des traces incomplètes dans Datadog, utilisez Trace Annotations.

### Annotations de trace {% #trace-annotations-otel-java %}

Ajoutez `@WithSpan` aux méthodes pour qu'elles soient tracées lors de l'exécution d'OpenTelemetry et du `dd-java-agent.jar`. Si l'Agent n'est pas attaché, cette annotation n'a aucun effet sur votre application.

L'annotation `@WithSpan` d'OpenTelemetry est fournie par la dépendance `opentelemetry-instrumentation-annotations`.

```java
import io.opentelemetry.instrumentation.annotations.WithSpan;

public class SessionManager {

  @WithSpan
  public static void saveSession() {
    // your method implementation here
  }
}
```

### Création manuelle d'un nouveau span {% #manually-creating-a-new-span-otel-java %}

Pour créer manuellement de nouveaux spans au sein du contexte de trace actuel :

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

public class Example {

  public void doSomething() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span span = tracer.spanBuilder("my-resource").startSpan();
    try (Scope scope = span.makeCurrent()) {
      // do some work
    } catch (Throwable t) {
      span.recordException(t);
      throw t;
    } finally {
      span.end();
    }
  }
}
```

## Ajout d'événements de span {% #adding-span-events-otel-java %}

{% alert level="info" %}
L'ajout d'événements de span nécessite la version 1.40.0 ou supérieure du SDK.
{% /alert %}

Vous pouvez ajouter des événements de span en utilisant l'API `addEvent`. Cette méthode nécessite un paramètre `name` et accepte facultativement des paramètres `attributes` et `timestamp`. La méthode crée un nouvel événement de span avec les propriétés spécifiées et l'associe au span correspondant.

- **Nom** [_requis_] : Une chaîne représentant le nom de l'événement.
- **Attributs** [_facultatifs_] : Paires clé-valeur où la clé est une chaîne non vide et la valeur est un type primitif ou un tableau homogène de valeurs primitives.
- **Horodatage** [_facultatif_] : Un horodatage UNIX représentant l'heure de survenance de l'événement. Attend un objet `Instant`.

```java
Attributes eventAttributes = Attributes.builder()
    .put(AttributeKey.longKey("int_val"), 1L)
    .put(AttributeKey.stringKey("string_val"), "two")
    .put(AttributeKey.longArrayKey("int_array"), Arrays.asList(3L, 4L))
    .put(AttributeKey.stringArrayKey("string_array"), Arrays.asList("5", "6"))
    .put(AttributeKey.booleanArrayKey("bool_array"), Arrays.asList(true, false))
    .build();

span.addEvent("Event With No Attributes");
span.addEvent("Event With Some Attributes", eventAttributes);
```

Lisez la [spécification OpenTelemetry pour l'ajout d'événements][103] pour plus d'informations.

### Enregistrement des exceptions {% #recording-exceptions-otel-java %}

Pour enregistrer des exceptions, utilisez l'API `recordException` :

```java
span.recordException(new Exception("Error Message"));
span.recordException(new Exception("Error Message"),
    Attributes.builder().put(AttributeKey.stringKey("status"), "failed").build());
```

Consultez la [spécification OpenTelemetry pour l'enregistrement des exceptions][104] pour plus d'informations.

## Configuration du client de traçage et de l'Agent {% #trace-client-agent-config-otel-java %}

Le client de traçage et le Datadog Agent offrent tous deux des options de configuration supplémentaires pour la propagation du contexte. Vous pouvez également exclure des ressources spécifiques de l'envoi de traces à Datadog si vous ne souhaitez pas que ces traces soient incluses dans les métriques calculées, comme les traces liées aux vérifications de santé.

### Propagation du contexte avec extraction et injection d'en-têtes {% #propagating-context-otel-java %}

Vous pouvez configurer la propagation du contexte pour les traces distribuées en injectant et en extrayant des en-têtes. Consultez [Propagation du contexte de trace][105] pour plus d'informations.

### Filtrage des ressources {% #resource-filtering-otel-java %}

Les traces peuvent être exclues en fonction de leur nom de ressource afin d'éviter que le trafic synthétique, tel que celui des vérifications de santé, ne figure parmi les traces envoyées à Datadog. Cette configuration et d'autres configurations de sécurité et de réglage fin se trouvent sur la page [Security][106] ou dans [Ignorer les ressources indésirables][107].

[100]: /fr/tracing/setup/java/
[101]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /fr/tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /fr/tracing/trace_collection/trace_context_propagation/
[106]: /fr/tracing/security
[107]: /fr/tracing/guide/ignoring_apm_resources/
