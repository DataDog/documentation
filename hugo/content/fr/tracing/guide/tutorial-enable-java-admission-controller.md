---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: Documentation
  text: Options de configuration supplémentaires du SDK
- link: /tracing/trace_collection/dd_libraries/java/
  tag: Documentation
  text: Instructions détaillées de configuration du SDK
- link: /tracing/trace_collection/compatibility/java/
  tag: Documentation
  text: Frameworks Java pris en charge pour l'instrumentation automatique
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: Documentation
  text: Configuration manuelle des traces et des spans
- link: https://github.com/DataDog/dd-trace-java
  tag: Code source
  text: Dépôt de code open source de la bibliothèque de traçage
- link: /containers/cluster_agent/troubleshooting/
  tag: Documentation
  text: Dépannage du Datadog Cluster Agent
- link: https://www.datadoghq.com/blog/auto-instrument-kubernetes-tracing-with-datadog/
  tag: Blog
  text: Utilisez l'injection de bibliothèque pour instrumenter automatiquement et
    tracer vos applications Kubernetes avec Datadog APM
title: Tutoriel - Activation du traçage pour une application Java avec le contrôleur
  d'admission
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage d'une application Java à l'aide du contrôleur d'admission Datadog.

Pour d'autres scénarios, notamment sur un host, dans un conteneur, sur une infrastructure cloud et sur des applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage des applications Java][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Curl
- Kubernetes v1.14+

## Installation de l'application exemple {#install-the-sample-application}

Pour démontrer comment instrumenter votre application avec le contrôleur d'admission Datadog, ce tutoriel utilise une application Java créée avec Spring. Vous pouvez trouver le code de l'application dans le [dépôt GitHub springblog][4].

Pour commencer, clonez le dépôt :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/springblog.git
{{< /code-block >}}

Le dépôt contient une application Java multi-services préconfigurée pour être exécutée dans Docker et Kubernetes. L'application exemple est une application Spring de base utilisant REST.

## Démarrage et exécution de l'application exemple {#start-and-run-the-sample-application}

1. Accédez au sous-répertoire `/k8s` dans le dépôt springblog :
   {{< code-block lang="shell" >}}
cd springblog/k8s/{{< /code-block >}}

2. Déployez la charge de travail avec le fichier `depl.yaml` :
   {{< code-block lang="shell" >}}
kubectl apply -f ./depl.yaml{{< /code-block >}}

3. Vérifiez qu'elle est en cours d'exécution avec la commande suivante :
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Vous devriez voir quelque chose comme ceci :

    ```
    NAME                                       READY   STATUS        RESTARTS        AGE
    springback-666db7b6b8-dzv7c                1/1     Terminating   0               2m41s
    springfront-797b78d6db-p5c84               1/1     Terminating   0               2m41s
    ```

    The service is started and listens on port 8080. It exposes an `/upstream` endpoint. 

4. Vérifiez que la communication a bien lieu en exécutant la commande curl suivante :
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream
Quote{type='success', values=Values{id=6, quote='Alea jacta est'}}{{< /code-block >}}

5. Pour arrêter l'application, exécutez cette commande depuis le répertoire `springblog/k8s` afin de pouvoir activer le traçage sur celle-ci :
   {{< code-block lang="shell" >}}
kubectl delete -f ./depl-with-lib-inj.yaml{{< /code-block >}}

## Instrumentation de votre application avec le contrôleur d'admission Datadog {#instrument-your-app-with-datadog-admission-controller}

Une fois votre application opérationnelle, instrumentez-la à l'aide du contrôleur d'admission Datadog. Dans les environnements conteneurisés, le processus est généralement le suivant :

1. Installez le [Datadog Cluster Agent][5].
2. Ajoutez des [Unified Service Tags][6] dans la définition du pod.
3. [Annotez][7] votre pod pour l'injection de bibliothèque.
4. [Étiquetez][8] votre pod pour demander au Datadog Admission Controller de modifier le pod.

Il n'est pas nécessaire d'ajouter le SDK car il est injecté automatiquement. Vous n'avez pas encore besoin de redéployer votre application. Cette section du tutoriel vous guide à travers le processus d'ajout de variables Datadog et de déploiement d'une nouvelle image ou version de votre application.

