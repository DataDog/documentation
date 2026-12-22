---
further_reading:
- link: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
  tag: Blog
  text: Diffusez vos logs Google Cloud vers Datadog avec Dataflow
- link: https://learn.datadoghq.com/courses/getting-started-gcp
  tag: Centre d'apprentissage
  text: Bien démarrer avec l'observabilité dans Google Cloud avec Datadog
title: Configuration de Log Forwarding Google Cloud
---
## Présentation {#overview}

Le transfert des logs depuis votre environnement Google Cloud permet une surveillance en temps quasi réel des ressources et des activités se déroulant dans votre organisation ou votre dossier. Vous pouvez configurer des [moniteurs de logs][5] pour être averti des problèmes, utiliser [Cloud SIEM][6] pour détecter les menaces, ou tirer parti de [Watchdog][7] pour identifier des problèmes inconnus ou des comportements anormaux.

Les logs sont transférés par [Google Cloud Dataflow][4] en utilisant le [modèle Dataflow Datadog][3]. Cette approche permet de regrouper et de compresser vos événements de log avant de les transférer vers Datadog, ce qui constitue le moyen le plus efficace en termes de réseau pour transférer vos logs. Vous pouvez spécifier quels logs sont transférés à l'aide de filtres d'inclusion et d'exclusion.

## Configuration {#setup}

{{% collapse-content title="Démarrage rapide (recommandé)" level="h3" id="quick-start-log-setup" %}}
#### Choisissez la méthode de configuration Quick Start si… {#choose-the-quick-start-setup-method-if}

- Vous configurez le transfert de logs depuis Google Cloud pour la première fois.
- Vous préférez un workflow basé sur l'interface utilisateur et souhaitez minimiser le temps nécessaire pour créer et configurer les ressources nécessaires.
- Vous souhaitez automatiser les étapes de configuration dans des scripts ou des pipelines CI/CD.

##### Autorisations requises {#prerequisite-permissions}

{{% google-cloud-logging-setup-permissions %}}

##### Instructions {#instructions}

1. Dans la [tuile d'intégration Google Cloud][100], cliquez sur le bouton {{< ui >}}Configure Log Collection{{< /ui >}}.
1. Sélectionnez {{< ui >}}Quick Start{{< /ui >}}. Un script de configuration est généré automatiquement avec vos identifiants Datadog et votre site.
1. Copiez le script de configuration. Vous pouvez exécuter le script localement ou dans Google Cloud Shell :
   - Localement : peut être plus rapide, mais nécessite vos identifiants Google Cloud et l'installation de la [CLI gcloud][101] sur votre machine.
   - [Google Cloud Shell][102] : cliquez sur {{< ui >}}Open Google Cloud Shell{{< /ui >}} pour exécuter le script.
1. Après avoir exécuté le script, retournez dans la tuile d'intégration Google Cloud.
1. Dans la section {{< ui >}}Select Projects{{< /ui >}}, sélectionnez les dossiers et les projets à partir desquels transférer les logs. Si vous sélectionnez un dossier, les logs sont transférés depuis tous ses projets enfants.<br>
   **Remarque** : seuls les dossiers et les projets pour lesquels vous disposez des accès et des autorisations nécessaires apparaissent dans cette section. De même, les dossiers et les projets sans nom d'affichage n'apparaissent pas.
1. Dans la section {{< ui >}}Dataflow Job Configuration{{< /ui >}}, spécifiez les options de configuration du job Dataflow :
   - Sélectionnez les paramètres de déploiement (région Google Cloud et projet pour héberger les ressources créées : sujets et abonnements Pub/Sub, récepteur de routage des logs, entrée Secret Manager, compte de service, bucket Cloud Storage et job Dataflow)
   - Sélectionnez les paramètres de mise à l'échelle (nombre de workers et nombre maximal de workers)
   - Sélectionnez les paramètres de performance (nombre maximal de requêtes parallèles et taille de lot)
   - Sélectionnez les options d'exécution
1. Dans la section {{< ui >}}Advanced Configuration{{< /ui >}}, spécifiez éventuellement le type de machine pour vos VM worker Dataflow. Si aucun type de machine n'est sélectionné, Dataflow choisit automatiquement un type de machine approprié en fonction des exigences de votre job. 
1. Vous pouvez également choisir de spécifier des filtres d'inclusion et d'exclusion à l'aide du [langage de requête de journalisation][105] de Google Cloud.
1. Examinez les étapes à exécuter dans la section {{< ui >}}Complete Setup{{< /ui >}}. Si tout vous convient, cliquez sur {{< ui >}}Complete Setup{{< /ui >}}.


[100]: https://app.datadoghq.com/integrations/gcp
[101]: https://docs.cloud.google.com/sdk/docs/install
[102]: https://docs.cloud.google.com/shell/docs
[104]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[105]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /collapse-content %}}

