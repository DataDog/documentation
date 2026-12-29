---
code_lang_weight: 90
further_reading:
- link: /tracing/troubleshooting
  tag: Documentation
  text: Dépannage d'APM
private: true
title: Dépannage du profileur natif pour les langages compilés
type: multi-code-lang
---
<div class="alert alert-danger">
<code>ddprof</code> est en préversion. Datadog recommande d'évaluer le profileur dans un environnement non sensible avant de le déployer en production.
</div>

## Profils manquants sur la page de recherche de profils {#missing-profiles-in-the-profile-search-page}

Si vous avez configuré le profileur et que vous ne voyez pas de profils sur la page de recherche de profils, activez la journalisation détaillée (`-l debug`) et [ouvrez un ticket de support][1]. Dans le ticket de support, incluez les fichiers de logs ainsi que les informations suivantes :

- Version du noyau Linux (`uname -r`)
- Version de la libc (`ldd --version`)
- Valeur de `/proc/sys/kernel/perf_event_paranoid`
- Ligne de commande complète, incluant les arguments du profileur et de l'application

La section ci-dessous liste les problèmes de configuration potentiels.

### "\<ERROR\> Error calling perfopen on watcher" {#error-calling-perfopen-on-watcher}

Cette erreur survient généralement lorsque vous ne disposez pas des autorisations suffisantes pour activer le profileur. La raison la plus courante est que les fonctionnalités requises du système d'exploitation ont été désactivées, ce qui entraîne l'échec du profilage. Il s'agit généralement d'une configuration au niveau du host, qui ne peut pas être définie au niveau d'un pod ou d'un conteneur individuel.

La définition de `perf_event_paranoid` pour qu'elle persiste après les redémarrages dépend de votre distribution. En guise d'étape de diagnostic, essayez ce qui suit :

```shell
echo 1 | sudo tee /proc/sys/kernel/perf_event_paranoid
```

**Remarque** : ceci doit être exécuté à partir d'un espace de noms de montage dans lequel l'objet `/proc/sys/kernel/perf_event_paranoid` existe et est accessible en écriture. Au sein d'un conteneur, ce paramètre est hérité du host.

Il existe deux capacités que vous pouvez utiliser pour remplacer la valeur de `perf_event_paranoid` :
- `CAP_SYS_ADMIN` : ajoute de nombreuses autorisations et peut donc être déconseillé.
- `CAP_PERFMON` : ajoute des capacités BPF et `perf_event_open` (disponibles sur Linux v5.8 ou version ultérieure).

Il existe quelques problèmes d'autorisations moins courants :
- Le profileur s'appuie sur l'appel système `perf_event_open()`, qui est interdit par certains environnements d'exécution de conteneurs. Consultez la documentation appropriée pour voir si cela pourrait être le cas.
- Certains profils seccomp interdisent `perf_event_open()`. Si votre système exécute une telle configuration, vous pourriez ne pas être en mesure d'exécuter le profileur.

### "\<ERROR\> Could not mmap memory for watcher {#could-not-mmap-memory-for-watcher}

Le profileur nécessite de la mémoire verrouillée pour fonctionner. Ce type de mémoire est limité par les paramètres du noyau. Vous pouvez consulter votre paramètre actuel en utilisant `ulimit -l`. La capacité suivante peut être utilisée pour contourner cette limitation :
- `CAP_IPC_LOCK` : Permet l'utilisation de mémoire verrouillée (mémoire exemptée de pagination).

### "\<WARNING\> Could not finalize watcher" {#could-not-finalize-watcher}

Vous pouvez rencontrer cet avertissement lorsque le système est incapable d'allouer suffisamment de mémoire verrouillée pour le profileur. Cela se produit le plus souvent lorsque trop d'instances du profileur sont actives sur un host donné, comme lorsque de nombreux services conteneurisés sont instrumentés individuellement sur le même host. Vous pouvez résoudre ce problème en augmentant la limite de mémoire `mlock()` ou en diminuant le nombre d'applications instrumentées.

D'autres outils de profilage peuvent contribuer à la même limite.

### "\<WARNING\> Failure to establish connection" {#failure-to-establish-connection}

Cette erreur signifie généralement que le profileur est incapable de se connecter au Datadog Agent. Activez la journalisation de la configuration (`--show_config`) pour identifier le nom de host et le numéro de port utilisés par le profileur pour les téléversements. De plus, le contenu du message d'erreur peut indiquer le nom de host et le port utilisés. Comparez ces valeurs à la configuration de l'Agent. Consultez la section d'aide du profileur (`ddprof --help`) pour plus d'informations sur la configuration de l'URL de l'Agent.

## Les profils sont vides ou clairsemés {#profiles-are-empty-or-sparse}

La racine de votre profil est la trame annotée avec le binaire de l'application.  Si cette trame affiche une quantité importante de temps CPU, mais aucune trame enfant, envisagez ce qui suit :
- Les binaires dépouillés ne disposent pas de symboles disponibles. Essayez d'utiliser un binaire non dépouillé ou une image de conteneur non minifiée.
- Certaines applications et bibliothèques bénéficient de l'installation de leurs paquets de débogage. C'est le cas pour les services installés via le gestionnaire de paquets de votre dépôt ou similaire.

Si vous voyez `Anonymous` là où vous attendriez le nom de votre fonction, vous utilisez peut-être un langage interprété ou compilé à la volée (JIT). Envisagez d'activer les perf maps ou les informations de vidage JIT.

Vos profils peuvent être vides (No CPU time reported) ou contenir peu de trames. Vérifiez que votre application est soumise à une certaine charge. Le profileur ne s'active que lorsque l'application instrumentée est planifiée sur le CPU.

## Error while loading shared libraries {#error-while-loading-shared-libraries}

Lors de l'utilisation de Continuous Profiler pour les langages compilés en tant que bibliothèque dynamique, votre application peut échouer au lancement avec l'erreur suivante :

```
error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

Cela se produit lorsque votre application est construite avec `libdd_profiling.so` comme dépendance, mais qu'elle est introuvable au moment de l'exécution lors de la réconciliation des dépendances. Vous pouvez résoudre ce problème en effectuant l'une des opérations suivantes :

- Reconstruisez votre application en utilisant la bibliothèque statique. Dans certains systèmes de construction, le choix entre bibliothèques dynamiques et statiques peut être ambigu, utilisez donc `ldd` pour vérifier si le binaire résultant inclut une dépendance dynamique indésirable envers `libdd_profiling.so`.
- Copiez `libdd_profiling.so` dans l'un des répertoires du chemin de recherche de l'éditeur de liens dynamique. Vous pouvez obtenir une liste de ces répertoires en exécutant `ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n` sur la plupart des systèmes Linux.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/