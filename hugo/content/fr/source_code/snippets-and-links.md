---
aliases:
- /fr/source_code/features/
description: Affichez des extraits de code en ligne et des liens vers votre code source
  à partir des traces de pile, des profils, des exécutions de test et des problèmes
  détectés dans le code, dans les produits Datadog.
further_reading:
- link: /tracing/error_tracking/
  tag: Documentation
  text: En savoir plus sur Error Tracking pour les services backend
- link: /logs/error_tracking/
  tag: Documentation
  text: En savoir plus sur Error Tracking pour les logs
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: En savoir plus sur Error Tracking pour RUM
- link: /profiler/
  tag: Documentation
  text: En savoir plus sur le Continuous Profiler
- link: /serverless/aws_lambda/configuration/?tab=datadogcli#link-errors-to-your-source-code
  tag: Documentation
  text: En savoir plus sur Serverless Monitoring
- link: /tests/developer_workflows/
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: /security/code_security/
  tag: Documentation
  text: En savoir plus sur Code Security
- link: /security/application_security/
  tag: Documentation
  text: En savoir plus sur Application Security Monitoring
- link: /dynamic_instrumentation/
  tag: Documentation
  text: En savoir plus sur Dynamic Instrumentation
- link: https://www.datadoghq.com/blog/live-debugging/
  tag: Blog
  text: Corrigez efficacement les bugs en production avec Datadog Live Debugging
title: Extraits de code et liens contextuels
---
Les extraits de code et les liens contextuels relient ce que vous voyez dans Datadog au code source correspondant :

- **Les extraits de code** affichent les lignes de code pertinentes en ligne dans Datadog, afin que vous puissiez lire le code sans quitter la page.
- **Les liens contextuels** vous permettent de passer d'une frame de pile, d'un graphique de flammes, d'une exécution de test ou d'un problème détecté dans le code dans Datadog au fichier, au Git blame ou au commit dans votre dépôt.

Par exemple, dans [Error Tracking][9], vous pouvez prévisualiser des extraits de code dans une trace de pile ou cliquer sur {{< ui >}}View{{< /ui >}} sur une frame de pile pour ouvrir le fichier dans votre dépôt.

Pour utiliser les extraits de code et les liens contextuels, connectez vos dépôts Git avec une [intégration de fournisseur de gestion de code source][10]. La plupart des produits nécessitent également que des informations Git soient jointes à leurs données. Par exemple, les produits basés sur l'APM utilisent le [mappage de service][11], et RUM utilise des source maps téléversées avec des métadonnées Git.

## Afficher les extraits de code et les liens contextuels par produit {#view-code-snippets-and-context-links-by-product}

Sélectionnez un produit pour voir comment afficher les extraits de code et les liens contextuels :

{{< tabs >}}
{{% tab "App and API Protection Monitoring" %}}

Vous pouvez voir des liens depuis les erreurs dans les traces de pile associées à vos signaux de sécurité vers leur dépôt source dans [App and API Protection Monitoring][102].

1. Accédez à [{{< ui >}}Security{{< /ui >}} > {{< ui >}}App and API Protection{{< /ui >}}][101] et sélectionnez un signal de sécurité.
2. Faites défiler jusqu'à la section {{< ui >}}Traces{{< /ui >}} dans l'onglet {{< ui >}}Related Signals{{< /ui >}} et cliquez sur une trace de pile associée.
3. Si vous utilisez une intégration de gestion de code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}} sur les frames de pile. Vous pouvez voir des extraits de code en ligne directement dans la trace de pile. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la pile d'appels ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion de code source.

{{< img src="source_code_integration/asm-signal-trace-blur.png" alt="Lien vers GitHub depuis App and API Protection Monitoring" style="width:100%;">}}

[101]: https://app.datadoghq.com/security/appsec
[102]: /fr/security/application_security/

{{% /tab %}}
{{% tab "Code Security" %}}

Vous pouvez voir des liens depuis les analyses Static Analysis et Software Composition Analysis ayant échoué vers leur dépôt source dans [Code Security][102].

1. Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Code Security{{< /ui >}}][101] et sélectionnez un dépôt.
2. Dans la vue {{< ui >}}Code Vulnerabilities{{< /ui >}} ou {{< ui >}}Code Quality{{< /ui >}}, cliquez sur une vulnérabilité ou une violation de code. Dans la section {{< ui >}}Details{{< /ui >}}, si vous utilisez une intégration de gestion de code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}}. Vous pouvez voir des extraits de code en ligne mettant en évidence les lignes de code exactes qui ont déclenché la vulnérabilité ou la violation. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la pile d'appels ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion de code source.

{{< img src="source_code_integration/code-analysis-scan.png" alt="Lien vers GitHub depuis la vue Code Vulnerabilities de Code Security" style="width:100%;">}}

Pour plus d'informations, consultez la [documentation de Code Security][102].

[101]: https://app.datadoghq.com/ci/code-analysis
[102]: /fr/security/code_security/

{{% /tab %}}
{{% tab "Continuous Profiler" %}}

Vous pouvez voir des aperçus de code source directement dans les graphiques en flammes de [Continuous Profiler][1].

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Profiles{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][2].
2. Sélectionnez le service que vous souhaitez examiner.
3. Survolez une méthode dans le graphique en flammes avec votre curseur.
4. Appuyez sur `Opt` (sur macOS) ou `Ctrl` (sur les autres systèmes d'exploitation) pour verrouiller l'info-bulle afin de pouvoir interagir avec son contenu.
5. Si vous y êtes invité, cliquez sur {{< ui >}}Connect to preview{{< /ui >}}. La première fois que vous effectuez cette opération pour un dépôt, vous pouvez être redirigé vers votre fournisseur de gestion de code source pour {{< ui >}}Authorize{{< /ui >}} l'application Datadog.
6. Après l'autorisation, l'aperçu du code source apparaît dans l'info-bulle.
7. Cliquez sur le lien du fichier dans l'info-bulle pour ouvrir le fichier de code source complet dans votre dépôt.

{{< img src="source_code_integration/profiler-source-code-preview-2.png" alt="Aperçu du code source dans le Continuous Profiler" style="width:100%;">}}

[1]: /fr/profiler/
[2]: https://app.datadoghq.com/profiling/explorer
{{% /tab %}}
{{% tab "Dynamic Instrumentation" %}}

Vous pouvez voir des fichiers de code source complets dans [Dynamic Instrumentation][102] lors de la création ou de la modification d'une instrumentation (log dynamique, métrique, span ou tags de span).

### Créer une nouvelle instrumentation {#create-new-instrumentation}

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101].
2. Sélectionnez {{< ui >}}Create New Instrumentation{{< /ui >}} et choisissez un service à instrumenter.
3. Recherchez et sélectionnez un nom de fichier de code source ou une méthode.

### Afficher ou modifier l'instrumentation {#view-or-edit-instrumentation}

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101].
2. Sélectionnez une instrumentation existante dans la liste, puis cliquez sur {{< ui >}}View Events{{< /ui >}}.
3. Sélectionnez la carte d'instrumentation pour voir son emplacement dans le code source.

{{< img src="source_code_integration/dynamic-instrumentation-create-new.png" alt="Fichier de code source affiché dans Dynamic Instrumentation lors de la création d'une nouvelle instrumentation" style="width:100%;">}}

Pour plus d'informations, consultez la [documentation sur Dynamic Instrumentation][102].

[101]: https://app.datadoghq.com/dynamic-instrumentation/events
[102]: /fr/dynamic_instrumentation/

{{% /tab %}}
{{% tab "Error Tracking" %}}
Vous pouvez voir des liens depuis les entrées de la pile d'appels vers leur dépôt de code source dans [Error Tracking][1].

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2].
2. Cliquez sur un problème. Le panneau {{< ui >}}Issue Details{{< /ui >}} apparaît sur la droite.
3. Sous {{< ui >}}Latest Event{{< /ui >}}, si vous utilisez une intégration de gestion de code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}} dans les entrées de la pile d'appels. Vous pouvez voir des extraits de code en ligne directement dans la trace de pile. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la pile d'appels ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion de code source.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Un bouton d'affichage du dépôt avec trois options (afficher le fichier, afficher le blame et afficher le commit) disponible à droite d'une trace de pile d'erreur dans Error Tracking, ainsi que des extraits de code en ligne dans la trace de pile" style="width:100%;">}}

[1]: /fr/tracing/error_tracking/
[2]: https://app.datadoghq.com/apm/error-tracking

{{% /tab %}}
{{% tab "RUM" %}}

Vous pouvez voir des liens depuis les entrées de la pile d'appels vers leur dépôt de code source dans [Error Tracking for RUM][1].

L'intégration du code source est prise en charge pour les plateformes RUM suivantes lorsque des source maps ou des symboles de débogage sont téléversés avec des métadonnées Git :

- **Browser**: Nécessite que les [source maps JavaScript][3] soient téléversées avec les informations Git à l'aide de la commande [`datadog-ci sourcemaps upload`][4]
- **React Native**: Nécessite que les [source maps et symboles de débogage][5] soient téléversés avec les informations Git
- **Android**: Nécessite que les [fichiers de mapping Proguard][6] soient téléversés avec les informations Git
- **Electron**: Nécessite que les [source maps][7] soient téléversées avec les informations Git

**Remarque**: L'intégration du code source n'est pas prise en charge pour les erreurs RUM iOS.

1. Accédez à [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2].
2. Cliquez sur un problème. Le panneau {{< ui >}}Issue Details{{< /ui >}} apparaît sur la droite.
3. Sous {{< ui >}}Latest Available Errors{{< /ui >}} ou dans les exemples d'erreurs, si vous utilisez une intégration de gestion du code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}} sur les entrées de la trace de pile. Vous pouvez voir des extraits de code intégrés directement dans la trace de pile. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la trace de pile ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion du code source.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Un bouton permettant d'afficher le dépôt, avec des options pour afficher le fichier, le blame et le commit, à droite de la trace de pile d'une erreur RUM dans Error Tracking, ainsi que des extraits de code intégrés" style="width:100%;">}}

[1]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: /fr/real_user_monitoring/application_monitoring/react_native/error_tracking/#get-deobfuscated-stack-traces
[6]: /fr/error_tracking/frontend/mobile/android/
[7]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps

{{% /tab %}}
{{% tab "Serverless Monitoring" %}}

Dans [Serverless Monitoring][102], vous pouvez voir des liens vers le dépôt de code source depuis les erreurs présentes dans les traces de pile associées à vos fonctions Lambda.

1. Accédez à [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}}][101] et cliquez sur l'onglet {{< ui >}}AWS{{< /ui >}}.
2. Sélectionnez une fonction Lambda, puis cliquez sur le bouton {{< ui >}}Open Trace{{< /ui >}} d'une invocation associée à une trace de pile.
3. Si vous utilisez une intégration de gestion du code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}} sur les entrées de la trace de pile. Vous pouvez voir des extraits de code intégrés directement dans la trace de pile. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la trace de pile ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion du code source.

{{< img src="source_code_integration/serverless-aws-function-errors.mp4" alt="Accéder à GitHub depuis Serverless Monitoring" video="true" >}}

[101]: https://app.datadoghq.com/functions?cloud=aws&entity_view=lambda_functions
[102]: /fr/serverless/

{{% /tab %}}
{{% tab "Test Optimization" %}}

Dans [Test Optimization][103], vous pouvez voir des liens vers le dépôt de code source des exécutions de test ayant échoué.

1. Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] et sélectionnez une exécution de test ayant échoué.
2. Si vous utilisez une intégration de gestion du code source, cliquez sur {{< ui >}}Connect to preview{{< /ui >}} sur les entrées de la trace de pile. Vous pouvez voir des extraits de code intégrés directement dans la trace de pile. Sinon, vous pouvez cliquer sur le bouton {{< ui >}}View{{< /ui >}} à droite d'une entrée de la trace de pile ou sélectionner {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} ou {{< ui >}}View commit{{< /ui >}} pour être redirigé vers votre outil de gestion du code source.

{{< img src="source_code_integration/test_run_blurred.png" alt="Accéder à GitHub depuis CI Visibility Explorer" style="width:100%;">}}

Pour plus d'informations, consultez [Améliorer les workflows des développeurs avec Datadog][102].

[101]: https://app.datadoghq.com/ci/test-runs
[102]: /fr/tests/developer_workflows/#open-tests-in-github-and-your-ide
[103]: /fr/tests/

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: /fr/error_tracking/
[10]: /fr/source_code/source-code-management/
[11]: /fr/source_code/service-mapping/