{{% collapse-content title="Terraform" level="h3" id="terraform-log-setup" %}}
#### Choisissez la méthode de configuration Terraform si… {#choose-the-terraform-setup-method-if}

- Vous gérez l'infrastructure sous forme de code et souhaitez conserver l'intégration Google Cloud de Datadog sous contrôle de version.
- Vous devez configurer plusieurs dossiers ou projets de manière cohérente avec des blocs de fournisseur réutilisables.
- Vous souhaitez un processus de déploiement reproductible et auditable qui s'intègre dans votre environnement géré par Terraform.

##### Autorisations requises {#prerequisite-permissions-1}

{{% google-cloud-logging-setup-permissions %}}

##### Instructions {#instructions-1}

{{< tabs >}}
{{% tab "Configuration basée sur l'interface utilisateur Datadog" %}}

1. Dans la [tuile d'intégration Google Cloud][200], cliquez sur le bouton {{< ui >}}Configure Log Collection{{< /ui >}}.
1. Sélectionnez {{< ui >}}Terraform{{< /ui >}}.
1. Dans la section {{< ui >}}Select Projects{{< /ui >}}, sélectionnez les dossiers et les projets à partir desquels transférer les logs. Si vous sélectionnez un dossier, les logs sont transférés depuis tous ses projets enfants.<br>
   **Remarque** : seuls les dossiers et les projets pour lesquels vous disposez des accès et des autorisations nécessaires apparaissent dans cette section. De même, les dossiers et les projets sans nom d'affichage n'apparaissent pas.
1. Dans la section {{< ui >}}Dataflow Job Configuration{{< /ui >}}, spécifiez les options de configuration pour le job Dataflow :
   - Sélectionnez les paramètres de déploiement (région Google Cloud et projet pour héberger les ressources créées : sujets et abonnements Pub/Sub, récepteur de routage des logs, entrée Secret Manager, compte de service, bucket Cloud Storage et job Dataflow)
   - Sélectionnez les paramètres de mise à l'échelle (nombre maximal de workers)
   - Sélectionnez les paramètres de performance (nombre maximal de requêtes parallèles et taille de lot)
   - Sélectionnez les options d'exécution (Streaming Engine est activé par défaut ; en savoir plus sur ses [avantages][201])
1. Dans la section {{< ui >}}Advanced Configuration{{< /ui >}}, spécifiez éventuellement le type de machine pour vos VM des workers Dataflow. Si aucun type de machine n'est sélectionné, Dataflow choisit automatiquement un type de machine approprié en fonction des exigences de votre job. 
1. Vous pouvez également choisir de spécifier des filtres d'inclusion et d'exclusion à l'aide du [langage de requête de journalisation][203] de Google Cloud.


[200]: https://app.datadoghq.com/integrations/gcp
[201]: https://docs.cloud.google.com/dataflow/docs/streaming-engine#benefits
[202]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[203]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /tab %}}

{{% tab "Configuration manuelle avec le module Terraform" %}}
Consultez les instructions sur le dépôt [`terraform-gcp-datadog-integration`][300] pour configurer et gérer l'infrastructure nécessaire via Terraform.

[300]: https://github.com/GoogleCloudPlatform/terraform-gcp-datadog-integration?tab=readme-ov-file#log-collection-integration---google-cloud-platform-to-datadog
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Méthode manuelle" level="h3" id="manual-logging-setup" %}}
Les instructions de cette section vous guident dans les étapes suivantes :

1. Création d'un [topic][401] et d'un [abonnement pull][402] Pub/Sub pour recevoir les logs d'un récepteur de logs configuré
2. Création d'un compte de service de worker Dataflow personnalisé pour fournir le [moindre privilège][403] aux workers de votre pipeline Dataflow
3. Création d'un [récepteur de logs][404] pour publier des logs dans le topic Pub/Sub
4. Création d'un job Dataflow utilisant le [modèle Datadog][400] pour diffuser les logs de l'abonnement Pub/Sub vers Datadog

