<!--
This partial contains integrated libraries content for the Android SDK.
It can be included in the Android SDK integrated libraries page or in the unified client_sdks view.
-->

Esta página enumera las bibliotecas integradas que puede utilizar para aplicaciones de Android y Android TV.

## Coil {% #coil %}

Si utiliza Coil para cargar imágenes en su aplicación, consulte la [biblioteca dedicada a Coil][1] de Datadog.

## Fresco {% #fresco %}

Si utiliza Fresco para cargar imágenes en su aplicación, consulte la [biblioteca dedicada a Fresco][2] de Datadog.

## Glide {% #glide %}

Si utiliza Glide para cargar imágenes en su aplicación, consulte la [biblioteca dedicada a Glide][3] de Datadog.

## Jetpack Compose {% #jetpack-compose %}

Jetpack Compose es un kit de herramientas para crear interfaces de usuario nativas en Android. Si su aplicación utiliza Jetpack Compose, puede instrumentarla de forma manual o automática con el Datadog Gradle Plugin mediante la [biblioteca dedicada a Jetpack Compose][7]. Esto habilita Real User Monitoring (RUM), de forma similar a lo que está disponible para las Views clásicas de Android.

{% alert level="info" %}
La versión mínima de Kotlin admitida es 1.9.23.
{% /alert %}

Después de la configuración inicial, elija entre la instrumentación automática y manual.

### Configuración {% #setup %}

#### Paso 1 - Declare "dd-sdk-android-compose" como dependencia {% #step-1-declare-dd-sdk-android-compose-as-a-dependency %}

