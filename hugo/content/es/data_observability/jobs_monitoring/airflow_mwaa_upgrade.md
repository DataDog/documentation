---
description: Resuelva conflictos de dependencias al instalar apache-airflow-providers-openlineage
  en Amazon MWAA Airflow 2.7.2, 2.8.1, o 2.9.2.
further_reading:
- link: /data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
  tag: Documentación
  text: 'Habilite Data Observability: Jobs Monitoring para Apache Airflow'
title: Actualice el proveedor de OpenLineage en Amazon MWAA para Airflow 2.7.2, 2.8.1,
  o 2.9.2
---
## Descripción general {#overview}

Utilice esta guía si su entorno de Amazon MWAA ejecuta Airflow `2.7.2`, `2.8.1` o `2.9.2`.

Para estas versiones de Airflow, los archivos de restricciones de Apache Airflow fijan versiones anteriores de `apache-airflow-providers-openlineage` y del paquete OpenLineage. Estas versiones pueden causar problemas conocidos de confiabilidad y compatibilidad, lo que puede degradar la experiencia de Data Observability.

Para utilizar versiones de proveedor que incluyan estas correcciones, fije las versiones actualizadas en un archivo de restricciones y en `requirements.txt`. Qué archivo de restricciones utilice depende de su versión de Airflow y de su `requirements.txt` actual:

- **Airflow 2.7.2 o 2.9.2, sin línea `--constraint` en `requirements.txt`**: Descargue el archivo de restricciones de Apache Airflow para su versión y actualice las fijaciones de OpenLineage en él.
- **Airflow 2.8.1, sin línea `--constraint` en `requirements.txt`**: Cree un archivo `constraints.txt` que contenga solo las fijaciones de OpenLineage. MWAA no aplica el archivo de restricciones de Apache Airflow en 2.8.1, por lo que este archivo deja sus otros paquetes sin cambios. MWAA fija `apache-airflow` a la versión de su entorno durante la instalación, por lo que Airflow en sí no se actualiza.
- **Cualquier versión, con una línea `--constraint` en `requirements.txt`**: Actualice las fijaciones de OpenLineage en ese archivo de restricciones.

<div class="alert alert-warning">Utilice el archivo de restricciones que coincida con su versión de Airflow. Un archivo que no corresponda puede actualizar paquetes sin versiones fijadas, como <code>pandas</code> y <code>numpy</code> a nuevas versiones principales (2.7.2 y 2.9.2), o entrar en conflicto con sus otros paquetes (2.8.1).</div>

Para obtener detalles sobre el comportamiento de las dependencias y restricciones de MWAA, consulte la documentación de AWS sobre [dependencias de Python][3]. Para revisar la compatibilidad y los requisitos del proveedor, consulte la [documentación del proveedor de OpenLineage][4].

Para conocer los pasos de configuración base, consulte [Habilite Data Observability: Jobs Monitoring para Apache Airflow][1].

## Para otras versiones de MWAA {#for-other-mwaa-versions}

Si su entorno de MWAA ejecuta una versión de Airflow que no aparece en esta guía, Datadog recomienda usar la versión más reciente de `apache-airflow-providers-openlineage` que sea compatible con su versión de Airflow. Utilice la [tabla de compatibilidad del proveedor de OpenLineage para Airflow][8] para elegir esa versión y, a continuación, siga el mismo patrón de restricciones:

1. Actualice la versión fijada del proveedor de OpenLineage y las versiones fijadas de las dependencias de OpenLineage que sean necesarias en un archivo de restricciones. Si `requirements.txt` ya hace referencia a un archivo de restricciones, edite ese archivo. De lo contrario, descargue el archivo de restricciones de Apache Airflow para sus versiones de Airflow y Python, y edítelo. MWAA utiliza Python 3.11 para las versiones de Airflow de la 2.7.2 a la 2.10.3 y Python 3.12 para Airflow 2.11 y versiones posteriores, incluido Airflow 3.
2. Fije las mismas versiones en `requirements.txt` y asegúrese de que su primera línea haga referencia al archivo de restricciones.
3. Cargue ambos archivos en su bucket de S3 de MWAA y actualice el entorno de MWAA.

