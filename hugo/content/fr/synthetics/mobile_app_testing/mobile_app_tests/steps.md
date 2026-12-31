---
aliases:
- /fr/mobile_testing/mobile_app_tests/steps
- /fr/mobile_app_testing/mobile_app_tests/steps
- /fr/synthetics/mobile_app_testing/mobile_app_tests/webview/
description: Apprenez à enregistrer automatiquement et à définir manuellement des
  étapes dans un enregistrement de test mobile.
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: Documentation
  text: En savoir plus sur les tests mobiles synthétiques
- link: /synthetics/mobile_app_testing/mobile_app_tests/advanced_options
  tag: Documentation
  text: En savoir plus sur les options avancées des tests mobiles
title: Étapes du Mobile App Testing
---
## Présentation {#overview}

Les étapes représentent des interactions ou des assertions enregistrées individuellement que vous souhaitez exécuter dans votre test. Pour définir une étape, cliquez sur {{< ui >}}Start Recording{{< /ui >}} et interagissez avec l'appareil comme vous le feriez normalement, ou créez une étape manuellement en cliquant sur {{< ui >}}Assertion{{< /ui >}} ou {{< ui >}}Interaction{{< /ui >}}. 

## Lancer un appareil {#launch-a-device}

Pour commencer l'enregistrement et l'ajout d'étapes, sélectionnez un appareil pour lancer un test d'application mobile à partir du menu déroulant et cliquez sur {{< ui >}}Launch Device{{< /ui >}}. 

{{< img src="mobile_app_testing/launch_device.png" alt="Sélectionnez un appareil sur lequel exécuter un test mobile" style="width:60%" >}}

Sélectionnez {{< ui >}}Show only available devices. Available devices load faster{{< /ui >}} pour voir les appareils les plus disponibles afin de réduire les temps d'attente des tests. 

### Notifications {#notifications}

Cliquez sur le bouton vert {{< ui >}}Device Connection Notification{{< /ui >}} dans la modale {{< ui >}}Launch a device to start recording{{< /ui >}} pour activer les notifications lorsque votre appareil est prêt et lorsque votre session sur l'appareil est sur le point d'expirer en raison d'une inactivité.

## Étapes enregistrées automatiquement {#automatically-recorded-steps}

Après avoir cliqué sur {{< ui >}}Start Recording{{< /ui >}}, Datadog enregistre automatiquement toutes vos interactions avec votre appareil et les affiche dans la liste des étapes sur la gauche.

Pour arrêter l'enregistrement, cliquez sur {{< ui >}}Stop Recording{{< /ui >}}.

### Enregistrer des étapes dans des webviews {#record-steps-inside-webviews}

Certaines applications mobiles intègrent du contenu web dans des webviews, comme les processus de paiement intégrés, les pages de connexion ou les centres d'aide. Utilisez le mode webview pour enregistrer des interactions et des assertions sur des éléments à l'intérieur de ces webviews, en plus des éléments d'interface utilisateur natifs.

Sur les appareils exécutant iOS 16.4 et versions ultérieures, l'enregistreur détecte les webviews de manière cohérente uniquement si l'application définit `isInspectable = true` sur ses webviews. Pour plus d'informations, consultez la documentation d'Apple sur [l'activation de l'inspection du contenu dans vos applications][14].

Pour enregistrer des étapes dans une webview :

1. Commencez l'enregistrement d'un test pour une application contenant des pages webview.
2. Lorsque l'enregistreur détecte une webview, un bouton bascule apparaît. Cliquez sur {{< ui >}}Webview mode{{< /ui >}}.
3. Enregistrez les étapes de la même manière que pour un test de navigateur.
4. Lorsque vous avez terminé l'enregistrement des étapes de la webview, cliquez sur {{< ui >}}Native mode{{< /ui >}}.

Les étapes enregistrées en mode webview affichent un tag {{< ui >}}WebView{{< /ui >}} dans la liste des étapes.

