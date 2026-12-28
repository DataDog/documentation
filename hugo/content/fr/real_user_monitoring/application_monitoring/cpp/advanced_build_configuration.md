---
description: Configurez la compilation du SDK C++ de Datadog pour les projets non-CMake,
  personnalisez les options CMake et comprenez les exigences de l'éditeur de liens
  spécifiques à la plateforme.
further_reading:
- link: /real_user_monitoring/setup/install/?platform=cpp
  tag: Documentation
  text: Configuration du monitoring C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Code source
  text: Code source pour dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentation
  text: Explorer le service Datadog RUM
title: Configuration de compilation avancée C / C++
---
## Présentation {#overview}

Cette page couvre les sujets de configuration de la compilation au-delà de la configuration CMake standard décrite dans [Configuration du monitoring C / C++][1]. Elle inclut des instructions pour intégrer le SDK dans des projets qui n'utilisent pas CMake.

## Cibles CMake et datadog_enable() {#cmake-targets-and-datadog-enable}

Pour ajouter le SDK en tant que dépendance dans votre projet CMake, passez votre cible exécutable à `datadog_enable()` :

```cmake
add_executable(my-app main.cpp)
datadog_enable(my-app)
```

Cette fonction ajoute le SDK en tant que dépendance tout en configurant des étapes de compilation supplémentaires selon les besoins de votre configuration de compilation<!--CRASHPAD--, such as deploying a crash handler executable when using Crashpad--CRASHPAD-->.

Si vous préférez configurer les dépendances CMake directement, vous pouvez utiliser la cible `Datadog::sdk` :

```cmake
target_link_libraries(my-app PRIVATE Datadog::sdk)
```

Consultez [`DatadogConvenience.cmake`][2] pour une définition complète de `datadog_enable()`.

## Règles d'installation CMake et datadog_install() {#cmake-installation-rules-and-datadog-install}

Selon la configuration de compilation, vous devrez peut-être empaqueter des fichiers supplémentaires avec les versions installables de votre application.

<!--CRASHPAD--
- If you build the SDK as a shared library, your application will need to load `.so`/`.dylib`/`.dll` files at runtime.
- When using Crashpad, an additional crash handler executable must be distributed with your application.
--CRASHPAD-->

Si vous utilisez `install()` pour définir les règles d'installation de votre projet CMake, appelez `datadog_install()` :

```cmake
install(TARGETS my-app RUNTIME DESTINATION bin LIBRARY DESTINATION lib)
datadog_install(my-app
   RUNTIME_DESTINATION bin  # Optional, defaults to CMAKE_INSTALL_BINDIR if set
   LIBRARY_DESTINATION lib  # Optional, defaults to CMAKE_INSTALL_LIBDIR if set
                            # (Not used for Windows or static-library builds)
)
```

Cette fonction déploie tous les artefacts d'exécution requis avec le binaire de votre application lors de l'utilisation de `cmake --install` ou de la création de cibles « install » générées.

Consultez [`DatadogConvenience.cmake`][2] pour une définition complète de `datadog_install()`.

## Personnalisation de la compilation du SDK {#customizing-the-sdk-build}

Vous pouvez personnaliser la compilation du SDK avec des options CMake lors de la compilation à partir du code source en utilisant `FetchContent` ou lors de la création de binaires précompilés pour une compilation sans CMake :

- Dans un fichier `CMakeList.txt` ou `.cmake` : `set(DD_CRASH_MODE inprocess)`
- Lors de la configuration du projet avec `cmake` : `cmake -DDD_CRASH_MODE=inprocess ...`
- Dans l'interface graphique CMake

Voici plusieurs options importantes à prendre en compte lors de la compilation du SDK à partir du code source.

<table>
  <colgroup>
    <col style="width:25%">
    <col style="width:75%">
  </colgroup>
  <thead>
    <tr><th>Option</th><th>Description</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CMAKE_BUILD_TYPE</code></td>
      <td>
        Il s'agit d'une option CMake standard, généralement <code>RelWithDebInfo</code> ou <code>Release</code> pour les versions de production. Si vous intégrez le SDK en tant que dépendance avec <code>FetchContent</code>, vous devez définir cette option dans la configuration de compilation de votre projet.
      </td>
    </tr>
    <tr>
      <td><code>DD_BUILD_SHARED</code></td>
      <td>
        <code>OFF</code> : Le SDK est compilé en tant que bibliothèque statique.<br>
        <code>ON</code> : Le SDK est compilé en tant que bibliothèque partagée/dynamique.<br>
        Par défaut, prend la valeur de <code>BUILD_SHARED_LIBS</code>, qui vaut <code>OFF</code> par défaut.
      </td>
    </tr>
    <tr>
      <td><code>DD_CRASH_MODE</code></td>
      <td>
        <code>inprocess</code> <i>(par défaut)</i> : Le SDK utilise un gestionnaire intégré au processus pour détecter les plantages.<br>
        <!--CRASHPAD--<code>crashpad</code> : Le SDK lance un exécutable distinct pour détecter les plantages.<br>--CRASHPAD-->
        <code>noop</code> : Le SDK ne détecte pas les plantages.</li>
      </td>
    </tr>
    <tr>
      <td><code>DD_HTTP_USE_SYSTEM_LIBCURL</code></td>
      <td>
        <code>OFF</code> : libcurl est compilé à partir du code source sous forme de bibliothèque statique et lié au SDK.<br>
        <code>ON</code> : Le SDK utilise les bibliothèques partagées de libcurl installées sur le système.<br>
        La valeur par défaut est <code>OFF</code> pour les compilations sous Windows, <code>ON</code> pour Linux et macOS.
      </td>
    </tr>
  </tbody>
