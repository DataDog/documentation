---
description: Résolvez les conflits de dépendances lors de l'installation d'apache-airflow-providers-openlineage
  sur Amazon MWAA Airflow 2.7.2, 2.8.1 ou 2.9.2.
further_reading:
- link: /data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
  tag: Documentation
  text: 'Activez Data Observability : Jobs Monitoring pour Apache Airflow'
title: Mettez à niveau le fournisseur OpenLineage sur Amazon MWAA pour Airflow 2.7.2,
  2.8.1 ou 2.9.2.
---
## Présentation {#overview}

Utilisez ce guide si votre environnement Amazon MWAA exécute Airflow `2.7.2`, `2.8.1` ou `2.9.2`.

Pour ces versions d'Airflow, les fichiers de contraintes Apache Airflow épinglent des versions plus anciennes de `apache-airflow-providers-openlineage` et du paquet OpenLineage. Ces versions peuvent entraîner des problèmes connus de fiabilité et de compatibilité, ce qui peut dégrader l'expérience d'utilisation de Data Observability.

Pour utiliser des versions du fournisseur qui incluent ces correctifs, épinglez les versions mises à niveau dans un fichier de contraintes et dans `requirements.txt`. Le fichier de contraintes que vous utilisez dépend de votre version d'Airflow et de votre `requirements.txt` actuel :

- **Airflow 2.7.2 ou 2.9.2, sans ligne `--constraint` dans `requirements.txt`** : Téléchargez le fichier de contraintes Apache Airflow pour votre version et mettez à jour les épinglages OpenLineage qu'il contient.
- **Airflow 2.8.1, sans ligne `--constraint` dans `requirements.txt`** : Créez un fichier `constraints.txt` qui contient uniquement les épinglages OpenLineage. MWAA n'applique pas le fichier de contraintes Apache Airflow pour Airflow 2.8.1 ; ce fichier laisse donc vos autres paquets inchangés. MWAA épingle `apache-airflow` à la version de votre environnement lors de l'installation ; Airflow lui-même n'est donc pas mis à niveau.
- **Toute version, avec une ligne `--constraint` dans `requirements.txt`** : Mettez à jour les épinglages OpenLineage dans ce fichier de contraintes.

<div class="alert alert-warning">Utilisez le fichier de contraintes qui correspond à votre version d'Airflow. Un fichier inadapté peut mettre à niveau des paquets non épinglés, tels que <code>pandas</code> et <code>numpy</code> vers de nouvelles versions majeures (2.7.2 et 2.9.2), ou entrer en conflit avec vos autres paquets (2.8.1).</div>

Pour plus de détails sur le comportement des dépendances et des contraintes MWAA, consultez la documentation AWS sur les [dépendances Python][3]. Pour consulter la compatibilité et les exigences du fournisseur, consultez la [documentation du fournisseur OpenLineage][4].

Pour les étapes de configuration de base, consultez [Activez Data Observability : Jobs Monitoring pour Apache Airflow][1].

## Pour les autres versions de MWAA {#for-other-mwaa-versions}

Si votre environnement MWAA exécute une version d'Airflow qui n'est pas répertoriée dans ce guide, Datadog recommande d'utiliser la version `apache-airflow-providers-openlineage` la plus récente compatible avec votre version d'Airflow. Utilisez le [tableau de compatibilité du fournisseur Airflow OpenLineage][8] pour choisir cette version, puis suivez le même modèle de contraintes :

1. Mettez à jour l'épinglage du fournisseur OpenLineage et tous les épinglages de dépendances OpenLineage requis dans un fichier de contraintes. Si `requirements.txt` fait déjà référence à un fichier de contraintes, modifiez ce fichier. Sinon, téléchargez le fichier de contraintes Apache Airflow correspondant à vos versions d'Airflow et de Python, puis modifiez-le. MWAA utilise Python 3.11 pour les versions d'Airflow de 2.7.2 à 2.10.3, et Python 3.12 pour Airflow 2.11 et les versions ultérieures, y compris Airflow 3.
2. Épinglez les mêmes versions dans `requirements.txt` et assurez-vous que sa première ligne fait référence au fichier de contraintes.
3. Téléversez les deux fichiers dans votre compartiment S3 MWAA et mettez à jour l'environnement MWAA.

Selon la version d'Airflow, MWAA applique le fichier de contraintes Apache Airflow correspondant à votre version lorsque `requirements.txt` ne spécifie pas de fichier de contraintes. Partir de ce fichier permet de conserver vos autres paquets aux versions installées par MWAA.

