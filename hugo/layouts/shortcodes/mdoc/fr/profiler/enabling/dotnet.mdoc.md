<!--
.NET profiler setup — self-contained.
Includes its own Requirements, Installation, Enabling the Profiler, and Configuration sections.
-->

Le profileur est fourni avec les SDK Datadog. Si vous utilisez déjà [APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions des langages et traceurs pris en charge][2].

Systèmes d'exploitation pris en charge pour .NET Framework
: Windows 10{% br /%}
Windows Server à partir de la version 2012

Systèmes d'exploitation pris en charge pour .NET Core et .NET 5+
: Linux avec glibc 2.17+ (par exemple, CentOS 7+) ou avec musl (Alpine){% br /%}
Windows 10{% br /%}
Windows Server à partir de la version 2012

Serverless
: Azure App Service Windows et Linux - Web Apps uniquement, les Function Apps ne sont pas prises en charge

Runtimes .NET pris en charge (applications 64 bits)
: .NET Framework 4.6.1+{% br /%}
.NET Core 2.1, 3.1{% br /%}
.NET 5{% br /%}
.NET 6{% br /%}
.NET 7{% br /%}
.NET 8{% br /%}
.NET 9{% br /%}
.NET 10

{% alert level="danger" %}
Pour les conteneurs, **plus d'un cœur** est requis. Consultez la [documentation de dépannage][3] pour plus de détails.
{% /alert %}

Langues prises en charge
: Tout langage ciblant le runtime .NET, tel que C#, F# et Visual Basic.

Les fonctionnalités de profilage suivantes sont disponibles dans les versions minimales suivantes de la bibliothèque `dd-trace-dotnet` :

| Fonctionnalité                    | Version `dd-trace-dotnet` requise | Versions de runtime .NET requises                                                           |
|----------------------------|------------------------------------|------------------------------------------------------------------------------------------|
| Profilage du temps écoulé        | 2.7.0+                             | Toutes les versions de runtime prises en charge.                                                          |
| Profilage CPU              | 2.15.0+                            | Toutes les versions de runtime prises en charge.                                                          |
| Consommation CPU du GC         | 3.19.0+                            | .NET 5+                                                          |
| Profilage des exceptions       | 2.31.0+                            | Toutes les versions de runtime prises en charge.                                                          |
| Profilage des allocations      | 3.12.0+ / 3.28.0+                  | .NET Framework (nécessite Datadog Agent 7.51+ et 3.12.0+) / .NET 6+ (nécessite 2.18.0+ mais Datadog recommande .NET10 avec 3.28+).   |
| Profilage de la contention de verrou  | 2.49.0+                            | .NET Framework (nécessite Datadog Agent 7.51+) et .NET 5+                                |
| Profilage du tas en direct        | 3.28.0+                            | .NET 7+ mais Datadog recommande .NET 10+.                                                                                  |
| [Intégration Trace vers Profiling][4]         | 2.30.0+                            | Toutes les versions de runtime prises en charge.                                                          |
| [Profilage des endpoints][5]  | 2.15.0+                            | Toutes les versions de runtime prises en charge.                                                          |
| Chronologie                  | 2.30.0+ (et 3.19.0+ pour les requêtes HTTP sortantes de plus de 50 ms en version bêta et les événements de début/fin de thread)     | Toutes les versions de runtime prises en charge (sauf .NET 5+ requis pour les détails du garbage collection et .NET 7+ requis pour les requêtes HTTP sortantes). |
| [Enquête sur les fuites de mémoire][6] | 3.33.0+      | .NET 6+ (en préversion)  |

- Le profilage des allocations et de la contention de verrou pour .NET Framework nécessite que le Datadog Agent et les applications profilées s'exécutent sur la même machine.
- En raison d'une limitation de .NET Framework, le profilage des allocations n'affiche pas la taille des allocations. Au lieu de cela, il affiche uniquement le nombre.
- Le profilage des allocations et du tas en direct est disponible dans .NET 10. Pour les autres versions précédentes de .NET, la distribution statistique de l'échantillonnage des allocations peut ne pas être précise ; attendez-vous donc à ce que les objets plus volumineux soient représentés plus souvent.
- Continuous Profiler n'est pas pris en charge pour AWS Lambda.
- Continuous Profiler ne prend pas en charge ARM64.

