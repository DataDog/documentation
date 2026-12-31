---
code_lang: unity
code_lang_weight: 80
description: Apprenez à suivre les erreurs Unity avec Error Tracking.
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: Code source
  text: Code source dd-sdk-unity
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: En savoir plus sur Error Tracking
title: Unity Crash Reporting et Error Tracking
type: multi-code-lang
---
## Présentation {#overview}

Activez Crash Reporting et Error Tracking pour obtenir des rapports détaillés sur les crashs et des tendances des erreurs avec Real User Monitoring.

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK Datadog Unity, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration d'Unity][3].

Pour activer le signalement des crashs et des erreurs, consultez [Suivre les erreurs et les crashs][7].

## Obtenir des traces de pile désobfusquées et symbolisées {#get-deobfuscated-and-symbolicated-stack-traces}

Les fichiers de mappage permettent de désobfusquer et de symboliser les traces de pile, ce qui facilite le débogage des erreurs. À l'aide d'un identifiant de build unique généré, Datadog associe automatiquement les traces de pile aux fichiers de mappage correspondants. Quel que soit le moment où le fichier de mappage a été téléversé (lors des builds de préproduction ou de production), les informations nécessaires sont disponibles pour assurer un contrôle qualité efficace lors de l'examen des crashs et des erreurs signalés dans Datadog.

### Mappage de fichiers et de lignes avec IL2CPP {#file-and-line-mapping-with-il2cpp}

Lors de l'utilisation du backend IL2CPP (par défaut pour iOS), les traces de pile C# d'Unity manquent d'informations sur les fichiers ou les lignes. Ces informations peuvent être récupérées à partir des fichiers de symboles natifs et d'un fichier de mappage IL2CPP, à condition que les traces de pile C# soient mappées sur des piles natives. Pour activer cette fonctionnalité, cochez l'option {{< ui >}}Perform Native Stack Mapping{{< /ui >}} dans les paramètres de votre projet Unity, dans la section Datadog, et téléversez vos fichiers de symboles et de mappage IL2CPP comme décrit ci-dessous.

**Remarque** : même lorsque cette option est cochée, Native Stack Mapping n'est activé que dans les builds hors développement.

### Téléverser les fichiers de symboles vers Datadog {#upload-symbol-files-to-datadog}

Les rapports de plantage natifs sont collectés dans un format brut et contiennent principalement des adresses mémoire. Pour mapper ces adresses en informations de symboles lisibles, Datadog exige que vous téléversiez des fichiers iOS `.dSYM`, des fichiers NDK `.so`, des fichiers de mappage Proguard Android et/ou un fichier de mappage IL2CPP, qui sont générés lors du processus de build de votre application.

L'outil de ligne de commande [@datadog/datadog-ci][4] permet de téléverser tous les fichiers nécessaires (dSYMs, sos, fichiers de mappage Proguard Android et IL2CPP) en une seule commande.

Tout d'abord, installez l'outil `datadog-ci` en suivant les instructions ci-dessus et créez un fichier `datadog-ci.json` à la racine de votre projet, contenant votre clé d'API et (facultativement) votre site Datadog :

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Comme ce fichier contient votre clé d'API, il ne doit pas être ajouté au contrôle de version.

Vous pouvez également définir les variables d'environnement `DATADOG_API_KEY` et `DATADOG_SITE`.

Ensuite, vous pouvez utiliser la commande suivante pour téléverser tous les fichiers nécessaires à la symbolication et à la désobfuscation de vos rapports de crash :

```sh
# From your build output directory
datadog-ci unity-symbols upload --ios
```

Pour Android, exportez un projet Android (au lieu de compiler l'APK directement) et compilez en utilisant le projet exporté. Vous pouvez ensuite exécuter datadog-ci depuis le répertoire du projet exporté :

```sh
# From your exported project directory
datadog-ci unity-symbols upload --android
```

**Remarque** : téléverser à nouveau une map source ne remplace pas celle existante si l'identifiant de build n'a pas changé.

Pour une liste complète des options, consultez la `datadog-ci` [documentation Unity Symbols][5].

### Lister les fichiers de symboles téléversés {#list-uploaded-symbol-files}

Consultez la page [{{< ui >}}RUM Debug Symbols{{< /ui >}}][6] pour voir tous les symboles téléversés.

## Limitations {#limitations}

Les fichiers de mappage sont limités à **800 MB** chacun, tandis que les fichiers dSYM sont limités à **2 GB** chacun avant compression, dans des archives zip de **800 MB** maximum.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration de Unity Crash Reporting et Error Tracking, provoquez une erreur dans votre application et vérifiez qu'elle apparaît dans Datadog.

1. Assurez-vous de ne pas exécuter une version de développement. Décochez la case {{< ui >}}Development Build{{< /ui >}} dans les paramètres de compilation d'Unity.
2. Exécutez votre application sur un simulateur, un émulateur ou un appareil réel. Si vous utilisez iOS, assurez-vous que le débogueur n'est pas connecté. Sinon, Xcode capture le plantage avant que le SDK Datadog ne le fasse.
3. Exécutez du code contenant une erreur ou un plantage. Par exemple :

   ```cs
   void ThrowError() {
    throw new Exception("My Exception")
   }
   ```

4. Pour les rapports d'erreur obfusqués qui n'entraînent pas de plantage, vous pouvez vérifier la symbolication et la désobfuscation dans [{{< ui >}}Error Tracking{{< /ui >}}][1].
5. Pour les plantages, une fois le plantage survenu, redémarrez votre application et attendez que le SDK Unity téléverse le rapport de plantage dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/setup/install/?platform=unity
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/unity-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity