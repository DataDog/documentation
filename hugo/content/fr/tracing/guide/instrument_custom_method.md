---
description: Apprenez à ajouter une instrumentation personnalisée aux méthodes et
  fonctions pour obtenir une visibilité détaillée sur votre logique métier et les
  performances de votre application.
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3 min
  text: Alerter sur une latence p99 anormale d'un service de base de données
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2 min
  text: Comparer la latence d'un service à celle de la semaine précédente
- link: /tracing/guide/slowest_request_daily/
  tag: 3 min
  text: Déboguer la trace la plus lente sur l'endpoint le plus lent d'un service web
- link: /tracing/guide/
  tag: ''
  text: Tous les guides
- link: https://learn.datadoghq.com/courses/create-custom-spans-and-tags
  tag: Centre d'apprentissage
  text: Créer des spans et des tags de span personnalisés avec APM
title: Instrumenter une méthode personnalisée pour obtenir une visibilité approfondie
  sur votre logique métier
---
_8 minutes pour terminer_

{{< img src="tracing/guide/custom_span/custom_span_1_cropped.png" alt="Analytics View" style="width:90%;">}}

<div class="alert alert-danger">Cette page décrit l'utilisation d'OpenTracing pour instrumenter des applications de manière personnalisée. OpenTracing est obsolète. Les concepts présentés ici restent valables, mais suivez plutôt les instructions et exemples d'<a href="/tracing/trace_collection/otel_instrumentation/">instrumentation personnalisée avec OpenTelemetry</a> pour votre langage. </div>

Pour vous offrir une visibilité approfondie sur votre logique métier, Datadog APM vous permet de personnaliser les spans qui composent vos traces en fonction de vos besoins et de votre implémentation. Cela vous permet de tracer n'importe quelle méthode dans votre base de code et même des composants spécifiques au sein des méthodes. Vous pouvez utiliser cette fonctionnalité pour optimiser et surveiller les zones critiques de votre application avec la granularité qui vous convient.

Datadog instrumente de nombreux frameworks nativement, tels que les services web, les bases de données et les caches, et vous permet d'instrumenter votre propre logique métier pour obtenir la visibilité exacte dont vous avez besoin. En créant des spans pour les méthodes, vous pouvez optimiser le timing et suivre les erreurs à l'aide du graphique en flamme et des moniteurs APM.

## Instrumentation de votre code {#instrumenting-your-code}

**Suivez l'exemple pour instrumenter votre code**.

Ces exemples vous guident dans le traçage de l'ensemble de la méthode `BackupLedger.write` afin de mesurer son temps d'exécution et son statut. `BackupLedger.write` est une action qui enregistre l'état actuel d'un registre de transactions en mémoire avant d'effectuer un appel à une base de données de paiements pour publier une nouvelle charge client. Cela se produit lorsque l'endpoint `charge` du service de paiement est atteint :

{{< img src="tracing/guide/custom_span/custom_span_2_cropped.png" alt="Analytics View" style="width:90%;">}}

Le span `http.request POST /charge/` prend beaucoup de temps sans avoir de spans enfants directs. C'est un indice que cette requête nécessite une instrumentation supplémentaire pour obtenir de meilleures informations sur son comportement. Selon le langage de programmation que vous utilisez, vous devez décorer vos fonctions différemment :
{{< programming-lang-wrapper langs="java,python,ruby,go,nodejs,.NET,php" >}}
{{< programming-lang lang="java" >}}

En Java, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés, soit en utilisant des décorateurs de méthode, soit en instrumentant des blocs de code spécifiques.

**Instrumenter une méthode avec un décorateur** :

Cet exemple ajoute un span à la méthode `BackupLedger.write`, qui ajoute de nouvelles lignes à un registre de transactions. Un span est ajouté pour suivre toutes les transactions enregistrées comme une seule unité.

```java
import datadog.trace.api.Trace

public class BackupLedger {

  // Use @Trace annotation to trace custom methods
  @Trace
  public void write(List<Transaction> transactions) {
    for (Transaction transaction : transactions) {
      ledger.put(transaction.getId(), transaction);
    }

    // [...]
  }
}
```

**Instrumenter un bloc de code spécifique** :

Cet exemple ajoute des spans enfants au span `BackupLedger.write` créé ci-dessus. Cette méthode ajoute un span enfant pour chaque transaction du registre et un [tag personnalisé][1] contenant l'identifiant de la transaction concernée.

