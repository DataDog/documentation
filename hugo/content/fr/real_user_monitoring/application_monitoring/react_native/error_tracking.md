---
aliases:
- /fr/real_user_monitoring/mobile_and_tv_monitoring/reactnative/error_tracking
- /fr/real_user_monitoring/mobile_and_tv_monitoring/react_native/error_tracking
description: Configurez l'Error Tracking pour vos projets React Native.
further_reading:
- link: real_user_monitoring/error_tracking/
  tag: Documentation
  text: En savoir plus sur Error Tracking
- link: https://www.datadoghq.com/blog/rum-now-offers-react-native-crash-reporting-and-error-tracking/
  tag: Blog
  text: Datadog propose désormais des rapports de plantage et l'Error Tracking pour
    React Native
- link: https://www.datadoghq.com/blog/a-practical-guide-to-react-error-monitoring/
  tag: Blog
  text: Un guide pratique pour la surveillance des erreurs React
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: Code source
  text: Code source de dd-sdk-reactnative
title: Rapports de plantage et Error Tracking pour React Native
---
## Présentation {#overview}

Activez les rapports de plantage et l'Error Tracking pour React Native afin d'obtenir des rapports de plantage complets et des tendances d'erreurs avec le Real User Monitoring. Avec cette fonctionnalité, vous pouvez accéder à :

-   Dashboards et attributs agrégés des plantages React Native
-   Rapports de plantage symbolisés pour React Native (JavaScript et iOS ou Android natif)
-   Analyse des tendances avec l'Error Tracking pour React Native

Afin de symboliser vos traces de pile, téléversez manuellement vos maps source et vos symboles de débogage natifs dans Datadog.

**Remarque :** Cette page concerne les projets React Native standard. Si vous utilisez Expo, consultez plutôt la [documentation sur les rapports de plantage et l'Error Tracking pour Expo][18].

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK React Native, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration de React Native][3].

Pour activer les rapports de plantage JavaScript et natifs, consultez [Suivre les erreurs et les plantages][19].

## Obtenir des traces de pile déobfusquées {#get-deobfuscated-stack-traces}

Les symboles de débogage sont utilisés pour désobfusquer les traces de pile, ce qui facilite le débogage des erreurs. Grâce à un ID de build unique généré, Datadog associe automatiquement les traces de pile aux symboles de débogage correspondants. Cela garantit que, quel que soit le moment où les symboles de débogage ont été téléversés (lors des builds de pré-production ou de production), les informations correctes sont disponibles pour des processus d'assurance qualité efficaces lors de l'examen des plantages et des erreurs signalés dans Datadog.

Pour les applications React Native, la correspondance entre les traces de pile et les maps source repose sur le `debug_id`. S'il n'est pas disponible, elle repose sur une combinaison des champs `service`, `version`, `bundle_name` et `platform`. Parmi toutes les maps source qui correspondent à ces champs, Datadog utilise celle dont la valeur `build_number` est la plus élevée.

Afin de réduire la taille de votre application, son code est minifié lorsqu'il est compilé pour la version finale. Pour lier les erreurs à votre code réel, vous devez téléverser les fichiers de symbolication suivants :

-   Maps source JavaScript pour votre bundle JavaScript iOS
-   Maps source JavaScript pour votre bundle JavaScript Android
-   dSYMs pour votre code natif iOS
-   Fichiers de correspondance Proguard si vous avez activé l'obfuscation de votre code natif Android

Pour configurer votre projet afin d'envoyer automatiquement les fichiers de symbolication, exécutez `npx datadog-react-native-wizard`.

Consultez la [documentation officielle][13] de l'assistant pour connaître les options.

### Utiliser la configuration Datadog Metro {#use-datadog-metro-configuration}

À partir de `@datadog/mobile-react-native@2.10.0` et `@datadog/datadog-ci@v3.13.0`, le SDK exporte un plugin Datadog Metro qui associe un Debug ID unique au bundle de votre application et à sa map source.

Ajoutez-le à votre `metro.config.js` pour permettre une symbolication précise des traces de pile sur Datadog :

```js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

// Your configuration
const config = mergeConfig(getDefaultConfig(__dirname), {});

module.exports = withDatadogMetroConfig(config);
```

### Utilisation de la commande `datadog-ci react-native inject-debug-id` {#use-the-datadog-ci-react-native-inject-debug-id-command}