Vous avez un contrôle total sur les logs envoyés à Datadog via les filtres de journalisation que vous créez dans le récepteur de logs, y compris les logs GCE et GKE. Consultez la [page du langage de requête de journalisation][405] de Google pour plus d'informations sur la rédaction de filtres. Pour un examen détaillé de l'architecture créée, consultez [Diffuser des logs de Google Cloud vers Datadog][406] dans le Cloud Architecture Center.

**Remarque** : vous devez activer la **Dataflow API** pour utiliser Google Cloud Dataflow. Consultez [Activer les API][407] dans la documentation Google Cloud pour plus d'informations.

Pour collecter des logs à partir d'applications exécutées dans GCE ou GKE, vous pouvez également utiliser le [Datadog Agent][408].

#### 1. Créer un topic et un abonnement Cloud Pub/Sub {#1-create-a-cloud-pubsub-topic-and-subscription}

1. Accédez à la [console Cloud Pub/Sub][409] et créez un nouveau topic. Sélectionnez l'option **Add a default subscription** pour simplifier la configuration.

   **Remarque** : vous pouvez également configurer manuellement un [abonnement Cloud Pub/Sub][410] avec le type de distribution **Pull**. Si vous créez manuellement votre abonnement Pub/Sub, laissez la `Enable dead lettering`case  **unchecked**. Pour plus de détails, consultez [Fonctionnalités Pub/Sub non prises en charge][411].

{{< img src="integrations/google_cloud_platform/create_a_topic.png" alt="La page Create a topic de la Google Cloud Console, avec la case Add a default subscription cochée" style="width:80%;">}}

2. Donnez à ce topic un nom explicite tel que `export-logs-to-datadog` et cliquez sur **Create**.

3. Créez un topic et un abonnement par défaut supplémentaires pour gérer les messages de log rejetés par la Datadog API. Le nom de ce topic est utilisé dans le modèle Dataflow de Datadog dans le cadre de la configuration du chemin pour le `outputDeadletterTopic` [paramètre de modèle][412]. Une fois que vous avez inspecté et corrigé les problèmes éventuels dans les messages ayant échoué, renvoyez-les vers le topic `export-logs-to-datadog` d'origine en exécutant un job du [modèle Pub/Sub vers Pub/Sub][413].

4. Datadog recommande de créer un secret dans [Secret Manager][414] contenant la valeur de votre clé d'API Datadog valide, pour une utilisation ultérieure dans le modèle Dataflow de Datadog.

<div class="alert alert-danger">
Les systèmes Cloud Pub/Sub sont soumis aux <a href="https://cloud.google.com/pubsub/quotas#quotas">quotas et limitations de Google Cloud</a>. Si le nombre de logs dont vous disposez dépasse ces limitations, Datadog vous recommande de répartir vos logs sur plusieurs topics. Consultez la section <a href="#monitor-the-cloud-pubsub-log-forwarding">Surveiller le Log Forwarding Pub/Sub</a> pour savoir comment configurer des notifications de surveillance si vous approchez de ces limites.
</div>

#### 2. Créer un compte de service personnalisé pour les workers Dataflow {#2-create-a-custom-dataflow-worker-service-account}

Par défaut, les workers du pipeline Dataflow utilisent le [compte de service Compute Engine par défaut][416] de votre projet, auquel sont accordées des autorisations sur toutes les ressources du projet. Si vous transférez des logs depuis un environnement de **production**, vous devez plutôt créer un compte de service de worker personnalisé avec uniquement les rôles et autorisations nécessaires, et attribuer ce compte de service à vos workers de pipeline Dataflow.

1. Accédez à la page [Service Accounts][417] dans la console Google Cloud et sélectionnez votre projet.
2. Cliquez sur {{< ui >}}CREATE SERVICE ACCOUNT{{< /ui >}} et donnez un nom descriptif au compte de service. Cliquez sur {{< ui >}}CREATE AND CONTINUE{{< /ui >}}.
3. Ajoutez les rôles de projet indiqués dans le tableau des autorisations requises, puis cliquez sur {{< ui >}}DONE{{< /ui >}}.
4. Accédez au bucket Cloud Storage que vous utilisez pour les fichiers temporaires Dataflow, et [accordez au compte de service][431] le rôle `roles/storage.objectAdmin` sur ce bucket.

