---
title: Troubleshooting
description: Learn how to view Worker stats and logs, and use the tap and top commands to inspect events and diagnose Observability Pipelines setup issues.
disable_toc: false
---

## Overview

If you experience unexpected behavior with Datadog Observability Pipelines (OP), there are a few common issues you can investigate, and this guide may help resolve issues quickly. If you continue to have trouble, reach out to [Datadog support][1] for further assistance.

## View Observability Pipelines Worker stats and logs

To view information about the Observability Pipelines Workers running for an active pipeline:

1. Navigate to [Observability Pipelines][2].
1. Select your pipeline.
1. Click the {{< ui >}}Workers{{< /ui >}} tab to see the Workers' memory and CPU utilization, traffic stats, and any errors.
1. To view the Workers' statuses and versions, click the {{< ui >}}Latest Deployment & Setup{{< /ui >}} tab.
1. To see the Workers' logs, click the cog at the top right side of the page, then select {{< ui >}}View OPW Logs{{< /ui >}}. See [Logs Search Syntax][3] for details on how to filter your logs. To see logs for a specific Worker, add `@op_worker.id:<worker_id>` to the search query.<br>**Note**: If you are not seeing Observability Pipelines Worker logs, make sure you are [indexing Worker logs][10] to Log Management.

## Use metrics to identify pipeline issues

Use [pipeline metrics][30] to detect an issue and find the component causing it. The out-of-the-box [Observability Pipelines Overview][29] dashboard displays most of the metrics in this section. You can filter the dashboard by pipeline ID, host, Worker ID, and component.

To get alerted when these issues occur, [enable the out-of-the-box monitors][35] for your pipeline. For recommended monitors and thresholds based on your pipeline's capacity, see [Observability Pipelines: A guide to sizing, scaling, and performance][33].

### The pipeline is dropping data

`pipelines.component_discarded_events_total`
: Filter by `intentional:false` to see events dropped unintentionally. Any non-zero value means data loss. Group by `component_id` to find the component dropping events. Events dropped with `intentional:true`, such as by the Filter, Sample, or Quota processors, are expected.

`pipelines.buffer_discarded_events_total`
: Events dropped by a destination buffer. With `intentional:true`, the buffer is full and [configured to drop new events][34].

### The pipeline is backed up

Backpressure starts at a slow destination or processor and propagates upstream to the source. When it reaches the source, the source stops accepting new data.