Comme alternative à la configuration Metro, à partir de `@datadog/mobile-react-native@2.10.0` et `@datadog/datadog-ci@v3.13.0`, vous pouvez utiliser la commande `datadog-ci react-native inject-debug-id` pour associer manuellement un Debug ID unique au bundle de votre application et à sa map source.

Les instructions d'utilisation sont disponibles sur la [page de documentation de la commande][17].

### Options pour vos téléversements {#passing-options-for-your-uploads}

#### Utilisation du script `datadog-sourcemaps.gradle` {#using-the-datadog-sourcemapsgradle-script}

Pour spécifier un nom de service différent, ajoutez le code suivant à votre fichier `android/app/build.gradle`, avant la ligne `apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"` :

```groovy
project.ext.datadog = [
    serviceName: "com.my.custom.service"
]
```

#### Utilisation de la commande `datadog-ci react-native xcode` {#using-the-datadog-ci-react-native-xcode-command}

Les options de la commande `datadog-ci react-native xcode` sont disponibles sur la [page de documentation de la commande][12].

#### Définition d'une version de publication personnalisée {#specifying-a-custom-release-version}

Utilisez la variable d'environnement `DATADOG_RELEASE_VERSION` pour définir une autre version de publication pour vos maps source, à partir de `@datadog/mobile-react-native@2.3.5` et `@datadog/datadog-ci@v2.37.0`.

Lorsque le SDK est initialisé avec un suffixe de version, vous devez remplacer manuellement la version de publication pour que les versions de la map source et de la compilation correspondent.

### Lister les maps source téléversées {#list-uploaded-source-maps}

Consultez la page [{{< ui >}}RUM Debug Symbols{{< /ui >}}][16] pour voir tous les symboles téléversés.

## Limitations {#limitations}

Les maps source et les fichiers de correspondance sont limités à **800 MB** chacun. Chaque fichier dSYM est limité à **2 GB** non compressé, et chaque archive zip de fichiers dSYM que vous téléversez est limitée à **800 MB**.

Pour calculer la taille de vos maps source et de votre bundle, exécutez la commande suivante :

```shell
npx react-native bundle \
  --dev false \
  --platform ios \
  --entry-file index.js \
  --bundle-output build/main.jsbundle \
  --sourcemap-output build/main.jsbundle.map

sourcemapsize=$(wc -c build/main.jsbundle.map | awk '{print $1}')
bundlesize=$(wc -c build/main.jsbundle | awk '{print $1}')
payloadsize=$(($sourcemapsize + $bundlesize))

echo "Size of source maps and bundle is $(($payloadsize / 1000000))MB"
```

Si un répertoire `build` n'existe pas déjà, créez-le d'abord en exécutant `mkdir build`, puis exécutez la commande ci-dessus.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration des rapports de plantage et de l'Error Tracking pour React Native, vous devez provoquer une erreur dans votre application et confirmer qu'elle apparaît dans Datadog.

Pour tester votre implémentation :

1. Exécutez votre application sur un simulateur, un émulateur ou un appareil réel. Si vous utilisez iOS, assurez-vous que le débogueur n'est pas attaché. Sinon, Xcode capture le plantage avant que le SDK Datadog ne le fasse.
2. Exécutez du code provoquant une erreur ou un plantage. Par exemple :

   ```javascript
   const throwError = () => {
    throw new Error("My Error")
   }
   ```

3. Pour les rapports d'erreur obfusqués qui n'entraînent pas de plantage, vous pouvez vérifier la symbolication et la désobfuscation dans [{{< ui >}}Error Tracking{{< /ui >}}][1].
4. Pour les plantages, une fois le plantage survenu, redémarrez votre application et attendez que le SDK React Native téléverse le rapport de plantage dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

Pour vous assurer que vos maps source sont correctement envoyées et liées à votre application, vous pouvez également générer des plantages avec le package [`react-native-performance-limiter`][14].

Installez-le avec yarn ou npm, puis réinstallez vos pods :

```shell
yarn add react-native-performance-limiter # or npm install react-native-performance-limiter
(cd ios && pod install)
```

Provoquez un plantage du thread JavaScript depuis votre application :

```javascript
import { crashJavascriptThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashJavascriptThread('custom error message');
};
```

Reconstruisez votre application pour la version de production afin d'envoyer les nouvelles maps source, provoquez le plantage et attendez que l'erreur apparaisse sur la page [{{< ui >}}Error Tracking{{< /ui >}}][1].

Pour tester l'envoi de vos fichiers dSYM et de correspondance Proguard, provoquez plutôt un plantage du thread principal natif :

