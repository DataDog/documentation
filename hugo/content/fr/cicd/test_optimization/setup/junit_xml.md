---
aliases:
- /fr/continuous_integration/setup_tests/junit_upload
- /fr/continuous_integration/tests/junit_upload
- /fr/continuous_integration/tests/setup/junit_xml
- /fr/tests/setup/junit_xml/
code_lang: junit_xml
code_lang_weight: 70
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Téléversement de fichiers de rapport de test JUnit vers Datadog
type: multi-code-lang
---
<div class="alert alert-danger">
  <strong>Remarque</strong> : Datadog recommande l'instrumentation native des tests plutôt que le téléversement de fichiers JUnit XML,
  car l'instrumentation native fournit des résultats temporels plus précis, prend en charge les traces distribuées sur les tests d'intégration
  et d'autres fonctionnalités qui ne sont pas disponibles avec les téléversements de fichiers JUnit XML.
  Consultez le tableau <a href="/continuous_integration/tests/#supported-features">Fonctionnalités prises en charge</a> pour plus de détails.
</div>

## Présentation {#overview}

Les fichiers de rapport de test JUnit sont des fichiers XML qui contiennent des informations sur l'exécution des tests, telles que les noms des tests et des suites, le statut de réussite ou d'échec, la durée et parfois les logs d'erreurs. Bien qu'introduit par le framework de test [JUnit][1], de nombreux autres frameworks populaires sont capables de générer des résultats en utilisant ce format.

Si votre framework de test peut générer des rapports de test JUnit XML, vous pouvez les utiliser comme alternative légère à l'[instrumentation native de vos tests][2] à l'aide des SDK Datadog. Les résultats de test importés à partir de rapports JUnit XML apparaissent aux côtés des données de test rapportées par les traceurs.

## Compatibilité {#compatibility}

SDK Datadog pris en charge :

| Bibliothèque Datadog | Version |
|---|---|
| `datadog-ci` | >= 2.17.0 |

## Installation de la CLI Datadog CI {#installing-the-datadog-ci-cli}

Installez la CLI [`datadog-ci`][3] globalement à l'aide de `npm` :

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}


### Binaire autonome {#standalone-binary}

Si l'installation de Node.js dans la CI pose problème, des binaires autonomes sont fournis avec les [versions de Datadog CI][4]. Seules les architectures _linux-x64_, _linux-arm64_, _darwin-x64_, _darwin-arm64_ (MacOS) et _win-x64_ (Windows) sont prises en charge. Pour installer, exécutez la commande suivante depuis votre terminal :

{{< tabs >}}
{{% tab "Linux" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_linux-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

Exécutez ensuite n'importe quelle commande avec `datadog-ci` :
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "macOS" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_darwin-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

Exécutez ensuite n'importe quelle commande avec `datadog-ci` :
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "Windows" %}}
{{< code-block lang="powershell" >}}
Invoke-WebRequest -Uri "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_win-x64" -OutFile "datadog-ci.exe"
{{< /code-block >}}

Exécutez ensuite n'importe quelle commande avec `Start-Process -FilePath "datadog-ci.exe"` :
{{< code-block lang="powershell" >}}
Start-Process -FilePath "./datadog-ci.exe" -ArgumentList version
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## Téléversement des rapports de test {#uploading-test-reports}

Pour téléverser vos rapports de test JUnit XML vers Datadog, exécutez la commande suivante en spécifiant le nom du service ou de la bibliothèque testé(e) à l'aide du paramètre `--service`, ainsi qu'un ou plusieurs chemins d'accès aux fichiers de rapport XML ou aux répertoires qui les contiennent :

{{< code-block lang="shell" >}}
datadog-ci junit upload --service <service_name> <path> [<path> ...]
{{< /code-block >}}