Agregue `dd-sdk-android-compose` como dependencia a cada módulo que desee instrumentar. Esto incluye el módulo de la aplicación, cualquier módulo de interfaz de usuario de Jetpack Compose o módulos de funciones que utilicen Jetpack Compose.
La versión mínima de `dd-sdk-android-compose` para la instrumentación de Jetpack Compose es 2.21.0.

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-compose:x.x.x"
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   dependencies {
       implementation("com.datadoghq:dd-sdk-android-compose:x.x.x")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### Paso 2 - Habilite la opción de seguimiento de acciones en `RumConfiguration` {% #step-2-enable-actions-tracking-option-in-rumconfiguration %}

Después de agregar la dependencia, habilite el seguimiento de acciones de Compose en su `RumConfiguration`. Este paso es obligatorio independientemente del modo de instrumentación.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val rumConfig = RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build()
   Rum.enable(rumConfig)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build();
   Rum.enable(rumConfig);
   ```
{% /tab %}
{% /tabs %}

### Instrumentación automática {% #automatic-instrumentation %}

Para una cobertura completa de RUM con una configuración mínima, puede instrumentar automáticamente su aplicación de Jetpack Compose.

Como se describe en el paso 1 de la [sección de configuración de Android][13], declare [Datadog Gradle Plugin][3] en su script de compilación y aplíquelo a cada módulo que desee instrumentar.

{% alert level="info" %}
El Datadog Gradle Plugin escanea las funciones `@Composable` y añade etiquetas Semantics a sus modificadores. Estas etiquetas permiten que Datadog RUM rastree las interacciones del usuario en los componentes de Compose con la información de destino correcta. El plugin también detecta el uso de `NavHost` y escucha los eventos de navegación de Jetpack Compose.
{% /alert %}

#### Paso 1 - Declare el Datadog Gradle Plugin en su script de compilación {% #step-1-declare-the-datadog-gradle-plugin-in-your-buildscript %}

La versión mínima de Datadog Gradle Plugin para la instrumentación de Jetpack Compose es 1.17.0.

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   buildscript {
       dependencies {
           classpath "com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x"
       }
   }

   plugins {
       id 'com.datadoghq.dd-sdk-android-gradle-plugin'
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   buildscript {
       dependencies {
           classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
       }
   }

   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### Paso 2 - Seleccione el modo de instrumentación {% #step-2-select-the-instrumentation-mode %}

En la configuración de Gradle de su módulo, defina el modo de instrumentación de Compose deseado:

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   datadog {
   	// Other configurations that you may set before.
   	//(...)

   	// Jetpack Compose instrumentation mode option.
   	composeInstrumentation = "AUTO"
   }
   ```

   Modos de instrumentación disponibles:

   - `"AUTO"`: Instrumenta todas las funciones `@Composable`.
   - `"ANNOTATION"`: Solo instrumenta las funciones `@Composable` anotadas con `@ComposeInstrumentation`. Puede definir el contexto de la instrumentación automática mediante esta anotación.
   - `"DISABLE"`: Deshabilita la instrumentación por completo.
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   datadog {
     // Other configurations that you may set before.
     //(...)

     // Jetpack Compose instrumentation mode option.
     composeInstrumentation = InstrumentationMode.AUTO
   }
   ```

   Modos de instrumentación disponibles:

   - `InstrumentationMode.AUTO`: Instrumenta todas las funciones `@Composable`.
   - `InstrumentationMode.ANNOTATION`: Solo instrumenta las funciones `@Composable` anotadas con `@ComposeInstrumentation`. Puede definir el contexto de la instrumentación automática mediante esta anotación.
   - `InstrumentationMode.DISABLE`: Deshabilita la instrumentación por completo.
{% /tab %}
{% /tabs %}

**Nota**: Si no declara `composeInstrumentation` en el bloque `datadog`, la instrumentación automática se deshabilita de forma predeterminada.

#### Cómo se asignan los nombres con la instrumentación automática {% #how-names-are-assigned-with-auto-instrumentation %}

Cuando la instrumentación automática está habilitada:

- La **ruta de navegación de Compose** se usa como el **nombre de la vista**.
- El **nombre de la función composable directa** que envuelve un elemento interactivo se usa como el **objetivo de la acción**.

```kotlin
@Composable
fun AppScaffold(){
    NavHost(navController = rememberNavController(), startDestination = "Home Screen"){
      composable("Home Screen"){
        HomeScreen()
      }
    }
}

@Composable
fun CustomButton(onClick: () -> Unit) {
    Button(onClick = onClick){
       Text("Welcome Button")
    }
}
```

En el ejemplo anterior:

- "Home Screen" se utiliza como el **nombre de la vista** cuando se carga `HomeScreen()`.
- "CustomButton" se utiliza como el **objetivo de la acción** cuando se hace clic en el botón.

{% img src="real_user_monitoring/android/android-auto-instrumentation-naming.png" alt="Nomenclatura predeterminada de la instrumentación automática" style="width:90%;" /%}

### Instrumentación manual {% #manual-instrumentation %}

Si necesita más personalización o control sobre el seguimiento de acciones y vistas, puede instrumentar manualmente sus aplicaciones.

#### Seguimiento de acciones {% #actions-tracking %}

Para realizar el seguimiento de las interacciones del usuario con componentes específicos de Jetpack Compose, aplique el modificador `datadog`. El argumento `name` define el nombre de la vista que se muestra en la lista de eventos RUM.

```kotlin
@Composable
fun HomeScreen(){
 Column{
     Image(modifier = Modifier.datadog(name = "Welcome Image").clickable{
       // Action can be tracked if this image is clickable
     },
      // Other arguments
     )

     Text(modifier = Modifier.datadog(name = "Welcome Text").clickable{
       // Action can be tracked if this text is clickable
     },
      // Other arguments
     )
 }
}
```

En el ejemplo anterior, se utilizan los nombres personalizados para los elementos interactivos en el seguimiento de acciones RUM.

{% img src="real_user_monitoring/android/android-actions-tracking-1.png" alt="Nombre del componente en el seguimiento de acciones" style="width:90%;" /%}

#### Seguimiento de vistas {% #views-tracking %}

Para habilitar el seguimiento de vistas RUM basado en la navegación de Jetpack Compose, llame a la API `NavigationViewTrackingEffect` y pase el `NavHostController` de su aplicación.

```kotlin
@Composable
fun AppScaffold(){
	val navController = rememberNavController()
	NavigationViewTrackingEffect(
	    navController = navController,
	    trackArguments = true,
	    destinationPredicate = AcceptAllNavDestinations()
	)
	NavHost(navController = navController,
	    // other arguments
	) {
	   // (...)
	}
}
```

## RxJava {% #rxjava %}

Si usa RxJava en su aplicación, consulte la [biblioteca dedicada a RxJava][8] de Datadog.

## Picasso {% #picasso %}

Si usa Picasso, utilícelo con el `OkHttpClient` instrumentado con el SDK de Datadog para obtener información de RUM y APM sobre las solicitudes de red realizadas por Picasso.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val picasso = Picasso.Builder(context)
      .downloader(OkHttp3Downloader(okHttpClient))
      // …
      .build()
   Picasso.setSingletonInstance(picasso)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Picasso picasso = new Picasso.Builder(context)
      .downloader(new OkHttp3Downloader(okHttpClient))
      // …
      .build();
   Picasso.setSingletonInstance(picasso);
   ```
{% /tab %}
{% /tabs %}

## Retrofit {% #retrofit %}

Si usa Retrofit, utilícelo con el `OkHttpClient` instrumentado con el SDK de Datadog para obtener información de RUM y APM sobre las solicitudes de red realizadas con Retrofit.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val retrofitClient = Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build()
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Retrofit retrofitClient = new Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build();
   ```
{% /tab %}
{% /tabs %}

## SQLDelight {% #sqldelight %}

Si utiliza SQLDelight en su aplicación, consulte la [biblioteca dedicada a SQLDelight][4] de Datadog.

## SQLite {% #sqlite %}

Siguiendo la [documentación generada de la API][5] de SQLiteOpenHelper, solo tiene que proporcionar la implementación de la
`DatabaseErrorHandler` -> `DatadogDatabaseErrorHandler` en el constructor.

Al hacerlo, se detecta cada vez que una base de datos está dañada y se envía un
evento de error de RUM correspondiente.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   class <YourOwnSqliteOpenHelper>: SqliteOpenHelper(
                                    <Context>,
                                    <DATABASE_NAME>,
                                    <CursorFactory>,
                                    <DATABASE_VERSION>,
                                    DatadogDatabaseErrorHandler()) {
      // …

   }
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   public class <YourOwnSqliteOpenHelper> extends SqliteOpenHelper {
      public <YourOwnSqliteOpenHelper>(){
            super(<Context>,
                  <DATABASE_NAME>,
                  <CursorFactory>,
                  <DATABASE_VERSION>,
                  new DatadogDatabaseErrorHandler());
      }
   }
   ```
{% /tab %}
{% /tabs %}

## Apollo (GraphQL) {% #apollo-graphql %}

Si utiliza Apollo (GraphQL) en su aplicación, consulte la [biblioteca dedicada con extensiones para Apollo][11] y la [configuración de red avanzada para Android][12] de Datadog.

## Android TV (Leanback) {% #android-tv-leanback %}

Si utiliza la API Leanback para añadir acciones a su aplicación de Android TV, consulte la [biblioteca dedicada para Android TV][6] de Datadog.

## Kotlin Coroutines {% #kotlin-coroutines %}

Si utiliza Kotlin Coroutines, consulte la [biblioteca dedicada con extensiones para RUM][9] y las [extensiones para Trace][10] de Datadog.

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-coil
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-fresco
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-glide
[4]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-sqldelight
[5]: https://developer.android.com/reference/android/database/sqlite/SQLiteOpenHelper
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-tv
[7]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-compose
[8]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rx
[9]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rum-coroutines
[10]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-trace-coroutines
[11]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-apollo
[12]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#apollo-graphql
[13]: /es/real_user_monitoring/setup/install/?platform=android
