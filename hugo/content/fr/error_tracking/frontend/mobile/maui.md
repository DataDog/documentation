---
code_lang: maui
code_lang_weight: 55
description: Configurez Error Tracking pour vos applications .NET MAUI.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
title: .NET MAUI Crash Reporting et Error Tracking
type: multi-code-lang
---
## Présentation {#overview}

Error Tracking traite les erreurs collectées à partir du SDK .NET MAUI.

Activez Crash Reporting et Error Tracking pour .NET MAUI afin d'obtenir des rapports de plantage complets, des traces de pile symbolisées en C# et en code natif iOS, des traces de pile Android désobfusquées ainsi que des tendances d'erreurs sur iOS et Android. Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

### Suivi des erreurs C# {#c-error-tracking}

Le suivi des erreurs C# est activé automatiquement dès que RUM est activé — aucune configuration supplémentaire n'est requise. Le SDK capture :

- Exceptions C# non gérées (`AppDomain.UnhandledException`)
- Exceptions de tâche non observées (`TaskScheduler.UnobservedTaskException`)

Vous pouvez également signaler manuellement une erreur avec `DdRum.AddError`.

### Rapports de plantage natifs (facultatif) {#native-crash-reporting-optional}

`NativeCrashReportEnabled` est **uniquement** nécessaire si vous souhaitez également capturer les plantages provenant de code iOS ou Android natif — par exemple, un plantage Objective-C/Swift sur iOS, ou un plantage JNI/Kotlin sur Android. Le suivi des erreurs C# fonctionne sans cela.

Pour activer les rapports de plantage natifs, définissez `NativeCrashReportEnabled = true` dans la configuration du SDK :

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

<div class="alert alert-info">
Quand : <code>NativeCrashReportEnabled = true</code>, une exception C# non gérée qui fait planter une application iOS sur le thread principal est signalée <strong>deux fois</strong>. L'un des rapports est une erreur C# capturée par <code>AppDomain.UnhandledException</code>. L'autre est un plantage natif capturé par l'outil de signalement des plantages d'iOS. Les deux événements partagent la même session et la même vue RUM, vous pouvez donc les corréler dans l'Explorer.
<br><br>Sur Android, le plantage C# est signalé une fois, bien qu'un plantage natif distinct puisse parfois apparaître pendant l'arrêt de l'application.<br><br>Pour ne conserver qu'un des deux, utilisez <a href="/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui"><code>ErrorEventMapper</code></a> pour supprimer la copie qui ne correspond pas à votre workflow. Par exemple, filtrez par <code>Source</code> ou <code>Stacktrace</code> contenu.
</div>

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK .NET MAUI, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration de .NET MAUI][3].

## Obtenez des traces de pile symbolisées {#get-symbolicated-stack-traces}

Pour résoudre les noms de fichiers et les numéros de ligne C#, les adresses de plantage iOS natives et les noms de classes et de méthodes Android obfusqués, importez les fichiers de symboles de votre application dans Datadog. La symbolisation s'effectue ensuite côté serveur lors de chaque événement d'erreur.