```javascript
import { crashNativeMainThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashNativeMainThread('custom error message');
};
```

## Options de configuration supplémentaires {#additional-configuration-options}

### Alternatives à `datadog-react-native-wizard` pour la symbolication {#alternatives-to-datadog-react-native-wizard-for-symbolication}

Si l'utilisation de `datadog-react-native-wizard` n'a pas abouti ou si vous ne souhaitez pas envoyer automatiquement vos fichiers de symbolication à chaque version, suivez les étapes suivantes pour symboliquer les rapports de plantage.

#### Envoyer des maps source JavaScript pour les versions iOS {#upload-javascript-source-maps-on-ios-builds}

Tout d'abord, vous devez installer `@datadog/datadog-ci` en tant que dépendance de développement dans votre projet :

```bash
yarn add -D @datadog/datadog-ci
# or
npm install --save-dev @datadog/datadog-ci
```

{{% collapse-content title="Automatiquement à chaque compilation d'une version de production (React Native >= 0.69)" level="h5" %}}

L'envoi manuel de vos maps source à chaque compilation d'une version de production prend du temps et présente des risques d'erreur. Datadog recommande d'envoyer automatiquement vos maps source à chaque compilation d'une version de production.

Créez un fichier de script nommé `datadog-sourcemaps.sh` à la racine de votre projet contenant ce qui suit :

```shell
#!/bin/sh
set -e

DATADOG_XCODE="../node_modules/.bin/datadog-ci react-native xcode"

/bin/sh -c "$DATADOG_XCODE"
```

Ce script exécute une commande qui se charge de l'envoi des maps source avec tous les paramètres corrects. Pour plus d'informations, consultez la [documentation datadog-ci][12].

Ouvrez votre `.xcworkspace` avec Xcode, puis sélectionnez votre projet > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}. Modifiez le script pour qu'il ressemble à ce qui suit :

```shell
set -e
WITH_ENVIRONMENT="../node_modules/react-native/scripts/xcode/with-environment.sh"
# Add these two lines
REACT_NATIVE_XCODE="./datadog-sourcemaps.sh"
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map

# Edit the next line
/bin/sh -c "$WITH_ENVIRONMENT $REACT_NATIVE_XCODE"
```

Pour que l'envoi fonctionne, vous devez fournir votre clé d'API Datadog. Si vous utilisez un outil en ligne de commande ou un service externe, vous pouvez fournir la clé d'API Datadog au moyen de la variable d'environnement `DATADOG_API_KEY`. Si vous lancez la compilation depuis Xcode, créez un fichier `datadog-ci.json` à la racine de votre projet contenant la clé d'API :

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Vous pouvez également spécifier le site Datadog (tel que `datadoghq.eu`) en tant que variable d'environnement `DATADOG_SITE` ou en tant que clé `datadogSite` dans votre fichier `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Automatiquement à chaque compilation de version (React Native < 0.69)" level="h5" %}}

Ouvrez votre `.xcworkspace` avec Xcode, puis sélectionnez votre projet > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}. Modifiez le script pour qu'il ressemble à ce qui suit :

```shell
set -e

export NODE_BINARY=node
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map
../node_modules/.bin/datadog-ci react-native xcode
```

Ce script exécute une commande qui se charge de l'envoi des maps source avec tous les paramètres corrects. Pour plus d'informations, consultez la [documentation datadog-ci][12].

Pour que l'envoi fonctionne, vous devez fournir votre clé d'API Datadog. Si vous utilisez un outil en ligne de commande ou un service externe, vous pouvez le spécifier en tant que variable d'environnement `DATADOG_API_KEY`. Si vous exécutez la build depuis Xcode, créez un fichier `datadog-ci.json` à la racine de votre projet contenant la clé d'API :

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Vous pouvez également spécifier le site Datadog (tel que `datadoghq.eu`) en tant que variable d'environnement `DATADOG_SITE` ou en tant que clé `datadogSite` dans votre fichier `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Manuellement à chaque compilation" level="h5" %}}

Pour générer une map source, vous devez modifier la phase de compilation Xcode {{< ui >}}Bundle React Native Code and Images{{< /ui >}}.

1. Ouvrez le fichier `ios/YourAppName.xcworkspace` dans Xcode.
2. Dans le panneau de gauche, sélectionnez l'icône {{< ui >}}File{{< /ui >}} et cliquez sur votre projet.
3. Dans le panneau central, sélectionnez {{< ui >}}Build Phases{{< /ui >}} dans la barre supérieure.

