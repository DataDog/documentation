---
title: "Enable Data Observability: Jobs Monitoring for Apache Airflow"
description: "Monitor Apache Airflow DAG workflows with Data Observability: Jobs Monitoring using OpenLineage provider across Kubernetes, Amazon MWAA, and other platforms."
aliases:
  - /data_jobs/airflow
further_reading:
    - link: 'https://www.datadoghq.com/blog/data-jobs-monitoring/'
      tag: 'blog'
      text: 'Troubleshoot and optimize data processing workloads with Data Jobs Monitoring'
    - link: 'https://www.datadoghq.com/blog/data-observability-monitoring'
      tag: 'blog'
      text: 'Observing the data lifecycle with Datadog'
    - link: '/data_jobs'
      tag: 'Documentation'
      text: 'Data Observability: Jobs Monitoring'
    - link: '/monitors/types/data_observability/'
      tag: 'Documentation'
      text: 'Data Observability Monitor'
---

[Data Observability: Jobs Monitoring][1] provides visibility into the performance and reliability of workflows run by Apache Airflow DAGs.

## Setup

Choose your Airflow platform and follow the setup steps.

{{< tabs >}}
{{% tab "Kubernetes" %}}
### Requirements

* [Apache Airflow 2.7][1] or later, including Airflow 3
* [apache-airflow-providers-openlineage][2]

### Setup

To get started, follow the instructions below.

1. Identify the Airflow version used by your deployment. For example, check the Airflow image tag, Helm values, deployment manifest, or the version reported in your Airflow UI.

2. Use the [OpenLineage provider version reference](#openlineage-provider-version-reference) and the [OpenLineage provider changelog](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html) to identify the newest provider release that supports your Airflow version.

3. Install `openlineage` provider for **both Airflow schedulers and Airflow workers** by pinning the provider version in your `requirements.txt` file or wherever your Airflow dependencies are managed:

    ```text
    apache-airflow-providers-openlineage==<PROVIDER_VERSION>
    ```

   If your deployment uses constraints, set `apache-airflow-providers-openlineage` in the Airflow constraints file to the same version. Also, update every OpenLineage dependency required by that provider release to the minimum versions listed in the [OpenLineage provider version reference](#openlineage-provider-version-reference).

4. Configure `openlineage` provider. Choose one of the following configuration options and set the environment variables, making them available to pods where you run Airflow schedulers and Airflow workers:

   **Option 1: Datadog Transport (Recommended)**

   **Requirements**: Requires `apache-airflow-providers-openlineage` version 2.7.3 or later and `openlineage-python` version 1.37.0 or later.

   ```shell
   export DD_API_KEY=<DD_API_KEY>
   export DD_SITE=<DD_SITE>
   export OPENLINEAGE__TRANSPORT__TYPE=datadog
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * Replace `<DD_API_KEY>` with your valid [Datadog API key][4].
   * Replace `<DD_SITE>` with your Datadog site (for example, {{< region-param key="dd_site" code="true" >}}). 

   **Option 2: Composite Transport**

   **Requirements**: Requires `apache-airflow-providers-openlineage` version 1.11.0 or later and `openlineage-python` version 1.37.0 or later.

   Use this option if you're already using OpenLineage with another system and want to add Datadog as an additional destination. The composite transport sends events to all configured transports.

   For example, if you're using an HTTP transport to send events to another system:

   ```shell
   # Your existing HTTP transport configuration
   export OPENLINEAGE__TRANSPORT__TYPE=composite
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__TYPE=http
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__URL=<YOUR_EXISTING_URL>
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__AUTH__TYPE=api_key
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__AUTH__API_KEY=<YOUR_EXISTING_API_KEY>

   # Add Datadog as an additional transport
   export DD_API_KEY=<DD_API_KEY>
   export DD_SITE=<DD_SITE>
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__TYPE=datadog
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * Replace `<DD_API_KEY>` with your valid [Datadog API key][4].
   * Replace `<DD_SITE>` with your Datadog site (for example, {{< region-param key="dd_site" code="true" >}}).
   * Replace `<YOUR_EXISTING_URL>` and `<YOUR_EXISTING_API_KEY>` with your existing OpenLineage transport configuration.

   In this example, OpenLineage events are sent to both your existing system and Datadog. You can configure multiple transports by giving each one a unique name (like `EXISTING` and `DATADOG` in the example above).

   **Option 3: Simple Configuration**

   This option uses the URL-based configuration and works with all versions of the OpenLineage provider:

   ```shell
   export OPENLINEAGE_URL=<DD_DATA_OBSERVABILITY_INTAKE>
   export OPENLINEAGE_API_KEY=<DD_API_KEY>
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * Replace `<DD_DATA_OBSERVABILITY_INTAKE>` with `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}.
   * Replace `<DD_API_KEY>` with your valid [Datadog API key][4].

   * If you're using **Airflow v2.7 or v2.8**, also add these two environment variables along with the previous ones. This fixes an OpenLineage config issue fixed at `apache-airflow-providers-openlineage` v1.7, while Airflow v2.7 and v2.8 use previous versions.
      ```shell
      #!/bin/sh
      # Required for Airflow v2.7 & v2.8 only
      export AIRFLOW__OPENLINEAGE__CONFIG_PATH=""
      export AIRFLOW__OPENLINEAGE__DISABLED_FOR_OPERATORS=""
      ```

   Check official documentation [configuration-openlineage][3] for other supported configurations of the `openlineage` provider.

5. Trigger an update to your Airflow pods and wait for them to finish.

6. Optionally, set up log collection for correlating task logs to DAG run executions in Data Observability: Jobs Monitoring. Correlation requires the logs directory to follow the [default log filename format][5].

   **Note:** For log correlation to work, inject Airflow task context attributes (DAG ID, run ID, task ID, attempt number) into task logs as structured facets in Datadog. See [Inject Airflow Task Context into Logs][11].

   The `PATH_TO_AIRFLOW_LOGS` value is `$AIRFLOW_HOME/logs` in standard deployments, but may differ if customized. Add the following annotation to your pod:
   ```yaml
   ad.datadoghq.com/base.logs: '[{"type": "file", "path": "PATH_TO_AIRFLOW_LOGS/*/*/*/*.log", "source": "airflow"}]'
   ```

   Adding `"source": "airflow"` enables the extraction of the correlation-required attributes by the [Airflow integration][7] logs pipeline.

   These file paths are relative to the Agent container. Mount the directory containing the log file into both the application and Agent containers so the Agent can access it. For details, see [Collect logs from a container local log file][9].

   **Note**: Log collection requires the Datadog Agent to already be installed on your Kubernetes cluster. If you haven't installed it yet, see the [Kubernetes installation documentation][8].

   For more methods to set up log collection on Kubernetes, see the [Kubernetes and Integrations configuration section][6].


[1]: https://github.com/apache/airflow/releases/tag/2.7.0
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[4]: https://docs.datadoghq.com/account_management/api-app-keys/#api-keys
[5]: https://airflow.apache.org/docs/apache-airflow/2.9.3/configurations-ref.html#log-filename-template
[6]: /containers/kubernetes/integrations/?tab=annotations#configuration
[7]: /integrations/airflow/?tab=containerized
[8]: /containers/kubernetes/installation/?tab=datadogoperator#installation
[9]: /containers/kubernetes/log/?tab=datadogoperator#from-a-container-local-log-file
[11]: /data_observability/jobs_monitoring/airflow_log_context/

### Validation

In Datadog, view the [Data Observability: Jobs Monitoring][2] page to see a list of your Airflow job runs after the setup.

### Troubleshooting

Set `OPENLINEAGE_CLIENT_LOGGING` to `DEBUG` along with the other environment variables set previously for OpenLineage client and its child modules. This can be useful in troubleshooting during the configuration of `openlineage` provider.

To run an automated check of your OpenLineage setup, see [Troubleshoot Airflow Setup with the OpenLineage Validation DAG][10].

[10]: /data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}