| Plateforme | Fichier de symboles | Ce qu'il couvre | Généré par |
|---|---|---|---|
| iOS | `.dSYM` bundle | Plantages natifs et noms des méthodes C# compilées en AOT | `dotnet publish -r ios-arm64` |
| Android | `mapping.txt` | Noms de classes et de méthodes Java/Kotlin obfusqués par R8/ProGuard | `dotnet publish` avec R8 activé (voir [Activer R8 sur Android](#enable-r8-on-android)) |
| iOS et Android | PDB portable (`.pdb`) | Noms de fichiers et numéros de ligne pour les traces de pile C# gérées | `dotnet publish` avec symboles de débogage portables activés |

### Comment fonctionne la symbolisation C# {#how-c-symbolication-works}

Les versions de production de .NET MAUI n'incluent pas les fichiers dont l'environnement d'exécution sur l'appareil a besoin pour associer une trame de pile à un fichier source et à un numéro de ligne. Au lieu de cela, le SDK résout les trames C# côté serveur en utilisant les fichiers PDB portables de votre application :

1. Lors de la compilation, le package `Datadog.Maui` génère un manifeste d'identifiants de débogage (`dd_debug_ids.json`) qui consigne l'identifiant de débogage de chaque assembly fourni avec votre application, puis l'intègre à celle-ci.
2. Au moment de l'exécution, lorsque le SDK signale une erreur C#, il joint l'identifiant de débogage de l'assembly, le jeton de méthode et le décalage IL de chaque trame de pile gérée.
3. Au moment de la publication, le SDK téléverse le PDB portable qui correspond à chaque assembly distribué. Sur les compilations pour appareils iOS, l'éditeur de liens réécrit l'assembly de l'application, si bien que le SDK téléverse le PDB produit par l'éditeur de liens au lieu de la copie antérieure à l'édition des liens qui se trouve dans le répertoire de sortie de compilation.
4. Datadog fait correspondre chaque trame à son PDB portable par identifiant de débogage et résout le nom du fichier et le numéro de ligne.

Sur iOS, les numéros de ligne dépendent des décalages IL signalés par l'environnement d'exécution Mono AOT. Voir [Numéros de ligne C# sur iOS](#c-line-numbers-on-ios).

Les fichiers PDB portables n'ont pas besoin d'être inclus dans l'application. Sur iOS, lorsque le téléversement de symboles est activé, le SDK supprime par défaut tout PDB portable du bundle d'application publié (voir `DatadogKeepPortablePdbs` dans [Configuration](#configuration)).

### Téléversez les symboles avec `datadog-ci` {#upload-symbols-with-datadog-ci}

Le package NuGet `Datadog.Maui` fournit des cibles MSBuild qui téléversent automatiquement les symboles vers Datadog dans le cadre de `dotnet publish`. Pour l'activer :

#### 1. Installez `datadog-ci` {#1-install-datadog-ci}

```bash
npm install -g @datadog/datadog-ci
```

Vérifiez l'installation avec `datadog-ci version`. Le téléversement de PDB portables nécessite `datadog-ci` v5.25.0 ou une version ultérieure. Les versions antérieures n'incluent pas la commande `ppdb-symbols upload`.

#### 2. Définissez votre clé d'API Datadog {#2-set-your-datadog-api-key}

Exportez la clé dans le shell qui exécute `dotnet publish` :

```bash
export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
```

Pour les environnements CI, définissez `DATADOG_API_KEY` comme variable d'environnement protégée/secrète sur votre exécuteur. Ne validez pas la clé dans le contrôle de code source.

Pour les tests locaux, vous pouvez transmettre la clé en tant que propriété MSBuild (`-p:DatadogApiKey=...`), mais **ne définissez pas `DatadogApiKey` dans votre `.csproj`**. Ce fichier est enregistré dans le système de gestion de versions.

#### 3. Activez le téléversement {#3-enable-the-upload}

Définissez `DatadogUploadSymbols=true` soit comme une entrée `<PropertyGroup>` dans votre `.csproj`, soit sur la ligne de commande `dotnet publish`. Les cibles MSBuild s'exécutent automatiquement après la publication. Si `datadog-ci` est manquant ou si la clé d'API n'est pas définie, le téléversement est ignoré avec un message et la compilation se poursuit.

{{< tabs >}}
{{% tab "iOS" %}}

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true
```

Le bundle `.dSYM` généré à côté du `.app` et les PDB portables des assemblys de votre application sont téléversés. Les dSYM ne sont produits que pour les compilations destinées aux appareils (`-r ios-arm64`). `dotnet publish` ne prend pas en charge les compilations pour simulateur (`iossimulator-arm64`) : aucun fichier n'est donc téléversé pour ces compilations, pas même les PDB portables. Pour téléverser des PDB portables à partir d'une compilation pour simulateur, exécutez :

```bash
dotnet build -c Release -f net10.0-ios -r iossimulator-arm64 \
  -p:DatadogUploadSymbols=true "-t:Build;DatadogUploadPortablePdb"
```

{{% /tab %}}
{{% tab "Android" %}}

```bash
dotnet publish -c Release -f net10.0-android \
  -p:DatadogUploadSymbols=true
```

Le fichier `mapping.txt` R8 et les PDB portables des assemblys de votre application sont téléversés. Le fichier de mappage n'est généré que lorsque R8 est activé (voir [Activer R8 sur Android](#enable-r8-on-android)).

{{% /tab %}}
{{< /tabs >}}

Les PDB portables sont téléversés pour les assemblys propres à votre application et les références de projet, c'est-à-dire pour chaque assembly dont le fichier `.pdb` est écrit dans le répertoire de sortie de compilation. Pour inclure les PDB fournis dans les packages NuGet, copiez-les dans le répertoire de sortie de compilation avec `<CopyDebugSymbolFilesFromPackages>true</CopyDebugSymbolFilesFromPackages>`. Le SDK téléverse uniquement les PDB qui correspondent aux assemblys que votre application fournit. Sur Android, les assemblys réécrits par l'outil de réduction de code, tels que `Microsoft.Maui`, n'ont pas de PDB correspondant ; leurs trames n'affichent donc que les noms des méthodes.

Le téléversement de PDB portables nécessite des symboles de débogage portables, ce qui est la valeur par défaut de .NET. Si votre projet le remplace, définissez `<DebugType>portable</DebugType>` pour la configuration que vous publiez.

Téléversez les symboles issus de la même compilation que celle que vous distribuez. Les compilations peuvent recevoir de nouveaux identifiants de débogage même lorsque le code source ne change pas, et c'est toujours le cas pour les compilations iOS Release ; les symboles d'une autre compilation du même code ne correspondent donc pas.

### Activer R8 sur Android {#enable-r8-on-android}

Par défaut, les compilations .NET MAUI Android Release n'exécutent pas R8 ; aucun fichier `mapping.txt` n'est donc généré. Pour l'activer, ajoutez ce qui suit à votre `.csproj` :

```xml
<PropertyGroup Condition="'$(Configuration)' == 'Release'">
  <AndroidLinkTool>r8</AndroidLinkTool>
  <AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>
</PropertyGroup>
```

Le fichier de mappage est généré à `bin/Release/net10.0-android/mapping.txt`.

Le fichier de mappage est téléversé avec la propriété `DatadogServiceName` et le `ApplicationDisplayVersion` de votre application. Pour que Datadog puisse le faire correspondre à vos rapports de plantage, les deux valeurs doivent correspondre au service et à la version que le SDK signale au moment de l'exécution.

### Configuration {#configuration}

Toute la configuration s'effectue via les propriétés MSBuild, soit dans votre `.csproj` `<PropertyGroup>`, soit sur la ligne de commande `dotnet publish` avec `-p:`.

| Propriété | Requis | Par défaut | Description |
|---|---|---|---|
| `DatadogUploadSymbols` | Oui | `false` | Défini sur `true` pour activer le téléchargement des symboles après la publication. |
| `DatadogServiceName` | Non | `$(AssemblyName)` | Nom du service utilisé pour identifier votre application dans Datadog. Doit correspondre au `Service` que vous transmettez à `DdSdkConfiguration` au moment de l'exécution. |
| `DatadogSite` | Non | — | Le site Datadog qui reçoit le téléversement (par exemple, `datadoghq.eu`, `us5.datadoghq.com`). Doit correspondre à la valeur `Site` définie sur `DdSdkConfiguration`. Si elle n'est pas définie, `datadog-ci` lit la variable d'environnement `DATADOG_SITE` ou `DD_SITE`, et utilise `datadoghq.com` par défaut. La définition de cette propriété remplace les deux variables d'environnement. |
| `DatadogApiKey` | Non | — | Clé d'API transmise directement. Si elle n'est pas définie, la variable d'environnement `DATADOG_API_KEY` est utilisée à la place. |
| `DatadogFailOnSymbolUploadError` | Non | `false` | Définissez cette propriété sur `true` pour faire échouer la compilation lorsqu'un téléversement de symboles échoue. Par défaut, les échecs sont signalés sous forme d'avertissements MSBuild. |
| `DatadogKeepPortablePdbs` | Non | `false` | iOS uniquement. S'applique uniquement lorsque `DatadogUploadSymbols=true`. Certaines configurations de débogage (par exemple, `soft-debug`) intègrent le PDB portable à l'intérieur du `.app`. Comme la symbolisation C# utilise le PDB téléversé, le SDK le supprime du bundle par défaut. Définissez cette propriété sur `true` pour le conserver dans le bundle. |

```xml
<PropertyGroup>
  <DatadogServiceName>my-maui-app</DatadogServiceName>
  <DatadogSite>datadoghq.eu</DatadogSite>
</PropertyGroup>
```

Le logger de terminal que `dotnet publish` utilise par défaut masque les informations de sortie. Pour voir les messages de téléchargement Datadog, ajoutez `-v n -tl:off` :

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

Après la publication, un résumé affiche le résultat de chaque téléversement (`uploaded`, `FAILED`, `skipped` ou `not run`).

### Échecs de téléversement {#upload-failures}

Par défaut, un échec de téléversement produit un avertissement MSBuild et la compilation réussit tout de même ; un problème de téléversement des symboles ne bloque donc pas la distribution de votre application. Pour transformer les échecs de téléversement en erreurs de compilation, ce qui est recommandé en CI, transmettez `-p:DatadogFailOnSymbolUploadError=true`.

Après le téléchargement, le traitement des symboles peut prendre jusqu'à 5 minutes. Vous pouvez confirmer leur réception sous [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4].

### Téléverser manuellement des PDB portables {#upload-portable-pdbs-manually}

Datadog recommande d'utiliser les cibles MSBuild ci-dessus, car elles sélectionnent les fichiers PDB appropriés pour vous. Si vous devez effectuer le téléversement lors d'une étape distincte, exécutez :

```bash
datadog-ci ppdb-symbols upload <FOLDER_WITH_PDBS> \
  --debug-id-manifest obj/<CONFIGURATION>/<TARGET_FRAMEWORK>/<RUNTIME_IDENTIFIER>/dd_debug_ids.json
```

Pour les compilations destinées aux appareils iOS, téléversez les fichiers PDB depuis `obj/.../linked/`, et non depuis `bin/`. L'éditeur de liens réécrit vos assemblys, et seuls les PDB qu'il écrit correspondent à l'application que vous distribuez. Le téléversement d'un PDB incorrect produit des numéros de ligne erronés sans aucun avertissement.

## Limitations {#limitations}

### Assemblys C# sans PDB portables {#c-assemblies-without-portable-pdbs}

Les entrées de pile C# ne sont résolues en noms de fichiers et numéros de ligne que pour les assemblys dont le PDB portable a été téléversé. Les entrées de pile provenant d'assemblys .NET Framework, d'assemblys réécrits par l'outil de réduction Android (tels que `Microsoft.Maui`) et d'assemblys tiers dont le PDB ne se trouve pas dans le répertoire de sortie de la compilation ne sont résolues qu'en noms de méthodes.

### Erreurs signalées manuellement {#manually-reported-errors}

Les noms de fichiers et numéros de ligne C# ne sont résolus que pour les erreurs que le SDK capture automatiquement : les exceptions non gérées et les exceptions de tâche non observées. Les erreurs que vous signalez avec `DdRum.AddError` transmettent la trace de pile sous forme de texte ; elles sont donc affichées telles qu'elles ont été signalées, sans noms de fichiers ni numéros de ligne.

### Erreurs C# dans Log Management {#c-errors-in-log-management}

La symbolisation C# s'applique aux erreurs collectées par RUM. Les traces de pile C# envoyées à Log Management ne sont pas symbolisées.

### Numéros de ligne C# sur iOS {#c-line-numbers-on-ios}

Sur iOS, les compilations en configuration Release signalent des entrées de pile C# sans décalage IL. Pour ces entrées de pile, Datadog affiche le nom du fichier et la première ligne de la méthode, et non la ligne exacte qui a levé l'exception.

Pour obtenir les numéros de ligne exacts, compilez l'application avec des informations de débogage (soft-debug) en publiant avec les deux propriétés suivantes :

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -p:MtouchDebug=true -p:MtouchUseLlvm=false
```

Les deux propriétés sont nécessaires : les compilations en configuration Release utilisent LLVM par défaut, et LLVM désactive le soft-debug. Le soft-debug augmente la taille du binaire de l'application et peut ralentir l'application. Les compilations en configuration Debug utilisent le soft-debug par défaut.

Les compilations avec soft-debug intègrent également le PDB portable dans le `.app`. Lorsque le téléversement des symboles est activé, le SDK le supprime du bundle par défaut, car la symbolisation utilise le PDB téléversé. Pour le conserver, définissez `DatadogKeepPortablePdbs=true`.

Sur Android, les compilations en configuration Release signalent des décalages IL ; les entrées de pile C# affichent donc la ligne exacte.

### Taille des fichiers {#file-sizing}

Les bundles dSYM (iOS) peuvent atteindre **2 GB** chacun, non compressés, et chaque archive zip que vous téléversez est limitée à **800 MB**.

### Collecte {#collection}

Le SDK gère les rapports de panne avec les comportements suivants :

- Les crashs ne peuvent être détectés qu'une fois le SDK initialisé. Initialisez le SDK le plus tôt possible dans `MauiProgram.CreateMauiApp`.
- Les crashs RUM doivent être associés à une vue RUM. Si un crash survient avant qu'une vue ne soit visible (ou après que l'application a été mise en arrière-plan par l'utilisateur), le crash est ignoré et n'est pas rapporté. Pour atténuer cela, définissez `TrackBackgroundEvents = true` sur `DdRumConfiguration`.
- Seuls les crashs survenant lors de sessions échantillonnées sont conservés.

### Crashs natifs Android {#android-native-crashes}

Lorsque `NativeCrashReportEnabled = true`, le SDK capture également les crashs natifs (C/C++) sur Android. Le SDK ne téléverse aucun fichier `.so` pour ces crashs.

Dans une application MAUI, la plupart du code natif provient du runtime .NET (`libmonosgen-2.0.so`, `libmonodroid.so`), de la propre bibliothèque NDK de Datadog et du code C# compilé à l'avance (`libaot-*.dll.so`). Aucune information de débogage n'est disponible pour l'environnement d'exécution .NET et les bibliothèques Datadog ; leurs entrées de pile ne sont donc pas symbolisées. Les entrées de pile C# au sein d'un crash natif n'affichent ni les noms de fichiers ni les numéros de ligne, même si vous téléversez les fichiers `libaot-*.dll.so`.

Si vous distribuez vos propres bibliothèques natives C/C++, téléversez leurs fichiers `.so` non dépouillés avec `datadog-ci elf-symbols upload <PATH_TO_SO_DIRECTORY>`.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration de Crash Reporting et d'Error Tracking, déclenchez un crash et confirmez que l'erreur apparaît dans Datadog :

1. Publiez votre application avec `DatadogUploadSymbols=true` et exécutez-la sur un appareil réel ou un émulateur (les dSYM ne sont générés que pour les compilations destinées aux appareils sur iOS).
2. Exécutez du code qui génère une exception non gérée. Par exemple :

   ```csharp
   void OnButtonClicked(object sender, EventArgs e)
   {
       throw new InvalidOperationException("Crash the app");
   }
   ```

3. Après le crash, redémarrez votre application et attendez que le SDK télécharge le rapport de crash.
4. Confirmez l'événement dans [{{< ui >}}Error Tracking{{< /ui >}}][1]. Les entrées de pile C# issues des assemblys de votre application affichent les noms de fichiers et les numéros de ligne, les entrées de pile iOS natives d'une compilation destinée à un appareil sont symbolisées, et les entrées de pile Android obscurcies sont désobscurcies.

## Dépannage {#troubleshooting}

**`Skipping symbol upload — datadog-ci is not installed`** :
Exécutez `npm install -g @datadog/datadog-ci` et vérifiez avec `datadog-ci version`.

**`Skipping symbol upload — DATADOG_API_KEY is not set`** :
Exportez la clé dans votre shell : `export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>`. Vérifiez avec `echo $DATADOG_API_KEY`.

**`Skipping dSYM upload — file not found`** :
Les dSYM ne sont générés que pour les builds d'appareil (`-r ios-arm64`). Les builds pour simulateur ne produisent pas de dSYM. Pour téléverser des PDB portables à partir d'une compilation destinée à un simulateur, consultez l'onglet iOS dans [Activer le téléversement](#3-enable-the-upload).

**`Skipping mapping upload — mapping.txt not found`** :
R8 n'est pas activé pour cette compilation. Ajoutez `<AndroidLinkTool>r8</AndroidLinkTool>` et `<AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>` à votre `.csproj`. Consultez [Activer R8 sur Android](#enable-r8-on-android).

**`Skipping Portable PDB upload — no debug-id manifest found`** :
Le manifeste d'ID de débogage (`dd_debug_ids.json`) est généré pendant la compilation exécutée par `dotnet publish`. Vérifiez que la compilation a réussi et que les symboles de débogage sont activés avec `<DebugType>portable</DebugType>`.

**`Skipping Portable PDB upload — no Portable PDB found`** :
Aucun fichier `.pdb` n'a été écrit dans le répertoire de sortie de la compilation. Confirmez que les symboles de débogage sont activés pour la configuration que vous publiez, avec `<DebugType>portable</DebugType>`.

**Avertissement : aucun PDB portable correspondant à l'assembly distribué n'a été trouvé** :
Pour un ou plusieurs assemblys, aucun des fichiers PDB trouvés ne correspond à l'assembly distribué avec l'application ; par conséquent, les entrées de pile C# de ces assemblys ne sont pas résolues en noms de fichiers et numéros de ligne. La sortie de publication répertorie chaque assembly affecté sur une ligne `not uploading a Portable PDB for <assembly>`. Cela peut se produire lorsque les fichiers PDB proviennent d'une compilation antérieure. Supprimez les répertoires `bin/` et `obj/` et publiez à nouveau.

**Les entrées de pile C# affichent les noms des méthodes, mais pas les noms de fichiers ni les numéros de ligne** :
Vérifiez que le récapitulatif de publication indique le téléversement du PDB portable comme `uploaded`, et que les entrées de pile appartiennent à l'un des assemblys de votre application. Consultez [Assemblys C# sans PDB portables](#c-assemblies-without-portable-pdbs). Si l'erreur a été signalée avec `DdRum.AddError`, consultez [Erreurs signalées manuellement](#manually-reported-errors).

**Les entrées de pile C# sur iOS affichent la première ligne de la méthode au lieu de la ligne qui a levé l'exception** :
Les compilations iOS en configuration Release signalent des entrées de pile C# sans décalage IL. Consultez [Numéros de ligne C# sur iOS](#c-line-numbers-on-ios).

**Aucune sortie Datadog visible lors de la publication** :
Le logger du terminal masque les messages d'information. Ajoutez `-v n -tl:off` à votre commande `dotnet publish`.

**Le téléversement se termine mais les symboles n'apparaissent pas dans Datadog** :
Le traitement des symboles peut prendre jusqu'à 5 minutes. Vérifiez [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/setup/install/?platform=maui
[4]: https://app.datadoghq.com/source-code/setup/symbols