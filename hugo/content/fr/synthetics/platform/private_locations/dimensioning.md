---
aliases:
- /fr/synthetics/private_locations/dimensioning
description: Exigences de dimensionnement pour vos emplacements privés conteneurisés.
further_reading:
- link: /synthetics/private_locations/monitoring
  tag: Documentation
  text: Surveiller vos emplacements privés
title: Dimensionnement des emplacements privés
---
<div class="alert alert-info">Les recommandations de dimensionnement concernent l'emplacement privé conteneurisé.</div>

## Présentation {#overview}

Les emplacements privés peuvent exécuter des [tests API][1], [tests API multi-étapes][2] et [tests de navigateur][3]. Les tests de navigateur sont plus gourmands en ressources que les tests API et les tests API multi-étapes. Un emplacement privé peut également exécuter plusieurs types de tests.

En définissant un type de test, un nombre maximal d'exécutions de test et les besoins matériels totaux, vous pouvez calculer les dimensions de vos emplacements privés et répartir les ressources entre plusieurs workers pour améliorer l'efficacité de vos exécutions de test.

Pour améliorer le dimensionnement, divisez vos affectations de test en fonction des types de test. Par exemple, vous pouvez faire en sorte que certains emplacements privés exécutent uniquement des tests API et API multi-étapes, tandis que d'autres emplacements privés exécutent uniquement des tests de navigateur.

### Prérequis {#prerequisites}

Pour commencer à dimensionner vos emplacements privés, vous avez besoin des éléments suivants :

1. Une compréhension de base de l'orchestration de conteneurs et de l'option spécifique que vous utilisez pour exécuter votre emplacement privé.
2. Le fichier de configuration de l'emplacement privé monté avec l'orchestrateur de votre choix et accessible à vos conteneurs d'emplacement privé sous-jacents.
3. Si vous utilisez des [tests de navigateur avec blocage IP][4], `sudo` un accès peut être requis.

### Définir votre nombre maximal d'exécutions de test {#define-your-maximum-number-of-test-runs}

Les besoins en ressources dépendent du nombre maximal d'exécutions de test que votre emplacement privé peut exécuter en parallèle et de la ou des applications que vous souhaitez tester. Prenez en compte les pics qui peuvent survenir avec les tests à la demande (par exemple, lors de l'exécution de tests dans le cadre de vos [pipelines CI/CD][5]) ainsi que la taille et le nombre de ressources devant être chargées.

Définissez le paramètre `concurrency` de votre emplacement privé avec le nombre maximal d'exécutions de test. Par défaut, le nombre maximal de tests exécutés en parallèle est de 10.

Pour plus d'informations, consultez [Configuration avancée][4].

### Définir vos besoins matériels totaux {#define-your-total-hardware-requirements}

Une fois que vous savez quel type de test vous souhaitez exécuter et le nombre maximal d'exécutions de test que vous souhaitez effectuer en parallèle, définissez les besoins matériels totaux pour votre emplacement privé.  

Le besoin de base en processeur est de 150mCores (soit 0,15 cœur de processeur) et celui en mémoire est de 150 MiB.

Les besoins supplémentaires varient en fonction du type de test pour l'emplacement privé.

| Type de test                                     | Recommandation CPU/Mémoire/Disque    |
| --------------------------------------------- | --------------------------------- |
| [Tests API][1] et [Tests API multi-étapes][2] | 100mCores/200MiB/100MiB par exécution de test   |
| [Tests de navigateur][3]                           | 800mCores/1GiB/500MiB par exécution de test |

Par exemple, Datadog recommande ~ 8 cœurs CPU `(150mCores + (800mCores*10 test runs))`, ~ 10GiB de mémoire `(150MiB + (1GiB*10 test runs))` et ~ 5GiB d'espace disque `(500MiB*10 test runs)` pour un emplacement privé exécutant uniquement des tests de navigateur avec un nombre maximal d'exécutions de test simultanées de `10`.

**Remarque :** Si vous souhaitez exécuter des tests API ou API multi-étapes et des tests de navigateur sur un emplacement privé, Datadog recommande de calculer les besoins matériels totaux avec les besoins des tests de navigateur.

### Attribuer des ressources à votre emplacement privé {#assign-resources-to-your-private-location}

