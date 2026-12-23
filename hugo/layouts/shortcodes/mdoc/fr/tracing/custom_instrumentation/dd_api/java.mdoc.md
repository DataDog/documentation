<!--
This partial contains Java custom instrumentation content for the Datadog API.
-->

{% alert level="info" %}
Le traceur Java Datadog interopère avec la bibliothèque `opentracing-api` pour l'instrumentation personnalisée. Si vous préférez utiliser l'API OpenTelemetry pour votre instrumentation personnalisée, consultez plutôt [Java Custom Instrumentation using OpenTelemetry][13].
{% /alert %}

## Prérequis {% #prerequisites-java %}

- Si vous n'avez pas lu les instructions de configuration pour l'instrumentation automatique, commencez par les [Instructions de configuration Java][11].
- Pour compiler les exemples sur cette page, ajoutez la dépendance [opentracing-api][12] à votre projet.

## Ajout de tags {% #adding-tags-java %}

Ajoutez des [tags de span][1] personnalisés à vos [spans][2] pour personnaliser votre observabilité au sein de Datadog. Les tags de span sont appliqués à vos traces entrantes, vous permettant de corréler le comportement observé avec des informations au niveau du code telles que le niveau du marchand, le montant du paiement ou l'ID utilisateur.

### Ajout de tags de span personnalisés {% #add-custom-span-tags-java %}

Ajoutez des tags personnalisés à vos spans correspondant à toute valeur dynamique au sein de votre code d'application telle que `customer.id`.

```java
import org.apache.cxf.transport.servlet.AbstractHTTPServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

@WebServlet
class ShoppingCartServlet extends AbstractHttpServlet {
    @Override
    void doGet(HttpServletRequest req, HttpServletResponse resp) {
        // Get the active span
        final Span span = GlobalTracer.get().activeSpan();
        if (span != null) {
          // customer_id -> 254889
          // customer_tier -> platinum
          // cart_value -> 867
          span.setTag("customer.id", customer_id);
          span.setTag("customer.tier", customer_tier);
          span.setTag("cart.value", cart_value);
        }
        // [...]
    }
}
```

### Ajout de tags globalement à tous les spans {% #adding-tags-globally-java %}

La propriété `dd.tags` permet de définir des tags sur tous les spans générés pour une application. Cela peut être utile pour regrouper les statistiques de vos applications, centres de données ou tout autre tag que vous souhaitez voir dans l'interface utilisateur Datadog.

```text
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
     -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
     -jar <YOUR_APPLICATION_PATH>.jar
```

### Définition d'erreurs sur un span {% #set-errors-on-a-span-java %}

Pour personnaliser une erreur associée à l'un de vos spans, définissez le tag d'erreur sur le span et utilisez `Span.log()` pour définir un « événement d'erreur ». L'événement d'erreur est un `Map<String,Object>` contenant une entrée `Fields.ERROR_OBJECT->Throwable`, un `Fields.MESSAGE->String` ou les deux.

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import io.opentracing.log.Fields;
...
    // Get active span if not available in current method
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.log(Collections.singletonMap(Fields.ERROR_OBJECT, ex));
    }
```

**Remarque** : `Span.log()` est un mécanisme OpenTracing générique permettant d'associer des événements à l'horodatage actuel. Le traceur Java prend uniquement en charge la journalisation des événements d'erreur.
Sinon, vous pouvez définir des tags d'erreur directement sur le span sans `log()` :

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.DDTags;
import java.io.PrintWriter;
import java.io.StringWriter;

...
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.setTag(DDTags.ERROR_MSG, ex.getMessage());
      span.setTag(DDTags.ERROR_TYPE, ex.getClass().getName());

      final StringWriter errorString = new StringWriter();
      ex.printStackTrace(new PrintWriter(errorString));
      span.setTag(DDTags.ERROR_STACK, errorString.toString());
    }
```

**Remarque** : Vous pouvez ajouter toutes les métadonnées d'erreur pertinentes répertoriées dans la [documentation de la vue des traces][3]. Si le span actuel n'est pas le span racine, marquez-le comme une erreur en utilisant la bibliothèque `dd-trace-api` pour récupérer le span racine avec `MutableSpan`, puis utilisez `setError(true)`. Consultez la section [définition des tags et des erreurs sur un span racine][4] pour plus de détails.

### Définir des tags et des erreurs sur un span racine à partir d'un span enfant {% #set-tags-errors-root-span-java %}

Lorsqu'un événement ou une condition se produit en aval, vous pouvez souhaiter que ce comportement ou cette valeur soit reflété sous forme de tag sur le span de niveau supérieur ou span racine. Cela peut être utile pour compter une erreur, mesurer les performances ou définir un tag dynamique pour l'observabilité.