Según la versión de Airflow, MWAA aplica el archivo de restricciones de Apache Airflow correspondiente a su versión cuando `requirements.txt` no especifica un archivo de restricciones. Comenzar con ese archivo mantiene los demás paquetes en las versiones que instala MWAA.

Datadog recomienda utilizar la versión de proveedor compatible más reciente disponible para su versión de Airflow. Revise el [registro de cambios del proveedor de OpenLineage][9] antes de actualizar, ya que las versiones del proveedor pueden cambiar la versión mínima de Airflow admitida o las versiones de dependencia requeridas.

## Requisitos {#requirements}

- Acceso al bucket de Amazon S3 configurado para su entorno de MWAA
- Permiso para actualizar `requirements.txt` y la configuración del entorno de MWAA

## Versiones recomendadas {#recommended-versions}

La siguiente tabla muestra las versiones predeterminadas fijadas por los archivos de restricciones de Apache Airflow y las versiones recomendadas para actualizar cada versión de Airflow:

| Paquete | Airflow 2.7.2 | Airflow 2.8.1 | Airflow 2.9.2 |
|---|---|---|---|
| `apache-airflow-providers-openlineage` | Predeterminado: 1.1.0 <br/>Actualización: **1.14.0** - [Wheel parcheado por Datadog][6] | Predeterminado: 1.4.0 <br/>Actualización: **1.14.0** | Predeterminado: 1.8.0  <br/>Actualización:**2.2.0** |
| `apache-airflow-providers-common-sql` | Predeterminado: 1.7.2 <br/>Actualización: sin cambios | Predeterminado: 1.10.0 <br/>Actualización: **1.20.0** | Predeterminado: 1.14.0 <br/>Actualización: **1.21.0** |
| `apache-airflow-providers-common-compat` | Predeterminado: n/a <br/>Actualización: **1.2.2** - [Wheel parcheado por Datadog][7] | Predeterminado: n/a <br/>Actualización: **1.2.1** | Predeterminado: n/a <br/>Actualización: **1.4.0** |
| `openlineage-integration-common` | Predeterminado: 1.3.1 <br/> Actualización: **1.24.2** | Predeterminado: 1.7.0 <br/> Actualización: **1.24.2** | Predeterminado: 1.16.0 <br/> Actualización: **1.31.0** |
| `openlineage-python` | Predeterminado: 1.3.1 <br/> Actualización: **1.24.2** | Predeterminado: 1.7.0 <br/> Actualización: **1.24.2** | Predeterminado: 1.16.0 <br/> Actualización: **1.31.0** |
| `openlineage-sql` | Predeterminado: 1.3.1 <br/>Actualización: **1.24.2** | Predeterminado: 1.7.0 <br/>Actualización: **1.24.2** | Predeterminado: 1.16.0 <br/>Actualización: **1.31.0** |

## Actualizar restricciones y requisitos {#update-constraints-and-requirements}

{{< tabs >}}
{{% tab "Airflow 2.7.2" %}}

Airflow 2.7.2 no es compatible con el paquete `apache-airflow-providers-openlineage` 1.14.0 de upstream. Datadog proporciona versiones parcheadas de los paquetes de proveedor y `common-compat` con restricciones de versión de Airflow flexibles para su uso en MWAA 2.7.2.

1. Descargue los archivos wheel parcheados y cárguelos en su bucket de S3 de MWAA:

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   curl -Lo apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl"
   curl -Lo apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl"
   aws s3 cp apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   aws s3 cp apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   ```

2. Cree o actualice el archivo de restricciones.

   **Si `requirements.txt` no tiene una línea `--constraint`**, descargue el archivo de restricciones de Apache Airflow para Airflow 2.7.2 y actualice las fijaciones de OpenLineage en él. MWAA ya aplica este archivo cuando `requirements.txt` no especifica uno, por lo que sus otros paquetes mantienen las mismas versiones.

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

   El `constraints.txt` resultante fija estas versiones:

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-compat==1.2.2
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **Si `requirements.txt` ya tiene una línea `--constraint`**, edite el archivo de restricciones al que hace referencia. Si la línea hace referencia a una URL, descargue ese archivo y edite la copia local.
   - Establezca las fijaciones de versión indicadas arriba y reemplace las existentes para esos paquetes. Agregue `apache-airflow-providers-common-compat==1.2.2` si el archivo no lo fija. El archivo de restricciones de Apache Airflow no lo incluye.
   - Los archivos de restricciones de Apache Airflow enumeran `openlineage-sql` como `openlineage_sql`. Reemplace esa línea en lugar de agregar una segunda fijación de versión para el paquete, porque las fijaciones duplicadas hacen que falle la instalación.
   - No se necesita ningún cambio para `apache-airflow-providers-common-sql` (el `1.7.2` predeterminado es compatible).

3. Cargue el archivo de restricciones en su bucket de S3 de MWAA:

   ```shell
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

