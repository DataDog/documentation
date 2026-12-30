---
aliases:
- /fr/tests/test_parallelization/best_practices/
description: Optimisez la planification de la parallélisation des tests et la découverte
  des tests pour les suites de tests Ruby, Rails, Python et JavaScript.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: Documentation
  text: Configurez la parallélisation des tests
- link: /tests/test_parallelization/configuration/
  tag: Documentation
  text: Configurez la parallélisation des tests
- link: /tests/test_parallelization/troubleshooting/
  tag: Documentation
  text: Dépannage de la parallélisation des tests
title: Bonnes Pratiques de parallélisation des tests
---
Utilisez ces options après [avoir configuré votre première exécution CI](/tests/test_parallelization/setup/). Maintenez la cohérence des paramètres du framework entre la planification et l'exécution.

## Choisir un budget de parallélisme {#choose-a-parallelism-budget}

Définissez `--min-parallelism` et `--max-parallelism` sur `ddtest plan`, ou sur `ddtest run` lorsqu'il planifie automatiquement. En mode CI-node, ces valeurs comptent les nœuds. Sur un nœud, elles comptent les processus de travail.

Respectez dès le départ vos limites de CPU, de mémoire, de concurrence et de coût. Le maximum de 10 nœuds des exemples de configuration est un exemple de budget, pas une valeur par défaut de l'interface de ligne de commande. Les deux limites de l'interface de ligne de commande sont par défaut égales au nombre de CPU physiques disponibles.

Après des exécutions CI représentatives, comparez la durée et le coût. Réduisez le maximum si les jobs passent plus de temps à démarrer ou à se disputer les ressources qu'à exécuter les tests. Augmentez-le uniquement lorsque la suite et la capacité disponible peuvent en bénéficier.

- `--ci-job-overhead` par défaut : `25s`. Augmentez-le pour privilégier un nombre réduit d'exécuteurs ; diminuez-le pour privilégier une durée totale prévue plus courte. `0s` supprime la pénalité de surcharge mais ne force pas le nombre maximum.
- `--target-time` définit une durée cible, telle que `10m`. Si aucune répartition dans les limites définies n'atteint cette durée, le planificateur émet un avertissement et choisit la répartition dont la durée prévue est la plus courte, sans pénalité de surcharge.
- `--ci-node-workers` contrôle les processus au sein de chaque nœud distribué et utilise `1` par défaut. Ne l'augmentez qu'après avoir vérifié l'isolation des ressources.