Spécifiez une [clé d'API Datadog][5] valide dans la variable d'environnement `DATADOG_API_KEY`, et l'environnement où les tests ont été exécutés (par exemple, `local` lors de l'envoi des résultats depuis le poste de travail d'un développeur, ou `ci` lors de leur envoi depuis un fournisseur de CI) dans la variable d'environnement `DD_ENV`. Par exemple :

<pre>
<code>
DD_ENV=ci DATADOG_API_KEY=&lt;api_key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci junit upload \
  --service my-api-service \
  unit-tests/junit-reports e2e-tests/single-report.xml
</code>
</pre>

<div class="alert alert-danger">Assurez-vous que cette commande s'exécute dans votre CI même lorsque vos tests ont échoué. Habituellement, lorsque les tests échouent, le job CI interrompt l'exécution et la commande d'envoi ne s'exécute pas.</div>

{{< tabs >}}

{{% tab "GitHub Actions" %}}
Utilisez les [fonctions de vérification de statut][1] :

{{< code-block lang="yaml" >}}
steps:
  - name: Run tests
    run: ./run-tests.sh
  - name: Upload test results to Datadog
    if: always()
    run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.github.com/en/actions/learn-github-actions/expressions#always
{{% /tab %}}

{{% tab "GitLab" %}}
Utilisez la [section `after_script`][1] :

{{< code-block lang="yaml" >}}
test:
  stage: test
  script:
    - ./run-tests.sh
  after_script:
    - datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.gitlab.com/ee/ci/yaml/#after_script
{{% /tab %}}

{{% tab "Jenkins" %}}
Utilisez la [section `post`][1] :

{{< code-block lang="groovy" >}}
pipeline {
  agent any
  stages {
    stage('Run tests') {
      steps {
        sh './run-tests.sh'
      }
      post {
        always {
          sh 'datadog-ci junit upload --service service_name ./junit.xml'
        }
      }
    }
  }
}
{{< /code-block >}}

[1]: https://www.jenkins.io/doc/book/pipeline/syntax/#post
{{% /tab %}}

{{% tab "Bash" %}}
Si votre système CI autorise les sous-shells :

{{< code-block lang="shell" >}}
$(./run-tests.sh); export tests_exit_code=$?
datadog-ci junit upload --service service_name ./junit.xml
if [ $tests_exit_code -ne 0 ]; then exit $tests_exit_code; fi
{{< /code-block >}}

{{% /tab %}}

{{% tab "CircleCI" %}}
Utilisez l'attribut [`when`][1] :

{{< code-block lang="yaml" >}}
steps:
  - run:
      name: Run tests
      command: ./run-tests.sh
  - run:
      name: Upload test results to Datadog
      when: always
      run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://circleci.com/docs/configuration-reference/#the-when-attribute
{{% /tab %}}

{{< /tabs >}}

Les rapports supérieurs à 250 MiB peuvent ne pas être traités complètement, ce qui entraîne l'absence de certains tests ou logs. Pour une expérience optimale, assurez-vous que les rapports font moins de 250 MiB.

## Paramètres de configuration {#configuration-settings}

Voici la liste complète des options disponibles lors de l'utilisation de la commande `datadog-ci junit upload` :

`--service` (Requis)
: Nom du service ou de la bibliothèque à tester.<br/>
**Variable d'environnement**: `DD_SERVICE`<br/>
**Exemple**: `my-api-service`

`--env`
: Environnement où les tests ont été exécutés.<br/>
**Variable d'environnement**: `DD_ENV`<br/>
**Exemple**: `ci`

`--tags`
: Paires clé-valeur sous la forme `key:value` à joindre à tous les tests (le paramètre `--tags` peut être spécifié plusieurs fois). Lorsque vous spécifiez des tags à l'aide de `DD_TAGS`, séparez-les par des virgules (par exemple, `team:backend,priority:high`).<br/>
**Variable d'environnement**: `DD_TAGS`<br/>
**Par défaut**: (aucun)<br/>
**Exemple**: `team:backend`<br/>
**Remarque**: Les tags spécifiés à l'aide de `--tags` et avec la variable d'environnement `DD_TAGS` sont fusionnés. Si la même clé apparaît à la fois dans `--tags` et `DD_TAGS`, la valeur de la variable d'environnement `DD_TAGS` est prioritaire.

`--measures`
: Paires clé-valeur numériques sous la forme `key:number` à joindre à tous les tests (le paramètre `--measures` peut être spécifié plusieurs fois). Lors de la spécification de mesures à l'aide de `DD_MEASURES`, séparez-les par des virgules (par exemple, `memory_allocations:13,test_importance:2`).<br/>
**Variable d'environnement**: `DD_MEASURES`<br/>
**Par défaut**: (aucun)<br/>
**Exemple**: `memory_allocations:13`<br/>
**Remarque** : les mesures spécifiées à l'aide de `--measures` et avec la variable d'environnement `DD_MEASURES` sont fusionnées. Si la même clé apparaît à la fois dans `--measures` et `DD_MEASURES`, la valeur de la variable d'environnement `DD_MEASURES` est prioritaire.

`--report-tags`
: paires clé-valeur sous la forme `key:value`. Fonctionne comme le paramètre `--tags`, mais ces tags ne s'appliquent qu'au niveau de la session et ne sont **pas** fusionnés avec la variable d'environnement `DD_TAGS`<br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `test.code_coverage.enabled:true`<br/>

`--report-measures`
: paires clé-valeur sous la forme `key:123`. Fonctionne comme le paramètre `--measures`, mais ces tags ne s'appliquent qu'au niveau de la session et ne sont **pas** fusionnés avec la variable d'environnement `DD_MEASURES`<br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `test.code_coverage.lines_pct:82`<br/>

`--xpath-tag`
: clé et expression XPath sous la forme `key=expression`. Ces expressions permettent de personnaliser les tags des tests dans le fichier (le paramètre `--xpath-tag` peut être spécifié plusieurs fois).<br/>
Consultez [Fournir des métadonnées avec des expressions XPath](#providing-metadata-with-xpath-expressions) pour plus de détails sur les expressions prises en charge.<br/>
**Par défaut** : (aucun)<br/>
**Exemple** : `test.suite=/testcase/@classname`<br/>
**Remarque** : les tags spécifiés à l'aide de `--xpath-tag` et des variables d'environnement `--tags` ou `DD_TAGS` sont fusionnés. xpath-tag a la priorité la plus élevée, car la valeur est généralement différente pour chaque test.

`--logs`
: Activer le transfert du contenu des rapports XML en tant que [Logs][6]. Le contenu à l'intérieur de `<system-out>`, `<system-err>` et `<failure>` est collecté en tant que logs. Les logs des éléments à l'intérieur d'un `<testcase>` sont automatiquement connectés au test.<br/>
**Variable d'environnement** : `DD_CIVISIBILITY_LOGS_ENABLED`<br/>
**Par défaut** : `false`<br/>
**Remarque** : les logs sont facturés séparément de Test Optimization.

`--max-concurrency`
 : le nombre de téléversements simultanés vers l'API.<br/>
**Par défaut** : `20`

`--dry-run`
 : exécute la commande sans réellement téléverser le fichier vers Datadog. Tous les autres contrôles sont effectués.<br/>
**Par défaut** : `false`

`--skip-git-metadata-upload`
 : indicateur booléen utilisé pour ignorer le téléversement des métadonnées Git.<br/>
**Par défaut** : `false`<br/>

`--git-repository-url`
 : l'URL du dépôt à partir de laquelle récupérer les métadonnées Git. Si elle n'est pas transmise, l'URL est récupérée à partir du dépôt Git local.<br/>
**Par défaut** : dépôt Git local<br/>
**Exemple** : `git@github.com:DataDog/documentation.git`<br/>

`--verbose`
 : indicateur utilisé pour rendre la sortie de la commande plus détaillée<br/>
**Par défaut** : `false`<br/>

Arguments positionnels
 : les chemins de fichiers ou de répertoires dans lesquels se trouvent les rapports JUnit XML. Si vous passez un répertoire, la CLI recherche tous les fichiers `.xml` qu'il contient.

Pour plus d'informations sur les tags réservés `service` et `env`, consultez [Unified Service Tagging][7].

Les variables d'environnement suivantes sont prises en charge :

`DATADOG_API_KEY` (Requis)
 : [clé d'API Datadog][5] utilisée pour authentifier les requêtes.<br/>
**Par défaut** : (aucun)

De plus, configurez le site Datadog pour utiliser celui sélectionné ({{< region-param key="dd_site_name" >}}) :

`DATADOG_SITE` (Requis)
: Le [site Datadog][8] vers lequel téléverser les résultats.<br/>
**Par défaut** : `datadoghq.com`<br/>
**Site sélectionné** : {{< region-param key="dd_site" code="true" >}}

## Collecte des métadonnées Git {#collecting-git-metadata}

{{% ci-git-metadata %}}

## Collecte des métadonnées de configuration de l'environnement {#collecting-environment-configuration-metadata}

Datadog utilise des tags dédiés spéciaux pour identifier la configuration de l'environnement dans lequel les tests s'exécutent, y compris le système d'exploitation, l'environnement d'exécution et les informations sur l'appareil, le cas échéant. Lorsque le même test pour le même commit s'exécute dans plusieurs configurations (par exemple, sur Windows et sur Linux), les tags permettent de distinguer ces configurations lors de la détection des échecs et de l'instabilité.

Vous pouvez spécifier ces tags spéciaux en utilisant le paramètre `--tags` lors de l'appel de `datadog-ci junit upload`, ou en définissant la variable d'environnement `DD_TAGS`.

Tous ces tags sont facultatifs, et seuls ceux que vous spécifiez seront utilisés pour différencier les configurations d'environnement.

`os.platform`
: Nom du système d'exploitation.<br/>
**Exemples**: `windows`, `linux`, `darwin`

`os.version`
: Version du système d'exploitation.<br/>
**Exemples**: `10.15.4`, `14.3.2`, `95`

`os.architecture`
: Architecture du système d'exploitation.<br/>
**Exemples**: `x64`, `x86`, `arm64`

`runtime.name`
: Nom de l'interpréteur de langage ou de l'environnement d'exécution d'un langage de programmation.<br/>
**Exemples**: `.NET`, `.NET Core`, `OpenJDK Runtime Environment`, `Java(TM) SE Runtime Environment`, `CPython`

`runtime.version`
: Version de l'environnement d'exécution.<br/>
**Exemples** : `5.0.0`, `3.1.7`

`runtime.vendor`
: Nom du fournisseur de l'environnement d'exécution, le cas échéant. Par exemple, lors de l'utilisation d'un environnement d'exécution Java.<br/>
**Exemples** : `AdoptOpenJDK`, `Oracle Corporation`

`runtime.architecture`
: Architecture de l'environnement d'exécution.<br/>
**Exemples** : `x64`, `x86`, `arm64`

Pour les applications mobiles (Swift, Android) :

`device.model`
: Le modèle de l'appareil testé.<br/>
**Exemples** : `iPhone11,4`, `AppleTV5,3`

`device.name`
: Le nom de l'appareil en cours de test.<br/>
**Exemples** : `iPhone 12 Pro Simulator`, `iPhone 13 (QA team)`

## Ajout de propriétaires de code {#adding-code-owners}
Pour ajouter des informations [codeowners][9] à vos tests JUnit XML, vous pouvez utiliser l'[intégration GitHub][10] pour lire le fichier `CODEOWNERS` dans votre dépôt ou fournir manuellement des informations supplémentaires.

En conséquence, les tests JUnit XML possèdent un tag `test.codeowners` indiquant leur propriétaire.

### Utilisation de l'intégration GitHub {#using-the-github-integration}

Pour ajouter automatiquement le tag `test.codeowners` à vos tests, vous devez :
1. Assurez-vous d'avoir un fichier `CODEOWNERS` [à l'un des emplacements autorisés][11] dans votre dépôt.
2. Indiquez le fichier source des tests dans votre rapport JUnit XML. Les plugins suivants effectuent cette opération automatiquement et ajoutent l'attribut `file` aux éléments `<testcase>` ou `<testsuite>` dans le rapport XML :

    * phpunit
    * La plupart des plugins Python (pytest, unittest)
    * La plupart des plugins Ruby (ruby minitest)

    Si le XML ne contient pas l'attribut `file`, vous devez [fournir le fichier source manuellement](#manually-providing-the-testsourcefile-tag).
   Exemple de rapport valide :

  {{< code-block lang="xml" >}}
  <?xml version="1.0" encoding="UTF-8"?>
  <testsuite name="suite">
    <testcase name="test_with_file" file="src/commands/junit" />
  </testsuite>
  {{< /code-block >}}

3. Activez l'[application GitHub][12]. Si vous n'avez pas d'application GitHub, suivez les étapes de la section suivante. Si vous avez déjà
   une application GitHub, activez l'autorisation `Contents: Read` afin que Datadog puisse lire le fichier `CODEOWNERS`. Une fois activée, attendez quelques minutes que les modifications prennent effet.

**Remarque :** GitHub est le seul fournisseur Git pris en charge.

#### Configurer une application GitHub {#configure-a-github-app}

Le XML JUnit utilise une [application GitHub][12] privée pour lire le fichier `CODEOWNERS`.

1. Accédez à la [tuile d'intégration GitHub][13].
2. Cliquez sur {{< ui >}}Link GitHub Account{{< /ui >}}.
3. Suivez les instructions pour configurer l'intégration pour un compte personnel ou d'organisation.
4. Dans {{< ui >}}Edit Permissions{{< /ui >}}, autorisez l'accès `Contents: Read`.
5. Cliquez sur {{< ui >}}Create App in GitHub{{< /ui >}} pour terminer le processus de création de l'application sur GitHub.
6. Donnez un nom à l'application, par exemple `Datadog Test Optimization`.
7. Cliquez sur {{< ui >}}Install GitHub App{{< /ui >}} et suivez les instructions sur GitHub.

#### Fournir manuellement le tag `test.source.file` {#manually-providing-the-testsourcefile-tag}

Pour les plugins qui ne fournissent pas l'attribut `file` dans le rapport XML, vous pouvez fournir le tag `test.source.file`.
Il n'est pas nécessaire de fournir le chemin exact vers un fichier spécifique, [vous pouvez utiliser n'importe quelle syntaxe que vous utiliseriez dans le fichier CODEOWNERS][14]
comme `src/myTeamFolder` ou `*.md`.

Il existe plusieurs façons de fournir le tag `test.source.file` :
* Utilisation du paramètre [`--tags` ou de la variable d'environnement `DD_TAGS`](#configuration-settings).

   ```shell
   datadog-ci junit upload --service service-name --tags test.source.file:src/myTeamFolder my_report.xml
   ```

   Cela ajoute le tag `test.source.file` à tous les tests du rapport. Tous les tests auront le ou les mêmes propriétaires.
* Si vous souhaitez fournir différents fichiers sources pour le même rapport XML, vous pouvez utiliser des [éléments de propriété](#Providing-metadata-through-property-elements) ou définir manuellement l'attribut `file` sur des éléments `<testcase>` ou `<testsuite>` individuels.

## Fournir des métadonnées avec des expressions XPath {#providing-metadata-with-xpath-expressions}

En plus du paramètre CLI `--tags` et de la variable d'environnement `DD_TAGS`, qui appliquent des tags personnalisés à tous les tests inclus dans le rapport XML téléversé, le paramètre `--xpath-tag` fournit des règles personnalisées pour ajouter à chaque test des tags issus de différents attributs du XML.

Le paramètre fourni doit avoir le format `key=expression`, où `key` est le nom du tag personnalisé à ajouter et `expression` est une expression [XPath][15] valide parmi celles prises en charge.

La syntaxe XPath est utilisée pour vous être familière, mais seules les expressions suivantes sont prises en charge :

`/testcase/@attribute-name`
: L'attribut XML de `<testcase attribute-name="value">`.

`/testcase/../@attribute-name`
: L'attribut XML du `<testsuite attribute-name="value">` parent du `<testcase>` actuel.

`/testcase/..//property[@name='property-name']`
: L'attribut `value` du `<property name="property-name" value="value">` à l'intérieur du `<testsuite>` parent du `<testcase>` actuel.

`/testcase//property[@name='property-name']`
: L'attribut `value` du `<property name="property-name" value="value">` à l'intérieur du `<testcase>` actuel.

Exemples :

{{< tabs >}}

{{% tab "Collection de tests issue de @classname" %}}
Par défaut, le tag `test.suite` des tests est lu à partir de `<testsuite name="suite name">`. Cependant, certains plugins peuvent rapporter une meilleure valeur dans `<testcase classname="TestSuite">`.

Pour changer les tags `test.suite` de `value 1`, `value 2` en `SomeTestSuiteClass`, `OtherTestSuiteClass` :

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="value 1">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.030000"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="value 2">
    <testcase classname="OtherTestSuiteClass" name="test_something" time="0.021300"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag test.suite=/testcase/@classname ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "Tag à partir de l'attribut" %}}
Pour ajouter `custom_tag` à chaque test avec les valeurs `value 1`, `value 2` :

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.020000" name="SomeTestSuiteClass">
    <testcase name="test_something" time="0.010000" attr="value 1"></testcase>
    <testcase name="test_other" time="0.010000" attr="value 2"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/@attr ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "Tag à partir de la propriété de la collection de tests" %}}