```java
import datadog.trace.api.Trace;
import io.opentracing.Scope;
import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

public class BackupLedger {

  // Use `@Trace` annotation to trace custom methods
  @Trace
  public void write(List<Transaction> transactions) {
    for (Transaction transaction : transactions) {
      // Use `GlobalTracer` to trace blocks of inline code
      Tracer tracer = GlobalTracer.get();
      // Note: The scope in the try with resource block below
      // will be automatically closed at the end of the code block.
      // If you do not use a try with resource statement, you need
      // to call scope.close().
      try (Scope scope = tracer.buildSpan("BackupLedger.persist").startActive(true)) {
        // Add custom metadata to the span
        scope.span().setTag("transaction.id", transaction.getId());
        ledger.put(transaction.getId(), transaction);
      }
    }

    // [...]
  }
}
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

En Python, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés, soit en utilisant des décorateurs de méthode, soit en instrumentant des blocs de code spécifiques.

**Instrumenter une méthode avec un décorateur** :

Cet exemple ajoute un span à la méthode `BackupLedger.write`, qui ajoute de nouvelles lignes à un registre de transactions. Un span est ajouté pour suivre toutes les transactions enregistrées comme une seule unité.

```python
from ddtrace import tracer

class BackupLedger:

    # Use `tracer.wrap` decorator to trace custom methods
    @tracer.wrap()
    def write(self, transactions):
        for transaction in transactions:
            self.ledger[transaction.id] = transaction

        # [...]
```

**Instrumenter un bloc de code spécifique** :

Cet exemple ajoute des spans enfants au span `BackupLedger.write` créé ci-dessus. Cette méthode ajoute un span enfant pour chaque transaction du registre et un [tag personnalisé][1] contenant l'identifiant de la transaction concernée.

```python
from ddtrace import tracer

class BackupLedger:

    # Use `tracer.wrap` decorator to trace custom methods
    @tracer.wrap()
    def write(self, transactions):
        for transaction in transactions:
            # Use `tracer.trace` context manager to trace blocks of inline code
            with tracer.trace('BackupLedger.persist') as span:
                # Add custom metadata to the "persist_transaction" span
                span.set_tag('transaction.id', transaction.id)
                self.ledger[transaction.id] = transaction

        # [...]
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

  En Ruby, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés en instrumentant des blocs de code spécifiques.

  Cet exemple crée un nouveau span pour l'appel à la méthode `BackupLedger.write` et un span enfant pour chaque transaction enregistrée dans le registre, avec un [tag personnalisé][1] contenant l'identifiant de la transaction concernée.

```ruby
require 'ddtrace'

class BackupLedger

  def write(transactions)
    # Use global `Datadog::Tracing.trace` to trace blocks of inline code
    Datadog::Tracing.trace('BackupLedger.write') do |method_span|
      transactions.each do |transaction|
        Datadog::Tracing.trace('BackupLedger.persist') do |span|
          # Add custom metadata to the "persist_transaction" span
          span.set_tag('transaction.id', transaction.id)
          ledger[transaction.id] = transaction
        end
      end
    end

    # [...]
  end
end
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

  En Go, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés en instrumentant des blocs de code spécifiques.

  Cet exemple crée un nouveau span pour chaque transaction enregistrée dans le registre et ajoute au span un [tag personnalisé][1] contenant l'identifiant de la transaction concernée.

  {{% tracing-go-v2 %}}

```go
package ledger

import (
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
)

// [...]

func (bl *BackupLedger) write(ctx context.Context, transactions []*Transaction) (err error) {
  // Trace the `write` function and capture the error if present
  span, ctx := tracer.StartSpanFromContext(ctx, "BackupLedger.write")
  defer func() {
    span.Finish(tracer.WithError(err))
  }()

  for _, t := range transactions {
    if err := bl.persistTransaction(ctx, t); err != nil {
      return err
    }
  }
  return nil
}

// persistTransaction is an inner function you may want to Trace. You can use the
// same approach as before because the `ctx` you pass down includes out-of-the-box span
// references to create a parent/child relationships.
func (bl *BackupLedger) persistTransaction(ctx context.Context, transaction *Transaction) error {
  id := transaction.ID
  span, _ := tracer.StartSpanFromContext(ctx, "BackupLedger.persist", tracer.Tag("transaction_id", id))
  defer span.Finish()

  if t, ok := bl.transactions[id]; ok {
    return errors.New("duplicate entry")
  }
  bl.transactions[id] = transaction
  return nil
}
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[2]: /fr/tracing/trace_collection/custom_instrumentation/go/migration

{{< /programming-lang >}}
{{< programming-lang lang="nodejs" >}}

  Dans Node.js, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés en instrumentant des blocs de code spécifiques.

Cet exemple crée un nouveau span pour l'appel à la méthode `BackupLedger.write` et un span enfant pour chaque transaction enregistrée dans le registre, avec un [tag personnalisé][1] contenant l'identifiant de la transaction concernée.

```javascript
const tracer = require('dd-trace')

function write (transactions) {
  // Use `tracer.trace` context manager to trace blocks of inline code
  tracer.trace('BackupLedger.write', () => {
    for (const transaction of transactions) {
      tracer.trace('BackupLedger.persist' , (span) => {
        // Add custom metadata to the "persist_transaction" span
        span.setTag('transaction.id', transaction.id)
        this.ledger[transaction.id] = transaction
      })
    }
  })

  // [...]
}
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

  Dans .NET, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés en instrumentant des blocs de code spécifiques.

Cet exemple crée un nouveau span pour chaque transaction enregistrée dans le registre et ajoute au span un [tag personnalisé][1] contenant l'ID de la transaction concernée.

```csharp
using Datadog.Trace;

