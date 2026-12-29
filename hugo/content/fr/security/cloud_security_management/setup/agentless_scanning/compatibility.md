---
aliases:
- /fr/security/cloud_security_management/agentless_scanning/compatibility
title: Compatibilité de l'Agentless Scanning
---
## Disponibilité {#availability}

Le scan Agentless est pris en charge sur AWS, Azure et Google Cloud. Le scan hébergé par Datadog est pris en charge sur AWS uniquement. Pour plus d'informations, consultez [Choisir où les scanners s'exécutent][19].

Pour la couverture des erreurs de configuration et des Identity Risks, consultez les [intégrations cloud][20]. Pour un aperçu de toutes les fonctionnalités de Cloud Security, consultez [Couverture de Cloud Security et méthodes de collecte de données][21].

Le scan Agentless n'est pas pris en charge sur OCI. Le tableau suivant résume les actifs et les technologies pris en charge par le scan Agentless pour chaque fournisseur cloud :

| Composant                                       | AWS                                                                                                                           | Azure                                                                                                                                                                             | Google Cloud                                                                                                                                                                                                                       |
|-------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Système d'exploitation                                | Linux ; Windows Server 2016 ou version ultérieure ; Windows 10 ou version ultérieure                                                                      | Linux ; Windows Server 2016 ou version ultérieure ; Windows 10 ou version ultérieure                                                                                                                          | Linux ; Windows Server 2016 ou version ultérieure ; Windows 10 ou version ultérieure                                                                                                                                                                  |
| Système de fichiers host                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                            | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                | Btrfs, Ext2, Ext3, Ext4, xfs, NTFS                                                                                                                                                         |
| Gestionnaire de paquets                                 | Deb (debian, ubuntu) <br> RPM (amazon-linux, fedora, redhat, centos) <br> APK (alpine)                                        | Deb (debian, ubuntu) <br> RPM (fedora, redhat, centos) <br> APK (alpine)                                                                                                          | Deb (debian, ubuntu) <br> RPM (fedora, redhat, centos) <br> APK (alpine)                                                                                                                                                  |
| Chiffrement                                      | AWS </br> Non chiffré </br> Chiffré - Clé gérée par la plateforme (PMK) et clé gérée par le client (CMK)                             | Chiffré - Clé gérée par la plateforme (PMK) : Chiffrement côté serveur du stockage disque Azure, chiffrement sur le host </br> **Remarque** : Le chiffrement - Clé gérée par le client (CMK) n'est **pas** pris en charge | Chiffré - Clé gérée par la plateforme (PMK) : Chiffrement de disque persistant, VM confidentielle </br> **Remarque** : Le chiffrement - Clé de chiffrement gérée par le client (CMEK) et les clés de chiffrement fournies par le client (CSEK) ne sont **pas** pris en charge |
| Environnement d'exécution de Containers                               | Docker, containerd </br> **Remarque** : CRI-O n'est **pas** pris en charge                                                                 | Docker, containerd </br> **Remarque** : CRI-O n'est **pas** pris en charge                                                                                                                     | Docker, containerd </br> **Remarque** : CRI-O n'est **pas** pris en charge                                                                                                                                                             |
| Serverless                                      | AWS Lambda <br> AWS Fargate pour ECS                                                                                           | Azure Functions, Azure Container Apps, Azure Container Instances<br />**Remarque** : nécessite le scanner Agentless le plus récent. Voir [Mettre à jour l'Agentless Scanning][17].                                     | Cloud Run, Cloud Functions                                                                                                                          |
| Kubernetes                                      | EKS sur nœuds EC2 </br> EKS sur Fargate </br> **Remarque** : EKS sur Fargate nécessite l'installation du [Datadog Cluster Agent][18] | AKS sur VMs, Virtual Machine Scale Sets (VMSS) et Azure Container Instances (ACI) </br> **Remarque** : AKS sur ACI nécessite l'installation du [Datadog Cluster Agent][18] | GKE Standard et GKE Autopilot </br> **Remarque** : GKE Autopilot nécessite l'installation du [Datadog Cluster Agent][18]                                                              |
| Langages d'application (sur les hosts et dans les conteneurs) | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                           | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                                                                               | Java, .Net, Python, Node.js, Go, Ruby, Rust, PHP, Swift, Dart, Elixir, Conan, Conda                                                                                                                                       |
| Registres de Container                                      | Amazon ECR (public et privé) : Analyse les images de conteneurs en cours d'exécution et les 1 000 dernières images poussées au repos                      | ACR : Analyse uniquement les images de conteneurs en cours d'exécution<br />**Remarque :** L'analyse au repos du registre n'est pas prise en charge. Pour en faire la demande, contactez le [support Datadog][16]   | Google Artifact Registry : scanne les images des charges de travail en cours d'exécution et les 1 000 dernières images poussées au repos<br />Consultez la section [Registres d'images de conteneurs](#container-image-registries) pour obtenir la liste complète des registres pris en charge                                                                                                                                        |
| Images de host                                     | AMI                                                                                                                           | Non pris en charge                                                                                                                                                                     | Non pris en charge                                                                                                                                                                                                             |
| Données sensibles (SDS)                            | S3                                                                                                                            | Non pris en charge                                                                                                                                                                     | Non pris en charge                                                                                                                                                                                                             |

**Remarque** : Les AMI doivent être stockées dans un compte qui utilise l'intégration AWS de Datadog. Sinon, Datadog ne peut pas lire l'instantané Amazon Elastic Block Store (EBS) sous-jacent de l'AMI, et ne peut donc pas analyser l'AMI ni générer de rapport à son sujet.

## Distributions Linux {#linux-distributions}

Les distributions Linux suivantes sont prises en charge pour les analyses de hosts et de conteneurs :

| Système d'exploitation         | Versions prises en charge                                  | Gestionnaires de paquets | Avis de sécurité                                                                                       |
|--------------------------|-----------------------------------------------------|------------------|-----------------------------------------------------------------------------------------------------------|
| Alpine Linux             | 2.2-2.7, 3.0-3.19 (edge n'est pas pris en charge)           | apk              | [https://secdb.alpinelinux.org/][1]                                                                       |
| Wolfi Linux              | N/A                                                 | apk              | [https://packages.wolfi.dev/os/security.json][2]                                                          |
| Chainguard               | N/A                                                 | apk              | [https://packages.cgr.dev/chainguard/security.json][3]                                                    |
| Red Hat Enterprise Linux | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] et [https://www.redhat.com/security/data/oval/v2/][5] |
| CentOS                   | 6, 7, 8                                             | dnf/yum/rpm      | [https://www.redhat.com/security/data/metrics/][4] et [https://www.redhat.com/security/data/oval/v2/][5] |
| AlmaLinux                | 8, 9                                                | dnf/yum/rpm      | [https://errata.almalinux.org/][6]                                                                        |
| Rocky Linux              | 8, 9                                                | dnf/yum/rpm      | [https://download.rockylinux.org/pub/rocky/][7]                                                           |
| Oracle Linux             | 5, 6, 7, 8                                          | dnf/yum/rpm      | [https://linux.oracle.com/security/oval/][8]                                                              |
| CBL-Mariner              | 1.0, 2.0                                            | dnf/yum/rpm      | [https://github.com/microsoft/CBL-MarinerVulnerabilityData/][9]                                           |
| Amazon Linux             | 1, 2, 2023                                          | dnf/yum/rpm      | [https://alas.aws.amazon.com/][10]                                                                        |
| openSUSE Leap            | 42, 15                                              | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| SUSE Linux Enterprise    | 11, 12, 15                                          | zypper/rpm       | [http://ftp.suse.com/pub/projects/security/cvrf/][11]                                                     |
| Photon OS                | 1.0, 2.0, 3.0, 4.0                                  | tdnf/yum/rpm     | [https://packages.vmware.com/photon/photon_cve_metadata/][12]                                             |
| Debian GNU/Linux         | 7, 8, 9, 10, 11, 12 (unstable/sid n'est pas pris en charge) | apt/dpkg         | [https://security-tracker.debian.org/tracker/][13] et [https://www.debian.org/security/oval/][14]        |
| Ubuntu                   | Toutes les versions prises en charge par Canonical                 | apt/dpkg         | [https://ubuntu.com/security/cve][15]                                                                     |

## Bibliothèques d'application {#application-libraries}

Les langages d'application et les bibliothèques suivants sont pris en charge pour les analyses de vulnérabilité sur les images de conteneur, les fonctions Lambda et les conteneurs exécutés sur des hosts :

| Langue | Gestionnaire de paquets pris en charge | Fichiers pris en charge                                                      |
|----------|---------------------------|----------------------------------------------------------------------|
| Ruby     | bundler                   | Gemfile.lock, gemspec                                                |
| .NET     | nuget                     | packages.lock.json, packages.config, .deps.json, *packages.props     |
| Go       | mod                       | Binaires construits par Go, go.mod                                         |
| Java     | Gradle, Maven             | pom.xml, *gradle.lockfile, JAR/WAR/PAR/EAR (avec pom.properties)     |
| Node.js  | npm, pnpm, yarn           | package-lock.json, yarn.lock, pnpm-lock.yaml, package.json           |
| PHP      | composer                  | composer.lock                                                        |
| Python   | pip, poetry               | pipfile.lock, poetry.lock, egg package, wheel package, conda package |

## Registres d'images de conteneur {#container-image-registries}

La prise en charge du scan de registre dépend de la manière dont Datadog accède au registre. Certains registres permettent à Datadog d'énumérer et de scanner les images directement au repos. D'autres nécessitent une extraction authentifiée pour scanner une image déjà utilisée par une charge de travail en cours d'exécution ou mise en cache sur un nœud scanné.

| Registre                                                                        | Type de scan            | Remarques                                                                                                                                                    |
|----------------------------------------------------------------------------------|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Amazon ECR (public et privé)                                                   | Au repos et en cours d'exécution  | Scanne les images de conteneurs en cours d'exécution **et** les 1 000 dernières images poussées au repos (par date)<br />**Remarque** : pour augmenter le nombre d'images au repos scannées, contactez le [support Datadog][16] |
| Google Artifact Registry (GAR), y compris les images poussées vers les anciens noms de host de Google Container Registry (`gcr.io`) | Au repos et en cours d'exécution  | Scanne les images liées aux charges de travail en cours d'exécution (Cloud Run, GKE) **et** les 1 000 dernières images poussées au repos (par date)                                           |
| Azure Container Registry (ACR)                                                    | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné<br />**Remarque** : le scan des images au repos dans le registre n'est pas pris en charge. Pour en faire la demande, contactez le [support Datadog][16] |
| Docker Hub                                                                        | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné                                                                                 |
| GitHub Container Registry (GHCR)                                                  | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné                                                                                 |
| Quay (`quay.io`)                                                                  | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné                                                                                 |
| Microsoft Container Registry (MCR)                                                | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné                                                                                 |
| Registre Kubernetes (`registry.k8s.io`)                                           | Extraction authentifiée   | Les images sont scannées lorsqu'elles sont utilisées par une charge de travail en cours d'exécution ou mises en cache sur un nœud scanné                                                                                 |

**Remarque** : les registres auto-hébergés ne sont pas pris en charge.

Le scan d'images de conteneurs à partir d'un registre n'est pris en charge que si vous avez installé Agentless avec :
  - CloudFormation Integrations >= v2.0.8
  - Module Terraform Agentless >= v0.11.7

## Runtimes de conteneurs{#container-runtimes}

Les runtimes de conteneurs suivants sont pris en charge :

- containerd: v1.5.6 ou version ultérieure
- Docker

**Remarque pour les observations de conteneur** : l'Agentless Scanning nécessite des couches d'image de conteneur non compressées. Comme solution de contournement, vous pouvez définir l'option de configuration `discard_unpacked_layers=false` dans le fichier de configuration de containerd.

[1]: https://secdb.alpinelinux.org/
[2]: https://packages.wolfi.dev/os/security.json
[3]: https://packages.cgr.dev/chainguard/security.json
[4]: https://www.redhat.com/security/data/metrics/
[5]: https://www.redhat.com/security/data/oval/v2/
[6]: https://errata.almalinux.org/
[7]: https://download.rockylinux.org/pub/rocky/
[8]: https://linux.oracle.com/security/oval/
[9]: https://github.com/microsoft/CBL-MarinerVulnerabilityData/
[10]: https://alas.aws.amazon.com/
[11]: http://ftp.suse.com/pub/projects/security/cvrf/
[12]: https://packages.vmware.com/photon/photon_cve_metadata/
[13]: https://security-tracker.debian.org/tracker/
[14]: https://www.debian.org/security/oval/
[15]: https://ubuntu.com/security/cve
[16]: /fr/help
[17]: /fr/security/cloud_security_management/setup/agentless_scanning/update
[18]: /fr/containers/cluster_agent/setup/
[19]: /fr/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
[20]: /fr/security/cloud_security_management/setup/cloud_integrations/
[21]: /fr/security/cloud_security_management/setup/coverage_data_collection_methods/