{{% tab "Amazon MWAA" %}}
### Requirements

* [Apache Airflow 2.7.0][1] or later, including Airflow 3
* [apache-airflow-providers-openlineage][2]

### Setup

<div class="alert alert-info"><strong>If you are using Airflow 2.7.2, 2.8.1, or 2.9.2</strong>: The Apache Airflow constraints files for these versions pin older <code>apache-airflow-providers-openlineage</code> versions. These versions include known issues that can degrade the Data Observability experience. To upgrade to provider versions with fixes, see <a href="/data_observability/jobs_monitoring/airflow_mwaa_upgrade/">Upgrade OpenLineage provider on Amazon MWAA for Airflow 2.7.2, 2.8.1, and 2.9.2</a>.</div>

To get started, follow the instructions below.

1. Check your Amazon MWAA Airflow version and choose the newest compatible OpenLineage provider release for that version.

   If your environment runs Airflow 2.7.2, 2.8.1, or 2.9.2, follow the [MWAA upgrade guide][11] to update the OpenLineage provider and related dependency constraints before configuring transport. For other Amazon MWAA versions, use the [OpenLineage provider version reference](#openlineage-provider-version-reference).

1. Add the provider to your `requirements.txt` file:

    ```text
    apache-airflow-providers-openlineage
    ```

1. Configure `openlineage` provider. The simplest option is to set the following environment variables in your [Amazon MWAA start script][3]:

   ```shell
   #!/bin/sh
   export OPENLINEAGE_URL=<DD_DATA_OBSERVABILITY_INTAKE>
   export OPENLINEAGE_API_KEY=<DD_API_KEY>
   # AIRFLOW__OPENLINEAGE__NAMESPACE sets the 'env' tag value in Datadog. ${AIRFLOW_ENV_NAME} is your MWAA environment name. You can hardcode this to a different value
   export AIRFLOW__OPENLINEAGE__NAMESPACE=${AIRFLOW_ENV_NAME}
   ```

   * Replace `<DD_DATA_OBSERVABILITY_INTAKE>` fully with `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}.
   * Replace `<DD_API_KEY>` fully with your valid [Datadog API key][5].
   * If your startup script already sets `AIRFLOW__OPENLINEAGE__NAMESPACE`, keep its value. The namespace is part of each job's identity in Datadog, so changing it starts a new job history.
   * If your startup script sets `AIRFLOW__OPENLINEAGE__TRANSPORT`, or your environment's Airflow configuration options set `openlineage.transport` (for example, from an earlier OpenLineage setup), it takes precedence over `OPENLINEAGE_URL` and `OPENLINEAGE_API_KEY`. MWAA exports `openlineage.transport` as `AIRFLOW__OPENLINEAGE__TRANSPORT`. Remove it, or set its URL and API key to the Datadog intake and API key for your site.
   * If you're using **Airflow v2.7 or v2.8**, also add these two environment variables to the startup script. This fixes an OpenLineage config issue fixed at `apache-airflow-providers-openlineage` v1.7, while Airflow v2.7 and v2.8 use previous versions.
      ```shell
      #!/bin/sh
      # Required for Airflow v2.7 & v2.8 only
      export AIRFLOW__OPENLINEAGE__CONFIG_PATH=""
      export AIRFLOW__OPENLINEAGE__DISABLED_FOR_OPERATORS=""
      ```

   Check official documentation [configuration-openlineage][4] for other supported configurations of `openlineage` provider.

   On most Airflow versions, when `requirements.txt` has no `--constraint` line, MWAA applies the Apache Airflow constraints file for that version, so the unpinned provider installs the version that file pins. Pinning a newer provider in `requirements.txt` alone then fails to install. To use a newer release, follow the constraints pattern in the [MWAA upgrade guide][11].

1. Upload your updated `requirements.txt` and [Amazon MWAA startup script][3] to the Amazon S3 bucket configured for your Amazon MWAA environment. Then, in the Amazon MWAA console, edit the environment and select the new object versions of `requirements.txt` and the startup script. If the environment doesn't have a startup script yet, set its S3 path first. Save the changes. The environment update takes 20 to 30 minutes.

1. Optionally, set up Log Collection for correlating task logs to DAG run executions in Jobs Monitoring:
   1. Configure Amazon MWAA to [send logs to CloudWatch][9].
   2. [Send the logs to Datadog][10].

[1]: https://github.com/apache/airflow/releases/tag/2.7.0
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/using-startup-script.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[5]: https://docs.datadoghq.com/account_management/api-app-keys/#api-keys
[6]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[7]: https://app.datadoghq.com/data-jobs/
[8]: https://openlineage.io/docs/integrations/airflow/
[9]: https://docs.aws.amazon.com/mwaa/latest/userguide/monitoring-airflow.html#monitoring-airflow-enable
[10]: /integrations/amazon_web_services/?tab=roledelegation#log-collection
[11]: /data_observability/jobs_monitoring/airflow_mwaa_upgrade/

### Validation

After the environment update completes, trigger a DAG run. In Datadog, view the [Data Observability: Jobs Monitoring][7] page to see a list of your Airflow job runs. Runs are tagged `env:<NAMESPACE>`, which is your MWAA environment name unless your startup script sets `AIRFLOW__OPENLINEAGE__NAMESPACE` to another value.

### Troubleshooting

Ensure your Execution role configured for your Amazon MWAA Environment has the right permissions to the `requirements.txt` and [Amazon MWAA start script][3]. This is required if you are managing your own Execution role and it's the first time you are adding those supporting files. See official guide [Amazon MWAA execution role][6] for details if needed.

If DAGs run but no job runs appear in Datadog:

* **Check that `requirements.txt` installed.** MWAA reports an environment update as successful even when pip fails to install `requirements.txt`. In that case, MWAA installs none of the packages in the file, including your own packages. In CloudWatch, open the `requirements_install_*` log stream in your environment's worker (or scheduler) log group, and search for `ERROR` lines, such as a pip `ResolutionImpossible` error. The usual cause is a pin that conflicts with the constraints in use. These are your constraints file or, depending on the Airflow version, constraints that MWAA applies when you don't specify any. To avoid common conflicts on Airflow 2.7.2, 2.8.1, and 2.9.2, see the [MWAA upgrade guide][11].
* **Check the intake URL and API key.** If `OPENLINEAGE_URL` points to the wrong Datadog site or the API key is invalid, the intake rejects events with a `401` error. The OpenLineage listener doesn't log this at the default log level, and DAG runs still succeed. Verify that `OPENLINEAGE_URL` is `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}} and that the API key belongs to the Datadog organization on that site.
* **Check for an `AIRFLOW__OPENLINEAGE__TRANSPORT` variable.** If your startup script sets it, or your environment's Airflow configuration options set `openlineage.transport`, it takes precedence over `OPENLINEAGE_URL` and `OPENLINEAGE_API_KEY`.