1. Depuis le sous-répertoire `k8s`, utilisez la commande suivante pour installer le Datadog Cluster Agent, en spécifiant le fichier de configuration `values-with-lib-inj.yaml` et votre [clé d'API Datadog](/account_management/api-app-keys/) :
   {{< code-block lang="shell" >}}
helm install datadog-agent -f values-with-lib-inj.yaml --set datadog.site='datadoghq.com' --set datadog.apiKey=$DD_API_KEY datadog/datadog{{< /code-block >}}
    <div class="alert alert-danger">Pour plus d'informations, lisez <a href="/containers/kubernetes/installation/?tab=helm" target="_blank">Installer le Datadog Agent sur Kubernetes avec Helm</a></div>

2. Vous pouvez vérifier que le Datadog Cluster Agent est en cours d'exécution avec la commande suivante :
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Vous devriez voir quelque chose comme ceci :

    ```
    NAME                                                READY   STATUS    RESTARTS  AGE
    datadog-agent-4s8rb                                 3/3     Running   0	        30s
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0         30s
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0         30s
    ```

3. Ajoutez des [Unified Service Tags][6] au pod en ajoutant le bloc suivant au [fichier `depl.yaml`][9] :
   {{< code-block lang="yaml" >}}
labels:
  tags.datadoghq.com/env: "dev"
  tags.datadoghq.com/service: "springfront"
  tags.datadoghq.com/version: "12"{{< /code-block >}}

4. Configurez le contrôleur d'admission Datadog pour injecter un SDK Java dans le conteneur de l'application en ajoutant l'annotation suivante au pod :
   {{< code-block lang="yaml" >}}
annotations:
  admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"{{< /code-block >}}

    Remplacez `<CONTAINER IMAGE TAG>` par la version de bibliothèque souhaitée. Les versions disponibles sont répertoriées dans le [dépôt source Java][14]
   
    <div class="alert alert-danger">Soyez prudent lors de l'utilisation du tag <code>latest</code> car les versions majeures des bibliothèques peuvent introduire des ruptures de compatibilité.</div>
    
    The final pod definition should look like the excerpt below. See also the full [YAML file][10] in the sample repo. The instructions you added to instrument the app are highlighted:

    {{< highlight yaml "hl_lines=6-8 24-28" >}}
    apiVersion: apps/v1
    kind: Deployment
    metadata:
    name: springfront
    labels:
        tags.datadoghq.com/env: "dev"
        tags.datadoghq.com/service: "springfront"
        tags.datadoghq.com/version: "12"
    spec:
    replicas: 1
    selector:
        matchLabels:
        name: springfront
    minReadySeconds: 15
    strategy:
        type: RollingUpdate
        rollingUpdate:
        maxUnavailable: 1
        maxSurge: 1
    template:
        metadata:
        labels:
            name: springfront
            tags.datadoghq.com/env: "dev"
            tags.datadoghq.com/service: "springfront"
            tags.datadoghq.com/version: "12"
        annotations:
            admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"
    {{< /highlight >}}

6. Exécutez l'application exemple avec la commande suivante :
   {{< code-block lang="shell" >}}
kubectl apply -f depl-with-lib-inj.yaml{{< /code-block >}}

7. Exécutez la commande suivante pour vérifier que l'application et l'Agent sont en cours d'exécution :
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Vous devriez voir quelque chose comme ceci :

    ```
    NAME                                                READY   STATUS    RESTARTS   AGE
    datadog-agent-4s8rb                                 3/3     Running   0          28m
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0          28m
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0          28m
    springback-666db7b6b8-sb4tp                         1/1     Running   0          27m
    springfront-797b78d6db-mppbg                        1/1     Running   0          27m
    ```

8. Exécutez la commande suivante pour voir les détails du pod :
   {{< code-block lang="shell" >}}
kubectl describe pod springfront{{< /code-block >}}

   Vous devriez voir quelque chose comme ceci :

    ```
    Events:
    Type    Reason     Age   From               Message
    ----    ------     ----  ----               -------
    Normal  Scheduled  32s   default-scheduler  Successfully assigned default/springfront-797b78d6db-jqjdl to docker-desktop
    Normal  Pulling    31s   kubelet            Pulling image "gcr.io/datadoghq/dd-lib-java-init:latest"
    Normal  Pulled     25s   kubelet            Successfully pulled image "gcr.io/datadoghq/dd-lib-java-init:latest" in 5.656167878s
    Normal  Created    25s   kubelet            Created container datadog-lib-java-init
    Normal  Started    25s   kubelet            Started container datadog-lib-java-init
    Normal  Pulling    25s   kubelet            Pulling image "pejese/springfront:v2"
    Normal  Pulled     2s    kubelet            Successfully pulled image "pejese/springfront:v2" in 22.158699094s
    Normal  Created    2s    kubelet            Created container springfront
    Normal  Started    2s    kubelet            Started container springfront
    ```

    As you can see, an init-container is added to your pod. This container includes the Datadog Java SDKs to a volume mount. Also `JAVA_TOOL_OPTIONS` is modified to include `javaagent`. And Datadog-specific environment variables are added to the container:

    ```
    Environment:
    DD_ENV:              dev
    DD_VERSION:          12
    DD_SERVICE:          springfront
    DD_ENTITY_ID:         (v1:metadata.uid)
    DD_TRACE_AGENT_URL:  unix:///var/run/datadog/apm.socket
    URL:                 http://springback:8088
    JAVA_TOOL_OPTIONS:    -javaagent:/datadog-lib/dd-java-agent.jar
    Mounts:
    /datadog-lib from datadog-auto-instrumentation (rw)
    /var/run/datadog from datadog (rw)
    /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-qvmtk (ro)
    ```

9. Vérifiez que le SDK Datadog est injecté dans le pod en consultant les logs du pod. Par exemple :
   {{< code-block lang="shell" >}}
kubectl logs -f springfront-797b78d6db-jqjdl{{< /code-block >}}

    Vous devriez voir quelque chose comme ceci :

    ```
    Defaulted container "springfront" out of: springfront, datadog-lib-java-init (init)
    Picked up JAVA_TOOL_OPTIONS:  -javaagent:/datadog-lib/dd-java-agent.jar
    ```

## Visualisation des traces APM dans Datadog {#view-apm-traces-in-datadog}

1. Exécutez la commande suivante :
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream{{< /code-block >}}

2. Ouvrez l'interface utilisateur Datadog et consultez les deux services répertoriés dans le [Catalog][11] :
   {{< img src="tracing/guide/tutorials/tutorial-admission-controller-software-catalog.png" alt="Services springback et springfront dans le Catalog." style="width:100%;" >}}

3. Explorez les traces et visualisez le Service Map associé :
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-traces.png" alt="Le graphique en flammes qui représente le service." style="width:100%;" >}}
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-service-map.png" alt="Le Service Map qui représente le service." style="width:100%;" >}}

## Nettoyage de l'environnement {#clean-up-the-environment}

Nettoyez votre environnement avec la commande suivante :

{{< code-block lang="shell" >}}
kubectl delete -f depl-with-lib-inj.yaml
{{< /code-block >}}

L'injection de bibliothèque avec le contrôleur d'admission simplifie l'instrumentation des services, vous permettant de visualiser les traces APM sans modifier ni reconstruire votre application. Pour en savoir plus, consultez [Datadog Library injection][12].

## Dépannage {#troubleshooting}
Si vous ne recevez pas les traces comme prévu, activez le mode débogage pour le traceur Java. Pour en savoir plus, consultez [Enable debug mode][13].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/java
[3]: /fr/account_management/api-app-keys
[4]: https://github.com/DataDog/springblog
[5]: /fr/containers/cluster_agent
[6]: /fr/getting_started/tagging/unified_service_tagging
[7]: /fr/tracing/trace_collection/library_injection_local
[8]: /fr/tracing/trace_collection/library_injection_local
[9]: https://github.com/DataDog/springblog/blob/main/k8s/depl.yaml
[10]: https://github.com/DataDog/springblog/blob/main/k8s/depl-with-lib-inj.yaml
[11]: https://app.datadoghq.com/services
[12]: /fr/tracing/trace_collection/admission_controller
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: https://github.com/DataDog/dd-trace-java/releases