Modifiez le script en ajoutant ceci après la ligne `set -e` :

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# leave the rest of the script unchanged
```

Désormais, vous pouvez trouver les maps source de votre bundle à chaque compilation iOS.

Pour trouver le chemin d'accès à votre fichier bundle depuis Xcode, affichez le Report Navigator dans Xcode et filtrez par `BUNDLE_FILE` pour obtenir son emplacement.

L'emplacement habituel est `~/Library/Developer/Xcode/DerivedData/YourAppName-verylonghash/Build/Intermediates.noindex/ArchiveIntermediates/YourAppName/BuildProductsPath/Release-iphoneos/main.jsbundle`, où `YourAppName` est le nom de votre application et `verylonghash` est un hash de 28 lettres.

Pour téléverser les maps source, exécutez ceci depuis votre projet React Native :

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

{{% collapse-content title="Manuellement à chaque compilation (avec Hermes pour React Native < 0.71)" level="h5" %}}

Il existe un bug dans les versions de React Native jusqu'à 0.71 qui génère une map source incorrecte lors de l'utilisation d'Hermes.

Pour résoudre ce problème, vous devez ajouter des lignes supplémentaires **à la toute fin** de la phase de compilation afin de générer un fichier de map source correct.

Modifiez votre phase de compilation comme suit :

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# For React Native 0.70, you need to set USE_HERMES to true for source maps to be generated
export USE_HERMES=true

# keep the rest of the script unchanged

# add these lines to compose the packager and compiler source maps into one file
REACT_NATIVE_DIR=../node_modules/react-native

if [ -f "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh" ]; then
    source "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh"
else
    # Before RN 0.70, the script was named find-node.sh
    source "$REACT_NATIVE_DIR/scripts/find-node.sh"
fi
source "$REACT_NATIVE_DIR/scripts/node-binary.sh"
"$NODE_BINARY" "$REACT_NATIVE_DIR/scripts/compose-source-maps.js" "$CONFIGURATION_BUILD_DIR/main.jsbundle.map" "$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle.map" -o "../$SOURCEMAP_FILE"
```