Set `OPENLINEAGE_CLIENT_LOGGING` to `DEBUG` in the [Amazon MWAA start script][3] for OpenLineage client and its child modules. This can be useful in troubleshooting during the configuration of `openlineage` provider.

To run an automated check of your OpenLineage setup, see [Troubleshoot Airflow Setup with the OpenLineage Validation DAG][12].

[12]: /data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}

{{% tab "Astronomer" %}}

<div class="alert alert-danger">
For Astronomer customers using Astro, <a href=https://www.astronomer.io/docs/learn/airflow-openlineage#lineage-on-astro>Astro offers lineage features that rely on the Airflow OpenLineage provider</a>. Data Observability: Jobs Monitoring depends on the same OpenLineage provider and uses the <a href=https://openlineage.io/docs/client/python#composite>Composite</a> transport to add additional transport.
</div>

### Requirements

* [Astro Runtime 12.1.0+][1]
* [`apache-airflow-providers-openlineage` 1.11.0+][2]
* [`openlineage-python` 1.23.0+][8]

### Setup

1. Verify that your Astro Runtime includes `apache-airflow-providers-openlineage` 1.11.0 or later and `openlineage-python` 1.23.0 or later. If you manage Airflow dependencies in your deployment image, pin compatible versions in your Dockerfile before configuring transport.