</table>

Pour obtenir la liste complète des options de configuration, consultez le [code source du SDK][3].

## Intégration du SDK dans un système de compilation autre que CMake {#integrating-the-sdk-into-a-non-cmake-build}

Si votre application n'est pas compilée avec CMake, vous pouvez la lier à `libddsdkcpp.a` (ou `ddsdkcpp.lib` sous Windows) à l'aide du système de compilation de votre projet. Vous disposez de deux options pour obtenir une version du SDK prête à être liée :

1. **Utiliser des binaires précompilés :** téléchargez une version officiellement publiée par Datadog.
2. **Compiler à partir du code source :** clonez le SDK et compilez-le vous-même.

### Utilisation de binaires précompilés {#using-precompiled-binaries}

Depuis la page [GitHub Releases][4] du SDK, trouvez la version choisie, puis téléchargez l'archive correspondant à votre plateforme. Extrayez son contenu dans un répertoire de votre projet : l'exemple ci-dessous utilise `external/datadog-sdk/`. 

### Compilation à partir du code source {#building-from-source}

Vous pouvez également compiler vos propres binaires du SDK. Clonez le SDK, configurez-le avec les [options CMake](#customizing-the-sdk-build) souhaitées, lancez une compilation, puis utilisez `cmake --install` pour le déployer dans un répertoire au sein de votre projet. Par exemple :

{{< tabs >}}
{{% tab "POSIX" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo -S . -B build
cmake --build build
cmake --install build --prefix "$YOUR_PROJECT/external/datadog-sdk/"
```
{{% /tab %}}
{{% tab "Windows" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -G"Visual Studio 17 2022" -S . -B build
cmake --build build --config RelWithDebInfo
cmake --install build --config RelWithDebInfo --prefix "%YOUR_PROJECT%\external\datadog-sdk"
```
{{% /tab %}}
{{< /tabs >}}

Cela remplit `external/datadog-sdk/`, en plaçant tous les fichiers requis dans `include/`, `lib/`, etc.

### Configuration des dépendances du compilateur et de l'éditeur de liens {#configuring-compiler-and-linker-dependencies}

Après avoir préparé une version redistribuable du SDK, apportez les modifications suivantes à la configuration de compilation de votre projet :

- **Répertoires d'inclusion :** Ajoutez `external/datadog-sdk/include/`
- **Répertoires de bibliothèques :** Ajoutez `external/datadog-sdk/lib/`
- **Bibliothèques à lier :** Ajoutez `-lddsdkcpp` sur POSIX ; `ddsdkcpp.lib` sous Windows

Vous devrez peut-être également ajouter quelques autres bibliothèques, selon votre plateforme :

{{< tabs >}}
{{% tab "Linux" %}}

Sous Linux, la liaison avec le SDK nécessite :

- `-luuid`
- `-lcurl` (sauf si le SDK est compilé avec `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`)

{{% /tab %}}
{{% tab "macOS" %}}

Sous macOS, la liaison avec le SDK nécessite :

- `-framework CoreFoundation`
- `-lcurl` (sauf si le SDK est compilé avec `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`)
{{% /tab %}}
{{% tab "Windows" %}}

Sous Windows, la liaison avec le SDK nécessite :

- `ole32.lib`
- `wbemuuid.lib`

MSVC devrait inclure ces bibliothèques automatiquement grâce aux directives `#pragma`.

{{% /tab %}}
{{< /tabs >}}

### Déploiement de fichiers supplémentaires {#deploying-additional-files}

Si vous avez compilé le SDK en tant que bibliothèque partagée, incluez la bibliothèque partagée avec votre application :

- **Linux :** `libddsdkcpp.so`
- **macOS :** `libddsdkcpp.dylib`
- **Windows :** `ddsdkcpp.dll`

Sous macOS et Linux, le chemin de recherche d'exécution de votre exécutable doit également inclure l'emplacement de ce fichier.

<!--CRASHPAD--
If using `DD_CRASH_MODE=crashpad`, you'll also need to copy the crashpad handler executable to the same directory as your application's executable.
--CRASHPAD-->

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/cmake/DatadogConvenience.cmake
[3]: https://github.com/DataDog/dd-sdk-cpp
[4]: https://github.com/DataDog/dd-sdk-cpp/releases