Pour téléverser la map source, exécutez ceci depuis la racine de votre projet React Native :

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Téléverser les maps source JavaScript lors des compilations Android {#upload-javascript-source-maps-on-android-builds}

{{% collapse-content title="Automatiquement à chaque compilation de version (React Native >= 0.71)" level="h5" %}}

Dans votre fichier `android/app/build.gradle`, ajoutez ce qui suit après la ligne `apply plugin: "com.facebook.react"` :

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

Pour que l'envoi fonctionne, vous devez fournir votre clé d'API Datadog. Vous pouvez la spécifier en tant que variable d'environnement `DATADOG_API_KEY` ou créer un fichier `datadog-ci.json` à la racine de votre projet contenant la clé d'API :

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Vous pouvez également spécifier le site Datadog (tel que `datadoghq.eu`) en tant que variable d'environnement `DATADOG_SITE`, ou en tant que clé `datadogSite` dans votre fichier `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Automatiquement à chaque compilation de version (React Native < 0.71)" level="h5" %}}

Dans votre fichier `android/app/build.gradle`, ajoutez ce qui suit après la ligne `apply from: "../../node_modules/react-native/react.gradle"` :

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

Pour que l'envoi fonctionne, vous devez fournir votre clé d'API Datadog. Vous pouvez la spécifier en tant que variable d'environnement `DATADOG_API_KEY` ou créer un fichier `datadog-ci.json` à la racine de votre projet contenant la clé d'API :

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Vous pouvez également spécifier le site Datadog (tel que `datadoghq.eu`) en tant que variable d'environnement `DATADOG_SITE`, ou en tant que clé `datadogSite` dans votre fichier `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Manuellement à chaque compilation" level="h5" %}}

Sur Android, le fichier de map source se trouve à `android/app/build/generated/sourcemaps/react/release/index.android.bundle.map`.
L'emplacement du fichier bundle dépend de vos versions de React Native (RN) et de l'Android Gradle Plugin (AGP) :

-   RN >= 0.71 et AGP >= 7.4.0 : `android/app/build/generated/assets/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN >= 0.71 et AGP < 7.4.0 : `android/app/build/ASSETS/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN < 0.71 : `android/app/build/generated/assets/react/release/index.android.bundle`

La version de l'Android Gradle Plugin est spécifiée dans le fichier `android/build.gradle` sous `com.android.tools.build:gradle`, par exemple : `classpath("com.android.tools.build:gradle:7.3.1")`.

Si votre application possède des variantes plus complètes, remplacez `release` par le nom de votre variante dans les chemins.
Si vous avez spécifié un `bundleAssetName` dans votre configuration React dans `android/app/build.gradle`, remplacez `index.android.bundle` par sa valeur.

Après la compilation, envoyez votre map source en exécutant cette commande depuis la racine de votre projet React Native :

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the versionName from android/app/build.gradle
export BUILD=100 # replace by the versionCode from android/app/build.gradle
export BUNDLE_PATH=android/app/build/generated/assets/react/release/index.android.bundle
export SOURCEMAP_PATH=android/app/build/generated/sourcemaps/react/release/index.android.bundle.map

yarn datadog-ci react-native upload --platform android --service $SERVICE --bundle $BUNDLE_PATH --sourcemap $SOURCEMAP_PATH --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Téléverser les fichiers dSYM iOS {#upload-ios-dsym-files}

{{% collapse-content title="Manuellement à chaque compilation" level="h5" %}}

Pour plus d'informations, consultez la [documentation sur les rapports de plantage iOS et Error Tracking][4].

{{% /collapse-content %}}

#### Téléverser les fichiers de mapping Proguard Android {#upload-android-proguard-mapping-files}

Tout d'abord, assurez-vous que la minification Proguard est activée sur votre projet. Par défaut, elle n'est pas activée sur les projets React Native.

Pour plus d'informations, consultez [la documentation React Native sur Proguard][5].

Si vous avez encore un doute, vous pouvez vérifier si l'exécution de `(cd android && ./gradlew tasks --all) | grep minifyReleaseWithR8` renvoie quelque chose. Si c'est le cas, la minification est activée.

{{% collapse-content title="Manuellement à chaque compilation" level="h5" %}}

Dans votre fichier `android/app/build.gradle`, ajoutez la [dernière version du plugin][15] et configurez-le **en haut du fichier** :

```groovy
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
}

datadog {
    checkProjectDependencies = "none" // this is needed in any case for React Native projects
}
```

Pour que l'envoi fonctionne, vous devez fournir votre clé d'API Datadog. Vous pouvez la spécifier sous forme de variable d'environnement `DATADOG_API_KEY` ou créer un fichier `datadog-ci.json` à la racine de votre projet contenant la clé d'API :

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Vous pouvez également spécifier le site Datadog (tel que `datadoghq.eu`) en tant que variable d'environnement `DATADOG_SITE`, ou en tant que clé `datadogSite` dans votre fichier `datadog-ci.json`.
Pour plus d'informations, consultez le [Datadog Android SDK Gradle Plugin][6].

Pour exécuter le plugin après une compilation, lancez `(cd android && ./gradlew app:uploadMappingRelease)`.

{{% /collapse-content %}}

{{% collapse-content title="Automatiser le téléversement à chaque compilation" level="h5" %}}

Installez le plugin comme à l'étape précédente.

Trouvez la boucle sur `applicationVariants` dans le fichier `android/app/build.gradle`. Elle devrait ressembler à `applicationVariants.all { variant ->`.

À l'intérieur de la boucle, ajoutez l'extrait suivant :

```groovy
if (project.tasks.findByName("minify${variant.name.capitalize()}WithR8")) {
    tasks["minify${variant.name.capitalize()}WithR8"].finalizedBy { tasks["uploadMapping${variant.name.capitalize()}"] }
}
```

**Remarque** : le re-téléversement d'une map source ne remplace pas celle existante si la version n'a pas changé.

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/application_monitoring/react_native/
[4]: /fr/real_user_monitoring/application_monitoring/ios/error_tracking/?tabs=cocoapods#symbolicate-crash-reports
[5]: https://reactnative.dev/docs/signed-apk-android#enabling-proguard-to-reduce-the-size-of-the-apk-optional
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://github.com/cwhenderson20/react-native-crash-tester
[9]: https://fastlane.tools/
[10]: https://appcenter.ms/
[11]: https://www.bitrise.io/
[12]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/react-native#xcode
[13]: https://github.com/DataDog/datadog-react-native-wizard
[14]: https://github.com/DataDog/react-native-performance-limiter
[15]: https://plugins.gradle.org/plugin/com.datadoghq.dd-sdk-android-gradle-plugin
[16]: https://app.datadoghq.com/source-code/setup/rum
[17]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/react-native#inject-debug-id
[18]: /fr/error_tracking/frontend/mobile/expo/
[19]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native