2. To set up the OpenLineage provider, define the following environment variables.

    ```shell
    OPENLINEAGE__TRANSPORT__TYPE=composite
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__TYPE=http
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__URL=<DD_DATA_OBSERVABILITY_INTAKE>
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__AUTH__TYPE=api_key
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__AUTH__API_KEY=<DD_API_KEY>
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__COMPRESSION=gzip
    ```

    * Replace `<DD_DATA_OBSERVABILITY_INTAKE>` with `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}.
    * Replace `<DD_API_KEY>` with your valid [Datadog API key][7].

    **Optional:**
    * Set `AIRFLOW__OPENLINEAGE__NAMESPACE` with a unique name for the `env` tag on all DAGs in the Airflow deployment. This allows Datadog to logically separate this deployment's jobs from those of other Airflow deployments.
    * Set `OPENLINEAGE_CLIENT_LOGGING` to `DEBUG` for the OpenLineage client and its child modules to log at a `DEBUG` logging level. This can be useful for troubleshooting during the configuration of an OpenLineage provider.

    You can configure these variables in your Astronomer deployment using either of the following methods:

    - [From the Astro UI][5]: Navigate to your deployment settings and add the environment variables directly.
    - [In the Dockerfile][11]: Define the environment variables in your `Dockerfile` to ensure they are included during the build process.

    See the [Astronomer official guide][10] for managing environment variables for a deployment. See Apache Airflow's [OpenLineage Configuration Reference][6] for other supported configurations of the OpenLineage provider.

3. Trigger an update to your deployment and wait for it to finish.

[1]: https://www.astronomer.io/docs/astro/runtime-release-notes#astro-runtime-1210
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://www.astronomer.io/docs/astro/runtime-provider-reference
[4]: https://www.astronomer.io/docs/astro/cli/develop-project
[5]: https://www.astronomer.io/docs/astro/manage-env-vars#using-the-astro-ui
[6]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[7]: https://docs.datadoghq.com/account_management/api-app-keys/#api-keys
[8]: https://github.com/OpenLineage/OpenLineage/releases/tag/1.23.0
[9]: https://www.astronomer.io/docs/astro/runtime-provider-reference#astro-runtime-1210
[10]: https://www.astronomer.io/docs/astro/environment-variables/#management-options
[11]: https://www.astronomer.io/docs/astro/manage-env-vars#using-your-dockerfile

### Validation

In Datadog, view the [Data Observability: Jobs Monitoring][2] page to see a list of your Airflow job runs after the setup.


### Troubleshooting
Check that the OpenLineage environment variables are correctly set on the Astronomer deployment.

**Note**: Using the `.env` file to add the environment variables does not work because the variables are only applied to the local Airflow environment.

To run an automated check of your OpenLineage setup, see [Troubleshoot Airflow Setup with the OpenLineage Validation DAG][12].

[12]: /data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}
{{% tab "Google Cloud Composer" %}}
<div class="alert alert-danger">
Data Observability: Jobs Monitoring for Airflow is not yet compatible with <a href=https://cloud.google.com/composer/docs/composer-2/lineage-integration>Dataplex</a> data lineage. Setting up OpenLineage for Data Observability: Jobs Monitoring overrides your existing Dataplex transport configuration.
</div>

### Requirements

* [Cloud Composer 2][1] or later
* [apache-airflow-providers-openlineage][2]

### Setup

To get started, follow the instructions below.

1. Check the Airflow version and OpenLineage provider version for your Cloud Composer environment. If you need to change the provider version, review Google Cloud Composer package management guidance and the [OpenLineage provider version reference](#openlineage-provider-version-reference) before changing environment packages.

2. In the {{< ui >}}Advanced Configuration{{< /ui >}} tab, under {{< ui >}}Airflow configuration override{{< /ui >}}, click {{< ui >}}Add Airflow configuration override{{< /ui >}} and configure these settings:

   - In Section 1, enter `openlineage`.
   - In Key 1, enter `disabled`.
   - In Value 1, enter `False` to make sure OpenLineage is activated.

   - In Section 2, enter `openlineage`.
   - In Key 2, enter `transport`.
   - In Value 2, enter the following:

     ```text
     {
      "type": "http",
      "url": "<DD_DATA_OBSERVABILITY_INTAKE>",
      "auth": {
         "type": "api_key",
         "api_key": "<DD_API_KEY>"
      }
     }
     ```

   * Replace `<DD_DATA_OBSERVABILITY_INTAKE>` fully with `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}.
   * Replace `<DD_API_KEY>` fully with your valid [Datadog API key][5].