Datadog recommande d'utiliser la version de fournisseur compatible la plus récente disponible pour votre version d'Airflow. Consultez le [log des modifications du fournisseur OpenLineage][9] avant la mise à jour, car les versions du fournisseur peuvent modifier la version minimale d'Airflow prise en charge ou les versions de dépendances requises.

## Prérequis {#requirements}

- Accès au compartiment Amazon S3 configuré pour votre environnement MWAA
- Autorisation de mettre à jour `requirements.txt` et la configuration de l'environnement MWAA

## Versions recommandées {#recommended-versions}

Le tableau suivant présente les versions par défaut épinglées par les fichiers de contraintes Apache Airflow et les versions de mise à niveau recommandées pour chaque version d'Airflow :

| Package | Airflow 2.7.2 | Airflow 2.8.1 | Airflow 2.9.2 |
|---|---|---|---|
| `apache-airflow-providers-openlineage` | Par défaut : 1.1.0 <br/> Mise à niveau : **1.14.0** - [Roue corrigée Datadog][6] | Par défaut : 1.4.0 <br/> Mise à niveau : **1.14.0** | Par défaut : 1.8.0 <br/> Mise à niveau : **2.2.0** |
| `apache-airflow-providers-common-sql` | Par défaut : 1.7.2 <br/> Mise à niveau : aucun changement | Par défaut : 1.10.0 <br/> Mise à niveau : **1.20.0** | Par défaut : 1.14.0 <br/> Mise à niveau : **1.21.0** |
| `apache-airflow-providers-common-compat` | Par défaut : n/a <br/> Mise à niveau : **1.2.2** - [Roue corrigée Datadog][7] | Par défaut : n/a <br/> Mise à niveau : **1.2.1** | Par défaut : n/a <br/> Mise à niveau : **1.4.0** |
| `openlineage-integration-common` | Par défaut : 1.3.1 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.7.0 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.16.0 <br/> Mise à niveau : **1.31.0** |
| `openlineage-python` | Par défaut : 1.3.1 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.7.0 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.16.0 <br/> Mise à niveau : **1.31.0** |
| `openlineage-sql` | Par défaut : 1.3.1 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.7.0 <br/> Mise à niveau : **1.24.2** | Par défaut : 1.16.0 <br/> Mise à niveau : **1.31.0** |

## Mettez à jour les contraintes et les exigences {#update-constraints-and-requirements}

{{< tabs >}}
{{% tab "Airflow 2.7.2" %}}

Airflow 2.7.2 n'est pas compatible avec le package `apache-airflow-providers-openlineage` 1.14.0 en amont. Datadog fournit des versions corrigées des packages de fournisseur et `common-compat` avec des contraintes de version Airflow assouplies pour une utilisation sur MWAA 2.7.2.

1. Téléchargez les fichiers wheel corrigés et téléversez-les dans votre compartiment S3 MWAA :

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   curl -Lo apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl"
   curl -Lo apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl"
   aws s3 cp apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   aws s3 cp apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   ```

2. Créez ou mettez à jour le fichier de contraintes.

   **Si `requirements.txt` ne contient aucune ligne `--constraint`**, téléchargez le fichier de contraintes Apache Airflow pour Airflow 2.7.2 et mettez à jour les épinglages OpenLineage qu'il contient. MWAA applique déjà ce fichier lorsque `requirements.txt` n'en spécifie pas, de sorte que vos autres paquets conservent les mêmes versions.

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.7.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==1.14.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.24.2/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.24.2/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.24.2/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.2.2" >> constraints.txt
   ```

   Le `constraints.txt` résultant épingle ces versions :

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-compat==1.2.2
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **Si `requirements.txt` contient déjà une ligne `--constraint`**, modifiez le fichier de contraintes auquel elle fait référence. Si la ligne fait référence à une URL, téléchargez ce fichier et modifiez la copie locale.
   - Définissez les épinglages indiqués ci-dessus, en remplaçant les épinglages existants pour ces paquets. Ajoutez `apache-airflow-providers-common-compat==1.2.2` si le fichier ne l'épingle pas. Le fichier de contraintes Apache Airflow ne l'inclut pas.
   - Les fichiers de contraintes Apache Airflow répertorient `openlineage-sql` comme `openlineage_sql`. Remplacez cette ligne au lieu d'ajouter un second épinglage pour le paquet, car les épinglages en double entraînent l'échec de l'installation.
   - Aucun changement n'est nécessaire pour `apache-airflow-providers-common-sql` (le `1.7.2` par défaut est compatible).