public void Write(List<Transaction> transactions)
{
    // Use global tracer to trace blocks of inline code
    using (var scope = Tracer.Instance.StartActive("BackupLedger.write"))
    {
        foreach (var transaction in transactions)
        {
            using (var scope = Tracer.Instance.StartActive("BackupLedger.persist"))
            {
                // Add custom metadata to the span
                scope.Span.SetTag("transaction.id", transaction.Id);
                this.ledger[transaction.Id] = transaction;
            }
        }
    }

    // [...]
}
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

Dans PHP, Datadog APM vous permet d'instrumenter votre code pour générer des spans personnalisés, soit en utilisant des wrappers de méthode, soit en instrumentant des blocs de code spécifiques.

**Instrumenter une méthode avec un wrapper** :

Cet exemple ajoute un span à la méthode `BackupLedger.write`, qui ajoute de nouvelles lignes à un registre de transactions. Un span est ajouté pour suivre toutes les transactions enregistrées comme une seule unité à l'aide de la fonction `DDTrace\trace_method()`.

```php
<?php
  class BackupLedger {

    public function write(array $transactions) {
      foreach ($transactions as $transaction) {
        $this->transactions[$transaction->getId()] = $transaction;
      }

      # [...]
    }
  }

  // For ddtrace < v0.47.0 use \dd_trace_method()
  \DDTrace\trace_method('BackupLedger', 'write', function (\DDTrace\SpanData $span) {
    // SpanData::$name defaults to 'ClassName.methodName' if not set (>= v0.47.0)
    $span->name = 'BackupLedger.write';
    // SpanData::$resource defaults to SpanData::$name if not set (>= v0.47.0)
    $span->resource = 'BackupLedger.write';
    $span->service = 'php';
  });
?>
```

**Instrumenter un bloc de code spécifique** :

Cet exemple ajoute des spans enfants au span `BackupLedger.write` créé ci-dessus. Cette méthode ajoute un span enfant pour chaque transaction dans le registre et un [tag personnalisé][1] contenant l'ID de la transaction concernée.

```php
<?php
  class BackupLedger {

    public function write(array $transactions) {
      foreach ($transactions as $transaction) {
        // Use global tracer to trace blocks of inline code
        $span = \DDTrace\start_span();
        $span->name = 'BackupLedger.persist';

        // Add custom metadata to the span
        $span->meta['transaction.id'] = $transaction->getId();
        $this->transactions[$transaction->getId()] = $transaction;

        // Close the span
        \DDTrace\close_span();
      }

      # [...]
    }
  }

  // For ddtrace < v0.47.0 use \dd_trace_method()
  \DDTrace\trace_method('BackupLedger', 'write', function (\DDTrace\SpanData $span) {
    // SpanData::$name defaults to 'ClassName.methodName' if not set (>= v0.47.0)
    $span->name = 'BackupLedger.write';
    // SpanData::$resource defaults to SpanData::$name if not set (>= v0.47.0)
    $span->resource = 'BackupLedger.write';
    $span->service = 'php';
  });
?>
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Utiliser l'interface utilisateur de Datadog pour voir vos nouveaux spans personnalisés {#leverage-the-datadog-ui-to-see-your-new-custom-spans}

Maintenant que vous avez instrumenté votre logique métier, il est temps de voir les résultats dans l'interface utilisateur de Datadog APM.

1. Accédez à [{{< ui >}}Catalog{{< /ui >}}][1], et cliquez sur le service auquel vous avez ajouté des spans personnalisés pour ouvrir sa page de service. Sur la page du service, cliquez sur la **ressource spécifique** que vous avez ajoutée, réglez le filtre temporel sur `The past 15 minutes`, puis faites défiler la page jusqu'au tableau du résumé des spans :

    {{< img src="tracing/guide/custom_span/custom_span_3.png" alt="Tableau du résumé des spans" style="width:90%;">}}

Le tableau du résumé des spans fournit des informations agrégées sur les spans qui composent vos traces. Ici, vous pouvez identifier les spans qui se répètent un nombre anormal de fois, ce qui indique une inefficacité liée à une boucle ou à un accès à la base de données (comme le problème [`n+1`][2]).

2. Faites défiler jusqu'au {{< ui >}}Traces list{{< /ui >}} et cliquez sur l'une de vos traces.

    {{< img src="tracing/guide/custom_span/custom_span_4_cropped.png" alt="Analytics View" style="width:90%;">}}

Vous avez maintenant ajouté avec succès des spans personnalisés à votre base de code, les rendant disponibles sur le graphique en flamme et dans [App Analytics][3]. C'est la première étape pour tirer pleinement parti des outils de Datadog. Vous pouvez désormais [ajouter des tags personnalisés à vos spans][4] pour les rendre encore plus puissants.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services
[2]: https://bojanv91.github.io/posts/2018/06/select-n-1-problem
[3]: https://app.datadoghq.com/apm/traces?viz=timeseries
[4]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/