**Optional:** Configure the OpenLineage namespace to set the `env` tag value in Datadog:
   - In Section 3, enter `openlineage`.
   - In Key 3, enter `namespace`.
   - In Value 3, enter your Composer environment value (for example, prod, dev, staging, or test).
   
**Note:** If [Dataplex][6] is enabled, the namespace is already set by default to the Composer environment name. Manually setting the OpenLineage namespace here optionally allows you to override this default value.

Check official [Airflow][4] and [Composer][3] documentation pages for other supported configurations of the `openlineage` provider in Google Cloud Composer.

[1]: https://cloud.google.com/composer/docs/composer-versioning-overview
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://cloud.google.com/composer/docs/airflow-configurations
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[5]: https://docs.datadoghq.com/account_management/api-app-keys/#api-keys
[6]: https://cloud.google.com/composer/docs/composer-2/lineage-integration
[7]: https://app.datadoghq.com/data-jobs/

### Validation

In Datadog, view the [Data Observability: Jobs Monitoring][7] page to see a list of your Airflow job runs after the setup.

### Troubleshooting

Set `OPENLINEAGE_CLIENT_LOGGING` to `DEBUG` in the {{< ui >}}Environment variables{{< /ui >}} tab of the Composer page for OpenLineage client and its child modules. This can be useful in troubleshooting as you configure the `openlineage` provider.

To run an automated check of your OpenLineage setup, see [Troubleshoot Airflow Setup with the OpenLineage Validation DAG][8].

[8]: /data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}
{{< /tabs >}}

## Known issues

In Airflow 2.x, manually marking a DAG run or task as failed does not update its status in Data Observability: Jobs Monitoring. For affected runs, span durations and duration metrics may be inaccurate.

## OpenLineage provider version reference

Data Observability: Jobs Monitoring uses the Apache Airflow OpenLineage provider to emit Airflow DAG and task events. For the best experience, Datadog recommends using the newest OpenLineage provider version that is compatible with your Airflow version.

**Airflow 2.11 or later, including Airflow 3**
: **Recommended provider version**: `2.20.3`
: **Required dependency minimums**:
: - `apache-airflow-providers-common-sql>=1.32.0`
: - `apache-airflow-providers-common-compat>=1.15.0`
: - `openlineage-integration-common>=1.47.0`
: - `openlineage-python>=1.47.0`
: - `openlineage-integration-common>=1.52.0`
: - `openlineage-python>=1.52.0`
: **Notes**: This is the newest provider release. Provider `2.20.3` requires Python 3.11 or later. Provider `2.9.0` and later requires Airflow 2.11 or later.

**Airflow 2.10.x**
: **Recommended provider version**: `2.8.0`
: **Required dependency minimums**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.8.0`
: - `openlineage-integration-common>=1.38.0`
: - `openlineage-python>=1.38.0`
: **Notes**: This is the newest provider release compatible with Airflow 2.10. Provider `2.9.0` and later requires Airflow 2.11 or later.

**Airflow 2.9.x**
: **Recommended provider version**: `2.2.0`
: **Required dependency minimums**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.4.0`
: - `openlineage-integration-common>=1.31.0`
: - `openlineage-python>=1.31.0`
: **Notes**: This is the newest provider release compatible with Airflow 2.9. Provider `2.3.0` and later requires Airflow 2.10 or later.