##### Autorisations requises {#required-permissions}

Rôles de projet :

[Dataflow Worker][419]
: `roles/dataflow.worker` <br> Autoriser ce compte de service à effectuer des opérations sur les jobs Dataflow.

[Pub/Sub Viewer][420]
: `roles/pubsub.viewer` <br> Autoriser ce compte de service à consulter les messages de l'abonnement Pub/Sub contenant vos logs Google Cloud.

[Pub/Sub Subscriber][421]
: `roles/pubsub.subscriber` <br> Autoriser ce compte de service à consommer les messages de l'abonnement Pub/Sub contenant vos logs Google Cloud.

[Pub/Sub Publisher][422]
: `roles/pubsub.publisher`<br> Autoriser ce compte de service à publier les messages ayant échoué dans un abonnement distinct, ce qui permet d'analyser ou de renvoyer les logs.

[Secret Manager Secret Accessor][423]
: `roles/secretmanager.secretAccessor` <br> Autoriser ce compte de service à accéder à la clé d'API Datadog dans Secret Manager.

Rôle de bucket, accordé uniquement sur le bucket de fichiers temporaires :

[Storage Object Admin][424]
: `roles/storage.objectAdmin`<br> Autoriser ce compte de service à lire et à écrire les fichiers temporaires Dataflow. L'attribution de ce rôle au niveau du projet donne au compte de service un accès à tous les buckets du projet.