{{< img src="mobile_app_testing/test_steps/webview.mp4" alt="Enregistrement d'application mobile où l'utilisateur ouvre une webview, passe en mode webview et enregistre des étapes à l'intérieur." video=true >}}

## Étapes ajoutées manuellement {#manually-added-steps}

En plus de créer automatiquement des étapes en interagissant directement avec votre appareil, vous pouvez créer manuellement des étapes (en utilisant [l'inspecteur d'éléments](#element-inspector), les [assertions](#assertion) et les [interactions](#interaction)). Vous pouvez également mettre à jour des étapes en cliquant sur une étape précédemment enregistrée ou [réorganiser les étapes](#manage-step-order) en les faisant glisser vers le haut ou vers le bas dans la liste des étapes.

### Element Inspector {#element-inspector}

L'Element Inspector vous permet de visualiser la hiérarchie des éléments, de copier des attributs et de cibler des éléments pour générer des étapes d'interaction à l'aide de XML.

Vous pouvez utiliser cette fonctionnalité en accédant à l'enregistreur de test, en lançant un appareil et en cliquant sur le bouton {{< ui >}}Element Inspector{{< /ui >}}. Utilisez l'Element Inspector pour :

- **Visualiser l'arborescence des éléments** : Affichez la hiérarchie complète des éléments de votre application pour obtenir une vue d'ensemble claire et structurée.
- **Copier des attributs** : Copiez des attributs tels que le nom de l'élément ou les valeurs XPATH directement depuis l'inspecteur.
- **Cibler des éléments** : Générez des étapes telles que _appuyer_ ou _faire défiler_ en sélectionnant l'élément dans l'arborescence des éléments. 

{{< img src="mobile_app_testing/element_inspector_3.mp4" alt="Vidéo montrant l'Element Inspector dans les tests d'applications mobiles" style="width:60%; height:300px;" video="true" >}}

### Assertion {#assertion}

Les assertions vous permettent de valider le contenu affiché (ou non affiché) dans une section particulière de votre flux de test.


{{< img src="mobile_app_testing/assertions.png" alt="Options pour les assertions dans un test mobile" style="width:60%;" >}}


Pour créer une étape, sélectionnez un type d'assertion :

{{< tabs >}}
{{% tab "Tester un élément sur l'écran actif" %}}

#### Tester le contenu d'un élément {#test-an-elements-content}

Créez cette étape d'assertion pour que votre test d'application mobile sélectionne un élément de page et vérifie s'il contient une valeur spécifique. 

{{% /tab %}}
{{% tab "Tester le contenu de l'écran actif" %}}

#### Tester qu'un texte est présent sur l'écran actif {#test-that-some-text-is-present-on-the-active-screen}

Créez cette étape d'assertion pour que votre test d'application mobile confirme que le texte que vous avez spécifié dans le champ `Value` est présent sur la page actuelle en cours d'enregistrement.

#### Tester qu'un texte n'est pas présent sur l'écran actif {#test-that-some-text-is-not-present-on-the-active-screen}

Créez cette étape d'assertion pour que votre test d'application mobile confirme que le texte que vous avez spécifié dans le champ `Value` n'est **pas** présent sur la page actuelle en cours d'enregistrement.

{{% /tab %}}
{{< /tabs >}}

### Interaction {#interaction}

En plus d'enregistrer automatiquement des étapes basées sur les assertions de votre appareil, vous pouvez également créer manuellement des étapes en cliquant sur {{< ui >}}Interaction{{< /ui >}}. 

{{< img src="mobile_app_testing/test_steps/mobile_app_interaction_2.png" alt="Choisissez un type d'action pour ajouter une étape d'interaction" style="width:60%;" >}}

#### Double appui {#double-tap}

L'interaction avec des éléments par un double appui dans votre application mobile enregistre une étape.

{{< img src="mobile_app_testing/test_steps/double_tap_2.mp4" alt="Enregistrement d'une étape de double appui dans un test mobile" style="width:60%" video=true >}}

#### Faire pivoter l'appareil {#rotate-device}

Ajoutez un nom à l'étape et sélectionnez le mode {{< ui >}}Portrait{{< /ui >}} ou {{< ui >}}Landscape{{< /ui >}}.

{{< img src="mobile_app_testing/rotate_device.png" alt="Enregistrement d'une étape Rotate Device dans un test mobile" style="width:60%" >}}

#### Faire défiler {#scroll}

Les tests d'applications mobiles font automatiquement défiler la page jusqu'aux éléments avec lesquels une interaction est nécessaire. Dans la plupart des cas, vous n'avez pas besoin d'ajouter manuellement une étape de défilement. Utilisez l'étape de défilement lorsque vous devez déclencher une interaction supplémentaire, telle qu'un défilement infini.

Indiquez de combien de pixels vous souhaitez que le test d'application mobile fasse défiler la page verticalement et horizontalement.

{{< img src="mobile_app_testing/scroll_step.png" alt="Étape de défilement dans un enregistrement de test mobile" style="width:60%;" >}}

Par défaut, l'étape {{< ui >}}Scroll{{< /ui >}} fait défiler toute la page. Si vous devez faire défiler un élément spécifique (par exemple, un `<div>` spécifique), cliquez sur {{< ui >}}Starting Element{{< /ui >}} et sélectionnez l'élément que vous souhaitez faire défiler dans le test de l'application mobile.

#### Faire défiler vers l'élément {#scroll-to-element}

Cette action vous permet de faire défiler la page horizontalement ou verticalement jusqu'à un élément spécifique.

{{< img src="mobile_app_testing/test_steps/scroll_to_element_3.mp4" alt="Enregistrement d'un défilement vers un élément dans un test mobile" style="width:60%" video=true >}}

#### Appuyer {#tap}

L'interaction avec des éléments par un appui dans votre application mobile enregistre une étape.

{{< img src="mobile_app_testing/test_steps/tap_2.mp4" alt="Enregistrement d'une étape d'appui dans un test mobile" video=true >}}

#### Saisir du texte {#type-text}

L'interaction avec un champ de saisie de texte sur votre application mobile, l'ajout d'un nom et la définition d'une valeur enregistrent une étape.

{{< img src="mobile_app_testing/test_steps/type_text_2.mp4" alt="Enregistrement d'une étape Type Text dans un test mobile" video=true >}}

Pour voir toutes les variables disponibles sur les étapes ajoutées manuellement, saisissez `{{` dans le champ de saisie.

{{< img src="mobile_app_testing/injecting_variable.png" alt="Étape Type Text pour utiliser des variables dans les tests mobiles" style="width:25%" >}}

Pour utiliser une variable sur des étapes enregistrées automatiquement, ajoutez un nom d'étape et spécifiez la valeur de la variable pour saisir la valeur de la variable pendant l'enregistrement. 

#### Appuyer sur retour {#press-back}

L'interaction avec le bouton {{< ui >}}Back{{< /ui >}} sous l'application mobile enregistre une étape. Disponible sur Android uniquement.

{{< img src="mobile_app_testing/test_steps/press_back_2.mp4" alt="Enregistrement d'une étape Press Back dans un test mobile" video=true >}}

#### Extraire une variable de l'élément {#extract-variable-from-element}

Cette action vous permet d'extraire la valeur d'un élément et de l'enregistrer en tant que variable.

{{< img src="/mobile_app_testing/test_steps/extract_variable_from_element_2.mp4" alt="Enregistrement de la procédure pour extraire une variable d'un élément dans un test mobile" style="width:60%" video=true >}}

#### Ouvrir un lien profond {#open-deep-link}

Ajoutez un nom à l'étape et saisissez un URI de lien profond.

{{< img src="mobile_app_testing/open_deep_link.png" alt="Enregistrement d'une étape Open Deep Link dans un test mobile" style="width:60%" >}}

#### Redémarrer l'application {#restart-application}

Cette action vous permet de redémarrer votre application.
Cette action ne réinstalle pas l'application, mais la ferme puis la relance. 

{{< img src="mobile_app_testing/test_steps/restart_application_2.mp4" alt="Enregistrement de la procédure pour redémarrer votre application" style="width:60%" video=true >}}

#### Wait {#wait}

Si vous savez qu'une page ou un élément de page met plus de 60 secondes à se charger, vous pouvez ajouter une étape d'attente avec une valeur maximale de 300 secondes.

{{< img src="mobile_app_testing/wait_step.png" alt="Enregistrement d'une étape Wait dans un test mobile" style="width:60%;" >}}

Par défaut, les tests d'applications mobiles attendent qu'une page soit entièrement chargée avant d'effectuer une étape ou l'étape suivante, avec un délai d'attente de 60 secondes. Ce temps supplémentaire est systématiquement ajouté à **chaque exécution** de l'enregistrement de votre test d'application mobile.

#### Toggle Wi-Fi {#toggle-wi-fi}

Cette action vous permet d'activer ou de désactiver le Wi-Fi au sein de votre test afin de surveiller les performances de votre application avec ou sans accès à Internet.

{{< img src="mobile_app_testing/test_steps/toggle_wifi.png" alt="Étape d'interaction Toggle Wi-Fi" style="width:60%" >}}

#### Requêtes HTTP {#http-requests}

Vous pouvez exécuter des requêtes HTTP, ajouter des [assertions](#add-assertions) et [extraire des variables](#extract-a-variable-from-the-response) dans le cadre de vos tests d'applications mobiles. Si vous utilisez des [réseaux restrictifs][8], assurez-vous que les plages d'adresses IP requises sont ajoutées à votre liste d'autorisation pour permettre l'exécution des étapes HTTP dans vos tests Synthetic Monitoring Mobile.

**Remarque** : Vous pouvez copier une étape HTTP d'un test Synthetic Monitoring Mobile et la réutiliser dans un test de navigateur Synthetic Monitoring. Cependant, la copie d'étapes d'un test de navigateur vers un test mobile n'est pas prise en charge.

{{< img src="mobile_app_testing/test_steps/http_interaction.png" alt="Interactions de test d'application mobile Run HTTP test" style="width:70%;" >}}

Pour définir votre requête HTTP :

1. Saisissez l'URL que vous souhaitez tester.
2. Spécifiez éventuellement {{< ui >}}Advanced Options{{< /ui >}} :
   
   {{< tabs >}}

   {{% tab "Options de requête" %}}

   * {{< ui >}}Follow redirects{{< /ui >}} : Sélectionnez cette option pour que votre test HTTP suive jusqu'à dix redirections lors de l'exécution de la requête.
   * {{< ui >}}Ignore server certificate error{{< /ui >}} : Sélectionnez cette option pour que votre test HTTP poursuive la connexion même en cas d'erreurs lors de la validation du certificat SSL.
   * {{< ui >}}Request headers{{< /ui >}} : Définissez les en-têtes à ajouter à votre requête HTTP. Vous pouvez également remplacer les en-têtes par défaut (par exemple, l'en-tête `user-agent`).
   * {{< ui >}}Cookies{{< /ui >}} : Définissez les cookies à ajouter à votre requête HTTP. Définissez plusieurs cookies en utilisant le format `<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>`.

   {{% /tab %}}

   {{% tab "Authentification" %}}

   * {{< ui >}}Client certificate{{< /ui >}} : Authentifiez-vous via mTLS en téléversant votre certificat client et la clé privée associée.
   * {{< ui >}}HTTP Basic Auth{{< /ui >}} : Ajoutez des identifiants d'authentification HTTP de base.
   * {{< ui >}}Digest Auth{{< /ui >}} : Ajoutez des identifiants d'authentification Digest. 
   * {{< ui >}}AWS Signature{{< /ui >}} : Ajoutez AWS Access Key ID et Secret Access Key.
   * {{< ui >}}NTLM{{< /ui >}} : Ajoutez des identifiants d'authentification NTLM. Prend en charge NTLMv2 et NTLMv1.
   * {{< ui >}}OAuth 2.0{{< /ui >}} : Sélectionnez un Grant Type ({{< ui >}}Client credentials{{< /ui >}} ou {{< ui >}}Resource owner password{{< /ui >}}).

   {{% /tab %}}

   {{% tab "Paramètres de requête" %}}

   * {{< ui >}}Encode parameters{{< /ui >}} : Ajoutez le nom et la valeur des paramètres de requête qui nécessitent un encodage. 

   {{% /tab %}}

   {{% tab "Corps de la requête" %}}

   * {{< ui >}}Body type{{< /ui >}} : Sélectionnez le type de corps de requête (`text/plain`, `application/json`, `text/xml`, `text/html`, `application/x-www-form-urlencoded`, `GraphQL` ou `None`) que vous souhaitez ajouter à votre requête HTTP.
   * {{< ui >}}Request body{{< /ui >}} : Ajoutez le contenu du corps de votre requête HTTP. Le corps de la requête est limité à une taille maximale de 50 KB.

   {{% /tab %}}

   {{% tab "Proxy" %}}

   * {{< ui >}}Proxy URL{{< /ui >}} : Spécifiez l'URL du proxy par lequel la requête HTTP doit passer (`http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`).
   * {{< ui >}}Proxy Header{{< /ui >}} : Ajoutez des en-têtes à inclure dans la requête HTTP vers le proxy.

   {{% /tab %}}
  
   {{% tab "Confidentialité" %}}

   * {{< ui >}}Do not save response body{{< /ui >}} : Sélectionnez cette option pour empêcher l'enregistrement du corps de la réponse lors de l'exécution. Cela permet de garantir qu'aucune donnée sensible n'est affichée dans vos résultats de test, mais cela peut rendre le dépannage des échecs plus difficile. Pour obtenir des recommandations de sécurité complètes, consultez [Synthetic Monitoring Data Security][1].

[1]: /fr/data_security/synthetics
   {{% /tab %}}

   {{< /tabs >}}
   </br>
3. Cliquez sur {{< ui >}}Send{{< /ui >}} pour tester la configuration de la requête. Un aperçu de la réponse s'affiche.

{{< img src="mobile_app_testing/test_steps/http_mobile_request.png" alt="Make HTTP Request" style="width:80%;" >}}

##### Ajouter des assertions {#add-assertions}

Les assertions définissent ce qu'est un résultat de test attendu. Après avoir cliqué sur {{< ui >}}Send{{< /ui >}}, des assertions de base sur `status code`, `response time` et `header` `content-type` sont ajoutées en fonction de la réponse du test. Les assertions sont facultatives pour les étapes HTTP dans les tests d'applications mobiles.

| Type            | Opérateur                                                                                                               | Type de valeur                                               |
|-----------------|------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| `body`          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][11], [`xpath`][12] | _String_ <br> _[Regex][13]_ <br> _String_, _[Regex][13]_ |
| `header`        | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`                                       | _String_ <br> _[Regex][13]_                              |
| `response time` | `is less than`                                                                                                         | _Integer (ms)_                                           |
| `status code`   | `is`, `is not`                                                                                                         | _Integer_                                                |

Les requêtes HTTP peuvent décompresser les corps avec les en-têtes `content-encoding` suivants : `br`, `deflate`, `gzip` et `identity`.

- Si un test ne contient pas d'assertion sur le corps de la réponse, la charge utile du corps est abandonnée et le temps de réponse associé à la requête est renvoyé, dans la limite du délai d'expiration défini par le Synthetics Worker.

- Si un test contient une assertion sur le corps de la réponse et que la limite de délai d'attente est atteinte, une erreur `Assertions on the body/response cannot be run beyond this limit` apparaît.

{{< img src="synthetics/browser_tests/assertions.png" alt="Définissez les assertions qui détermineront si votre test de navigateur réussit ou échoue" style="width:80%;" >}}

Vous pouvez créer jusqu'à 20 assertions par étape en cliquant sur {{< ui >}}New Assertion{{< /ui >}} ou en cliquant directement sur l'aperçu de la réponse.

##### Extraire une variable de la réponse {#extract-a-variable-from-the-response}

Optionnellement, extrayez une variable de la réponse de votre requête HTTP en effectuant le parsing de ses en-têtes ou de son corps de réponse. La valeur de la variable est mise à jour à chaque exécution de l'étape de requête HTTP. Une fois créée, cette variable peut être utilisée dans les [étapes suivantes](#use-variables) de votre test de navigateur.

Pour commencer le parsing d'une variable, cliquez sur {{< ui >}}Extract a variable from response content{{< /ui >}} :

1. Saisissez un **Variable Name**. Votre nom de variable ne peut utiliser que des lettres majuscules, des chiffres et des traits de soulignement, et doit comporter au moins trois caractères.
2. Décidez si vous souhaitez extraire votre variable des en-têtes de réponse ou du corps de réponse.

   * Extrayez la valeur de l'**en-tête de réponse** : utilisez l'en-tête de réponse complet de votre requête HTTP comme valeur de variable ou effectuez son parsing avec [`regex`][13].
   * Extrayez la valeur du **corps de réponse** : utilisez le corps de réponse complet de votre requête HTTP comme valeur de variable ou effectuez son parsing avec [`regex`][13], [`JSONPath`][11] ou [`XPath`][12].

{{< img src="synthetics/browser_tests/extracted_variable.png" alt="Variable extraite de la réponse" style="width:80%;" >}}

</br>

Pour plus d'informations sur la configuration supplémentaire des étapes de test, consultez [Options avancées pour les étapes de test d'applications mobiles][4].

### Sous-tests {#subtests}

Vous pouvez exécuter des tests d'applications mobiles au sein d'autres tests d'applications mobiles afin de réutiliser des flux de travail existants jusqu'à deux niveaux d'imbrication.

Pour utiliser un test d'application mobile existant en tant que sous-test, cliquez sur {{< ui >}}Subtest{{< /ui >}}, sélectionnez un test d'application mobile dans le menu déroulant, puis cliquez sur {{< ui >}}Add Subtest{{< /ui >}}.

{{< img src="mobile_app_testing/example_subtest.png" alt="Sélectionner un test mobile à ajouter en tant que sous-test" style="width:60%" >}}

Afin de remplacer les variables des sous-tests dans les tests parents, assurez-vous que les variables créées au niveau du test parent portent les mêmes noms que les variables présentes dans le sous-test. Une variable utilise toujours la valeur qui lui a été assignée en premier. 

Pour plus d'informations sur les options avancées pour les sous-tests, consultez [Options avancées pour les étapes de test d'applications mobiles][5].

S'il n'est pas pertinent pour vous d'exécuter votre sous-test indépendamment, vous pouvez le mettre en pause. Le test continue d'être appelé dans le cadre de votre test parent et n'est pas exécuté individuellement. Pour plus d'informations, consultez [Réutiliser des parcours de test de navigateur dans votre collection de tests][6].

#### Aperçu de l'étape {#step-preview}

Lors de l'ajout de sous-tests à vos tests mobiles, cliquez sur le menu déroulant {{< ui >}}steps{{< /ui >}} pour afficher un aperçu de chaque étape au sein du sous-test :

{{< img src="mobile_app_testing/test_steps/subtest_mobile_preview_steps.png" alt="Ajouter un sous-test et sélectionner un sous-test existant ou extraire à partir des étapes" style="width:60%" >}}

Après avoir ajouté le sous-test à votre test mobile, cliquez sur le sous-test pour afficher un autre aperçu de chaque étape au sein du sous-test :

{{< img src="mobile_app_testing/test_steps/subtest_preview_steps_click.png" alt="La sélection d'un sous-test affiche un aperçu des étapes" style="width:60%" >}}

## Variables {#variables}

{{% synthetics-variables %}}

**Remarque** : Lorsque vous importez un sous-test dans un autre test, toutes les variables définies dans le sous-test sont héritées par le test principal.
Pour remplacer ces variables, créez une variable dans votre test parent avec le même nom que les variables au sein de votre sous-test. 

### Utilisez des variables globales {#use-global-variables}

Vous pouvez utiliser les [variables globales définies dans {{< ui >}}Settings{{< /ui >}}][4] dans le {{< ui >}}Advanced Options{{< /ui >}} des détails de votre test d'application mobile, ainsi que dans votre enregistrement de test pour définir des variables locales. Pour afficher la liste des variables disponibles, tapez `{{` dans le champ souhaité.

Assurez-vous de définir les variables que vous souhaitez utiliser dans le parcours utilisateur avant de commencer l'enregistrement.

Vous pouvez injecter les variables disponibles directement dans les étapes de test pendant l'enregistrement.

## Gérer l'ordre des étapes {#manage-step-order}

Au lieu de réorganiser manuellement les nouvelles étapes en faisant glisser et en déposant chaque étape individuellement, vous pouvez placer un curseur sur une étape de test à une phase particulière de votre enregistrement et insérer des étapes supplémentaires. 

1. Survolez l'espace entre deux étapes de test enregistrées et cliquez sur {{< ui >}}Add Steps here{{< /ui >}}. Une ligne bleue apparaît au-dessus de votre étape de test. 
2. Enregistrez des [étapes de test](#automatically-recorded-steps) supplémentaires ou ajoutez des [étapes manuellement](#manually-added-steps).
3. Lorsque vous avez terminé d'ajouter des étapes supplémentaires au-dessus de votre étape de test, cliquez sur {{< ui >}}Clear{{< /ui >}} pour quitter.

{{< img src="mobile_app_testing/test_steps/manage_step_order_2.mp4" alt="Placez le curseur sur une étape de test pour ajouter des étapes supplémentaires avant cette étape" video=true >}}

## Modifier un enregistrement {#edit-a-recording}

Pour modifier un enregistrement mobile après l'avoir sauvegardé :

- Accédez à [Synthetic Monitoring > Tests.][7]
- Cliquez sur un test mobile précédemment enregistré.
- Cliquez sur l'icône vidéo dans le panneau de gauche, puis cliquez sur edit recording.
- Sélectionnez plusieurs étapes ou une seule étape pour les supprimer ou les rejouer, puis cliquez sur {{< ui >}}Save & Quit{{< /ui >}}.

{{< img src="mobile_app_testing/test_steps/edit_recording_2.png" alt="Modification d'un enregistrement mobile et utilisation de la fonction de sélection multiple" width="70%" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mobile_app_testing/mobile_app_tests/#variables
[2]: /fr/synthetics/settings/#global-variables
[3]: /fr/synthetics/guide/browser-tests-totp/
[4]: /fr/mobile_app_testing/mobile_app_tests/advanced_options
[5]: /fr/mobile_app_testing/mobile_app_tests/advanced_options#subtests
[6]: /fr/synthetics/guide/reusing-browser-test-journeys/
[7]: https://app.datadoghq.com/synthetics/tests
[8]: /fr/synthetics/mobile_app_testing/mobile_app_tests/restricted_networks/
[11]: https://restfulapi.net/json-jsonpath/
[12]: https://www.w3schools.com/xml/xpath_syntax.asp
[13]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[14]: https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps