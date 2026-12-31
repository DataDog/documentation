---
aliases:
- /fr/synthetics/cicd_integrations/jenkins
description: Configurez votre instance Jenkins pour exécuter des tests de Continuous
  Testing dans vos pipelines CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/jenkins-testing/
  tag: Blog
  text: Exécuter des tests Synthetic Datadog dans vos pipelines Jenkins
- link: /continuous_integration/setup_pipelines/jenkins/
  tag: Documentation
  text: Configurer le tracing sur un pipeline Jenkins
title: Jenkins
---
## Présentation {#overview}

Ajoutez des tests de Continuous Testing à votre environnement Jenkins.

Datadog recommande de discuter avec vos équipes SRE et Infrastructure pour déterminer une solution qui modélise votre architecture Jenkins existante et personnalise une installation adaptée à vos besoins métier.

## Configuration {#setup}

Pour utiliser Docker dans votre environnement Jenkins, consultez [Utiliser Docker avec Pipeline][1].

### Prérequis {#prerequisites}

* Node.js v10.24.1+
* Un fichier de configuration JSON global importé dans votre instance Jenkins via le [Config File Provider][2]. Vous avez besoin de ce fichier pour définir les propriétés globales de votre configuration de test Synthetics.

Vous pouvez stocker des variables d'environnement directement dans le fichier de configuration global ou [utiliser des identifiants][3]. Pour plus d'informations sur les configurations de test, consultez [Configurer des tests][4].

Les exemples de cette page lisent un [Jeton d'accès au service][6] à partir d'un identifiant Jenkins nommé `datadog-access-token` et l'exposent en tant que variable d'environnement `DD_ACCESS_TOKEN`. Cela nécessite `datadog-ci` v5.29.0 ou une version ultérieure. Avec les versions antérieures, définissez plutôt le jeton d'accès dans `DATADOG_APP_KEY`.

{{< partial name="synthetics/access-token-enforcement.html" >}}

### Exécuter le `@datadog/datadog-ci`package  {#run-the-datadogdatadog-ci-package}

Installez et exécutez les packages Node.js et npm dans votre environnement Jenkins avec le plugin Jenkins Node.js.

Pour plus d'informations sur l'intégration Datadog-Jenkins existante, consultez [Configurer le tracing sur un pipeline Jenkins][5].

### Ajouter une installation Node.js {#add-a-nodejs-installation}

Accédez au panneau global Jenkins {{< ui >}}Configuration{{< /ui >}} et ajoutez une installation {{< ui >}}Node.js{{< /ui >}}.

{{< img src="synthetics/cicd_integrations/jenkins/nodejs-installation.png" alt="Installations Node.js dans Jenkins" style="width:80%;">}}

Installez `@datadog/datadog-ci` globalement pour toutes les installations Node.js concernées.

#### Tags {#tags}

Pour exécuter des tests de Continuous Testing avec des tags dans un pipeline déclaratif Jenkins :

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG')]) {
                           sh 'datadog-ci synthetics run-tests -s "tag:e2e" --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
{{< /code-block >}}

#### Fichier de test personnalisé {#custom-test-file}

Pour exécuter des tests de Continuous Testing avec un fichier de test personnalisé dans un pipeline déclaratif Jenkins :

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG'), configFile(fileId: 'test-file-id', variable: 'DATADOG_CI_TEST_FILE')]) {
                           sh 'datadog-ci synthetics run-tests -f $DATADOG_CI_TEST_FILE --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
}
{{< /code-block >}}

Vous devriez obtenir la sortie suivante :

{{< img src="synthetics/cicd_integrations/jenkins/example-test-run.png" alt="Exemple d'exécution de test dans Jenkins" style="width:80%;">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/pipeline/docker/#using-docker-with-pipeline
[2]: https://plugins.jenkins.io/config-file-provider/
[3]: https://www.jenkins.io/doc/book/using/using-credentials/#adding-new-global-credentials
[4]: /fr/continuous_testing/cicd_integrations/configuration#configure-tests
[5]: /fr/continuous_integration/pipelines/jenkins/
[6]: /fr/account_management/service-access-tokens/