**Remarque** : le compte de service n'a pas besoin de `roles/dataflow.admin`. L'utilisateur qui crée le job Dataflow a besoin de [l'autorisation de le lancer][432], y compris `roles/iam.serviceAccountUser` sur le compte de service worker.

**Remarque** : si vous ne créez pas de compte de service personnalisé pour les workers du pipeline Dataflow, assurez-vous que le compte de service Compute Engine par défaut dispose des autorisations requises ci-dessus.

#### 3. Exporter les logs depuis le topic Google Cloud Pub/Sub {#3-export-logs-from-google-cloud-pubsub-topic}

1. Accédez à [la page Logs Explorer][425] dans la console Google Cloud.
2. Dans l'onglet {{< ui >}}Log Router{{< /ui >}}, sélectionnez {{< ui >}}Create Sink{{< /ui >}}.
3. Donnez un nom au récepteur.
4. Choisissez _Cloud Pub/Sub_ comme destination et sélectionnez le topic Cloud Pub/Sub créé à cet effet. **Remarque** : Le sujet Cloud Pub/Sub peut se trouver dans un projet différent.
   {{< img src="integrations/google_cloud_pubsub/creating_sink2.png" alt="Exporter les logs Google Cloud Pub/Sub vers Pub/Sub" >}}
5. Choisissez les logs que vous souhaitez inclure dans le récepteur à l'aide d'un filtre d'inclusion ou d'exclusion facultatif. Vous pouvez filtrer les logs avec une requête de recherche ou utiliser la [fonction d'échantillonnage][426]. Par exemple, pour n'inclure que 10 % des logs dont le niveau `severity` est `ERROR`, créez un filtre d'inclusion avec `severity="ERROR" AND sample(insertId, 0.1)`.
   {{< img src="integrations/google_cloud_platform/sink_inclusion_filter_2.png" alt="Le filtre d'inclusion pour un récepteur de journalisation Google Cloud avec une requête severity=ERROR et sample(insertId, 0.1)" >}}
6. Cliquez sur {{< ui >}}Create Sink{{< /ui >}}.

**Remarque** : il est possible de créer plusieurs exportations depuis Google Cloud Logging vers le même topic Cloud Pub/Sub avec des récepteurs différents.

#### 4. Créer et exécuter le job Dataflow {#4-create-and-run-the-dataflow-job}

1. Accédez à la page [Create job from template][427] dans la console Google Cloud.
2. Donnez un nom au job et sélectionnez un endpoint régional Dataflow.
3. Sélectionnez `Pub/Sub to Datadog` dans la liste déroulante {{< ui >}}Dataflow template{{< /ui >}}, et la section {{< ui >}}Required parameters{{< /ui >}} s'affiche.
   1. Sélectionnez l'abonnement d'entrée dans la liste déroulante {{< ui >}}Pub/Sub input subscription{{< /ui >}}.
   1. Saisissez ce qui suit dans le champ {{< ui >}}Datadog Logs API URL{{< /ui >}} :
      <pre>https://{{< region-param key="http_endpoint" code="true" >}}</pre>

      **Note**: Ensure that the Datadog site selector on the right of the page is set to your [Datadog site][428] before copying the URL above.

   1. Sélectionnez le topic créé pour recevoir les messages en échec dans la liste déroulante {{< ui >}}Output deadletter Pub/Sub topic{{< /ui >}}.
   1. Spécifiez un chemin pour les fichiers temporaires dans votre bucket de stockage dans le champ {{< ui >}}Temporary location{{< /ui >}}.

      {{< img src="integrations/google_cloud_platform/dataflow_parameters.png" alt="Paramètres requis dans le modèle Dataflow Datadog" style="width:80%;">}}

4. Sous {{< ui >}}Optional Parameters{{< /ui >}}, cochez {{< ui >}}Include full Pub/Sub message in the payload{{< /ui >}}.

5. Si vous avez créé dans Secret Manager un secret contenant la valeur de votre clé d'API Datadog, comme indiqué à l'[étape 1](#1-create-a-cloud-pubsub-topic-and-subscription), saisissez le **nom de la ressource** du secret dans le champ {{< ui >}}Google Cloud Secret Manager ID{{< /ui >}}.

   {{< img src="integrations/google_cloud_platform/dataflow_template_optional_parameters.png" alt="Paramètres facultatifs dans le modèle Dataflow de Datadog, avec les champs de l'ID Google Cloud Secret Manager et de la source de la clé d'API mis en surbrillance" style="width:80%;">}}

   Consultez les [paramètres de modèle][412] dans le modèle Dataflow pour plus de détails sur l'utilisation des autres options disponibles :

      - `apiKeySource=KMS` with `apiKeyKMSEncryptionKey` set to your [Cloud KMS][429] key ID and `apiKey` set to the encrypted API key
      - **Not recommended**: `apiKeySource=PLAINTEXT` with `apiKey` set to the plaintext API key

6. Si vous avez créé un compte de service de worker personnalisé, sélectionnez-le dans la liste déroulante {{< ui >}}Service account email{{< /ui >}}.

   {{< img src="integrations/google_cloud_platform/dataflow_template_service_account.png" alt="Paramètres facultatifs dans le modèle Dataflow Datadog avec la liste déroulante de l'adresse e-mail du compte de service en surbrillance" style="width:80%;">}}

7. Cliquez sur {{< ui >}}RUN JOB{{< /ui >}}.

**Remarque** : si vous utilisez un VPC partagé, consultez la page [Spécifier un réseau et un sous-réseau][430] dans la documentation Dataflow pour obtenir des instructions sur la spécification des paramètres `Network` et `Subnetwork`.

[400]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[401]: https://cloud.google.com/pubsub/docs/create-topic
[402]: https://cloud.google.com/pubsub/docs/create-subscription
[403]: https://cloud.google.com/iam/docs/using-iam-securely#least_privilege
[404]: https://cloud.google.com/logging/docs/export/configure_export_v2#creating_sink
[405]: https://cloud.google.com/logging/docs/view/logging-query-language
[406]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[407]: https://cloud.google.com/apis/docs/getting-started#enabling_apis
[408]: https://docs.datadoghq.com/fr/agent/
[409]: https://console.cloud.google.com/cloudpubsub/topicList
[410]: https://console.cloud.google.com/cloudpubsub/subscription/
[411]: https://cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub#unsupported-features
[412]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog#template-parameters
[413]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-pubsub
[414]: https://console.cloud.google.com/security/secret-manager
[415]: https://cloud.google.com/pubsub/quotas#quotas
[416]: https://cloud.google.com/compute/docs/access/service-accounts#default_service_account
[417]: https://console.cloud.google.com/iam-admin/serviceaccounts
[419]: https://cloud.google.com/dataflow/docs/concepts/access-control#dataflow.worker
[420]: https://cloud.google.com/pubsub/docs/access-control#pubsub.viewer
[421]: https://cloud.google.com/pubsub/docs/access-control#pubsub.subscriber
[422]: https://cloud.google.com/pubsub/docs/access-control#pubsub.publisher
[423]: https://cloud.google.com/secret-manager/docs/access-control#secretmanager.secretAccessor
[424]: https://cloud.google.com/storage/docs/access-control/iam-roles/
[425]: https://console.cloud.google.com/logs/viewer
[426]: https://cloud.google.com/logging/docs/view/logging-query-language#sample
[427]: https://console.cloud.google.com/dataflow/createjob
[428]: https://docs.datadoghq.com/fr/getting_started/site/
[429]: https://cloud.google.com/kms/docs
[430]: https://cloud.google.com/dataflow/docs/guides/specifying-networks#shared
[431]: https://cloud.google.com/storage/docs/access-control/using-iam-permissions
[432]: https://cloud.google.com/dataflow/docs/concepts/security-and-permissions#user-managed
{{% /collapse-content %}}

{{% collapse-content title="Abonnement Pub/Sub Push (hérité)" level="h3" id="pub-sub-push-logging-setup" %}}
<a href="https://docs.datadoghq.com/logs/guide/collect-google-cloud-logs-with-push/" target="_blank">La collecte des logs Google Cloud avec un abonnement Pub/Sub Push</a> est en passe d'être **dépréciée**.

La documentation ci-dessus relative à l'abonnement **Push** n'est maintenue que pour dépanner ou modifier les configurations héritées.

Datadog recommande plutôt d'utiliser un abonnement **Pull** avec le modèle Dataflow de Datadog, comme décrit dans les sections [Quick Start](#quick-start-log-setup) et [Terraform](#terraform-log-setup).
{{% /collapse-content %}}

Consultez le guide [Stream logs from Google Cloud to Datadog][1] dans le centre d'architecture Google Cloud pour une explication plus détaillée des étapes et de l'architecture impliquées dans le transfert de logs. Pour une analyse approfondie des avantages du modèle Pub/Sub vers Datadog, lisez [Stream your Google Cloud logs to Datadog with Dataflow][2] sur le blog Datadog.

## Validation {#validation}

Les nouveaux événements de journalisation transmis au sujet Cloud Pub/Sub apparaissent dans le [Datadog Log Explorer][8].

**Remarque** : Vous pouvez utiliser le [Google Cloud Pricing Calculator][9] pour calculer les coûts potentiels.

## Surveiller le transfert de logs Cloud Pub/Sub {#monitor-the-cloud-pubsub-log-forwarding}

L'[intégration Google Cloud Pub/Sub][10] fournit des métriques utiles pour surveiller le statut du transfert de logs :

   - `gcp.pubsub.subscription.num_undelivered_messages` pour le nombre de messages en attente de livraison
   - `gcp.pubsub.subscription.oldest_unacked_message_age` pour l'âge du plus ancien message non acquitté dans un abonnement

Utilisez les métriques ci-dessus avec un [moniteur de métrique][11] pour recevoir des alertes concernant les messages dans vos abonnements d'entrée et de lettres mortes.

## Surveiller le pipeline Dataflow {#monitor-the-dataflow-pipeline}

Utilisez l'[intégration Google Cloud Dataflow][12] de Datadog pour surveiller tous les aspects de vos pipelines Dataflow. Vous pouvez consulter toutes vos métriques Dataflow clés sur le dashboard prêt à l'emploi, enrichi de données contextuelles telles que des informations sur les instances GCE exécutant vos charges de travail Dataflow et votre débit Pub/Sub.

Vous pouvez également utiliser un [Recommended Monitor][13] préconfiguré pour configurer des notifications en cas d'augmentation du temps de backlog dans votre pipeline. Pour plus d'informations, lisez [Surveillez vos pipelines Dataflow avec Datadog][14] sur le blog Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[2]: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
[3]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[4]: https://cloud.google.com/dataflow
[5]: /fr/monitors/types/log/
[6]: /fr/security/cloud_siem/
[7]: /fr/watchdog/
[8]: https://app.datadoghq.com/logs
[9]: https://cloud.google.com/products/calculator
[10]: /fr/integrations/google-cloud-pubsub/
[11]: /fr/monitors/types/metric/
[12]: /fr/integrations/google-cloud-dataflow/
[13]: https://www.datadoghq.com/blog/datadog-recommended-monitors/
[14]: https://www.datadoghq.com/blog/monitor-dataflow-pipelines-with-datadog/