Une fois que vous avez déterminé les [besoins totaux pour votre emplacement privé](#define-your-total-hardware-requirements), décidez de la manière dont vous souhaitez répartir ces ressources : en attribuant toutes les ressources à un seul worker ou en répartissant toutes les ressources entre plusieurs workers.
Pour attribuer toutes les ressources à un seul worker, exécutez un conteneur pour un emplacement privé avec un fichier de configuration.
1. Définissez le [`concurrency` paramètre][4] sur `maximum number of test runs that can be executed in parallel on your private location`.
2. Attribuez vos [besoins totaux en ressources pour l'emplacement privé](#define-your-total-hardware-requirements) à votre conteneur unique.
  
Pour répartir les ressources entre plusieurs workers, exécutez plusieurs conteneurs pour un emplacement privé avec un fichier de configuration.
 
 1. Définissez le [`concurrency` paramètre][4] sur `maximum number of test runs that can be executed on your private location / number of workers associated with your private location`.
 2. Attribuez `total private location resource requirements / number of workers` ressources à chaque conteneur d'emplacement privé.


Par exemple, Datadog recommande ~ 8 cœurs CPU, ~ 10GiB de mémoire et ~ 5GiB d'espace disque pour un emplacement privé exécutant uniquement des tests de navigateur avec un nombre maximal d'exécutions de test simultanées de `10`. Pour répartir ces ressources entre deux workers, définissez le [`concurrency` paramètre][4] sur 5 et allouez ~ 4 cœurs CPU, ~ 5GiB de mémoire et ~ 2,5GiB d'espace disque à chaque worker.

#### Mécanisme de mise en file d'attente {#queueing-mechanism}

Lorsque plusieurs workers sont associés à un emplacement privé, chaque worker demande deux exécutions de test, en fonction du [`concurrency` paramètre][4] et du nombre d'exécutions de test supplémentaires pouvant être attribuées.   

Par exemple, dix tests sont programmés pour s'exécuter simultanément sur un emplacement privé où deux workers sont en cours d'exécution. Si le worker 1 exécute deux tests, il peut demander trois tests supplémentaires à exécuter. Si le worker 2 n'exécute aucun test, il peut demander les cinq tests suivants. 

Les deux tests restants peuvent être demandés par le worker qui a terminé son test en premier (tout worker disposant d'emplacements disponibles).

#### Mode multi-conteneur Helm {#helm-multi-container-mode}

Lors du déploiement avec le [chart Helm][6] en mode multi-conteneur non-root (`multiContainer.enabled=true`), le chart ignore la valeur `resources` de haut niveau. Configurez plutôt les requêtes et les limites pour chaque conteneur :

| Valeur Helm | Par défaut | Notes |
| --- | --- | --- |
| `multiContainer.worker.resources` | `500m` CPU, `1Gi` mémoire | Les navigateurs s'exécutent dans `browser-pool`, le worker a donc besoin de moins de ressources qu'en mode conteneur unique. |
| `multiContainer.browserPool.resources` | `2` CPU, `6Gi` mémoire | Dimensionnez ce conteneur en fonction de vos tests de navigateur concurrents. |
| `multiContainer.browserPool.shmSizeLimit` | `2Gi` | Taille du volume `/dev/shm` en mémoire. La limite d'exécution `64Mi` par défaut provoque le plantage des moteurs de rendu sur les pages plus lourdes. |
| `multiContainer.denoExecutor.resources` | `200m` CPU, `1Gi` mémoire | Chaque étape de test JavaScript utilise 30 à 50 MiB de mémoire. |
| `multiContainer.tracerouteServer.resources` | `100m` CPU, `128Mi` mémoire | Utilisé pour les fonctionnalités de chemin réseau (traceroute). |

Maintenez `multiContainer.browserPool.maxConcurrent` (par défaut : `20`) à deux fois la valeur de `concurrency` de votre worker (par défaut : `10`), et dimensionnez `multiContainer.browserPool.resources` en conséquence.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/api_tests/
[2]: /fr/synthetics/multistep?tab=requestoptions
[3]: /fr/synthetics/browser_tests/?tab=requestoptions
[4]: /fr/synthetics/private_locations/configuration#advanced-configuration
[5]: /fr/synthetics/cicd_integrations
[6]: /fr/synthetics/platform/private_locations/?tab=helmchart