**Airflow 2.8.x**
: **Recommended provider version**: `1.14.0`
: **Required dependency minimums**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.2.1`
: - `openlineage-integration-common>=1.24.2`
: - `openlineage-python>=1.24.2`
: **Notes**: This is the newest provider release compatible with Airflow 2.8. Provider `2.0.0` and later requires Airflow 2.9 or later.

**Airflow 2.7.x**
: **Recommended provider version**: `1.10.0`
: **Required dependency minimums**:
: - `apache-airflow-providers-common-sql>=1.6.0`
: - `openlineage-integration-common>=1.16.0`
: - `openlineage-python>=1.16.0`
: **Notes**: This is the newest provider release compatible with Airflow 2.7. Provider `1.11.0` and later requires Airflow 2.8 or later. For Airflow 2.7 and 2.8, add the extra configuration variables shown in the setup steps. If you use Amazon MWAA 2.7.2, see the MWAA upgrade guide for Datadog-patched wheels.

Review the [OpenLineage provider changelog](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html) before upgrading, because provider releases can change the minimum supported Airflow version or add required dependency constraints.

## Advanced Configuration

### Link your dbt jobs with Airflow tasks

<div class="alert alert-info">The <code>lineage_root_*</code> macros used below require <code>apache-airflow-providers-openlineage</code> 2.3.0 or later. On older provider versions (for example, Airflow 2.9.2 with provider 2.2.0), see <a href="#backport-openlineage-lineage-macros-for-older-provider-versions">Backport OpenLineage lineage macros for older provider versions</a>.</div>

You can monitor your dbt jobs that are running in Airflow by connecting the dbt telemetry with respective Airflow tasks, using [OpenLineage dbt integration][6].

To see the link between Airflow tasks and dbt jobs, follow those steps:

1. Install `openlineage-dbt`. Reference [Using dbt with Amazon MWAA][7] to setup dbt in the virtual environment.

```shell
pip3 install openlineage-dbt>=1.39.0
```

2. Change the dbt invocation to `dbt-ol` (OpenLineage wrapper for dbt).

Also, add the --consume-structured-logs flag to view dbt jobs while the command is still running.

```bash
dbt-ol run --consume-structured-logs --project-dir=$TEMP_DIR --profiles-dir=$PROFILES_DIR
```

3. In your DAG file, set the OpenLineage parent and root-parent environment variables on the Airflow task that runs the dbt process so dbt jobs link to both the immediate parent task and the outermost DAG run in Datadog:

```python
dbt_run = BashOperator(
    task_id="dbt_run",
    dag=dag,
    bash_command=f"dbt-ol run --consume-structured-logs --project-dir=$TEMP_DIR --profiles-dir=$PROFILES_DIR",
    append_env=True,
    env={
        "OPENLINEAGE_PARENT_JOB_NAMESPACE": "{{ lineage_job_namespace() }}",
        "OPENLINEAGE_PARENT_JOB_NAME": "{{ lineage_job_name(task_instance) }}",
        "OPENLINEAGE_PARENT_RUN_ID": "{{ lineage_run_id(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_JOB_NAMESPACE": "{{ lineage_root_job_namespace(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_JOB_NAME": "{{ lineage_root_job_name(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_RUN_ID": "{{ lineage_root_run_id(task_instance) }}",
    },
)
```

### Link your Spark jobs with Airflow tasks

<div class="alert alert-info">The <code>lineage_root_*</code> macros require <code>apache-airflow-providers-openlineage</code> 2.3.0 or later. On older provider versions (for example, Airflow 2.9.2 with provider 2.2.0), see <a href="#backport-openlineage-lineage-macros-for-older-provider-versions">Backport OpenLineage lineage macros for older provider versions</a>.</div>

OpenLineage integration can automatically inject Airflow's parent job information (namespace, job name, run id) into Spark application properties. This creates a parent-child relationship between Airflow tasks and Spark jobs, enabling you to troubleshoot both systems in one place.

**Note**: This feature requires `apache-airflow-providers-openlineage` version 2.1.0 or later (supported from Airflow 2.9+).

1. **Verify operator compatibility**: Check the [Apache Airflow OpenLineage documentation][8] to confirm your Spark operators are supported. This feature only works with specific operators like SparkSubmitOperator and LivyOperator.

2. Make sure your Spark jobs are actively monitored through [Data Observability: Jobs Monitoring][2].

3. Enable automatic parent job information injection by setting the following configuration:

```shell
AIRFLOW__OPENLINEAGE__SPARK_INJECT_PARENT_JOB_INFO=true
```

This automatically injects parent job properties for all supported Spark Operators. To disable for specific operators, set `openlineage_inject_parent_job_info=False` on the operator.

#### Manually inject parent job information for unsupported operators

For operators that do not support automatic injection (for example, a `BashOperator` running the AWS CLI to start an Amazon EMR Serverless job), use the [OpenLineage Airflow lineage macros][4] to pass parent and root-parent identifiers as Spark configuration properties:

```python
from datetime import datetime