4. Actualice `requirements.txt` para hacer referencia a los archivos wheel parcheados y a las restricciones:
   - Haga que la línea `--constraint` sea la primera línea, reemplazando cualquier línea `--constraint` existente.
   - Reemplace cualquier línea existente para los paquetes en el siguiente bloque, incluyendo las fijaciones de versión para `apache-airflow-providers-openlineage` y `apache-airflow-providers-common-compat`. Las rutas de los archivos wheel reemplazan esas fijaciones de versión.
   - Mantenga sus otros paquetes.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   /usr/local/airflow/dags/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
   /usr/local/airflow/dags/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

5. Cargue el archivo `requirements.txt` actualizado:

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.8.1" %}}

1. Cree o actualice el archivo de restricciones.

   **Si `requirements.txt` no tiene una línea `--constraint`**, cree un archivo `constraints.txt` que contenga solo estas líneas:

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **Si `requirements.txt` ya tiene una línea `--constraint`**, edite el archivo de restricciones al que hace referencia. Si la línea hace referencia a una URL, descargue ese archivo y edite la copia local.
   - Establezca las fijaciones de versión indicadas arriba, reemplazando las existentes para esos paquetes. Agregue `apache-airflow-providers-common-compat==1.2.1` si el archivo no lo fija. El archivo de restricciones de Apache Airflow no lo incluye.
   - Los archivos de restricciones de Apache Airflow enumeran `openlineage-sql` como `openlineage_sql`. Reemplace esa línea en lugar de agregar una segunda fijación de versión para el paquete, porque las fijaciones duplicadas hacen que falle la instalación.
   - Establezca `sqlparse==0.5.1`. `apache-airflow-providers-common-sql` 1.20.0 requiere `sqlparse` 0.5.1 o posterior, y el archivo de restricciones de Apache Airflow fija `sqlparse==0.4.4`.

2. Cargue el archivo de restricciones en su bucket de S3 de MWAA:

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. Actualice `requirements.txt` para hacer referencia al archivo de restricciones y fijar las versiones de los paquetes actualizados:
   - Haga que la línea `--constraint` sea la primera línea, reemplazando cualquier línea `--constraint` existente.
   - Reemplace cualquier línea existente para los paquetes en el siguiente bloque.
   - Mantenga sus otros paquetes.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

4. Cargue el archivo `requirements.txt` actualizado:

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.9.2" %}}

