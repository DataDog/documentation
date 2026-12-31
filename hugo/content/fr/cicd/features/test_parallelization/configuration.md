---
aliases:
- /fr/tests/test_parallelization/configuration/
description: Configurez les variables d'environnement de parallélisation des tests,
  la sélection du parallélisme, les paramètres des workers et les artefacts de plan.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: Documentation
  text: Configurez la parallélisation des tests
- link: /tests/test_parallelization/troubleshooting/
  tag: Documentation
  text: Dépannage de la parallélisation des tests
- link: /tests/test_parallelization/best_practices/
  tag: Documentation
  text: Bonnes Pratiques de parallélisation des tests
title: Configurez la parallélisation des tests
---
Pour la configuration guidée, consultez [Configurer la parallélisation des tests](/tests/test_parallelization/setup/).

## Variables d'environnement {#environment-variables}

La plupart des paramètres `ddtest` peuvent être transmis sous forme d'indicateur CLI ou de variable d'environnement. Les indicateurs CLI prévalent sur les variables d'environnement. Lorsque vous définissez explicitement le framework, vous définissez également la plateforme. Si la détection trouve plusieurs plateformes ou frameworks correspondants, sélectionnez-les explicitement.

Utilisez `ruby` avec `rspec` ou `minitest`, `python` avec `pytest`, et `javascript` avec les frameworks JavaScript listés ci-dessous. Conservez les mêmes paramètres lors de la planification et de l'exécution.

`DD_TEST_OPTIMIZATION_RUNNER_PLATFORM`
: Langage de programmation.<br/>
**Option CLI :** `--platform`<br/>
**Par défaut :** Détection automatique à partir du répertoire actuel<br/>
**Valeurs prises en charge :** `ruby`, `python`, `javascript`

`DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK`
: Framework de test.<br/>
**Option CLI :** `--framework`<br/>
**Par défaut :** Détection automatique à partir du répertoire actuel<br/>
**Valeurs prises en charge :** `rspec`, `minitest`, `pytest`, `cucumber`, `cypress`, `jest`, `mocha`, `playwright`, `vitest`, `webdriverio` (alias: `wdio`)

`DD_TEST_OPTIMIZATION_RUNNER_COMMAND`
: Remplace la commande de test par défaut. `ddtest` fournit les fichiers de test sélectionnés et les paramètres spécifiques au framework. Pris en charge pour RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright et WebdriverIO. Vitest rejette ce paramètre. Pour plus d'informations, consultez [Commandes de test personnalisées](#custom-test-commands).<br/>
**Option CLI :** `--command`<br/>
**Par défaut :** Vide<br/>
**Exemple :** `bundle exec rspec --profile`, `pnpm jest --runInBand`, `pytest`

`DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG`
: Fichier de configuration Vitest pour la planification et l'exécution. Les chemins relatifs sont résolus à partir du répertoire de travail ; ce paramètre ne modifie pas ce répertoire.<br/>
**Option CLI :** `--vitest-config`<br/>
**Par défaut :** Vide (utiliser la détection automatique de la configuration Vitest)<br/>
**Exemple :** `vitest.ci.config.ts`

`DD_TEST_OPTIMIZATION_RUNNER_MIN_PARALLELISM`
: Nombre minimal de nœuds ou de workers CI que `ddtest` prend en compte lors de la planification. Utilisez un entier positif inférieur ou égal au maximum.<br/>
**Option CLI :** `--min-parallelism`<br/>
**Par défaut :** Nombre de processeurs physiques<br/>
**Exemple :** `1`

`DD_TEST_OPTIMIZATION_RUNNER_MAX_PARALLELISM`
: Nombre maximal de nœuds ou de workers CI que `ddtest` prend en compte lors de la planification. Utilisez un entier positif respectant votre budget de capacité.<br/>
**Option CLI :** `--max-parallelism`<br/>
**Par défaut :** Nombre de processeurs physiques<br/>
**Exemple :** `8`