3. Téléversez le fichier de contraintes dans votre compartiment S3 MWAA :

   ```shell
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

4. Mettez à jour `requirements.txt` pour référencer les fichiers wheel corrigés et les contraintes :
   - Faites de la ligne `--constraint` la première ligne, en remplaçant toute ligne `--constraint` existante.
   - Remplacez toutes les lignes existantes pour les paquets dans le bloc suivant, y compris les épinglages de version pour `apache-airflow-providers-openlineage` et `apache-airflow-providers-common-compat`. Les chemins des fichiers wheel remplacent ces épinglages.
   - Conservez vos autres paquets.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   /usr/local/airflow/dags/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
   /usr/local/airflow/dags/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

5. Téléversez le fichier `requirements.txt` mis à jour :

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.8.1" %}}

1. Créez ou mettez à jour le fichier de contraintes.

   **Si `requirements.txt` ne contient aucune ligne `--constraint`**, créez un fichier `constraints.txt` qui contient uniquement ces lignes :

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **Si `requirements.txt` contient déjà une ligne `--constraint`**, modifiez le fichier de contraintes auquel elle fait référence. Si la ligne fait référence à une URL, téléchargez ce fichier et modifiez la copie locale.
   - Définissez les épinglages indiqués ci-dessus, en remplaçant les épinglages existants pour ces paquets. Ajoutez `apache-airflow-providers-common-compat==1.2.1` si le fichier ne l'épingle pas. Le fichier de contraintes Apache Airflow ne l'inclut pas.
   - Les fichiers de contraintes Apache Airflow répertorient `openlineage-sql` comme `openlineage_sql`. Remplacez cette ligne au lieu d'ajouter un second épinglage pour le paquet, car les épinglages en double entraînent l'échec de l'installation.
   - Définissez `sqlparse==0.5.1`. `apache-airflow-providers-common-sql` 1.20.0 nécessite `sqlparse` 0.5.1 ou une version ultérieure, et le fichier de contraintes Apache Airflow épingle `sqlparse==0.4.4`.

2. Téléversez le fichier de contraintes dans votre compartiment S3 MWAA :

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. Mettez à jour `requirements.txt` pour référencer le fichier de contraintes et épingler les versions des paquets mis à niveau :
   - Faites de la ligne `--constraint` la première ligne, en remplaçant toute ligne `--constraint` existante.
   - Remplacez toutes les lignes existantes pour les paquets dans le bloc suivant.
   - Conservez vos autres paquets.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

4. Téléversez le fichier `requirements.txt` mis à jour :

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.9.2" %}}

1. Créez ou mettez à jour le fichier de contraintes.

   **Si `requirements.txt` ne contient aucune ligne `--constraint`**, téléchargez le fichier de contraintes Apache Airflow pour Airflow 2.9.2 et mettez à jour les épinglages OpenLineage qu'il contient. MWAA applique déjà ce fichier lorsque `requirements.txt` n'en spécifie pas, de sorte que vos autres paquets conservent les mêmes versions.

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.9.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==2.2.0/' \
     -e 's/^apache-airflow-providers-common-sql==.*/apache-airflow-providers-common-sql==1.21.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.31.0/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.31.0/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.31.0/' \
     -e 's/^sqlparse==.*/sqlparse==0.5.1/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.4.0" >> constraints.txt
   ```

   Le `constraints.txt` résultant épingle ces versions. Il définit également `sqlparse==0.5.1`, comme l'exige `apache-airflow-providers-common-sql` 1.21.0 :

   ```text
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

   **Si `requirements.txt` contient déjà une ligne `--constraint`**, modifiez le fichier de contraintes auquel elle fait référence. Si la ligne fait référence à une URL, téléchargez ce fichier et modifiez la copie locale.
   - Définissez les épinglages indiqués ci-dessus, en remplaçant les épinglages existants pour ces paquets. Ajoutez `apache-airflow-providers-common-compat==1.4.0` si le fichier ne l'épingle pas. Le fichier de contraintes Apache Airflow ne l'inclut pas.
   - Les fichiers de contraintes Apache Airflow répertorient `openlineage-sql` comme `openlineage_sql`. Remplacez cette ligne au lieu d'ajouter un second épinglage pour le paquet, car les épinglages en double entraînent l'échec de l'installation.
   - Définissez `sqlparse==0.5.1`. `apache-airflow-providers-common-sql` 1.21.0 nécessite `sqlparse` 0.5.1 ou une version ultérieure, et le fichier de contraintes Apache Airflow épingle `sqlparse==0.5.0`.

2. Téléversez le fichier de contraintes dans votre compartiment S3 MWAA :

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. Mettez à jour `requirements.txt` pour référencer le fichier de contraintes et épingler les versions des paquets mis à niveau :
   - Placez la ligne `--constraint` en première position, en remplaçant toute ligne `--constraint` existante.
   - Remplacez toute ligne existante correspondant aux paquets du bloc suivant.
   - Conservez vos autres paquets.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

4. Téléversez le fichier `requirements.txt` mis à jour :

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{< /tabs >}}

## Déployez et validez {#deploy-and-validate}

1. Dans la console MWAA, modifiez l'environnement, sélectionnez la nouvelle version de l'objet `requirements.txt` et enregistrez les modifications.
2. Attendez que la mise à jour de l'environnement soit terminée. Cela prend 20 à 30 minutes.
3. Vérifiez le log d'installation des dépendances. Dans CloudWatch, ouvrez le groupe de logs des workers (ou le groupe de logs du planificateur) de votre environnement, ouvrez le flux de logs `requirements_install_*` et confirmez qu'il ne contient aucune ligne `ERROR`. MWAA signale la mise à jour de l'environnement comme réussie même lorsque pip échoue à installer `requirements.txt`.
4. Déclenchez une exécution de DAG qui émet des événements OpenLineage.
5. Dans Datadog, vérifiez que les exécutions apparaissent sur la page [Data Observability: Jobs Monitoring][2].

## Dépannage {#troubleshooting}

- Si aucun événement OpenLineage n'arrive après la mise à jour, recherchez les lignes `ERROR` dans le flux de logs `requirements_install_*`, par exemple une erreur pip `ResolutionImpossible`. Lorsque pip échoue, MWAA n'installe aucun des paquets indiqués dans `requirements.txt`, y compris vos propres paquets. La cause habituelle est une version épinglée qui entre en conflit avec les contraintes utilisées. Il s'agit de votre fichier de contraintes ou, selon la version d'Airflow, des contraintes que MWAA applique lorsque vous n'en spécifiez aucune.
- Si la résolution des dépendances échoue, vérifiez que les mêmes versions de paquets sont épinglées dans `constraints.txt` et `requirements.txt`. Vérifiez également que `constraints.txt` n'épingle pas deux fois le même paquet, comme `openlineage-sql` et `openlineage_sql`.
- Pour Airflow 2.8.1 et 2.9.2, un fichier de contraintes basé sur le fichier de contraintes Apache Airflow doit définir `sqlparse==0.5.1`.
- Avec Airflow 2.8.1, si vous avez créé `constraints.txt` à partir du fichier de contraintes Apache Airflow complet, les versions plus anciennes qu'il épingle peuvent entrer en conflit avec vos autres dépendances. Remplacez-le par un fichier qui contient uniquement les épinglages de versions d'OpenLineage.
- Avec Airflow 2.7.2 et 2.9.2, les paquets peuvent être mis à niveau vers des versions inattendues si `constraints.txt` contient uniquement les épinglages de versions d'OpenLineage. Remplacez-le par le fichier de contraintes Apache Airflow correspondant à votre version, avec les épinglages de versions d'OpenLineage mis à jour.
- Si MWAA installe des versions plus anciennes, vérifiez que `requirements.txt` pointe vers `--constraint /usr/local/airflow/dags/constraints.txt` et que le fichier existe dans votre chemin S3 `dags/`.
- Si les chargements ou les lectures échouent, vérifiez que le rôle d'exécution MWAA a accès aux objets S3 requis. Pour plus de détails, consultez [Rôle d'exécution Amazon MWAA][5].

## Si vous gérez une image personnalisée {#if-you-manage-a-custom-image}

Si votre équipe gère les versions des paquets via une image Airflow personnalisée, mettez d'abord à jour les versions des paquets dans la définition de l'image, puis régénérez `requirements.txt` à partir de l'image construite afin que les contraintes et les exigences restent alignées.

[1]: /fr/data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/connections-packages.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[5]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[6]: /fr/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
[7]: /fr/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
[8]: /fr/data_observability/jobs_monitoring/airflow/#openlineage-provider-version-reference
[9]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html