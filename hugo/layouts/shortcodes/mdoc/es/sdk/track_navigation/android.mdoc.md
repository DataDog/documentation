## Realizar el seguimiento automático de vistas {% #automatically-track-views %}

{% alert level="info" %}
Si su aplicación utiliza Jetpack Compose, las vistas creadas con Compose necesitan la biblioteca dedicada de Compose. Consulte [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose).
{% /alert %}

Para realizar un seguimiento automático de sus vistas (como actividades y fragmentos), proporcione una estrategia de seguimiento durante la inicialización. Dependiendo de la arquitectura de su aplicación, puede elegir una de las siguientes estrategias:

`ActivityViewTrackingStrategy`
: Cada actividad de su aplicación se considera una vista distinta.

`FragmentViewTrackingStrategy`
: Cada fragmento de su aplicación se considera una vista distinta.

`MixedViewTrackingStrategy`
: Cada actividad o fragmento de su aplicación se considera una vista distinta.

`NavigationViewTrackingStrategy`
: Recomendado para usuarios de la biblioteca Android Jetpack Navigation. Cada destino de navegación se considera una vista distinta.

Por ejemplo, para establecer cada fragmento como una vista distinta, utilice la siguiente configuración cuando [habilite RUM][1]:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(FragmentViewTrackingStrategy(...))
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
 .useViewTrackingStrategy(new FragmentViewTrackingStrategy(...))
 .build();
```

{% /tab %}
{% /tabs %}


Para `ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` o `MixedViewTrackingStrategy`, puede filtrar qué `Fragment` o `Activity` se rastrea como una vista de RUM proporcionando una implementación de `ComponentPredicate` en el constructor:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(
    ActivityViewTrackingStrategy(
      trackExtras = true,
      componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
      })
    )
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .useViewTrackingStrategy(new ActivityViewTrackingStrategy(
        true,
        new ComponentPredicate<Activity>() {
            @Override
            public boolean accept(Activity component) {
                return true;
            }

            @Override
            public String getViewName(Activity component) {
                return null;
            }
        }
    ))
    .build();
```

{% /tab %}
{% /tabs %}

**Nota**: De forma predeterminada, la biblioteca utiliza `ActivityViewTrackingStrategy`. Para realizar el seguimiento de vistas solo de forma manual, deshabilite el seguimiento automático con `.useViewTrackingStrategy(null)` y, luego, envíe las vistas llamando usted mismo a los métodos `startView` y `stopView`. Si omite `.useViewTrackingStrategy(null)`, el seguimiento de actividad predeterminado permanece habilitado.

## Realizar el seguimiento manual de vistas {% #manually-track-views %}

Además de [realizar el seguimiento automático de vistas](#automatically-track-views), también puede realizar el seguimiento de vistas específicas y distintas (como actividades y fragmentos) cuando se vuelven visibles e interactivas en el ciclo de vida de `onResume()`. Deje de realizar el seguimiento cuando la vista ya no sea visible. La mayoría de las veces, este método debe llamarse en el `Activity` o `Fragment` que esté al frente:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)
}

fun onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes);
}

public void onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes);
}
```

{% /tab %}
{% /tabs %}

Para conocer los atributos recopilados, consulte [Datos recopilados][2].

## Instrumentación de vistas frente al ciclo de vida de la aplicación {% #views-instrumentation-versus-app-life-cycle %}

El SDK de RUM para Android ofrece varias estrategias para [realizar el seguimiento automático de vistas](#automatically-track-views) como actividades, fragmentos o destinos de navegación. También puede realizar el seguimiento de vistas de forma manual llamando directamente a las API de RUM. El momento preciso en que una vista comienza o se detiene depende de la estrategia de seguimiento elegida o de la instrumentación manual:

- Actividades (`ActivityViewTrackingStrategy`): Cuando se utiliza esta estrategia, el SDK inicia automáticamente una vista de RUM cuando la actividad entra en primer plano (`onResume`) y la detiene cuando la actividad sale del primer plano (`onPause`).
- Fragmentos (`FragmentViewTrackingStrategy`): Cada `Fragment` en su aplicación se rastrea como una vista de RUM independiente. El SDK inicia la vista en el método de ciclo de vida `onResume` del Fragment y la detiene en `onPause`.
- Mixto (`MixedViewTrackingStrategy`): Las actividades y los fragmentos se convierten en vistas de RUM distintas según sus respectivos eventos de ciclo de vida (`onResume` y `onPause`).
- Navegación (`NavigationViewTrackingStrategy`): Cada destino de navegación se trata como una vista de RUM distinta, por lo que los límites de la vista se alinean con los eventos de navegación en su gráfico.
- Seguimiento manual de vistas: Cuando [realiza el seguimiento de vistas manualmente](#manually-track-views) mediante las API `GlobalRumMonitor`, la vista comienza justo cuando llama al método `startView(...)` y se detiene cuando llama al método `stopView()`.

Cuando la aplicación pasa a segundo plano (por ejemplo, el usuario presiona el botón de inicio o cambia de aplicación), RUM detiene automáticamente la vista actual. En consecuencia, no hay ninguna vista activa mientras la aplicación permanece en segundo plano. Dado que el modelo de datos de RUM requiere una vista activa para correlacionar y capturar eventos, cualquier evento generado en segundo plano se omite de forma predeterminada. Para capturar estos eventos en su lugar, consulte la página [Seguimiento de eventos en segundo plano](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android).

**Nota**: Si realiza el seguimiento de vistas manualmente, debe configurar si la vista debe detenerse cuando la aplicación deja de estar en primer plano.

[1]: /es/real_user_monitoring/setup/enable_rum/?platform=android
[2]: /es/real_user_monitoring/setup/data_collected/?platform=android#view-attributes