Pour ajouter `custom_tag` à chaque test avec les valeurs `value 1`, `value 2` :

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.030000" attr="value 1"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="OtherTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.021300" attr="value 1"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/..//property[@name=\'prop\'] ./junit.xml
{{< /code-block >}}

**Remarque :** Le nom doit être entre guillemets. Bash nécessite que les guillemets soient échappés à l'aide d'une barre oblique inverse, par exemple `[@name='prop']` doit être saisi sous la forme `[@name=\'prop\']`.
{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-danger">
  Lors de l'utilisation de bash depuis Git pour Windows, définissez la variable d'environnement <strong>MSYS_NO_PATHCONV=1</strong>.
  Sinon, tout argument commençant par <strong>/</strong> sera développé en un chemin Windows.
</div>

## Fournir des métadonnées via des éléments de propriété {#providing-metadata-through-property-elements}

Un autre moyen de fournir des tags supplémentaires à des tests spécifiques consiste à inclure des éléments `<property name="dd_tags[key]" value="value">` dans les éléments `<testsuite>` ou `<testcase>`. Si vous ajoutez ces tags à un élément `<testcase>`, ils sont stockés dans son span de test. Si vous ajoutez les tags à un élément `<testsuite>`, ils sont stockés dans tous les spans de test de cette collection de tests.

Pour être traité, l'attribut `name` dans l'élément `<property>` doit avoir le format `dd_tags[key]`, où `key` est le nom du tag personnalisé à ajouter. Les autres propriétés sont ignorées.

**Exemple** : Ajout de tags à un élément `<testcase>`.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000">
      <properties>
        <property name="dd_tags[custom_tag]" value="some value"></property>
        <property name="dd_tags[runtime.name]" value="CPython"></property>
      </properties>
    </testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

**Exemple** : Ajout de tags à un élément `<testsuite>`.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="dd_tags[custom_tag]" value="some value"></property>
      <property name="dd_tags[runtime.name]" value="CPython"></property>
    </properties>
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

Les valeurs que vous envoyez à Datadog sont des chaînes de caractères, les facettes sont donc affichées dans l'ordre lexicographique. Pour envoyer des entiers au lieu de chaînes de caractères, utilisez l'indicateur `--measures` et la variable d'environnement `DD_MEASURES`.


## Rapporter la couverture de code {#reporting-code-coverage}

<div class="alert alert-warning">
Cette fonctionnalité de Test Optimization est héritée d'une ancienne version. Utilisez plutôt le nouveau produit dédié <a href="https://docs.datadoghq.com/code_coverage/">Code Coverage</a>.
</div>

Il est possible de rapporter le Code Coverage pour un rapport JUnit donné via l'option `--report-measures`, en définissant la mesure `test.code_coverage.lines_pct` :

```shell
datadog-ci junit upload --service my-api-service --report-measures test.code_coverage.lines_pct:82 unit-tests/junit-reports e2e-tests/single-report.xml
```

Pour plus d'informations, consultez [Code Coverage][16].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://junit.org/junit5/
[2]: https://docs.datadoghq.com/fr/continuous_integration/tests/#setup
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: https://github.com/DataDog/datadog-ci/releases
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: /fr/logs/
[7]: /fr/getting_started/tagging/unified_service_tagging
[8]: /fr/getting_started/site/
[9]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[10]: https://docs.datadoghq.com/fr/integrations/github/
[11]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[12]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[13]: https://app.datadoghq.com/integrations/github/
[14]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-syntax
[15]: https://www.w3schools.com/xml/xpath_syntax.asp
[16]: /fr/continuous_integration/tests/code_coverage/?tab=junitreportuploads