```java
import java.util.Collections;
import io.opentracing.Span;
import io.opentracing.Scope;
import datadog.trace.api.interceptor.MutableSpan;
import io.opentracing.log.Fields;
import io.opentracing.util.GlobalTracer;
import io.opentracing.util.Tracer;

Tracer tracer = GlobalTracer.get();
final Span span = tracer.buildSpan("<OPERATION_NAME>").start();
// Note: The scope in the try with resource block below
// will be automatically closed at the end of the code block.
// If you do not use a try with resource statement, you need
// to call scope.close().
try (final Scope scope = tracer.activateSpan(span)) {
    // exception thrown here
} catch (final Exception e) {
    // Set error tag on span as normal
    span.log(Collections.singletonMap(Fields.ERROR_OBJECT, e));

    // Set error on root span
    if (span instanceof MutableSpan) {
        MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
        localRootSpan.setError(true);
        localRootSpan.setTag("some.other.tag", "value");
    }
} finally {
    // Close span in a finally block
    span.finish();
}
```

Si vous ne créez pas manuellement un span, vous pouvez toujours accéder au span racine via `GlobalTracer` :

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.interceptor.MutableSpan;

...

final Span span = GlobalTracer.get().activeSpan();
if (span != null && (span instanceof MutableSpan)) {
    MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
    // do stuff with root span
}
```

**Remarque** : Bien que `MutableSpan` et `Span` partagent de nombreuses méthodes similaires, ce sont des types distincts. `MutableSpan` est spécifique à Datadog et ne fait pas partie de l'API OpenTracing.

## Ajout de spans {% #adding-spans-java %}

Si vous n'utilisez pas une [instrumentation de framework prise en charge][5], ou si vous souhaitez plus de profondeur dans les [traces][3] de votre application, vous pouvez ajouter une instrumentation personnalisée à votre code pour obtenir des graphiques en flamme complets ou pour mesurer les temps d'exécution de certaines parties du code.

S'il n'est pas possible de modifier le code de l'application, utilisez la variable d'environnement `dd.trace.methods` pour détailler ces méthodes.

Si vous avez des `@Trace` ou des annotations similaires existantes, ou si vous préférez utiliser des annotations pour compléter les traces incomplètes dans Datadog, utilisez les annotations de trace.

### Méthodes de trace Datadog {% #datadog-trace-methods-java %}

En utilisant la propriété système `dd.trace.methods`, vous pouvez obtenir une visibilité sur les frameworks non pris en charge sans modifier le code de l'application.

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession] -jar path/to/application.jar
```

Pour tracer plusieurs fonctions au sein de la même classe, utilisez la syntaxe suivante :

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession,loadSession] -jar path/to/application.jar
```

La seule différence entre cette approche et l'utilisation des annotations `@Trace` réside dans les options de personnalisation des noms d'opération et de ressource. Avec les méthodes de trace DD, `operationName` est `trace.annotation` et `resourceName` est `SessionManager.saveSession`.

### Annotations de trace {% #trace-annotations-java %}

Ajoutez `@Trace` aux méthodes pour qu'elles soient tracées lors de l'exécution avec `dd-java-agent.jar`. Si l'Agent n'est pas attaché, cette annotation n'a aucun effet sur votre application.

L'annotation Trace de Datadog est fournie par la [dépendance dd-trace-api][6].

Les arguments disponibles pour l'annotation `@Trace` sont :

- `operationName` : définit le nom de l'opération pour la trace (par défaut : le nom de la méthode).
- `resourceName` : définit le nom de la ressource pour la trace (par défaut : la même valeur que `operationName`).
- `noParent` : définissez sur `true` pour toujours démarrer une nouvelle trace au niveau de cette méthode. Pris en charge à partir de v1.22.0+ de `dd-trace-java` (par défaut : `false`).

```java
import datadog.trace.api.Trace;

public class SessionManager {

    @Trace(operationName = "database.persist", resourceName = "SessionManager.saveSession")
    public static void saveSession() {
        // your method implementation here
    }
}
```

**Remarque** : via la propriété système `dd.trace.annotations`, d'autres annotations de méthode de traçage peuvent être reconnues par Datadog comme `@Trace`. Vous trouverez une liste dans [TraceAnnotationsInstrumentation.java][7] si vous avez déjà décoré votre code.

### Création manuelle d'un nouveau span {% #manually-creating-a-new-span-java %}

En plus de l'instrumentation automatique, de l'annotation `@Trace` et des configurations `dd.trace.methods`, vous pouvez personnaliser votre observabilité en créant par programmation des spans autour de n'importe quel bloc de code. Les spans créés de cette manière s'intègrent automatiquement aux autres mécanismes de traçage. En d'autres termes, si une trace a déjà commencé, le span manuel aura son appelant comme span parent. De même, toute méthode tracée appelée depuis le bloc de code encapsulé aura le span manuel comme parent.

```java
import datadog.trace.api.DDTags;
import io.opentracing.Scope;
import io.opentracing.Span;
import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