`DD_TEST_OPTIMIZATION_RUNNER_CI_JOB_OVERHEAD`
: Surcharge modélisée non négative par nœud ou worker CI supplémentaire. Une valeur plus élevée favorise un nombre réduit d'exécuteurs.<br/>Consultez [Sélection du parallélisme](#parallelism-selection) pour en savoir plus.<br/>
**Option CLI :** `--ci-job-overhead`<br/>
**Par défaut :** `25s`<br/>
**Exemple :** `25s`, `45s`, `1m`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_TARGET_TIME`
: Temps d'exécution cible pour le fractionnement sélectionné. `ddtest` considère d'abord les fractionnements à ce temps d'exécution ou en dessous. Si aucun fractionnement ne peut atteindre la cible dans la plage de parallélisme configurée, `ddtest` sélectionne le fractionnement avec le temps d'exécution attendu le plus bas. Consultez [Sélection du parallélisme](#parallelism-selection) pour en savoir plus.<br/>
**Option CLI :** `--target-time`<br/>
**Par défaut :** `0s`<br/>
**Exemple :** `10m`, `300s`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`
: Exécute uniquement les fichiers assignés au nœud CI `N`, où `N` est indexé à partir de zéro.<br/>
**Option CLI :** `--ci-node`<br/>
**Par défaut :** `-1` (mode CI-node désactivé)<br/>
**Exemple :** `0`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE_WORKERS`
: Nombre de workers à lancer sur ce nœud CI. Utilisez un entier positif ou `ncpu` pour utiliser tous les processeurs physiques disponibles.<br/>
**Option CLI :** `--ci-node-workers`<br/>
**Par défaut :** `1`<br/>
**Exemple :** `2`, `ncpu`

`DD_TEST_OPTIMIZATION_RUNNER_WORKER_ENV`
: Définit les variables d'environnement pour chaque processus de travail. Utilisez `{{nodeIndex}}` and `{{workerIndex}}` placeholders to give each worker a unique value. For more information, see [Worker environment variables](#worker-environment-variables).<br/>
**CLI flag:** `--worker-env`<br/>
**Default:** Empty<br/>
**Example:** `DB_NAME=testdb{{nodeIndex}}_{{workerIndex}};FIXTURE=fixture{{nodeIndex}}`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION`
: Un glob correspondant aux fichiers de test. Par défaut, `spec/**/*_spec.rb` est utilisé pour RSpec, `test/**/*_test.rb` pour Minitest, la configuration de pytest ou `**/{test_*,*_test}.py` pour pytest, et la configuration native pour les frameworks JavaScript. Mettez les globs entre guillemets et utilisez des accolades pour combiner les racines.<br/>**Option CLI :**`--tests-location`<br/>**Alias :**`KNAPSACK_PRO_TEST_FILE_PATTERN`<br/>**Par défaut :**Par défaut du framework<br/>**Exemple :**`custom/spec/**/*_spec.rb`, `tests/**/*_test.py`, `packages/**/__tests__/**/*.test.ts`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN`
: Modèle glob utilisé pour exclure les fichiers de test de la découverte.<br/>
**Option CLI :** `--tests-exclude-pattern`<br/>
**Alias :** `KNAPSACK_PRO_TEST_FILE_EXCLUDE_PATTERN`<br/>
**Par défaut :** Vide<br/>
**Exemple :** `spec/system/**/*_spec.rb`

`DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE`
: Chemin d'accès à un fichier de cache de découverte de tests restauré. `ddtest` l'importe avant la planification et actualise le cache de découverte interne après une découverte complète réussie.<br/>
**Option CLI :** `--test-discovery-cache`<br/>
**Par défaut :** Vide<br/>
**Exemple :** `.ddtest-cache/tests-discovery.json`

`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE`
: Contrôle la granularité d'omission de Test Impact Analysis pour Ruby et Python. L'omission au niveau de la suite Ruby nécessite `datadog-ci` 1.34.0 ou une version ultérieure. Le mode suite Python découvre les fichiers sans exécuter la collecte pytest ; consultez [mode suite pytest](#pytest-suite-mode). Définissez la variable d'environnement dans les tâches de planification et de test. Les valeurs non valides reviennent à `test`.<br/>
**Option CLI :** `--test-skipping-mode`<br/>
**Par défaut:** `test`<br/>
**Valeurs prises en charge :** `test`, `suite`

`DD_TEST_OPTIMIZATION_RUNNER_FORCE_FULL_TEST_DISCOVERY`
: Demande une découverte complète des tests lorsque le framework le prend en charge, y compris en mode d'omission au niveau de la suite ou lorsque Test Impact Analysis est désactivée. Un cache de découverte valide peut toujours être réutilisé. Consultez [actualisation du cache de découverte](/tests/test_parallelization/best_practices/#cache-test-discovery) pour collecter à nouveau les tests.<br/>
**Option CLI :** `--force-full-test-discovery`<br/>
**Par défaut :** `false`<br/>
**Supported values:** `true`, `false`

`DD_TEST_OPTIMIZATION_RUNNER_STRICT_DISCOVERY`
: Échoue la planification lorsque la découverte complète des tests génère une erreur. Si la découverte complète est annulée (par exemple, par un délai d'attente), `ddtest` revient toujours à la découverte rapide des fichiers de test au lieu d'échouer.<br/>
**Option CLI :** `--strict-discovery`<br/>
**Par défaut :** `false`<br/>
**Exemple :** `true`

`DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`
: Chaîne JSON qui remplace les tags d'exécution utilisés pour récupérer les tests ignorables. Utilisez ceci lorsque `ddtest` s'exécute en dehors de l'environnement CI utilisé pour calculer les tests ignorables.<br/>
**Indicateur CLI :** `--runtime-tags`<br/>
**Alias:** `DD_TEST_OPTIMIZATION_RUNTIME_TAGS`<br/>
**Par défaut :** Vide<br/>
**Exemple :** `{"os.platform":"linux","os.version":"7.8.9","runtime.name":"ruby","runtime.version":"3.3.0"}`

`DD_TEST_OPTIMIZATION_RUNNER_REPORT_ENABLED`
: Contrôle si `ddtest` imprime des rapports lisibles par l'homme après l'exécution de la commande. Ce paramètre est uniquement disponible en tant que variable d'environnement.<br/>
**Indicateur CLI :** Aucun<br/>
**Par défaut :** `true`<br/>
**Exemple :** `false`

## Parallelism selection {#parallelism-selection}

`ddtest plan` estime la durée d'exécution de chaque fichier de test exécutable et compare les valeurs de parallélisme utiles entre `--min-parallelism` et `--max-parallelism`. Les deux limites sont par défaut égales au nombre de processeurs physiques disponibles pour le processus. Définissez les deux explicitement pour laisser le planificateur choisir dans le cadre d'un budget.

En mode nœud CI, cette valeur est le nombre de nœuds CI. Sur un seul nœud CI, cette valeur est le nombre de workers.

Les estimations de durée proviennent des timings p50 de la collection de tests Datadog lorsqu'ils sont disponibles et, sinon, se rabattent sur les poids de découverte locaux. Chaque nombre candidat est noté comme le temps estimé du worker le plus lent plus le nombre de nœuds multiplié par `--ci-job-overhead`.

En cas d'égalité des scores, `ddtest` préfère moins de nœuds CI ou de workers, puis un temps réel estimé plus court, puis un déséquilibre moindre entre les workers.

`ddtest` utilise le paramètre `--ci-job-overhead` pour éviter de toujours sélectionner le nombre maximum de nœuds CI. La valeur par défaut est `25s`. Il s'agit d'une estimation de planification, et non d'une mesure de votre configuration CI.

Augmentez `--ci-job-overhead` pour utiliser moins de nœuds CI. Diminuez-la pour privilégier un temps réel plus rapide. Utilisez des valeurs de durée telles que `25s`, `1m` ou `1500ms`. Définissez `0s` pour supprimer la pénalité de surcharge. Cela ne force pas le nombre maximal : les fractionnements de fichiers utiles et le départage s'appliquent toujours.

Définissez la valeur non négative `--target-time` pour que `ddtest` évalue d'abord les fractionnements à ou en dessous de cette cible. Utilisez des valeurs de durée telles que `10m`, `300s` ou `1500ms`. La valeur par défaut, `0s`, désactive la cible.

Si aucun fractionnement ne peut atteindre la cible, `ddtest` enregistre un avertissement. Il sélectionne le split ayant le wall time estimé le plus bas, en ignorant la surcharge du job CI.

## Commandes de test personnalisées {#custom-test-commands}

Utilisez `--command` pour remplacer la commande de base pour RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright ou WebdriverIO. Le remplacement s'applique à la planification et à l'exécution. Vitest utilise son API Node.js et rejette à la fois `--command` et `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`. Utilisez plutôt `--vitest-config` et [la configuration Vitest](/tests/test_parallelization/best_practices/#vitest).

{{< code-block lang="bash" >}}
bin/ddtest run --platform ruby --framework rspec --command "bundle exec rspec --tag smoke"
{{< /code-block >}}

Conservez les options telles que les tags, les seeds et les formateurs. Pour personnaliser la sélection des fichiers de test, utilisez `DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION` pour inclure des fichiers et `DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN` pour les exclure. Les deux acceptent des modèles de fichiers, tels que `spec/requests/**/*_spec.rb`.

`ddtest` fournit les fichiers assignés et les indicateurs de découverte. Une commande doit prendre en charge les arguments du framework sélectionné ; les chaînes de commandes shell arbitraires et les scripts qui exécutent plusieurs frameworks ne sont pas pris en charge.

Un séparateur de wrapper avant l'exécutable du framework est conservé, par exemple `npx -- jest --runInBand`. Le `--` propre à un framework termine ses options : les indicateurs de découverte le précèdent, et l'exécution remplace la sélection positionnelle après lui par les fichiers assignés.

Pour RSpec, supprimez les chemins des fichiers et répertoires de test de votre commande personnalisée et de `.rspec` afin que ces tests ne s'exécutent pas sur plusieurs workers. Utilisez les paramètres d'inclusion/exclusion ci-dessus et conservez les autres options.

Pour Mocha, conservez les chemins de suite ainsi que la configuration partagée `--file` et `--require` dans votre commande personnalisée. `ddtest` utilise les chemins de suite lors de la découverte et les remplace par les fichiers assignés à chaque worker lors de l'exécution.

Pour pytest, la valeur par défaut est `python -m pytest <files>`. `--command` remplace cette commande de base sans ajouter `-m pytest`. Conservez les options pytest supplémentaires dans `PYTEST_ADDOPTS` ; `ddtest` préserve sa valeur et ajoute `--ddtrace`.

Les workers de test s'exécutent de manière non interactive. L'entrée standard est fermée ; les invites et les débogueurs interactifs ne sont pas pris en charge.

### Sélections de fichiers positionnelles {#positional-file-selections}

Pour restreindre la découverte native du framework, passez des fichiers, des répertoires ou des globs entre guillemets à `ddtest plan` :

{{< code-block lang="bash" >}}
bin/ddtest plan tests/unit tests/integration --min-parallelism 1 --max-parallelism 4
bin/ddtest run
{{< /code-block >}}

Contrairement à `--tests-location`, les sélections positionnelles acceptent les répertoires. `ddtest run` accepte les sélections positionnelles uniquement lorsqu'aucun plan enregistré n'existe. Pour modifier une sélection enregistrée, générez un nouveau plan, puis exécutez-le sans arguments positionnels.

## Découverte de tests Pytest {#pytest-test-discovery}

Pour pytest, `ddtest` découvre les fichiers de test en utilisant cette priorité :

1. `--tests-location` lorsqu'il est défini.
2. Configuration Pytest à partir de `pytest.ini`, `pyproject.toml`, `tox.ini` ou `setup.cfg`, en utilisant `testpaths` et `python_files`.
3. Le modèle intégré `**/{test_*,*_test}.py`.

`ddtest` résout les globs candidats en fichiers explicites avant d'appeler pytest. Les entrées `testpaths` et `python_files` multiples sont combinées. Pour des racines personnalisées ou une configuration alternative sélectionnée avec `-c`, définissez un `--tests-location` correspondant, tel que `'{tests/unit,tests/integration}/**/test_*.py'`. Conservez les remplacements de collecte pytest dans `PYTEST_ADDOPTS` dans les deux phases. Un glob candidat ne remplace pas la configuration pytest.

La découverte complète pour Ruby et Python peut se rabattre sur la découverte de fichiers lorsque le traceur est absent ou que la collecte échoue. `--strict-discovery` rend les échecs de découverte complète bloquants ; une découverte complète annulée se rabat tout de même sur la découverte de fichiers. Utilisez `--force-full-test-discovery` lorsque vous avez besoin d'une découverte complète, même dans un mode qui utilise normalement des fichiers.

### Mode suite Pytest {#pytest-suite-mode}

Définissez le mode d'omission sur `suite` dans les tâches de planification et de test pour découvrir les fichiers de test sans importer les modules de test ou les fichiers `conftest.py` :

{{< code-block lang="bash" >}}
export DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite
bin/ddtest plan --platform python --framework pytest --min-parallelism 1 --max-parallelism 10
bin/ddtest run --platform python --framework pytest
{{< /code-block >}}

Vous pouvez également passer `--test-skipping-mode suite` aux deux commandes. La valeur par défaut est `test`. Pour revenir à l'omission au niveau du test, sélectionnez `test` et régénérez le plan.

Le mode suite réduit la surcharge de planification en ignorant la collecte pytest. Il remplace l'omission de tests individuels par l'omission de la suite complète, et les nombres de tests individuels ne sont pas disponibles pendant la planification. `ddtest` permet de garder les fichiers exécutables lorsque leurs suites sont nouvelles ou ne disposent pas des métadonnées correspondantes sur les fichiers source provenant de Test Optimization. Il applique l'omission de Test Impact Analysis dans le plan, de sorte que la bibliothèque Datadog n'ignore pas à nouveau les fichiers conservés pendant l'exécution. La génération de rapports de test et la collecte de couverture restent activées.

La découverte de fichiers utilise les modèles de fichiers et les filtres configurés pour `.py` les fichiers. Elle exclut les fichiers sous `.venv`, `venv`, `.tox`, `__pycache__`, `node_modules`, `site-packages` et `.git`, même lorsqu'ils sont sélectionnés explicitement.

Les sélecteurs et les codes de sortie Pytest se comportent comme suit :

- La planification normale basée uniquement sur les fichiers n'applique pas les sélecteurs tels que `-k` et `-m`. Pytest les applique pendant l'exécution.
- Lorsque la collecte pytest s'exécute pendant la planification, elle applique également ces sélecteurs.
- La découverte mise en cache peut réutiliser une sélection antérieure. Après avoir modifié les sélecteurs, [incluez-les dans les clés de cache et rafraîchissez le cache](/tests/test_parallelization/best_practices/#cache-test-discovery).
- Un worker sans tests correspondants réussit en mode suite, donc une exécution entièrement désélectionnée peut réussir. Les échecs de tests et les erreurs de collecte provenant des workers font toujours échouer l'exécution.
- Le mode test conserve les échecs des workers associés au code de sortie 5 de pytest, mais un plan vide peut réussir sans démarrer pytest.

Les fichiers contenant le marqueur littéral `datadog_itr_unskippable` restent exécutables, tout comme les fichiers situés sous un `conftest.py` qui le contient. Cette vérification textuelle prudente reconnaît également les commentaires. Pour les marqueurs construits dynamiquement ou importés, ajoutez un commentaire contenant `datadog_itr_unskippable` au fichier concerné ou à l'ancêtre `conftest.py`. De tels commentaires protègent la planification `ddtest` ; utilisez de véritables marqueurs pytest empêchant l'omission lors de l'exécution directe de pytest avec Test Impact Analysis.

Utilisez le mode test pour les collecteurs personnalisés qui regroupent plusieurs suites dans un seul fichier. Le mode suite ne lit ni ne rafraîchit le cache de découverte complète. `--force-full-test-discovery` restaure la collecte et les mises à jour du cache sans modifier les règles d'omission au niveau de la suite. `--strict-discovery` seul n'active pas la collecte.

## Découverte et instrumentation des tests JavaScript {#javascript-test-discovery-and-instrumentation}

La découverte JavaScript utilise la configuration native de chaque framework. Lorsque le framework prend en charge Test Impact Analysis, l'omission s'effectue au niveau de la suite. WebdriverIO prend en charge l'équilibrage sans omission par Test Impact Analysis.

| Framework | Comportement de découverte | Comportement d'exécution |
| --------- | ------------------ | ------------------ |
| Cucumber.js | Effectue une exécution à blanc séquentielle et utilise Cucumber Messages pour identifier les fichiers de fonctionnalités sélectionnés selon les chemins, les profils, les tags et les filtres de nom. | Remplace les chemins positionnels et les fichiers de réexécution par les fichiers de fonctionnalités assignés au worker. |
| Cypress | Résout le projet et la configuration Cypress effectifs, y compris le type de test et le modèle de spécification. | Remplace `--spec` par les fichiers de spécifications assignés au worker. |
| Jest | Exécute Jest avec `--listTests`. | Ajoute `--runTestsByPath` et les fichiers assignés au worker. |
| Mocha | Charge la configuration effective de Mocha et résout ses entrées `spec`. | Remplace les entrées `spec` configurées par les fichiers assignés au worker. |
| Playwright | Exécute `playwright test --list` avec un reporter `ddtest`, conserve les options de sélection et les filtres positionnels, et déduplique les fichiers inclus dans plusieurs projets. | Remplace les filtres positionnels par des filtres de fichiers exacts pour les fichiers assignés au worker et supprime `--shard` ainsi que les options d'interface utilisateur interactive. |
| Vitest | Charge la configuration Vitest/Vite via l'API `vitest/node` installée. | Exécute uniquement les spécifications de projet/pool dont les chemins de fichiers canoniques correspondent à l'attribution. Un fichier peut être exécuté dans plusieurs projets sélectionnés. |
| WebdriverIO | Charge la configuration effective de WebdriverIO et résout les fichiers de spécifications pour les capacités sélectionnées. Les spécifications groupées sont rejetées. | Exécute les fichiers assignés en préservant la sélection de chaque capacité et en désactivant le partitionnement natif. |

À l'exception de Vitest et WebdriverIO, `ddtest` utilise l'exécutable local du framework sous `node_modules/.bin` lorsqu'il est disponible, avec une solution de repli via le gestionnaire de paquets. WebdriverIO utilise par défaut l'exécutable `node_modules/.bin/wdio` local au projet. Les commandes personnalisées doivent appeler le framework directement, éventuellement via un gestionnaire de paquets. `--tests-location` et `--tests-exclude-pattern` restreignent davantage les fichiers découverts.

Vitest nécessite un paquet installé dans le projet. Utilisez le même `--vitest-config` dans les deux phases. Les erreurs de configuration ou de découverte entraînent un échec au lieu de revenir à une analyse plus large du système de fichiers. Supprimez le partitionnement natif lorsque `ddtest` gère la division.

Pour l'exécution, `ddtest` sélectionne un traceur Datadog dans cet ordre :

1. Une instruction require Datadog CI déjà présente dans `NODE_OPTIONS`.
2. Le chemin de préchargement absolu dans `DD_TRACE_PACKAGE`, s'il est défini par une action d'instrumentation ou votre environnement.
3. `dd-trace/ci/init` résolvable par le projet.

Un préchargement explicite invalide fait échouer l'exécution. Un traceur installé par une action ne nécessite pas non plus de dépendance de projet ou `NODE_PATH`. Les options Node.js et les chargeurs de projet existants restent en place.

Vitest et WebdriverIO nécessitent également l'import d'un module d'enregistrement Datadog. `ddtest` préserve un import existant, puis vérifie `DD_TRACE_ESM_IMPORT`, le `register.js` situé à côté du traceur externe et le `dd-trace/register.js` local au projet. La découverte supprime les préchargements Datadog pour éviter de signaler l'énumération des fichiers comme une exécution de test.

## Variables d'environnement des processus de travail {#worker-environment-variables}

Utilisez `--worker-env` pour définir des variables d'environnement pour chaque processus de travail. La valeur prend en charge les espaces réservés `{{nodeIndex}}` and `{{workerIndex}}` espaces réservés.

`{{nodeIndex}}`
: L'index du nœud CI à partir de `--ci-node` or `DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`. In single-node runs, the value is `0`.

`{{workerIndex}}`
: L'index du processus de travail au sein du nœud CI actuel, commençant à `0`.

Le format est `ENV=value`. Séparez les valeurs multiples avec `;`.

Par exemple, attribuez à chaque processus de travail sa propre base de données de test :

{{< code-block lang="bash" >}}
bin/ddtest run \
  --platform ruby \
  --framework rspec \
  --worker-env "DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}"
{{< /code-block >}}

`ddtest` définit automatiquement `DD_TEST_SESSION_NAME` pour chaque processus de travail sur `<DD_SERVICE>-node-<nodeIndex>-worker-<workerIndex>` lorsque la variable n'est pas définie. Si vous définissez `DD_TEST_SESSION_NAME`, `ddtest` le conserve et développe les mêmes espaces réservés avant de démarrer chaque processus de travail.

## Stabiliser les tags d'exécution {#stabilize-runtime-tags}

Les tests ignorables de Test Impact Analysis sont limités par des tags d'exécution tels que l'OS, l'architecture et la version de Ruby. Si `ddtest` signale souvent que 0 tests sont ignorés, vérifiez si les tags d'exécution varient selon les exécuteurs CI. Par exemple, les exécuteurs AWS peuvent signaler des valeurs `os.version` différentes selon les jobs.

Utilisez des valeurs qui décrivent l'environnement d'exécution des tests. Définissez les mêmes remplacements dans la planification et les processus de travail, sans fusionner des environnements d'exécution distincts. Par exemple :

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNTIME_TAGS='{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
bin/ddtest run
{{< /code-block >}}

Un ensemble complet de `os.platform`, `os.architecture`, `os.version`, `runtime.name` et `runtime.version` évite d'exécuter la sonde pendant la planification. Les remplacements partiels fusionnent avec les valeurs détectées.

`ddtest` accepte également la variable d'environnement `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS` spécifique à l'exécuteur et l'option de ligne de commande `--runtime-tags`.

### Utiliser les tags d'exécution CI localement {#use-ci-runtime-tags-locally}

Pour réutiliser les décisions de Test Impact Analysis prises dans la CI sur votre machine locale, fournissez les tags d'exécution de l'environnement CI souhaité. Par exemple, une CI Linux et une machine de développement macOS ont des tags d'exécution différents et ne partagent donc pas automatiquement les tests pouvant être ignorés.

1. Ouvrez une exécution de test CI dans [Test Optimization Explorer](https://app.datadoghq.com/ci/test-runs). Dans le panneau des détails du test, recherchez les sections `os` et `runtime`.
2. Copiez `os.architecture`, `os.platform`, `os.version`, `runtime.name` et `runtime.version` exactement comme indiqué par cette exécution CI.
3. Validez vos modifications locales avant d'exécuter `ddtest`. Test Impact Analysis utilise les modifications validées pour déterminer quels tests peuvent être ignorés.
4. Passez les tags copiés sous forme d'objet JSON à `--runtime-tags`, ou définissez `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`.

Par exemple, lorsque l'environnement CI rapporte ces valeurs :

{{< code-block lang="bash" >}}
bin/ddtest run --runtime-tags '{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
{{< /code-block >}}

Pour Python, `runtime.name` est le nom de l'implémentation, tel que `CPython`, et `runtime.version` est la version de l'interpréteur. Pour JavaScript, utilisez `node` pour `runtime.name` et conservez le `v` initial dans la version de Node.js, telle que `v22.16.0`.

## Artefacts de plan {#plan-artifacts}

`ddtest plan` écrit un répertoire `.testoptimization/` dans le répertoire de travail actuel. Copiez le répertoire complet, y compris les fichiers cachés, dans chaque job qui exécute `ddtest run` ou utilise ses listes de fichiers. Générez un nouveau plan pour chaque workflow, suite et environnement d'exécution ; ne réutilisez pas un plan provenant d'un cache de dépendances. Les chemins sont relatifs au répertoire où la planification a été exécutée.

La plupart des intégrations doivent traiter `.testoptimization/` comme un artefact généré. Les fichiers stables pour les consommateurs externes sont :

| Fichier | Description |
| ---- | ----------- |
| `.testoptimization/manifest.txt` | Version de la disposition du plan. |
| `.testoptimization/runner/test-files.txt` | Liste délimitée par des retours à la ligne des fichiers de test à exécuter. Chaque fichier contient au moins un test non ignoré. |
| `.testoptimization/runner/parallel-runners.txt` | Nombre de nœuds CI sélectionnés ou nombre de processus de travail. Cette valeur est d'au moins 1, même lorsque le plan n'a aucun test à exécuter. Utilisez `has_tests` pour ignorer les jobs de test. |
| `.testoptimization/runner/skippable-percentage.txt` | Pourcentage du temps de test ignoré par Test Impact Analysis. |
| `.testoptimization/runner/tests-split/runner-N` | Liste délimitée par des retours à la ligne des fichiers assignés à l'index `N`. |
| `.testoptimization/github/config` | Sortie de la matrice GitHub Actions, écrite lorsque `ddtest` détecte GitHub Actions. |
| `.testoptimization/circleci/parameters.json` | Paramètres de continuation CircleCI (`parallelism` et un booléen `has_tests`), écrits lorsque `ddtest` détecte CircleCI. |

Dans GitHub Actions, `ddtest plan` écrit `matrix` et `has_tests` dans `$GITHUB_OUTPUT`. Le fichier `.testoptimization/github/config` contient uniquement la sortie `matrix`. `has_tests` est `true` lorsque le plan contient au moins un fichier de test à exécuter, et `false` sinon. Pour ignorer les jobs de test lorsqu'il n'y a rien à exécuter, consultez les [exemples de configuration CI][1].

Le cache HTTP sous `.testoptimization/cache/http/` fournit des données de Test Optimization aux SDK Datadog. Gardez-le avec le plan. Les fichiers sous `runner/cache/` et `tests-discovery/` sont internes à `ddtest` ; utilisez les listes de fichiers prises en charge pour les intégrations personnalisées.

## Utilisez un plan avec un autre exécuteur de tests {#use-a-plan-with-another-test-runner}

Utilisez un plan `ddtest` lorsqu'un autre exécuteur exécute les fichiers sélectionnés. Maintenez l'instrumentation de Test Optimization active. Désignez un seul responsable du partitionnement. Donnez à cet exécuteur la liste complète des éléments exécutables et laissez-le effectuer la répartition, ou utilisez chaque affectation `runner-N` sans diviser à nouveau toute la suite.

Consultez [Artefacts de plan](#plan-artifacts) pour les fichiers `test-files.txt` et les fichiers `tests-split/runner-N` par exécuteur qu'un autre exécuteur peut consommer.

Par exemple, utilisez `.testoptimization/runner/test-files.txt` avec Knapsack Pro :

{{< code-block lang="bash" >}}
KNAPSACK_PRO_TEST_FILE_LIST_SOURCE_FILE=.testoptimization/runner/test-files.txt bundle exec rake knapsack_pro:queue:rspec
{{< /code-block >}}

Pour pytest, activez le plugin `ddtrace` avec `PYTEST_ADDOPTS` et transmettez la liste des fichiers à `python -m pytest` :

{{< code-block lang="bash" >}}
export PYTEST_ADDOPTS="${PYTEST_ADDOPTS:+$PYTEST_ADDOPTS }--ddtrace"
if [ -s .testoptimization/runner/test-files.txt ]; then
  xargs python -m pytest < .testoptimization/runner/test-files.txt
fi
{{< /code-block >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/test_parallelization/setup/#ci-examples