Consultez [Sélection du parallélisme](/tests/test_parallelization/configuration/#parallelism-selection) pour les règles de notation.

## Isoler les processus de travail {#isolate-workers}

Donnez aux processus de travail concurrents des bases de données, des ports, des répertoires temporaires et des chemins de rapport distincts lorsque le framework de test ne les isole pas déjà. Utilisez à la fois les indices de nœud et de processus de travail lorsque plusieurs processus de travail partagent un nœud :

{{< code-block lang="bash" >}}
bin/ddtest run --ci-node "$CI_NODE_INDEX" --ci-node-workers 2 \
  --worker-env 'DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}'
{{< /code-block >}}

`ddtest` ne crée pas de bases de données ; créez donc les ressources correspondantes avant l'exécution des tests. Adaptez le nom de la variable à ce que votre application lit. Conservez les services, les fixtures, les vérifications de disponibilité de l'application et l'installation du navigateur dans chaque job d'exécution. Les processus Cypress partageant une machine ne doivent pas entrer en conflit pour le même affichage Xvfb.

Utilisez des chemins de sortie de rapport uniques ou des noms de téléversement distincts pour éviter d'écraser les résultats d'un autre processus de travail. Consultez [Variables d'environnement des processus de travail](/tests/test_parallelization/configuration/#worker-environment-variables) pour les noms de session et les modèles.

## Gardez les suites et les environnements séparés {#keep-suites-and-environments-separate}

Générez un plan pour chaque combinaison de suite et d'OS/runtime. Planifiez et exécutez depuis le même répertoire, avec des dépendances, une configuration, `DD_SERVICE` et des paramètres Test Optimization correspondants.

Dans un monorepo, exécutez depuis le répertoire du package et transférez le répertoire `.testoptimization/` complet de ce package. Utilisez des noms d'artefacts distincts ou des clés de transport spécifiques au pipeline pour les suites indépendantes. N'ajoutez pas un second partitionneur par-dessus les affectations `ddtest`.

## Optimisez l'étape de planification {#optimize-the-planning-step}

La parallélisation des tests ajoute une étape de planification qui découvre les tests avant l'exécution. Gardez cette étape légère afin que le temps gagné par l'exécution parallèle ne soit pas compensé par la surcharge de planification.

### Préinstallez les dépendances système avec Docker {#preinstall-system-dependencies-with-docker}

Si vos tests nécessitent des paquets du système d'exploitation, incluez-les dans une image de base CI au lieu de les installer à chaque exécution de CI.

{{< code-block lang="dockerfile" filename="ci/Dockerfile.test" >}}
FROM ruby:3.3
RUN apt-get update && DEBIAN_FRONTEND=noninteractive \
    apt-get install -y --no-install-recommends imagemagick libpq-dev \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
{{< /code-block >}}

### Mettez en cache les dépendances du projet {#cache-project-dependencies}

Restaurez les dépendances réutilisables dans **les jobs de planification et d'exécution**. Réutilisez la mise en cache des actions ou des orbes existants et installez les dépendances en cas d'absence dans le cache. Assurez-vous que les clés sont compatibles avec l'environnement d'exécution et les fichiers de dépendances réels du projet.

Séparez trois types de données :

| Données | Durée de vie | Comment les utiliser |
| --- | --- | --- |
| Dépendances | Réutilisables entre des exécutions compatibles | À restaurer avant l'étape d'installation existante. |
| Cache de découverte | Réutilisable après validation | Importez le fichier de découverte avant de générer un nouveau plan. |
| Plan d'exécution | Un workflow, une suite et un environnement | Transférez le répertoire `.testoptimization/` complet vers les jobs de test correspondants. Ne restaurez jamais un ancien plan pendant la planification. |

Pour GitHub Actions, la mise en cache de Bundler installe également les gems :

{{< code-block lang="yaml" >}}
- uses: ruby/setup-ruby@v1
  with:
    ruby-version: "3.3"
    bundler-cache: true
{{< /code-block >}}

Pour les projets Python, utilisez `actions/setup-python` avec la mise en cache pip :

{{< code-block lang="yaml" >}}
- uses: actions/setup-python@v5
  with:
    python-version: "3.12"
    cache: pip
    cache-dependency-path: requirements.txt
- run: python -m pip install -r requirements.txt
{{< /code-block >}}

Pour les projets JavaScript, utilisez `actions/setup-node` avec la mise en cache npm :

{{< code-block lang="yaml" >}}
- uses: actions/setup-node@v4
  with:
    node-version: "22"
    cache: npm
    cache-dependency-path: package-lock.json
- run: npm ci
{{< /code-block >}}

Utilisez les versions d'exécution, le gestionnaire de paquets et les fichiers de verrouillage du projet. Les caches pip et npm contiennent des téléchargements ; ils ne remplacent pas l'installation. Sur CircleCI, réutilisez la mise en cache des orbes de langage, comme `ruby/install-deps`, ou mettez en cache le répertoire de téléchargement du gestionnaire de paquets avant l'étape d'installation existante.

### Ignorez la configuration de la base de données pendant la découverte {#skip-database-setup-during-discovery}

La découverte n'exécute pas les corps de test, mais elle peut charger la configuration, les modules de test ou le code de support. Conservez les étapes de préparation nécessaires à la collecte des tests. Ignorez la configuration de la base de données, les migrations, les seeds ou les fixtures uniquement après avoir vérifié que la découverte sélectionne toujours la suite attendue.

Pendant la découverte, `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED` est défini sur `1`. Utilisez cette variable pour ignorer le code de configuration coûteux pendant la planification.

Par exemple, dans Rails :

{{< code-block lang="ruby" >}}
# in seeds.rb
return if ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
# your seeds here

# in rails_helper.rb
ActiveRecord::Migration.maintain_test_schema! unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?

RSpec.configure do |config|
  unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
    config.use_transactional_fixtures = true
  else
    config.use_transactional_fixtures = false
    config.use_active_record = false
  end
end
{{< /code-block >}}

Après ces changements, la découverte des tests peut s'exécuter plus rapidement et éviter les échecs lorsque la base de données est indisponible pendant la planification.

### Mettez en cache la découverte des tests {#cache-test-discovery}

Si la découverte complète des tests prend trop de temps, mettez en cache le fichier de découverte `ddtest` entre les exécutions CI. Restaurez votre cache CI avant la planification et transmettez le fichier restauré à `ddtest` :

{{< code-block lang="bash" >}}
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE=.ddtest-cache/tests-discovery.json bin/ddtest plan
{{< /code-block >}}

Après la planification, enregistrez le fichier de découverte interne dans votre cache de CI :

{{< code-block lang="bash" >}}
if [ -f .testoptimization/tests-discovery/tests.json ]; then
  mkdir -p .ddtest-cache
  cp .testoptimization/tests-discovery/tests.json .ddtest-cache/tests-discovery.json
fi
{{< /code-block >}}

`ddtest` rejette les caches manquants ou corrompus, les paramètres de plateforme ou de framework incompatibles, les paramètres d'inclusion ou d'exclusion incompatibles, les commits sources indisponibles et les modifications sous la racine de test effective. Dans les monorepos, l'invalidation est limitée au répertoire du projet. Actualisez le cache après une découverte complète réussie.

Incluez les dépendances, la configuration et les sélecteurs affectant la collecte, tels que `PYTEST_ADDOPTS` ou les tags RSpec, dans votre clé de cache CI. Ces paramètres peuvent modifier les tests sélectionnés sans modifier les fichiers de test. Ce cache est une entrée pour un **nouveau plan**, et non un remplacement de la planification.

Utilisez `--force-full-test-discovery` pour demander une découverte complète même lorsque Test Impact Analysis ou le saut de tests est désactivé, par exemple sur une branche par défaut. Un cache de découverte valide peut toujours être réutilisé avec cet indicateur. Sans cet indicateur, le mode suite ne lit ni ne rafraîchit le cache de découverte complète.

Pour collecter à nouveau les tests, supprimez le cache interne et désactivez l'importation d'un cache restauré pour cette exécution. Ignorez l'étape de restauration du cache CI et omettez `--test-discovery-cache` :

{{< code-block lang="bash" >}}
rm -f .testoptimization/tests-discovery/tests.json
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE= bin/ddtest plan --force-full-test-discovery
{{< /code-block >}}

Après une collecte réussie, enregistrez le nouveau fichier de découverte en utilisant la commande de copie ci-dessus.

### Utiliser le saut au niveau de la suite pour Ruby et Python {#use-suite-level-skipping-for-ruby}

Si la découverte de tests Ruby ou Python reste un goulot d'étranglement, configurez Test Impact Analysis pour utiliser le saut au niveau de la suite. Ce mode permet à `ddtest plan` de découvrir des fichiers au lieu de tests individuels. Pour pytest, cela évite la collecte et l'importation de modules de test et `conftest.py`. Il sacrifie la précision du saut au niveau du test pour une réduction de la surcharge de planification, car Test Impact Analysis ignore ou exécute une suite entière.

Le saut au niveau de la suite Ruby nécessite `datadog-ci >= 1.34.0`. Définissez `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite` pour la planification et l'exécution des tests :

{{< code-block lang="bash" >}}
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest plan
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest run
{{< /code-block >}}

Dans les workflows CI qui planifient et exécutent les tests dans des tâches distinctes, définissez la variable dans les deux tâches. Pour les tests Ruby exécutés avec une autre commande, définissez la même variable d'environnement pour cette commande. Pour Python, `ddtest run` configure la bibliothèque Datadog pour correspondre au mode sélectionné. Consultez [le mode suite pytest](/tests/test_parallelization/configuration/#pytest-suite-mode) pour la sélection, la mise en cache et les marqueurs non ignorables.

## Configurez pytest {#configure-pytest}

`ddtest` exécute pytest en tant que `python -m pytest` par défaut et ajoute les fichiers de test sélectionnés. Définissez `--command` pour remplacer la commande de base. Par exemple, `--command pytest` exécute le script de console `pytest` au lieu de `python -m pytest`. `ddtest` exécute `<command> <files>` et n'ajoute pas `-m pytest`. Il ajoute `--ddtrace` à `PYTEST_ADDOPTS`, en préservant toute valeur existante, de sorte que le plugin pytest `ddtrace` se charge sans modifier votre configuration pytest. Pour transmettre des indicateurs pytest supplémentaires sans modifier la commande de base, utilisez `PYTEST_ADDOPTS`.

Pour la découverte de tests, `ddtest` lit `testpaths` et `python_files` depuis `pytest.ini`, `pyproject.toml`, `tox.ini` ou `setup.cfg`. Si aucune configuration pytest ne définit ces paramètres, `ddtest` utilise `**/{test_*,*_test}.py`.

Pendant la découverte complète, `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED` est défini sur `1`. Utilisez cette variable pour ignorer le code de configuration coûteux pendant la planification, comme pour [ignorer la configuration de la base de données pendant la découverte](#skip-database-setup-during-discovery) Le mode suite évite complètement la collecte pytest, sauf si `--force-full-test-discovery` est défini.

## Configurer les frameworks JavaScript {#configure-javascript-frameworks}

À l'exception de Vitest, utilisez une commande de framework directe lorsque vous avez besoin d'un gestionnaire de paquets, d'un profil, d'un projet ou d'une substitution de configuration. Préservez les options existantes et les limites des suites. Consultez [Commandes de test personnalisées](/tests/test_parallelization/configuration/#custom-test-commands) pour les séparateurs et les remplacements pris en charge.

Conservez l'[instrumentation Test Optimization][1] existante. `ddtest` préserve les chargeurs de projet et sélectionne le préchargement Datadog à partir de l'environnement ou du projet. Un traceur installé par une action n'a pas besoin d'une dépendance de projet en double. Vitest utilise son API Node.js et dispose d'instructions de configuration distinctes ci-dessous.

### Cucumber.js {#cucumberjs}

Utilisez une commande qui appelle `cucumber-js` directement lors de la sélection de profils ou du passage de filtres Cucumber :

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cucumber --command "pnpm exec cucumber-js --profile ci --tags=@smoke"
{{< /code-block >}}

Pendant la planification, `ddtest` effectue une simulation séquentielle et utilise Cucumber Messages pour découvrir les fichiers de fonctionnalités. Il inclut uniquement les fichiers contenant des scénarios sélectionnés par les chemins effectifs, le profil, les tags et les filtres de nom. Cucumber charge le code de support, mais n'exécute pas les corps des étapes ou des hooks. Pendant l'exécution, `ddtest` remplace les chemins de fonctionnalités positionnels et les fichiers de réexécution dans `--command` par les fichiers assignés à chaque processus de travail tout en préservant les options Cucumber. Privilégiez les filtres par tag ou par nom plutôt que les sélecteurs de ligne de scénario, car `ddtest` planifie avec une granularité au niveau du fichier de fonctionnalité.

### Cypress {#cypress}

Utilisez une commande qui appelle Cypress directement lors de la sélection des tests de composants, d'une racine de projet alternative ou d'un fichier de configuration personnalisé :

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cypress --command "pnpm exec cypress run --project apps/web --component"
{{< /code-block >}}

`ddtest` demande à Cypress de résoudre sa configuration effective pendant la planification et remplace toute valeur `--spec` au niveau de la commande par les fichiers assignés à chaque worker pendant l'exécution. Cypress appelle la fonction `setupNodeEvents` du projet lors de la résolution de la configuration, donc les effets de bord dans cette fonction se produisent également pendant la planification. Cypress nécessite une [instrumentation manuelle de Test Optimization][1].

### Jest {#jest}

`ddtest` exécute Jest via l'exécutable local `node_modules/.bin/jest` lorsqu'il existe, ou via `npx jest` sinon. Utilisez `--command` lorsque votre projet exécute Jest via un gestionnaire de paquets ou un wrapper :

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework jest --command "pnpm jest --runInBand"
{{< /code-block >}}

`ddtest` découvre et répartit les fichiers et les suites de tests, pas les tests Jest individuels.

### Mocha {#mocha}

Utilisez une commande qui appelle Mocha directement lors du passage des options du framework :

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework mocha --command "pnpm exec mocha --parallel"
{{< /code-block >}}

`ddtest` lit la configuration effective de Mocha sans charger les modules de test pendant la découverte. Pendant l'exécution, il remplace les entrées `spec` configurées par les fichiers assignés à chaque worker et préserve la configuration `--file` partagée.

### Playwright {#playwright}

Utilisez une commande qui appelle `playwright test` directement lors de la sélection d'une configuration, de projets ou d'autres options Playwright :

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework playwright --command "pnpm exec playwright test --config apps/web/playwright.config.ts --project chromium"
{{< /code-block >}}

N'incluez pas l'option `--shard` de Playwright. `ddtest` demande à Playwright de lister les tests avec sa configuration effective, déduplique les fichiers partagés par plusieurs projets et transmet à chaque worker uniquement ses fichiers assignés. Les filtres de configuration, de projet, de grep et positionnels sont préservés pendant la découverte. Playwright charge les modules de test et leur code de haut niveau lors de l'énumération des tests, mais n'exécute pas le corps des tests. Pendant l'exécution, `ddtest` préserve les options de configuration, de projet, de grep, de rapporteur, de nouvelle tentative et de worker, remplace les filtres positionnels et supprime les options d'interface utilisateur interactive car les workers s'exécutent de manière non interactive. Playwright reste responsable de l'exécution des projets de dépendance et de nettoyage associés aux projets sélectionnés.

### Vitest {#vitest}

Respectez les [exigences de compatibilité de Test Parallelization](/tests/test_parallelization/#compatibility) et les [exigences de JavaScript Test Optimization](/tests/setup/javascript/#compatibility). Exécutez depuis le répertoire du projet avec Vitest et tous les packages de couverture ou d'environnement installés.

`ddtest` appelle directement l'API Node.js. Supprimez `--command` et `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`. Déplacez les options de la commande existante vers la configuration Vitest sélectionnée :

| Option CLI existante | Paramètre Vitest sous `test` |
| --- | --- |
| `--project unit` | `project: ['unit']` |
| `--testNamePattern smoke` | `testNamePattern: 'smoke'` |
| `--reporter junit` | `reporters: ['junit']` |
| `--outputFile reports/tests.xml` | `outputFile: 'reports/tests.xml'` |
| `--coverage` | `coverage.enabled: true` |
| `--passWithNoTests` | `passWithNoTests: true` |

Préservez les règles d'inclusion et d'exclusion existantes, l'initialisation, le nettoyage, la politique d'instantanés, le fournisseur de couverture et les seuils. Par exemple, si une configuration d'objet existante nécessite des remplacements de projet, de rapport et de couverture, étendez-la dans `vitest.ci.config.ts` :

{{< code-block lang="typescript" filename="vitest.ci.config.ts" >}}
import base from './vitest.config'

export default {
  ...base,
  test: {
    ...base.test,
    project: ['unit'],
    reporters: ['junit'],
    outputFile: 'reports/tests.xml',
    coverage: {
      ...base.test?.coverage,
      enabled: true,
    },
  },
}
{{< /code-block >}}

Pour les configurations de fonction ou asynchrones, appliquez les remplacements à l'objet résolu au lieu de propager la fonction. Incluez uniquement les remplacements nécessaires à votre commande d'origine.

Sélectionnez la même configuration dans les deux phases :

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNNER_PLATFORM=javascript
export DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK=vitest
export DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG=vitest.ci.config.ts
bin/ddtest plan --min-parallelism 1 --max-parallelism 10
# On each CI node, after transferring the plan:
bin/ddtest run --ci-node "$CI_NODE_INDEX"
{{< /code-block >}}

Exécutez la préparation et les commandes du cycle de vie npm avant `ddtest` ; l'adaptateur n'invoque pas les scripts de package. Conservez les variables d'environnement et les chargeurs Node.js dans l'environnement d'exécution. Régénérez le plan après avoir modifié la configuration ou la sélection.

`ddtest` exécute uniquement les spécifications de projet et de pool pour les chemins de fichiers canoniques assignés. Un fichier sélectionné par plusieurs projets peut être exécuté dans chaque projet. Supprimez le `test.shard` natif pour éviter de fractionner à nouveau une attribution. Utilisez Vitest directement pour le mode watch, l'interface utilisateur, les benchmarks, les mises à jour d'instantanés et la fusion de rapports.

## Configurez Minitest dans les projets hors Rails {#configure-minitest-in-non-rails-projects}

Pour les projets Minitest hors Rails, `ddtest` utilise `bundle exec rake test` et transmet les fichiers sélectionnés dans la variable d'environnement `TEST_FILES`. Mettez à jour le `Rake::TestTask` existant pour qu'il lise `TEST_FILES` après avoir configuré sa liste habituelle de fichiers :

{{< code-block lang="ruby" >}}
Rake::TestTask.new(:test) do |test|
  # Keep the task's existing file list and other settings above this line.
  test.test_files = ENV["TEST_FILES"].split if ENV["TEST_FILES"]
end
{{< /code-block >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/setup/javascript/