from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG(
    dag_id="emr_serverless_with_openlineage_parent",
    start_date=datetime(2026, 1, 1),
    schedule_interval=None,
    catchup=False,
) as dag:

    submit = BashOperator(
        task_id="start_emr_serverless_job",
        bash_command=r"""
set -euo pipefail

aws emr-serverless start-job-run \
  --application-id <APPLICATION_ID> \
  --execution-role-arn <EXECUTION_ROLE_ARN> \
  --name <JOB_NAME> \
  --region <AWS_REGION> \
  --mode STREAMING \
  --job-driver '{"sparkSubmit": {
    "entryPoint": "<JAR_URL>",
    "entryPointArguments": ["--config-key", "<CONFIG_KEY>", "--stage", "<STAGE>"],
    "sparkSubmitParameters": "\
--conf spark.app.name=<APP_NAME> \
--conf spark.openlineage.parentJobNamespace={{ lineage_job_namespace() }} \
--conf spark.openlineage.parentJobName={{ lineage_job_name(task_instance) }} \
--conf spark.openlineage.parentRunId={{ lineage_run_id(task_instance) }} \
--conf spark.openlineage.rootParentJobNamespace={{ lineage_root_job_namespace(task_instance) }} \
--conf spark.openlineage.rootParentJobName={{ lineage_root_job_name(task_instance) }} \
--conf spark.openlineage.rootParentRunId={{ lineage_root_run_id(task_instance) }}\
"
  }}'
""",
    )
```

### Link your Databricks jobs with Airflow tasks

The Databricks provider can inject Airflow's parent job information into Databricks job runs, linking each Databricks job run to the Airflow task that triggered it. This works with both `DatabricksSubmitRunOperator` and `DatabricksRunNowOperator`.

**Requirements**:
- `apache-airflow-providers-databricks` 7.20.0 or later. Versions 7.17.0 to 7.19.x support only `DatabricksSubmitRunOperator` runs that create a `new_cluster`.
- Your Databricks jobs are monitored through [Data Observability: Jobs Monitoring][2].

To enable injection, set the following in your Airflow configuration:

```ini
[openlineage]
spark_inject_parent_job_info = True
```

Or set the equivalent environment variable:

```shell
AIRFLOW__OPENLINEAGE__SPARK_INJECT_PARENT_JOB_INFO=true
```

To enable injection for a single task, or to opt a task out, set `openlineage_inject_parent_job_info` on the operator:

```python
DatabricksRunNowOperator(
    task_id="run_databricks_job",
    job_id=<JOB_ID>,
    job_parameters={"env": "prod"},
    openlineage_inject_parent_job_info=True,
)
```

The parent job information is passed to Databricks as follows:
- `DatabricksSubmitRunOperator`: as `spark.openlineage.parent*` and `spark.openlineage.rootParent*` properties in the `spark_conf` of each `new_cluster`, and as an `OPENLINEAGE_CONTEXT` parameter on notebook, Python wheel, SQL, and Run Job tasks. Spark JAR, Spark Python, and Spark Submit tasks are linked only when they run on a `new_cluster`.
- `DatabricksRunNowOperator`: as the `OPENLINEAGE_CONTEXT` job parameter. The job does not need to declare this parameter.

<div class="alert alert-info">If you manually set any <code>spark.openlineage.parent*</code> property in a cluster's <code>spark_conf</code>, the Spark properties are not injected for that cluster. <code>DatabricksRunNowOperator</code> skips injection when it uses legacy parameter fields such as <code>notebook_params</code> or <code>jar_params</code>; pass parameters through <code>job_parameters</code> instead.</div>

### Backport OpenLineage lineage macros for older provider versions

The `lineage_root_job_namespace`, `lineage_root_job_name`, and `lineage_root_run_id` macros that emit the outermost DAG identifiers for root-parent linking were added in `apache-airflow-providers-openlineage` 2.3.0. If you cannot upgrade the provider (for example, Amazon MWAA on Airflow 2.9.2 pins provider 2.2.0), define the missing macros as `user_defined_macros` on the DAG:

```python
from __future__ import annotations

from datetime import datetime

from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.providers.openlineage import conf as ol_conf
from airflow.providers.openlineage.plugins.adapter import OpenLineageAdapter


def _logical_date(ti):
    return getattr(ti, "logical_date", None) or ti.execution_date


def _clear_number(ti) -> int:
    return ti.get_dagrun().clear_number


def _root_from_conf(ti, key):
    ol = (ti.get_dagrun().conf or {}).get("openlineage") or {}
    return ol.get(key) or None


def lineage_job_namespace():
    return ol_conf.namespace()


def lineage_job_name(ti):
    return f"{ti.dag_id}.{ti.task_id}"


def lineage_run_id(ti):
    return OpenLineageAdapter.build_task_instance_run_id(
        dag_id=ti.dag_id,
        task_id=ti.task_id,
        try_number=ti.try_number,
        logical_date=_logical_date(ti),
        map_index=ti.map_index,
    )