`pipelines.buffer_size_events` and `pipelines.buffer_max_size_events`, or `pipelines.buffer_size_bytes` and `pipelines.buffer_max_size_bytes`
: A destination buffer that stays close to its maximum capacity means the destination can't keep up. Use the byte metrics if the buffer size is configured in bytes. To find out why, check the destination's [HTTP client errors](#http-client-errors). To absorb traffic spikes, [use a disk buffer][26] or increase the buffer size.

`pipelines.component_received_events_total` and `pipelines.component_sent_events_total`
: For a destination, a sent rate lower than the received rate means events are accumulating in the destination's buffer. Backpressure usually starts at a destination, so this gap is the earliest sign that the pipeline is backing up. For a source, a sent rate lower than the received rate means backpressure has reached the source and the components downstream of it are blocked.

`pipelines.utilization`
: A value close to `1` means the component is never idle and is likely the bottleneck. For a destination, check its buffer and [HTTP client errors](#http-client-errors). For a processor, check Worker CPU usage and [scale your Workers][27] if needed. If the bottleneck is a Sensitive Data Scanner processor, see [Best practices to optimize performance][28].

`pipelines.source_send_latency_seconds`
: A rising value means the source waits longer for the next component to accept events. To find the component causing the delay, check `pipelines.utilization` and the destination buffer metrics for the components downstream of the source.

`pipelines.component_timed_out_events_total` and `pipelines.component_timed_out_requests_total`
: Backpressure has reached the source. The source couldn't send events to the next component before the timeout, and returned an error to the client. Available for HTTP-based sources with a configured timeout, such as the Datadog Agent.

#### HTTP client errors

A destination that receives error responses retries some of the failed requests. A steady rate of errors fills the destination buffer and causes backpressure, even if most requests succeed. Group `pipelines.http_client_responses_total` by `status` to see the responses the destination receives:

- `401` or `403`: An authentication or API key issue.
- `429`: The destination service is rate limiting the Worker.
- `5xx`: An issue with the destination service.

For network issues, such as connection resets or timeouts, group `pipelines.http_client_errors_total` by `error_kind`. Then check the [Worker logs](#view-observability-pipelines-worker-stats-and-logs) for warnings and errors from the destination.

### Workers are restarting or running out of resources

`pipelines.stopped_total`
: Group by `reason` to see if Workers stopped because of an error. When a Worker restarts, it loses the events in its memory buffers. To keep buffered events across restarts, [use a disk buffer][26]. Available in Worker version 2.26.1 and later.

`pipelines.cpu_usage_seconds_total` and `pipelines.cpu_max_cores`
: A per-second CPU usage rate close to the number of allocated cores means the Workers need more CPU. See [Best practices for scaling Observability Pipelines][27].

`pipelines.resident_memory_used_bytes` and `pipelines.memory_max_bytes`
: Memory usage close to the limit can cause the Worker to be stopped by the operating system or container runtime.

## Inspect events sent through your pipeline to identify setup issues

If you can access your Observability Pipelines Workers locally, use the `tap` command to see the raw data sent through your pipeline's source and processors.

### Enable the Observability Pipelines Worker API

 The Observability Pipelines Worker API allows you to interact with the Worker's processes with the `tap` and `top` command. If you are using the Helm charts provided when you [set up a pipeline][4], then the API has already been enabled. Otherwise, make sure the environment variable `DD_OP_API_ENABLED` is set to `true` in `/etc/observability-pipelines-worker/bootstrap.yaml`. See [Bootstrap options][5] for more information. This sets up the API to listen on `localhost` and port `8686`, which is what the CLI for `tap` is expecting.

 **Note**: See [Enable liveness and readiness probe][15] for instructions on how to expose the `/health` endpoint. After the endpoint is exposed, configure load balancers to use the `/health` API endpoint to check that the Worker is up and running.

### Find the component ID

You need the source's, processor's, or destination's component ID to [`tap`](#use-tap-to-see-your-data) into it or to view [component metrics][30] with the `component_id` tag.

{{< tabs >}}
{{% tab "Command line" %}}

Use the `top` command to find the component ID:

```
observability-pipelines-worker top
```

See [Worker CLI Commands][1] for a list of commands and options.

[1]: /observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/

{{% /tab %}}
{{% tab "UI" %}}

To copy the component ID in the UI:

1. Navigate to [Observability Pipelines][1].
1. Select your pipeline.
1. Open the component's side panel:
    - For a source or destination, click the component.
    - For a processor, hover over the component and click the graph icon.
1. Click the copy icon next to the component's name at the top of the side panel.

[1]: https://app.datadoghq.com/observability-pipelines

{{% /tab %}}
{{< /tabs >}}

### Use `tap` to see your data

If you are on the same host as the Worker, run the following command to `tap` the output of the component:

```
observability-pipelines-worker tap <component_ID>
```

If you are using a containerized environment, use the `docker exec` or `kubectl exec` command to get a shell into the container to run the above `tap` command.

See [Worker Commands][13] for a list of commands and options.

## Enable debug logs

To see debug logs, restart the Worker with the `VECTOR_LOG` environment variable set to `debug`. For example, if you are running the Worker in Docker, add `-e VECTOR_LOG=debug` to the `docker run` command:

```
docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
   -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
   -e VECTOR_LOG=debug \
   datadog/observability-pipelines-worker run
```

## Identify Workers in a Kubernetes environment using Pod and cluster names

{{% observability_pipelines/install_worker/pod_cluster_name_worker %}}

## Worker logs issues

### No Worker logs in Log Explorer

If you do not see Worker logs in [Log Explorer][12], make sure they are not getting excluded in your log pipelines. Worker logs must be indexed in Log Management for optimal functionality. The logs provide deployment information, such as Worker status, version, and any errors, that is shown in the Observability Pipelines UI. The logs are also helpful for troubleshooting Worker or pipelines issues. If Worker logs are not indexed in Log Management, the Latest Deploy and Setup tab displays a perpetual loading state instead of the current Worker status. All Worker logs have the tag `source:op_worker`.

### Duplicate Observability Pipelines logs

If you see duplicate Observability Pipelines logs in [Log Explorer][7] and your Agent is running in a Docker container, you must exclude Observability Pipelines logs using the `DD_CONTAINER_EXCLUDE_LOGS` environment variable. For Helm, use `datadog.containerExcludeLogs`. This prevents duplicate logs, as the Worker also sends its own logs directly to Datadog. See [Docker Log Collection][8] or [Setting environment variables for Helm][9] for more information.

## Worker issues and errors

### Getting an error when installing a new version of the Worker

If you try to install a new version of the Worker in an instance that is running an older version of the Worker, you get an error. You need to [uninstall][11] the older version before you can install the new version of the Worker.

### Worker is not starting

If the Worker is not starting, Worker logs are not sent to Datadog and are not visible in Log Explorer for troubleshooting. To view the logs locally, use the following command:

- For a VM-based environment:
    ```
    sudo journalctl -u observability-pipelines-worker.service -b
    ```

- For Kubernetes:
    ```
    kubectl logs <pod-name>
    ```
    An example of `<pod-name>` is `opw-observability-pipelines-worker-0`.

### Multi-attach error when using persistence on Kubernetes

If you enabled [disk buffering][24] for destinations and see a Worker pod stuck in `Pending` with a volume multi-attach error after Kubernetes reschedules it to a new node, this is expected. The error occurs because the persistent volume from the previous node hasn't finished detaching. The pod recovers on its own.

Datadog recommends keeping the Worker StatefulSet's default `podManagementPolicy: Parallel` setting even when you see this error. Switching to `OrderedReady` reduces how often the error appears but it blocks the StatefulSet from scaling up while terminating replicas finish their graceful shutdown. This slows your pipeline's response to a burst of events.

### Certificate verify failed

If you see an error with `certificate verify failed` and `self-signed certificate in certificate chain`, see [TLS certificates][16]. Observability Pipelines does not accept self-signed certificates because they are not secure.

### Remote Configuration loading errors

The Worker uses [Remote Configuration][17] to load the pipelines you deploy in the Observability Pipelines UI. If the Worker can't reach Remote Configuration, it continues to run its current pipeline and keeps retrying. If the Worker receives a new pipeline that fails to load, it stops the previous pipeline. No data flows through that Worker until a pipeline loads successfully.

The Worker checks for configuration changes every 5 seconds, so a Worker that can't reach Datadog writes about 12 error logs a minute. That rate is expected for a retry loop and doesn't mean the issue is getting worse. To determine whether you need to take action, check which error the Worker is logging and how long the error persists.

**Note**: Use [pipeline metrics][30] and [monitors][31] to detect pipeline issues, and use Worker error and warning logs to investigate the cause.

#### Remote Configuration errors that require action

Take the action listed for each of the following errors:

`Fatal error, worker will now exit.`
: **Description**: The configuration reload encountered an unrecoverable error. This message usually appears in the `errors` field of a `Failed to reload remote configuration.` log.
: **Impact**: The Worker stops.
: **Action**: Investigate immediately. Check the `errors` field in the log and whether the Worker is restarting.

`Please ensure that the API key you are using is scoped for RC...` or `Please ensure your organisation is enabled for RC...`
: **Description**: The API key doesn't have the Remote Configuration scope, or Remote Configuration isn't enabled for your organization.
: **Impact**: The Worker exits and doesn't retry.
: **Action**: Make sure Remote Configuration is [enabled for your organization and your Worker API key][17], then restart the Worker. See [Security considerations][19] for information on safeguards implemented for Remote Configuration.

`Configuration is invalid.`
: **Description**: The deployed pipeline failed validation.
: **Impact**: The previous pipeline stops, and no data is sent through it. The Worker reports `status:errored`.
: **Action**: Check the `errors` field in the log for details, then fix and redeploy the pipeline in the Observability Pipelines UI. The Worker doesn't retry the invalid version, but it loads the next valid version it receives. If the issue persists, contact [Datadog support][1].

`Failed to reload remote configuration.`
: **Description**: The new pipeline was built but failed to start. For example, a port is already in use or a destination setting is invalid.
: **Impact**: The previous pipeline stops, and no data flows through that Worker. The Worker reports `status:errored`.
: **Action**: Check the `errors` field in the log for details. The Worker retries the same pipeline every 5 seconds. A temporary issue, such as a port that's briefly in use, resolves on its own. Otherwise, fix and redeploy the pipeline. If the issue persists, contact [Datadog support][1].

`RC client wasn't initialized, will retry.`
: **Description**: The Worker can't reach Remote Configuration at startup. The Worker retries every 30 seconds.
: **Impact**: No pipeline runs on that Worker.
: **Action**: If the error persists for more than 5 minutes, check your network, proxy, DNS, and `DD_SITE` settings. See [Add domains to firewall allowlist][21] for more information.

`Received config is not valid JSON.`, `Received config version is invalid.`, or `Unexpected config type`
: **Description**: The Worker received a malformed payload from Remote Configuration.
: **Impact**: The configuration change isn't applied.
: **Action**: Contact [Datadog support][1].

#### Transient Remote Configuration errors

Investigate the following errors only if they persist:

`Failed to update remote configuration.` or `Failed to fetch remote configuration target.`
: **Description**: A single request to Remote Configuration failed because of a network issue, timeout, or server error.
: **Impact**: None. The current pipeline continues to run.
: **When to investigate**: When the error persists for more than 15 minutes or occurs on all Workers at the same time. In that case, the Workers don't receive pipeline changes you make in the UI. Check that your firewall and proxy settings allow outbound traffic from the Workers to your [Datadog site][32]. See [Add domains to firewall allowlist][21] for the list of domains to allow.

### The Worker is not receiving logs from the source

If you have configured your source to send logs to the Worker, make sure the port that the Worker is listening on is the same port to which the source is sending logs.

If you are using RHEL and need to forward logs from one port (for example UDP/514) to the port the Worker is listening on (for example, UDP/1514, which is an unprivileged port), you can use [`firewalld`][14] to forward logs from port 514 to port 1514.

### Failed to connect error

If you see an error similar to one of these errors:

```
Failed to connect to 34.44.228.240 port 80 after 56 ms: Couldn't connect to server
```

```
connect to 35.82.252.23 port 80  failed: Operation timed out
```

```
Failed to connect to ab52a1d16fxxxxxxxabd90c7526a1-1xxxx.us-west-2.elb.amazonaws.com port 80 after 225027 ms: Couldn't connect to server
```

And you:

- Have a firewall between your source and your Workers, ensure traffic is allowed over your chosen port between the source and the Worker.
- Have a firewall between the Workers and your destination, make sure it allows traffic from your Workers to the destination over the defined port.

You can test your connectivity to your Observability Pipelines Worker endpoint using the `curl` command from your source location, provided that you have shell access to the source machine. For example, if you have a Datadog Agent source, the curl command looks something like this:

```
curl --location 'http://ab52a1d102c6f4a3c823axxx-xxxxx.us-west-2.elb.amazonaws.com:80/api/v2/logs' -d '{"ddsource": "my_datadog","ddtags": "env:test","hostname": "i-02a4fxxxxx","message": "hello","service": "test"}' -v
```

The curl command you use is based on the port you are using, as well as the path and expected payload from your source.

**Note**: See [Add domains to firewall allowlist][21] for the list of domains that must be added to your allowlist if you are using a firewall.

### Too many files error

If you see the error `Too many files` and the Worker processes repeatedly restart, it could be due to a low file descriptor limit on the host. To resolve this issue for Linux environments, set `LimitNOFILE` in the systemd service configuration to `65,536` to increase the file descriptor limit.

### Source send interrupted mid-flight

If you see `Source send interrupted mid-flight; pipeline may be overloaded or shutting down` error logs, an issue interrupted the send operation before the Worker sent all events in the batch downstream. The Worker drops any remaining events in that batch and increments the `component_discarded_events_total` metric. Possible causes for the interruption can include backpressure, Worker shutdown, or Worker restarts.

To investigate whether the interruption was due to a Worker restart or shutdown, try correlating the timestamp of the error with Worker lifecycle logs, such as `Vector has stopped`, `Shutting down...`, or with pod or container restart events around the same time.

To investigate whether the error is due to backpressure, see [The pipeline is backed up](#the-pipeline-is-backed-up) and [Workers are restarting or running out of resources](#workers-are-restarting-or-running-out-of-resources).

## General pipeline issues

### Missing environment variable

If you see the error `Configuration is invalid. Missing environment variable $<env_var>`, make sure you add the environment variables for your source, processors, and destinations when you install the Worker. See [Environment Variables][18] for a list of source, processor, and destination environment variables.

## Logs pipeline issues

### Logs are not getting forwarded to the destination

Run the command `netstat -anp | find "<port_number>"` to check that the port that the destination is listening on is not being used by another service.

### Seeing delayed logs at the destination

Observability Pipelines destinations batch events before sending them to the downstream integration. For example, the Amazon S3, Google Cloud Storage, and Azure Storage destinations have a batch timeout of 900 seconds. If the other batch parameters (maximum events and maximum bytes) have not been met within the 900-second timeout, the batch is flushed at 900 seconds. This means the destination component can take up to 15 minutes to send out a batch of events to the downstream integration.

These are the batch parameters for each destination:

{{% observability_pipelines/destination_batching %}}

See [Destinations event batching][6] for more information.

## Component issues

### Failed to sync quota state error

The quota processor is synchronized across all Workers in a Datadog organization. For the synchronization, there is a default rate limit of 50 Workers per organization. When there are more than 50 Workers for an organization:
- The processor continues to run, but does not sync correctly with the other Workers, which can result in logs being sent after the quota limit has been reached.
- The Worker prints `Failed to sync quota state errors`.
- [Contact support][20] if you want to increase the default number of Workers per organization.

### Generated metrics are timestamped with the processing time instead of the log timestamp

If metrics generated by the Generate Metrics processor are timestamped with the log's processing time rather than the timestamp on the log, check if the log `timestamp` is in string format. The Generate Metrics processor requires the `timestamp` field to be a parsed timestamp type. See [Convert string timestamp to timestamp format][23] for instructions.

###  Error converting timestamp field

If you are using the Databricks (Zerobus) destination and see a Worker error similar to the below, check if the timestamps on your logs are in string format:

```
Protobuf encoding failed: Error converting timestamp field: Can't convert '2012-04-23T10[41]15Z' to i64: invalid digit found in string
```

If your log timestamps are in string format and your Databricks table has a timestamp column declared as `TIMESTAMP` type, you must convert the string timestamp to timestamp format. See [Convert string timestamps to timestamp format][22] for more information.

[1]: /help/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /logs/explorer/search_syntax/
[4]: /observability_pipelines/configuration/set_up_pipelines/#set-up-a-pipeline
[5]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[6]: /observability_pipelines/destinations/#event-batching-intro
[7]: https://app.datadoghq.com/logs/
[8]: /containers/docker/log/?tab=containerinstallation#linux
[9]: /containers/guide/container-discovery-management/?tab=helm#setting-environment-variables
[10]: /observability_pipelines/configuration/install_the_worker/#index-your-worker-logs
[11]: /observability_pipelines/install_the_worker#uninstall-the-worker
[12]: https://app.datadoghq.com/logs
[13]: /observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/
[14]: https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/7/html/security_guide/sec-port_forwarding#sec-Adding_a_Port_to_Redirect
[15]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes
[16]: /observability_pipelines/sources/#tls-certificates
[17]: https://app.datadoghq.com/organization-settings/remote-config/setup
[18]: /observability_pipelines/guide/environment_variables/
[19]: /remote_configuration/#security-considerations
[20]: /help/
[21]: /observability_pipelines/configuration/install_the_worker/#add-domains-to-firewall-allowlist
[22]: /observability_pipelines/destinations/databricks#convert-string-timestamps-to-timestamp-format
[23]: /observability_pipelines/processors/generate_metrics/#convert-string-timestamp-to-timestamp-format
[24]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[26]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-types
[27]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[28]: /observability_pipelines/processors/sensitive_data_scanner/?tab=libraryrules#best-practices-to-optimize-performance
[29]: https://app.datadoghq.com/dash/integration/32326/observability-pipelines-overview
[30]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=sources#component-metrics
[31]: /observability_pipelines/monitoring_and_troubleshooting/monitoring_pipelines/
[32]: /getting_started/site/
[33]: https://www.datadoghq.com/architecture/observability-pipelines-a-guide-to-sizing-scaling-and-performance/#monitoring-your-pipeline
[34]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[35]: /observability_pipelines/monitoring_and_troubleshooting/monitoring_pipelines/#enable-out-of-the-box-monitors