1. Cree o actualice el archivo de restricciones.

   **Si `requirements.txt` no tiene una línea `--constraint`**, descargue el archivo de restricciones de Apache Airflow para Airflow 2.9.2 y actualice las fijaciones de OpenLineage en él. MWAA ya aplica este archivo cuando `requirements.txt` no especifica uno, por lo que sus otros paquetes mantienen las mismas versiones.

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

   El `constraints.txt` resultante fija estas versiones. También establece `sqlparse==0.5.1`, que `apache-airflow-providers-common-sql` 1.21.0 requiere:

   ```text
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

   **Si `requirements.txt` ya tiene una línea `--constraint`**, edite el archivo de restricciones al que hace referencia. Si la línea hace referencia a una URL, descargue ese archivo y edite la copia local.
   - Fije las versiones indicadas arriba, reemplazando las versiones fijadas actualmente para esos paquetes. Agregue `apache-airflow-providers-common-compat==1.4.0` si el archivo no lo fija. El archivo de restricciones de Apache Airflow no lo incluye.
   - Los archivos de restricciones de Apache Airflow enumeran `openlineage-sql` como `openlineage_sql`. Reemplace esa línea en lugar de fijar una segunda versión del paquete, porque fijar dos versiones del mismo paquete hace que falle la instalación.
   - Establezca `sqlparse==0.5.1`. `apache-airflow-providers-common-sql` 1.21.0 requiere `sqlparse` 0.5.1 o posterior, y el constraints file de Apache Airflow fija `sqlparse==0.5.0`.

2. Cargue el constraints file en su bucket de S3 de MWAA:

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. Actualice `requirements.txt` para que haga referencia al constraints file y fije las versiones de los paquetes actualizados:
   - Haga que la línea `--constraint` sea la primera línea, reemplazando cualquier línea `--constraint` existente.
   - Reemplace cualquier línea existente para los paquetes en el siguiente bloque.
   - Mantenga sus otros paquetes.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

4. Cargue el archivo `requirements.txt` actualizado:

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{< /tabs >}}

## Implemente y valide {#deploy-and-validate}

1. En la consola de MWAA, edite el entorno, seleccione la nueva versión del objeto de `requirements.txt` y guarde los cambios.
2. Espere a que se complete la actualización del entorno. Tarda de 20 a 30 minutos.
3. Revise el registro de instalación de requisitos. En CloudWatch, abra el grupo de registros de los workers (o el grupo de registros del scheduler) de su entorno, abra el flujo de registros `requirements_install_*` y confirme que no contenga líneas de `ERROR`. MWAA informa que la actualización del entorno fue exitosa incluso cuando pip no logra instalar `requirements.txt`.
4. Inicie una ejecución de DAG que emita eventos de OpenLineage.
5. En Datadog, verifique que las ejecuciones aparezcan en la página [Data Observability: Jobs Monitoring][2].

## Solución de problemas {#troubleshooting}

- Si no llegan eventos de OpenLineage después de la actualización, revise el flujo de registros `requirements_install_*` en busca de líneas de `ERROR`, como un error de pip `ResolutionImpossible`. Cuando pip falla, MWAA no instala ninguno de los paquetes en `requirements.txt`, incluidos sus propios paquetes. La causa habitual es un pin que entra en conflicto con las constraints en uso. Se trata de su constraints file o, según la versión de Airflow, de las constraints que MWAA aplica cuando usted no especifica ninguna.
- Si la resolución de dependencias falla, verifique que las mismas versiones de los paquetes estén fijadas tanto en `constraints.txt` como en `requirements.txt`. También verifique que `constraints.txt` no fije el mismo paquete dos veces, como `openlineage-sql` y `openlineage_sql`.
- Para Airflow 2.8.1 y 2.9.2, un constraints file basado en el constraints file de Apache Airflow debe establecer `sqlparse==0.5.1`.
- En Airflow 2.8.1, si creó `constraints.txt` a partir del constraints file completo de Apache Airflow, sus pins anteriores pueden entrar en conflicto con sus otros requisitos. Reemplácelo por un archivo que contenga solo los pins de OpenLineage.
- En Airflow 2.7.2 y 2.9.2, los paquetes pueden actualizarse a versiones inesperadas si `constraints.txt` contiene solo los pins de OpenLineage. Reemplácelo por el constraints file de Apache Airflow correspondiente a su versión, con los pins de OpenLineage actualizados.
- Si MWAA instala versiones anteriores, verifique que `requirements.txt` apunte a `--constraint /usr/local/airflow/dags/constraints.txt` y que el archivo exista en su ruta de S3 `dags/`.
- Si las cargas o lecturas fallan, verifique que el rol de ejecución de MWAA tenga acceso a los objetos de S3 requeridos. Para obtener más detalles, consulte [Amazon MWAA execution role][5].

## Si administra una imagen personalizada {#if-you-manage-a-custom-image}

Si su equipo administra las versiones de los paquetes a través de una imagen de Airflow personalizada, actualice primero las versiones de los paquetes en la definición de la imagen y, luego, vuelva a generar `requirements.txt` a partir de la imagen construida para que las restricciones y los requisitos permanezcan alineados.

[1]: /es/data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/connections-packages.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[5]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[6]: /es/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
[7]: /es/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
[8]: /es/data_observability/jobs_monitoring/airflow/#openlineage-provider-version-reference
[9]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html