def lineage_root_job_namespace(ti):
    return _root_from_conf(ti, "rootParentJobNamespace") or ol_conf.namespace()


def lineage_root_job_name(ti):
    return _root_from_conf(ti, "rootParentJobName") or ti.dag_id


def lineage_root_run_id(ti):
    forwarded = _root_from_conf(ti, "rootParentRunId")
    if forwarded:
        return forwarded
    return OpenLineageAdapter.build_dag_run_id(
        dag_id=ti.dag_id,
        logical_date=_logical_date(ti),
        clear_number=_clear_number(ti),
    )


OL_MACROS = {
    "lineage_job_namespace": lineage_job_namespace,
    "lineage_job_name": lineage_job_name,
    "lineage_run_id": lineage_run_id,
    "lineage_root_job_namespace": lineage_root_job_namespace,
    "lineage_root_job_name": lineage_root_job_name,
    "lineage_root_run_id": lineage_root_run_id,
}


with DAG(
    dag_id="<YOUR_DAG_ID>",
    start_date=datetime(2026, 1, 1),
    schedule_interval=None,
    catchup=False,
    user_defined_macros=OL_MACROS,
) as dag:
    submit = BashOperator(
        task_id="<YOUR_TASK_ID>",
        bash_command="...",
    )
```

With `user_defined_macros` set on the DAG, the `{{ lineage_*() }}` and `{{ lineage_root_*() }}` calls in your task templates resolve to values that match the built-in macros shipped with provider 2.3.0+, so downstream Spark or dbt jobs can link to the Airflow root parent in Datadog.

### Exclude specific DAGs from Jobs Monitoring

The method depends on your `apache-airflow-providers-openlineage` version.

{{< tabs >}}
{{% tab "Provider 2.19.0 or later" %}}
<div class="alert alert-info">The <code>emission_policy</code> configuration requires <code>apache-airflow-providers-openlineage</code> 2.19.0 or later, which requires Airflow 2.11 or later.</div>

To stop specific DAGs from sending OpenLineage events to Datadog, add an `emission_policy` rule for each DAG to the `[openlineage]` section of your Airflow configuration:

```ini
[openlineage]
emission_policy = [{"scope": {"dag_id": "<YOUR_DAG_ID>"}, "controls": {"emit": false}}]
```

Replace `<YOUR_DAG_ID>` with the ID of the DAG you want to exclude.

To exclude multiple DAGs that share a naming pattern, set `match_mode` to `regex`:

```ini
[openlineage]
emission_policy = [{"scope": {"dag_id": "^staging_.*"}, "match_mode": "regex", "controls": {"emit": false}}]
```

Set `emission_policy` the same way you set the other OpenLineage provider options for your platform, such as an Airflow configuration override or the `AIRFLOW__OPENLINEAGE__EMISSION_POLICY` environment variable. Restart your Airflow schedulers and workers to apply the change.

For additional scopes and controls, see the [OpenLineage emission policy documentation](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/emission_policy.html).
{{% /tab %}}

{{% tab "Earlier provider versions" %}}
<div class="alert alert-info">Use this method if your <code>apache-airflow-providers-openlineage</code> version is earlier than 2.19.0, which does not support <code>emission_policy</code>. This method requires <code>openlineage-python</code> 1.23.0 or later.</div>

Set the `OPENLINEAGE__FILTERS` environment variable on both your Airflow schedulers and workers to **exclude all matching DAG names**:

```
OPENLINEAGE__FILTERS=[{"type":"regex","regex":"^<YOUR_DAG_ID>(\\.|$)"}]
```

OpenLineage job names are `<dag_id>` for DAG run events and `<dag_id>.<task_id>` for task run events, so this pattern excludes the DAG and all of its tasks. To exclude multiple DAGs, use an alternation such as `^(dag_one|dag_two)(\\.|$)`.

`OPENLINEAGE__FILTERS` is an OpenLineage client option, not an Airflow provider option. Setting `AIRFLOW__OPENLINEAGE__FILTERS` has no effect.

Restart your Airflow schedulers and workers to apply the change. For more filter options, see the [OpenLineage client configuration documentation](https://openlineage.io/docs/client/python/configuration/).
{{% /tab %}}
{{< /tabs >}}


## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /data_jobs
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://airflow.apache.org/docs/apache-airflow/stable/configurations-ref.html#lazy-load-plugins
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/macros.html#lineage-job-run-macros
[5]: https://airflow.apache.org/docs/apache-airflow-providers-apache-spark/stable/_api/airflow/providers/apache/spark/operators/spark_submit/index.html#airflow.providers.apache.spark.operators.spark_submit.SparkSubmitOperator
[6]: https://openlineage.io/docs/integrations/dbt/
[7]: https://docs.aws.amazon.com/mwaa/latest/userguide/samples-dbt.html
[8]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/spark.html#automatic-injection
