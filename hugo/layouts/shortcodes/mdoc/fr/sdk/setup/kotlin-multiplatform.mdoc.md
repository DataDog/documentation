<!--
This partial contains setup instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications avec le SDK Kotlin Multiplatform de Datadog.

Le SDK Kotlin Multiplatform prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] et [Product Analytics][4], et fonctionne avec Android 5.0+ (niveau d'API 21) et iOS v12+.

## Configuration {% #setup %}

{% stepper level="h4" %}

{% step title="Ajouter les dépendances" %}
Déclarez [`dd-sdk-kotlin-multiplatform-rum`][5] comme dépendance de source set commune dans le fichier `build.gradle.kts` de votre module Kotlin Multiplatform.

```kotlin
kotlin {
  // declare targets
  // ...

  sourceSets {
    // ...
    commonMain.dependencies {
      implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-rum:<latest_version>")
    }
  }
}
```

Ensuite, ajoutez les dépendances natives pour iOS.

{% alert level="info" %}
Kotlin 2.0.20 ou supérieur est requis si le suivi des plantages est activé sur iOS. Sinon, en raison de la compatibilité avec `PLCrashReporter`, l'application peut se bloquer si le suivi des plantages est activé.
{% /alert %}

Ajoutez les dépendances du SDK iOS de Datadog suivantes, qui sont nécessaires pour l'étape de liaison :

* `DatadogCore`
* `DatadogRUM`
* `DatadogCrashReporting`

**Remarque** : Les versions de ces dépendances doivent être alignées sur la version utilisée par le SDK Kotlin Multiplatform de Datadog lui-même. Vous pouvez trouver le mappage complet des versions du SDK iOS pour chaque version du SDK Kotlin Multiplatform dans le [guide de compatibilité des versions][7]. Si vous utilisez la version 1.3.0 ou inférieure du SDK Kotlin Multiplatform, ajoutez la dépendance `DatadogObjc` au lieu de `DatadogCore` et `DatadogRUM`.

##### Ajouter les dépendances iOS natives à l'aide du plugin CocoaPods {% #add-native-ios-dependencies-using-the-cocoapods-plugin %}

Si vous utilisez la bibliothèque Kotlin Multiplatform comme dépendance CocoaPods pour votre application iOS, vous pouvez ajouter les dépendances comme suit :

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogCore") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogRUM") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = x.x.x
   }
}
```

##### Ajouter les dépendances iOS natives à l'aide de Xcode {% #add-native-ios-dependencies-using-xcode %}

Si vous intégrez une bibliothèque Kotlin Multiplatform en tant que framework avec une tâche `embedAndSignAppleFrameworkForXcode` Gradle dans le cadre de votre compilation Xcode, vous pouvez ajouter les dépendances nécessaires directement dans Xcode comme suit :

1. Cliquez sur votre projet dans Xcode et accédez à l'onglet {% ui %}Package Dependencies{% /ui %}.
2. Ajoutez la dépendance du package SDK iOS en ajoutant `https://github.com/DataDog/dd-sdk-ios.git` comme URL de package.
3. Sélectionnez la version qui correspond à votre version du SDK Kotlin Multiplatform dans le [guide de compatibilité des versions][7].
4. Cliquez sur la cible d'application nécessaire et ouvrez l'onglet {% ui %}General{% /ui %}.
5. Faites défiler jusqu'à la section {% ui %}Frameworks, Libraries, and Embedded Content{% /ui %} et ajoutez les dépendances mentionnées ci-dessus.
{% /step %}

{% step title="Initialiser le SDK" %}

Dans l'extrait d'initialisation, définissez un nom d'environnement. Pour Android, définissez un nom de variante s'il en existe un. Pour plus d'informations, consultez [Utilisation des tags][6]. Consultez les [autres options de configuration][8] pour initialiser la bibliothèque.

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    ){% region-param key="kotlin_multiplatform_site_config" /%}
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```

Vous pouvez ajuster le taux d'échantillonnage des sessions avec `setSessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention][10] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][11].

{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour respecter le RGPD, le SDK requiert une valeur de consentement au suivi lors de l'initialisation.
Le consentement au suivi peut prendre l'une des valeurs suivantes :

- `TrackingConsent.PENDING` : (par défaut) Le SDK commence à collecter et à regrouper les données, mais ne les envoie pas au
 des données. Le SDK attend la nouvelle valeur de consentement de suivi pour décider quoi faire des données regroupées.
- `TrackingConsent.GRANTED` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
- `TrackingConsent.NOT_GRANTED` : le SDK ne collecte aucune donnée. Vous n'êtes pas en mesure d'envoyer manuellement des logs, des traces ou
 des événements RUM.

Pour mettre à jour le consentement de suivi après l'initialisation du SDK, appelez `Datadog.setTrackingConsent(<NEW CONSENT>)`. Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement de suivi actuel est `TrackingConsent.PENDING` et que vous le faites passer à :

- `TrackingConsent.GRANTED` : le SDK envoie toutes les données actuellement regroupées et les données futures directement à l'endpoint de collecte de données.
- `TrackingConsent.NOT_GRANTED` : le SDK efface toutes les données regroupées et ne collecte aucune donnée future.
{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Pour commencer à envoyer des données RUM, consultez [Activer le module Datadog RUM][9].
{% /step %}

{% /stepper %}

## Envoyer des données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

RUM maintient les données disponibles lorsque l'appareil de l'utilisateur est hors ligne. Dans les zones où la couverture réseau est faible ou lorsque la batterie de l'appareil est trop faible, tous les événements RUM sont d'abord stockés par lots sur l'appareil. 

Chaque lot suit la spécification d'ingestion. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour que le SDK Datadog ne nuise pas à l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.
 
Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour éviter que le SDK n'utilise trop d'espace disque, les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/kotlin-multiplatform/
[3]: /fr/session_replay/mobile/
[4]: /fr/product_analytics/
[5]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[6]: /fr/getting_started/tagging/using_tags/
[7]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[8]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[9]: /fr/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[10]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[11]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