class SomeClass {
    void someMethod() {
        Tracer tracer = GlobalTracer.get();

        // Service and resource name tags are required.
        // You can set them when creating the span:
        Span span = tracer.buildSpan("<OPERATION_NAME>")
            .withTag(DDTags.SERVICE_NAME, "<SERVICE_NAME>")
            .withTag(DDTags.RESOURCE_NAME, "<RESOURCE_NAME>")
            .start();
        // Note: The scope in the try with resource block below
        // will be automatically closed at the end of the code block.
        // If you do not use a try with resource statement, you need
        // to call scope.close().
        try (Scope scope = tracer.activateSpan(span)) {
            // Alternatively, set tags after creation
            span.setTag("my.tag", "value");

            // The code you're tracing

        } catch (Exception e) {
            // Set error on span
        } finally {
            // Close span in a finally block
            span.finish();
        }
    }
}
```

### Extension des traceurs {% #extending-tracers-java %}

Les bibliothèques de traçage sont conçues pour être extensibles. Les clients peuvent envisager d'écrire un post-processeur personnalisé appelé `TraceInterceptor` pour intercepter les spans, puis les ajuster ou les ignorer en conséquence (par exemple, sur la base d'expressions régulières). L'exemple suivant implémente deux intercepteurs pour réaliser une logique de post-traitement complexe.

```java
import java.util.List;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import datadog.trace.api.interceptor.TraceInterceptor;
import datadog.trace.api.interceptor.MutableSpan;

class FilteringInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        List<MutableSpan> filteredTrace = new ArrayList<>();
        for (final MutableSpan span : trace) {
          String orderId = (String) span.getTags().get("order.id");

          // Drop spans when the order id starts with "TEST-"
          if (orderId == null || !orderId.startsWith("TEST-")) {
            filteredTrace.add(span);
          }
        }

        return filteredTrace;
    }

    @Override
    public int priority() {
        // some high unique number so this interceptor is last
        return 100;
    }
}

class PricingInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        for (final MutableSpan span : trace) {
          Map<String, Object> tags = span.getTags();
          Double originalPrice = (Double) tags.get("order.price");
          Double discount = (Double) tags.get("order.discount");

          // Set a tag from a calculation from other tags
          if (originalPrice != null && discount != null) {
            span.setTag("order.value", originalPrice - discount);
          }
        }

        return trace;
    }

    @Override
    public int priority() {
        return 20; // some unique number
    }
}
```

Peu après le démarrage de votre application, enregistrez les intercepteurs comme suit :

```java
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new FilteringInterceptor());
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new PricingInterceptor());
```

## Configuration du client de trace et de l'Agent {% #trace-client-agent-config-java %}

Des configurations supplémentaires sont possibles pour le client de traçage et le Datadog Agent afin d'assurer la propagation du contexte et d'exclure certaines ressources de l'envoi de traces à Datadog lorsque vous ne souhaitez pas que ces traces soient prises en compte dans les métriques calculées, comme les Health Checks.

### Propagation du contexte avec extraction et injection d'en-têtes {% #propagating-context-java %}

Vous pouvez configurer la propagation du contexte pour les traces distribuées en injectant et en extrayant des en-têtes. Lisez [Propagation du contexte de trace][8] pour plus d'informations.

### Filtrage des ressources {% #resource-filtering-java %}

Les traces peuvent être exclues en fonction du nom de leur ressource, afin d'éviter que le trafic synthétique, comme les contrôles d'intégrité, ne génère des traces envoyées à Datadog. Cette configuration, ainsi que d'autres paramètres de sécurité et d'ajustement, figure sur la page [Security][9] ou dans [Ignorer les ressources indésirables][10].

[13]: /fr/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=java
[1]: /fr/tracing/glossary/#span-tags
[2]: /fr/tracing/glossary/#spans
[3]: /fr/tracing/glossary/#trace
[4]: /fr/tracing/custom_instrumentation/java/#set-tags-errors-on-a-root-span-from-a-child-span
[5]: /fr/tracing/setup/java/#compatibility
[6]: https://mvnrepository.com/artifact/com.datadoghq/dd-trace-api
[7]: https://github.com/DataDog/dd-trace-java/blob/master/dd-java-agent/instrumentation/trace-annotation/src/main/java/datadog/trace/instrumentation/trace_annotation/TraceAnnotationsInstrumentation.java#L37
[8]: /fr/tracing/trace_collection/trace_context_propagation/
[9]: /fr/tracing/security
[10]: /fr/tracing/guide/ignoring_apm_resources/
[11]: /fr/tracing/setup/java/
[12]: https://mvnrepository.com/artifact/io.opentracing/opentracing-api
