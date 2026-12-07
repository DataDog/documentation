<!--
Node.js profiler setup — self-contained.
No Configuration section: all configuration is shown inline in Installation.
-->

Le profileur est inclus dans les SDK Datadog. Si vous utilisez déjà [l'APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions des langages et traceurs pris en charge][2].

Le profileur Datadog nécessite au moins Node.js 18.

La prise en charge de Continuous Profiler est en préversion pour certaines plateformes serverless, telles qu'[AWS Lambda][4].

La prise en charge de Continuous Profiler est en préversion pour Google Cloud Run.

## Installation {% #installation %}

Pour commencer à profiler des applications :

1. Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][3].

2. Installez `dd-trace` :

   ```shell
   npm install --save dd-trace@latest
   ```

3. Activez le profileur :

   {% tabs %}

   {% tab label="Variables d'environnement" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```

   {% alert %}
   Si vous utilisez déjà Datadog APM, vous appelez déjà `init` et n'avez pas besoin de le faire à nouveau. Si ce n'est pas le cas, assurez-vous que le SDK et le profileur sont chargés ensemble :

   ```javascript
   node -r dd-trace/init app.js
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="Dans le code" %}
   ```js
   const tracer = require('dd-trace').init({
     profiling: true,
     env: 'prod',
     service: 'my-web-app',
     version: '1.0.3'
   })
   ```

   {% alert %}
   Si vous utilisez déjà Datadog APM, vous appelez déjà `init` et n'avez pas besoin de le faire à nouveau. Si ce n'est pas le cas, assurez-vous que le SDK et le profileur sont chargés ensemble :

   ```javascript
   const tracer = require('dd-trace/init')
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][6]. Si ce n'est pas le cas, consultez le guide de [dépannage][7].

5. Facultatif : configurez [Source Code Integration][5] pour connecter vos données de profilage à vos dépôts Git.

6. Facultatif : [téléversez les source maps][8] (préversion).

   {% callout url="" btn_hidden=true header="Participer à la préversion" %}
   La prise en charge par le profileur des source maps importées est en préversion.
   {% /callout %}

   Si vous déployez des source maps avec votre application, le profileur les lit et produit des emplacements mappés dans les profils. Les source maps dans les fichiers `.map` et les source maps en ligne sont toutes deux prises en charge. Pour réduire la taille des déploiements (par exemple, dans les environnements serverless), vous pouvez choisir de ne pas déployer les source maps et de les importer plutôt dans Datadog.

   {% alert %}
   Les source maps importées nécessitent la version 5.93.0 ou ultérieure de dd-trace. Vos fichiers sources déployés doivent également contenir l'annotation `@sourceMappingURL` afin que le profileur sache qu'il doit utiliser les source maps importées.
   {% /alert %}

[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /fr/serverless/aws_lambda/profiling/
[5]: /fr/integrations/guide/source-code-integration/?tab=nodejs
[6]: https://app.datadoghq.com/profiling
[7]: /fr/profiler/profiler_troubleshooting/nodejs/
[8]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