{% alert level="danger" %}
Contrairement à l'APM, Continuous Profiler n'est pas activé par défaut lorsque le package APM est installé. Vous devez l'activer explicitement pour les applications que vous souhaitez profiler.
{% /alert %}

## Installation {% #installation %}

Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][7]. Le profileur est fourni avec le SDK (à partir de la v2.8.0) ; si vous utilisez déjà [l'APM pour collecter des traces][1] pour votre application, vous pouvez donc ignorer l'installation de la bibliothèque et passer directement à [Activation du profileur](#enabling-the-profiler).

Sinon, installez le profileur en suivant les étapes ci-dessous, en fonction de votre système d'exploitation.

{% alert level="danger" %}
L'instrumentation automatique de Datadog repose sur l'API de profilage .NET CLR. Comme cette API n'autorise qu'un seul abonné, n'exécutez qu'une seule solution APM dans votre environnement d'application.
{% /alert %}

Vous pouvez installer le profileur .NET Datadog à l'échelle de la machine afin que tous les services sur la machine puissent être instrumentés, ou vous pouvez l'installer par application pour permettre aux développeurs de gérer l'instrumentation via les dépendances de l'application. Pour consulter les instructions d'installation à l'échelle de la machine, cliquez sur l'onglet **Windows** ou **Linux**. Pour consulter les instructions d'installation par application, cliquez sur l'onglet **NuGet**.

{% tabs %}

{% tab label="Linux avec Single Step APM Instrumentation" %}
1. Avec [Single Step APM Instrumentation][8], il n'y a rien d'autre à installer. Accédez à [Activation du profileur](#enabling-the-profiler) pour voir comment activer le profileur pour une application.

{% alert level="danger" %}
Si l'APM a déjà été installé manuellement, vous devez le désinstaller en supprimant les variables d'environnement suivantes :{% br /%}
- `CORECLR_ENABLE_PROFILING`{% br /%}
- `CORECLR_PROFILER`{% br /%}
- `CORECLR_PROFILER_PATH`{% br /%}
- La valeur qui pointe vers `Datadog.Linux.ApiWrapper.x64.so` dans `LD_PRELOAD`{% br /%}
{% br /%}
Par exemple, si vous définissez ces variables d'environnement dans votre dockerfile pour un service, vous devez les supprimer pour éviter les conflits avec Single Step Instrumentation.
Si ces variables d'environnement sont toujours définies, la version précédemment installée correspondante est utilisée silencieusement à la place de celle installée avec Single Step Instrumentation.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
Pour installer le profileur .NET à l'échelle de la machine :

1. Téléchargez le dernier [package .NET Tracer][9] qui prend en charge votre système d'exploitation et votre architecture.

2. Exécutez l'une des commandes suivantes pour installer le package et créer le répertoire de logs .NET `/var/log/datadog/dotnet` avec les autorisations appropriées :

   Debian ou Ubuntu
   : `sudo dpkg -i ./datadog-dotnet-apm_<TRACER_VERSION>_amd64.deb && sudo /opt/datadog/createLogPath.sh`

   CentOS 7+ ou Fedora
   : `sudo rpm -Uvh datadog-dotnet-apm<TRACER_VERSION>-1.x86_64.rpm && sudo /opt/datadog/createLogPath.sh`

   Alpine ou autres distributions basées sur musl
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm<TRACER_VERSION>-musl.tar.gz && sudo sh /opt/datadog/createLogPath.sh`

   Autres distributions
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && sudo /opt/datadog/createLogPath.sh`
{% /tab %}

{% tab label="Windows" %}
Pour installer le profileur .NET à l'échelle de la machine :

1. Installez ou mettez à niveau vers la dernière version à l'aide du [programme d'installation MSI de surveillance .NET][9]. Continuous Profiler prend en charge Windows 64 bits, vous avez donc besoin d'un fichier tel que `datadog-dotnet-apm-<VERSION>-x64.msi`.

2. Exécutez le programme d'installation avec des privilèges d'administrateur.
{% /tab %}

{% tab label="NuGet" %}
{% alert level="danger" %}
Cette installation n'instrumente pas les applications s'exécutant dans IIS. Pour les applications s'exécutant dans IIS, suivez la procédure d'installation sur l'ensemble de la machine sous Windows.
{% /alert %}

Pour installer le profileur .NET par application :

1. Ajoutez le `Datadog.Trace.Bundle` [package NuGet][10] à votre application.
{% /tab %}

{% tab label="Azure App Service" %}
{% alert level="danger" %}
Seules les Web Apps sont prises en charge. Les fonctions ne sont pas prises en charge.
{% /alert %}

Pour installer le profileur .NET par application web :
1. Installez l'extension Datadog APM pour Azure App Service [pour Windows][11] ou utilisez la [configuration Linux][12] pour votre application web.
{% /tab %}

{% /tabs %}

## Activer le profileur {% #enabling-the-profiler %}

{% alert level="danger" %}
Datadog ne recommande pas d'activer le profileur au niveau de la machine ou pour toutes les applications IIS. Si vous l'avez activé à l'échelle de la machine, consultez la [documentation de dépannage][13] pour obtenir des informations sur la réduction de la surcharge associée à l'activation du profileur pour toutes les applications système.
{% /alert %}

{% tabs %}

{% tab label="Linux avec instrumentation APM en une étape" %}
Avec [Instrumentation APM en une étape][8], seul `DD_PROFILING_ENABLED` doit être défini pour activer le profileur pour une application.

```text
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

Voici les valeurs prises en charge pour la variable d'environnement `DD_PROFILING_ENABLED` :

| Valeur                         | Description                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `1` ou `true`                 | Activez le profileur.                                                                                                |
| `Auto`                        | Activez le profileur si et seulement si (1) une trace a été créée et (2) l'application dure plus de 30 secondes. |
| `0` ou `false`                | Désactivez le profileur.                                                                                                 |

{% alert %}
La valeur Auto vise à éviter de profiler les processus de courte durée sans aucune trace. Cette fonctionnalité est en préversion.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
Définissez les variables d'environnement requises suivantes pour que l'instrumentation automatique s'attache à votre application :

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
DD_DOTNET_TRACER_HOME=/opt/datadog
LD_PRELOAD=/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

Pour les applications autonomes, redémarrez manuellement l'application comme vous le feriez normalement.

Facultatif : configurez [Source Code Integration][14] pour associer vos données de profilage à vos dépôts Git.

Quelques minutes après le démarrage de votre application, vos profils apparaissent sur la [page Datadog APM > Profiler][15]. Si ce n'est pas le cas, consultez le guide de [dépannage][16].
{% /tab %}

{% tab label="Internet Information Services (IIS)" %}
Définissez les variables d'environnement nécessaires pour configurer et activer le profileur.
Pour activer le profileur pour les applications IIS, il est nécessaire de définir la variable d'environnement `DD_PROFILING_ENABLED` dans le Registre sous les nœuds `HKLM\System\CurrentControlSet\Services\WAS` et `HKLM\System\CurrentControlSet\Services\W3SVC`.

{% alert %}
À partir de la version 2.14.0, vous n'avez pas besoin de définir `CORECLR_PROFILER` ou `COR_PROFILER` si vous avez installé le SDK à l'aide du MSI.
{% /alert %}

**Avec l'Éditeur du Registre :**

Dans l'Éditeur du Registre, modifiez la valeur multichaîne appelée `Environment` dans les nœuds `HKLM\System\CurrentControlSet\Services\WAS` et `HKLM\System\CurrentControlSet\Services\W3SVC`, puis définissez les données de cette valeur comme suit :

Pour .NET Core et .NET 5+ :

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="Utilisation de l'Éditeur du Registre pour créer des variables d'environnement pour une application .NET Core dans IIS" style="width:90%" /%}

Pour .NET Framework :

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="Utilisation de l'Éditeur du Registre pour créer des variables d'environnement pour une application .NET Framework dans IIS" style="width:90%" /%}

Les variables d'environnement sont appliquées à *toutes* les applications IIS. À partir d'IIS 10, vous pouvez définir des variables d'environnement pour chaque application IIS dans le [fichier `C:\Windows\System32\inetsrv\config\applicationhost.config`][17]. Consultez la [documentation Microsoft][18] pour plus de détails.

Arrêtez et démarrez complètement IIS en exécutant les commandes suivantes en tant qu'administrateur :

```shell
net stop /y was
net start w3svc
```

{% alert level="danger" %}
Utilisez les commandes `stop` et `start`. Une réinitialisation ou un redémarrage ne fonctionne pas toujours.
{% /alert %}

Facultatif : configurez [Source Code Integration][14] pour connecter vos données de profilage à vos dépôts Git.

Quelques minutes après le démarrage de votre application, vos profils apparaissent sur la [page Datadog APM > Profiler][15]. Si ce n'est pas le cas, consultez le guide de [dépannage][16].
{% /tab %}

{% tab label="Services Windows" %}
Définissez les variables d'environnement nécessaires pour configurer et activer le profileur. Pour activer le profileur pour votre service, il est nécessaire de définir la variable d'environnement `DD_PROFILING_ENABLED` dans la clé de Registre associée au service. Si le profileur s'exécute seul (le SDK est désactivé), vous pouvez éventuellement ajouter les variables d'environnement `DD_SERVICE`, `DD_ENV` et `DD_VERSION`.

{% alert %}
À partir de la v2.14.0, vous n'avez pas besoin de définir `CORECLR_PROFILER` ou `COR_PROFILER` si vous avez installé le SDK à l'aide du MSI.
{% /alert %}

**Avec l'Éditeur du Registre :**

Dans l'Éditeur du Registre, créez une valeur multichaîne appelée `Environment` dans la clé `HKLM\System\CurrentControlSet\Services\MyService` et définissez les données de cette valeur comme suit :

Pour .NET Core et .NET 5+ :

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="Utilisation de l'Éditeur du Registre pour créer des variables d'environnement pour un service Windows" style="width:90%" /%}

Pour .NET Framework :

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="Utilisation de l'Éditeur du Registre pour créer des variables d'environnement pour un service Windows" style="width:90%" /%}

**Avec un script PowerShell :**

Pour .NET Core et .NET 5+ :

```powershell
[string[]] $v = @(
    "CORECLR_ENABLE_PROFILING=1",
    "CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

Pour .NET Framework :

```powershell
[string[]] $v = @(
    "COR_ENABLE_PROFILING=1",
    "COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

Facultatif : configurez [Source Code Integration][14] pour connecter vos données de profilage à vos dépôts Git.

Quelques minutes après le démarrage de votre application, vos profils apparaissent sur la [page Datadog APM > Profiler][15]. Si ce n'est pas le cas, consultez le guide de [dépannage][16].
{% /tab %}

{% tab label="Applications Windows autonomes" %}
{% alert %}
À partir de la v2.14.0, vous n'avez pas besoin de définir `CORECLR_PROFILER` ou `COR_PROFILER` si vous avez installé le SDK à l'aide du MSI.
{% /alert %}

Définissez les variables d'environnement nécessaires pour configurer et activer le profileur pour une application qui n'est pas un service, telle qu'une application console, ASP.NET (Core), Windows Forms ou WPF. Pour activer le profileur pour les applications autonomes, il est nécessaire de définir la variable d'environnement `DD_PROFILING_ENABLED`. Si le profileur s'exécute seul (le SDK est désactivé), vous pouvez éventuellement définir les variables d'environnement `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. L'approche recommandée consiste à créer un fichier de commandes qui définit ces variables et démarre l'application, puis à exécuter votre application à l'aide de ce fichier de commandes.

Pour .NET Core et .NET 5+ :

```shell
SET CORECLR_ENABLE_PROFILING=1
SET CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

Pour .NET Framework :

```shell
SET COR_ENABLE_PROFILING=1
SET COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

Facultatif : configurez [Source Code Integration][14] pour connecter vos données de profilage à vos dépôts Git.

Quelques minutes après le démarrage de votre application, vos profils apparaissent sur la [page Datadog APM > Profiler][15]. Si ce n'est pas le cas, consultez le guide de [dépannage][16].
{% /tab %}

{% tab label="NuGet" %}
Définissez les variables d'environnement requises suivantes pour que le profileur puisse se rattacher à votre application :

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=<System-dependent path>
DD_PROFILING_ENABLED=1
LD_PRELOAD=<System-dependent path>
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
DD_DOTNET_TRACER_HOME=<APP_DIRECTORY>/datadog
```

La valeur de l'espace réservé `<APP_DIRECTORY>` est le chemin d'accès au répertoire contenant les fichiers `.dll` de l'application. La valeur de la variable d'environnement `CORECLR_PROFILER_PATH` varie en fonction du système sur lequel l'application s'exécute :

| Système d'exploitation et architecture du processus | Valeur de CORECLR_PROFILER_PATH | Valeur de LD_PRELOAD |
|------------------------------------------|-------------------------------------|---------------------------|
| Alpine Linux x64 | `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux x64        | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Trace.ClrProfiler.Native.so` | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux ARM64      | `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Linux.ApiWrapper.x64.so`|
| Windows x64      | `<APP_DIRECTORY>\datadog\win-x64\Datadog.Trace.ClrProfiler.Native.dll` | N/A |
| Windows x86      | `<APP_DIRECTORY>\datadog\win-x86\Datadog.Trace.ClrProfiler.Native.dll` | N/A |

Pour les images Docker s'exécutant sur Linux, configurez l'image pour exécuter le script `createLogPath.sh` :

```text
RUN /<APP_DIRECTORY>/datadog/createLogPath.sh
```

Des exemples Docker sont disponibles dans le dépôt [`dd-trace-dotnet`][19].

Pour les applications autonomes, redémarrez manuellement l'application.
{% /tab %}

{% tab label="Azure App Service" %}
Suivez ces directives d'installation ([Windows][11] ou [Linux][12]) pour configurer `DD_PROFILING_ENABLED=1` afin d'activer le profileur.
{% /tab %}

{% /tabs %}

## Configuration {% #configuration %}

Vous pouvez configurer le profileur à l'aide des variables d'environnement suivantes. La plupart de ces paramètres s'appliquent également à la configuration du Tracer. Redémarrez l'application après avoir modifié l'un de ces paramètres.

| Variable d'environnement                             | Type          | Description                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                   | Chaîne        | Le nom de l'[environnement][20], par exemple `production`. S'il n'est pas défini, il sera `unspecified-environment` |
| `DD_SERVICE`               | Chaîne        | Le nom du [service][20], par exemple `web-backend`. Si celui-ci n'est pas spécifié, le profileur .NET tente de déterminer automatiquement le nom du service à partir du nom de l'application (assemblage d'entrée du processus ou nom du processus).    |
| `DD_VERSION`               | Chaîne        | La [version][20] de votre service. Si elle n'est pas définie, elle sera `unspecified-version` |
| `DD_TAGS`                  | Chaîne        | Tags à appliquer à un profil téléversé. Doit être une liste de `<key>:<value>` séparés par des virgules, telle que : `layer:api,team:intake`.   |
| `DD_AGENT_HOST`            | Chaîne        | Définit le host vers lequel les profils sont envoyés (le host exécutant l'Agent). Peut être un nom de host ou une adresse IP. Ignoré si `DD_TRACE_AGENT_URL` est défini. Par défaut : `localhost`.  |
| `DD_TRACE_AGENT_PORT`      | Chaîne        | Définit le port sur lequel les profils sont envoyés (le port sur lequel l'Agent écoute les connexions). Ignoré si `DD_TRACE_AGENT_URL` est défini. Par défaut : `8126`.  |
| `DD_TRACE_AGENT_URL`       | Chaîne        | Définit l'endpoint URL vers lequel les profils sont envoyés. Remplace `DD_AGENT_HOST` et `DD_TRACE_AGENT_PORT` s'il est défini. Par défaut : `http://<DD_AGENT_HOST>:<DD_TRACE_AGENT_PORT>`.  |
| `DD_TRACE_DEBUG`           | Booléen        | Active ou désactive la journalisation de débogage (ce qui peut aider à résoudre les problèmes). Les valeurs valides sont : `true` ou `false`. Par défaut : `false`.  |
| `DD_TRACE_LOG_DIRECTORY`   | Chaîne        | Définit le répertoire des logs du profileur .NET. Par défaut : `%ProgramData%\Datadog .NET Tracer\logs\`. (Avant la v2.24, le répertoire par défaut était `%ProgramData%\Datadog-APM\logs\`)  |
| `DD_PROFILING_ENABLED`     | Booléen        | S'il est défini sur `true`, active le profileur .NET. Par défaut : `false`.  |
| `DD_PROFILING_WALLTIME_ENABLED` | Booléen        | S'il est défini sur `false`, désactive le profilage du temps écoulé. Par défaut : `true`.  |
| `DD_PROFILING_CPU_ENABLED` | Booléen        | S'il est défini sur `false`, désactive le profilage CPU. Par défaut : `true`.  |
| `DD_PROFILING_EXCEPTION_ENABLED` | Booléen        | S'il est défini sur `false`, désactive le profilage des exceptions. Par défaut : `true`.  |
| `DD_PROFILING_ALLOCATION_ENABLED` | Booléen        | Si défini sur `true`, active le profilage des allocations (en préversion). Par défaut : `false`.  |
| `DD_PROFILING_LOCK_ENABLED` | Booléen        | Si défini sur `false`, désactive le profilage de contention de verrou. Par défaut : `true`.  |
| `DD_PROFILING_HEAP_ENABLED` | Booléen        | Si défini sur `true`, active le profilage du tas en direct (en préversion). Par défaut : `false`.  |
| `DD_PROFILING_GC_ENABLED` | Booléen        | Si défini sur `false`, désactive le profilage du ramasse-miettes utilisé dans l'interface utilisateur Timeline. Par défaut : `true`.  |
| `DD_PROFILING_HTTP_ENABLED` | Booléen        | Si défini sur `true`, active le profilage des requêtes HTTP sortantes utilisé dans l'interface utilisateur Timeline. Par défaut : `false`.  |
| `DD_PROFILING_HEAPSNAPSHOT_ENABLED` | Booléen        | Si défini sur `true`, active la génération régulière d'un instantané du tas lorsqu'une augmentation de la consommation de mémoire est détectée. Ceci est utilisé dans l'interface utilisateur [Memory Leak][6]. Par défaut : `false`.  |

{% alert level="danger" %}
Pour les applications IIS, vous devez définir les variables d'environnement dans le Registre (sous les nœuds `HKLM\System\CurrentControlSet\Services\WAS` et `HKLM\System\CurrentControlSet\Services\W3SVC`) comme indiqué dans l'onglet Windows Service, ci-dessus. Les variables d'environnement s'appliquent à *toutes* les applications IIS.
À partir d'IIS 10, vous pouvez définir des variables d'environnement pour chaque application IIS dans le fichier [`C:\Windows\System32\inetsrv\config\applicationhost.config`][17]. Consultez la [documentation Microsoft][18] pour plus de détails.
{% /alert %}

[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: /fr/profiler/profiler_troubleshooting/dotnet#linux-containers
[4]: /fr/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[5]: /fr/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[6]: /fr/profiler/guide/solve-memory-leaks/
[7]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[8]: https://docs.datadoghq.com/fr/tracing/trace_collection/automatic_instrumentation/single-step-apm
[9]: https://github.com/DataDog/dd-trace-dotnet/releases
[10]: https://www.nuget.org/packages/Datadog.Trace.Bundle
[11]: /fr/serverless/azure_app_services/azure_app_services_windows/?tab=net#installation
[12]: /fr/serverless/azure_app_services/azure_app_services_linux/?tab=nodenetphppython#setup
[13]: /fr/profiler/profiler_troubleshooting/?code-lang=dotnet#avoid-enabling-the-profiler-machine-wide
[14]: /fr/integrations/guide/source-code-integration/?tab=net
[15]: https://app.datadoghq.com/profiling
[16]: /fr/profiler/profiler_troubleshooting/dotnet/
[17]: https://docs.microsoft.com/en-us/iis/get-started/planning-your-iis-architecture/introduction-to-applicationhostconfig
[18]: https://docs.microsoft.com/en-us/iis/configuration/system.applicationhost/applicationpools/add/environmentvariables/
[19]: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples/NugetDeployment
[20]: /fr/getting_started/tagging/unified_service_tagging
