---
build:
  list: never
  render: never
---
{{% collapse-content title="Core Attributes" level="h3" id="core-attributes" %}}

These attributes are present on all security findings and describe the fundamental nature and status of the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>additional_resources</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@additional_resources</code><br>Additional resources. For example, an AWS EC2 instance can have security groups and Auto Scaling groups as additional resources.</td>
    </tr>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@base_severity</code><br>Base severity level of the finding before any adjustments. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@description</code><br>Human-readable explanation of the finding. May include Markdown formatting.</td>
    </tr>
    <tr>
      <td><code>detection_changed_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@detection_changed_at</code><br>Timestamp in milliseconds (UTC) when the finding's evaluation or detection state last changed.</td>
    </tr>
    <tr>
      <td><code>exposure_time_seconds</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@exposure_time_seconds</code><br>Indicates the time elapsed, in seconds, between when the finding was last closed and when it was first detected.</td>
    </tr>
    <tr>
      <td><code>finding_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@finding_id</code><br>Unique identifier of the finding.</td>
    </tr>
    <tr>
      <td><code>finding_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@finding_type</code><br>Category of the finding. Valid values: <code>api_security</code>, <code>attack_path</code>, <code>runtime_code_vulnerability</code>, <code>static_code_vulnerability</code>, <code>host_and_container_vulnerability</code>, <code>iac_misconfiguration</code>, <code>identity_risk</code>, <code>library_vulnerability</code>, <code>misconfiguration</code>, <code>secret</code>, <code>workload_activity</code>, <code>sensitive_data</code>, <code>code_quality</code>, <code>security_testing</code>.</td>
    </tr>
    <tr>
      <td><code>first_seen_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@first_seen_at</code><br>Timestamp in milliseconds (UTC) when the finding was first detected.</td>
    </tr>
    <tr>
      <td><code>is_in_security_inbox</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@is_in_security_inbox</code><br><code>true</code> if the finding appears in the Security Inbox; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>last_detected_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@last_detected_at</code><br>Discovery timestamp in milliseconds (UTC) when the last detection was received by the finding platform.</td>
    </tr>
    <tr>
      <td><code>last_seen_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@last_seen_at</code><br>Timestamp in milliseconds (UTC) when the finding was most recently detected.</td>
    </tr>
    <tr>
      <td><code>origin</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@origin</code><br>Detection origins that produced the finding, such as agentless scans, APM, SCA (Software Composition Analysis), or CI (Continuous Integration).</td>
    </tr>
    <tr>
      <td><code>related_services</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@related_services</code><br>Services that are inferred from Source Code Integration (for example, for SAST findings).</td>
    </tr>
    <tr>
      <td><code>resource_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@resource_id</code><br>Unique identifier of the resource affected by the finding.</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@resource_name</code><br>Human-readable name of the resource affected by the finding.</td>
    </tr>
    <tr>
      <td><code>resource_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@resource_type</code><br>Type of the resource.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity</code><br>Final severity level of the finding, after Datadog adjustments and any user-defined severity modifications. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>source_finding_raw_data</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@source_finding_raw_data</code><br>Raw data from third-party integrations that generated the finding.</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@status</code><br>Workflow status of the finding. Valid values: <code>open</code>, <code>muted</code>, <code>auto_closed</code>, <code>resolved</code>, <code>in-progress</code>.</td>
    </tr>
    <tr>
      <td><code>time_to_acknowledge</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@time_to_acknowledge</code><br>Time in seconds between when the finding was first detected and when it was acknowledged through assignment or ticket creation.</td>
    </tr>
    <tr>
      <td><code>time_to_resolution</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@time_to_resolution</code><br>Time in seconds between when the finding was first detected and when it was resolved.</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@title</code><br>Human-readable title for the finding.</td>
    </tr>
  </tbody>
</table>

### Additional Resources {#additional-resources}

Additional resources. For example, an AWS EC2 instance can have security groups and Auto Scaling groups as additional resources.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>category</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@additional_resources.category</code><br>Category of the additional resource. Valid values: <code>cloud_resource</code>, <code>k8s</code>, <code>host</code>, <code>service</code>, <code>git</code>, <code>iac_resource</code>, <code>serverless_function</code>.</td>
    </tr>
    <tr>
      <td><code>configuration</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@additional_resources.configuration</code><br>Configuration of the additional resource.</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@additional_resources.key</code><br>Canonical Cloud Resource Identifier (CCRID) of the additional resource when the resource is cloud-backed (for example, when <code>category</code> is <code>cloud_resource</code>). This field may be omitted for non-cloud categories such as <code>k8s</code>, <code>host</code>, <code>service</code>, or <code>git</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Advisory" level="h3" id="advisory" %}}

Ties a vulnerability to a set of specific software versions. Vulnerability findings with advisories indicate that a vulnerable version of the software was detected (typically through SBOMs).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>aliases</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@advisory.aliases</code><br>Additional identifiers referring to the same vulnerability, created by other entities.</td>
    </tr>
    <tr>
      <td><code>cve</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@advisory.cve</code><br>Primary globally recognized identifier for a security vulnerability, following the <code>CVE-YYYY-NNNN</code> format.</td>
    </tr>
    <tr>
      <td><code>first_remediation_available_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@advisory.first_remediation_available_at</code><br>Timestamp in milliseconds (UTC) when the first remediation for the advisory became available.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@advisory.id</code><br>Internal identifier for the advisory.</td>
    </tr>
    <tr>
      <td><code>modified_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@advisory.modified_at</code><br>Timestamp in milliseconds (UTC) when the advisory was last updated.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@advisory.published_at</code><br>Timestamp in milliseconds (UTC) when the advisory was published.</td>
    </tr>
    <tr>
      <td><code>summary</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@advisory.summary</code><br>Short summary of the advisory.</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@advisory.type</code><br>Type of the advisory. Valid values: <code>component_with_known_vulnerability</code>, <code>unmaintained</code>, <code>end_of_life</code>, <code>dangerous_workflows</code>, <code>risky_license</code>, <code>malicious_package</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="API Endpoint" level="h3" id="api-endpoint" %}}

HTTP endpoint representation.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>method</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@api_endpoint.method</code><br>Method of the endpoint (HTTP verb or gRPC method).</td>
    </tr>
    <tr>
      <td><code>operation_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@api_endpoint.operation_name</code><br>Name of the entry point into a service (for example, <code>http.request</code>, <code>grpc.server</code>).</td>
    </tr>
    <tr>
      <td><code>path</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@api_endpoint.path</code><br>Relative templated path of the endpoint.</td>
    </tr>
    <tr>
      <td><code>request_path</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@api_endpoint.request_path</code><br>Relative path of the endpoint.</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@api_endpoint.resource_name</code><br>Internal identification of the endpoint in the format <code>&lt;method&gt; &lt;path&gt;</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Cloud Resource" level="h3" id="cloud-resource" %}}

Attributes identifying the cloud resource affected by the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.account</code><br>Cloud account that owns the cloud resource (for example, AWS account, Azure subscription, GCP project, OCI tenancy).</td>
    </tr>
    <tr>
      <td><code>account_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.account_name</code><br>Human-readable name of the cloud account owning the resource.</td>
    </tr>
    <tr>
      <td><code>category</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.category</code><br>Category the resource type belongs to.</td>
    </tr>
    <tr>
      <td><code>cloud_provider</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.cloud_provider</code><br>Cloud provider hosting the resource. Valid values: <code>aws</code>, <code>azure</code>, <code>gcp</code>, <code>oci</code>.</td>
    </tr>
    <tr>
      <td><code>cloud_provider_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.cloud_provider_url</code><br>Link to the resource in the cloud provider console.</td>
    </tr>
    <tr>
      <td><code>configuration</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@cloud_resource.configuration</code><br>클라우드 공급자가 반환한 클라우드 리소스의 구성입니다. 리소스 유형에 대한 공급자의 속성을 포함하므로 속성은 리소스 유형마다 다릅니다. 쿼리는 모든 속성을 기준으로 필터링할 수 있습니다. 예를 들어 <code>@cloud_resource.configuration.architecture</code> 해당 <code>aws_ec2_instance</code> 리소스.</td>
    </tr>
    <tr>
      <td><code>context</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@cloud_resource.context</code><br>Context for the cloud resource.</td>
    </tr>
    <tr>
      <td><code>display_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.display_name</code><br>Display name of the resource.</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.key</code><br>Canonical Cloud Resource Identifier (CCRID).</td>
    </tr>
    <tr>
      <td><code>public_accessibility_paths</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@cloud_resource.public_accessibility_paths</code><br>Network paths through which the resource is accessible from the public internet.</td>
    </tr>
    <tr>
      <td><code>public_port_ranges</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@cloud_resource.public_port_ranges</code><br>Port ranges on the resource that are exposed to the public internet.</td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@cloud_resource.region</code><br>Cloud region where the resource is located.</td>
    </tr>
  </tbody>
</table>

### Public Port Ranges {#public-port-ranges}

Port ranges on the resource that are exposed to the public internet.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>from_port</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@cloud_resource.public_port_ranges.from_port</code><br>Starting port number of the exposed range.</td>
    </tr>
    <tr>
      <td><code>to_port</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@cloud_resource.public_port_ranges.to_port</code><br>Ending port number of the exposed range.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Code Location" level="h3" id="code-location" %}}

Attributes pinpointing the specific file and line numbers where the finding is located.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@code_location.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@code_location.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@code_location.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@code_location.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@code_location.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@code_location.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@code_location.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@code_location.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Compliance" level="h3" id="compliance" %}}

Information specific to compliance findings, such as compliance rule or evaluation (`pass`/`fail`).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>agent</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@compliance.agent</code><br>Metadata about the compliance agent that produced the finding.</td>
    </tr>
    <tr>
      <td><code>evaluation</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.evaluation</code><br>Compliance evaluation result. Valid values: <code>pass</code> (resource is properly configured), <code>fail</code> (resource is misconfigured).</td>
    </tr>
    <tr>
      <td><code>frameworks</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks</code><br>Compliance frameworks mapped to the finding.</td>
    </tr>
  </tbody>
</table>

### Agent {#agent}

Metadata about the compliance agent that produced the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>agent_framework_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.agent.agent_framework_id</code><br>Identifier of the compliance framework used by the agent.</td>
    </tr>
    <tr>
      <td><code>agent_rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.agent.agent_rule_id</code><br>Identifier of the agent rule that triggered the finding.</td>
    </tr>
    <tr>
      <td><code>agent_version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.agent.agent_version</code><br>Version of the compliance agent that produced the finding.</td>
    </tr>
    <tr>
      <td><code>data</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@compliance.agent.data</code><br>Additional data produced by the compliance agent evaluation.</td>
    </tr>
    <tr>
      <td><code>evaluator</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.agent.evaluator</code><br>Name of the evaluator that assessed the compliance finding.</td>
    </tr>
  </tbody>
</table>

### Frameworks {#frameworks}

Compliance frameworks mapped to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>control</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks.control</code><br>Identifier of the control within the compliance framework.</td>
    </tr>
    <tr>
      <td><code>framework</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks.framework</code><br>Identifier of the compliance framework (e.g., <code>cis</code>, <code>pci-dss</code>).</td>
    </tr>
    <tr>
      <td><code>is_default</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks.is_default</code><br><code>true</code> if this is the default framework mapping for the finding, <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>requirement</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks.requirement</code><br>Identifier of the requirement within the control.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@compliance.frameworks.version</code><br>Version of the compliance framework.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Container Image" level="h3" id="container-image" %}}

Container image where the finding was detected, including registry, repository, and digest information.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>architectures</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.architectures</code><br>Architectures associated with the container image.</td>
    </tr>
    <tr>
      <td><code>base_image</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@container_image.base_image</code><br>Base image this container image is built on. A base image is itself a container image and may have its own <code>base_image</code>. Absent when no base image is identified.</td>
    </tr>
    <tr>
      <td><code>built_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@container_image.built_at</code><br>컨테이너 이미지가 빌드된 시점의 타임스탬프(밀리초 단위, UTC). 빌드 시간을 알 수 없는 경우 생략됩니다.</td>
    </tr>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.catalog_source</code><br>컨테이너 이미지가 식별된 위치를 나타냅니다. Valid values: <code>public_catalog</code>, <code>private_registry</code>. <code>public_catalog</code> 이미지가 Datadog 공개 이미지 카탈로그에서 식별된 경우. <code>private_registry</code> 조직의 비공개 레지스트리에서 이미지가 식별된 경우(해당 레지스트리에 저장된 공개 이미지의 복사본 포함). 소스를 확인할 수 없는 경우 생략됩니다.</td>
    </tr>
    <tr>
      <td><code>git_repository_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.git_repository_url</code><br>URL of the Git repository for the code used to build the container image. Available only when Source Code Integration is configured.</td>
    </tr>
    <tr>
      <td><code>image_layer_diff_ids</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.image_layer_diff_ids</code><br>Diff IDs of the image layers, in the order they were applied. Each diff ID is the SHA256 of the uncompressed layer contents.</td>
    </tr>
    <tr>
      <td><code>image_layer_digests</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.image_layer_digests</code><br>Digests of the image layers, in the order they were applied. Each digest is the SHA256 of the compressed layer blob.</td>
    </tr>
    <tr>
      <td><code>is_running_as_serverless_function</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@container_image.is_running_as_serverless_function</code><br><code>true</code> if the container image is running as a serverless function; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.name</code><br>Full name of the container image.</td>
    </tr>
    <tr>
      <td><code>oses</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@container_image.oses</code><br>Operating systems associated with the container image.</td>
    </tr>
    <tr>
      <td><code>registries</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.registries</code><br>Container registry where the image is stored or was pulled from.</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.repo_digests</code><br>Repository digests of the container image where the finding was detected.</td>
    </tr>
    <tr>
      <td><code>repository</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.repository</code><br>Repository of the container image.</td>
    </tr>
    <tr>
      <td><code>tags</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.tags</code><br>Tag part of the container image name (for example, <code>latest</code> 또는 <code>1.2.3</code>).</td>
    </tr>
    <tr>
      <td><code>versions</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@container_image.versions</code><br>Versions of the container image where the finding was detected.</td>
    </tr>
  </tbody>
</table>

### Operating Systems {#operating-systems}

Operating systems associated with the container image.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.oses.name</code><br>Operating system name.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@container_image.oses.version</code><br>Operating system version.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Detection Tool" level="h3" id="detection-tool" %}}

Information about the tool or engine responsible for detecting the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@detection_tool.name</code><br>Name of the detection tool or engine that generated the finding.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@detection_tool.version</code><br>Version of the detection tool or engine that generated the finding.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Git" level="h3" id="git" %}}

Git metadata linking a finding to source code context. Includes information about the repository, branch, commit, author, and committer.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@git.author</code><br>Contains details about the original author of the commit, including name, email, and authoring timestamp. Remains unchanged when the commit is rebased, cherry-picked, or re-applied.</td>
    </tr>
    <tr>
      <td><code>branch</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.branch</code><br>Name of the Git branch related to the finding.</td>
    </tr>
    <tr>
      <td><code>codeowners</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@git.codeowners</code><br>Code owner teams extracted from the SCM (Source Control Management) provider's CODEOWNERS file on platforms like GitHub.</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@git.committer</code><br>Contains details about the person who last applied the commit to the repository, including name, email, and commit timestamp. May differ from the author when the commit is rebased, amended, or applied with <code>git am</code>.</td>
    </tr>
    <tr>
      <td><code>default_branch</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.default_branch</code><br>Default branch defined for the Git repository.</td>
    </tr>
    <tr>
      <td><code>is_default_branch</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@git.is_default_branch</code><br><code>true</code> if the current branch is the default branch for the repository; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>repository_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.repository_id</code><br>Normalized identifier of the Git repository.</td>
    </tr>
    <tr>
      <td><code>repository_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.repository_url</code><br>Git repository URL related to the finding.</td>
    </tr>
    <tr>
      <td><code>repository_visibility</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.repository_visibility</code><br>Visibility of the repository. Valid values: <code>public</code>, <code>private</code>, <code>not_detected</code>.</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.sha</code><br>Git commit identifier (SHA).</td>
    </tr>
  </tbody>
</table>

### Author {#author}

Contains details about the original author of the commit, including name, email, and authoring timestamp. Remains unchanged when the commit is rebased, cherry-picked, or re-applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@git.author.authored_at</code><br>Timestamp in milliseconds (UTC) when the original changes were made.</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.author.email</code><br>Email address of the commit author.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.author.name</code><br>Name of the commit author.</td>
    </tr>
  </tbody>
</table>

### Committer {#committer}

Contains details about the person who last applied the commit to the repository, including name, email, and commit timestamp. May differ from the author when the commit is rebased, amended, or applied with `git am`.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@git.committer.committed_at</code><br>Timestamp in milliseconds (UTC) when the changes were last significantly modified (for example, during a rebase or amend operation).</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.committer.email</code><br>Email address of the committer.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@git.committer.name</code><br>Name of the committer.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Host" level="h3" id="host" %}}

Information about the host machine where the finding was detected.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>architectures</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@host.architectures</code><br>Architectures associated with the host.</td>
    </tr>
    <tr>
      <td><code>cloud_provider</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.cloud_provider</code><br>Cloud provider the host belongs to.</td>
    </tr>
    <tr>
      <td><code>image</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.image</code><br>Name of the host image used to build the host (for example, <code>ami-1234</code>).</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.key</code><br>Canonical Cloud Resource Identifier (CCRID).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.name</code><br>Host name.</td>
    </tr>
    <tr>
      <td><code>os</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@host.os</code><br>Attributes of the operating system running on the host.</td>
    </tr>
  </tbody>
</table>

### Operating System {#operating-system}

Attributes of the operating system running on the host.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.os.name</code><br>Operating system name.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@host.os.version</code><br>Operating system version.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="IaC Resource" level="h3" id="iac-resource" %}}

Attributes identifying the Infrastructure as Code (IaC) resource related to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>change</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@iac_resource.change</code><br>Terraform 계획이 영향을 받는 리소스에 적용하는 변경 사항을 설명합니다. 계획 작업이 알 수 없는 경우에는 설정되지 않음: 다음의 결과 <code>detection_sources</code> 포함 <code>plan</code> 다음이 없는 <code>change</code> 작업을 알 수 없는 계획 결과입니다. HCL 파일에서만 감지된 결과는 <code>detection_sources</code> 다음으로 설정됨: <code>hcl</code> 만 해당하며 다음은 절대 없음: <code>change</code>. 다음 경우에는 설정되지 않음: <code>platform</code> 다음이 아님 <code>terraform</code>.</td>
    </tr>
    <tr>
      <td><code>detection_sources</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@iac_resource.detection_sources</code><br>스캐너가 해당 결과를 감지한 Terraform 입력이며, 정렬되어 있고 중복이 없습니다. Valid values: <code>hcl</code> HCL(HashiCorp Configuration Language) 파일의 경우, <code>plan</code> Terraform 계획의 경우. 다음 경우에는 설정되지 않음: <code>platform</code> 다음이 아님 <code>terraform</code>. 이전 스캐너 버전에서 보고된 결과의 경우 없을 수 있습니다.</td>
    </tr>
    <tr>
      <td><code>module</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@iac_resource.module</code><br>영향을 받는 리소스를 포함하는 모듈과 스캔된 리포지토리가 해당 모듈에 도달하는 방법을 설명합니다.</td>
    </tr>
    <tr>
      <td><code>platform</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.platform</code><br>IaC (Infrastructure as Code) platform the vulnerability was found on (for example, <code>terraform</code>, <code>kubernetes</code>).</td>
    </tr>
    <tr>
      <td><code>provider</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.provider</code><br>IaC (Infrastructure as Code) provider where the resource is defined (for example, <code>aws</code>, <code>gcp</code>, <code>azure</code>).</td>
    </tr>
  </tbody>
</table>

### 변경 {#change}

Terraform 계획이 영향을 받는 리소스에 적용하는 변경 사항을 설명합니다. 계획 작업을 알 수 없는 경우에는 설정되지 않습니다. `detection_sources`에 `plan` 항목이 포함되지만 `change` 항목은 없는 결과는 작업을 알 수 없는 계획 결과입니다. HCL 파일에서만 감지된 결과는 `detection_sources` 값이 `hcl`로만 설정되며 `change` 항목은 절대 없습니다. `platform` 값이 `terraform` 외의 값이면 설정되지 않습니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>action</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.change.action</code><br>Terraform 계획이 영향을 받는 리소스에 적용하는 변경 사항을 나타냅니다. Valid values: <code>create</code>, <code>update</code>, <code>replace</code>, <code>delete</code>, <code>forget</code>, <code>read</code> (데이터 소스 읽기), <code>no_op</code> (변경 없음). <code>replace</code> 기존 객체를 삭제하거나 Terraform 상태에서 제거하고 그 자리에 새 객체를 생성합니다. <code>forget</code> Terraform 상태에서 객체를 제거하지만 인프라는 유지하므로 삭제가 아닙니다. 여러 리소스 인스턴스나 계획에서 병합된 결과는 가장 중요한 작업을 유지합니다: <code>replace</code>, 그 다음 <code>create</code>, <code>update</code>, 알 수 없는 작업, <code>forget</code>, <code>delete</code>, <code>read</code>, <code>no_op</code>. <code>change</code> 가장 중요한 작업이 알 수 없는 경우 설정되지 않습니다.</td>
    </tr>
    <tr>
      <td><code>is_importing</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@iac_resource.change.is_importing</code><br><code>true</code> 계획이 영향을 받는 리소스를 Terraform 상태로 가져오는 경우, 작업과 관계없이(가져오기는 <code>no_op</code>), <code>false</code> otherwise. 다음의 경우 항상 설정됩니다: <code>change</code> 가 설정되어 있습니다. 병합된 결과는 다음과 같습니다: <code>true</code> 계획 결과 중 하나라도 리소스를 가져오면 해당하지만, 가장 중요한 작업을 알 수 없는 경우에는 <code>change</code> 설정되지 않습니다.</td>
    </tr>
  </tbody>
</table>

### Module {#module}

영향을 받는 리소스를 포함하는 모듈과 스캔된 리포지토리가 해당 모듈에 도달하는 방법을 설명합니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>code_location</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location</code><br>다음의 루트를 기준으로 한 영향을 받는 리소스의 위치 <code>source</code>, 또는 다음의 경우 스캔된 리포지토리를 기준으로 한 위치 <code>source_type</code> is <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>dependency_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.dependency_type</code><br>리포지토리가 영향을 받는 리소스를 보유한 모듈에 도달하는 방법을 나타냅니다. Valid values: <code>direct</code> 모듈 호출이 하나인 경우, <code>transitive</code> 두 개 이상인 경우.</td>
    </tr>
    <tr>
      <td><code>module_path</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path</code><br>리포지토리 선언부터 영향받는 리소스를 보유한 모듈까지 순서대로 나열된 모듈 호출. 다음에 대한 항목 하나와 <code>direct</code> 다음에 대한 항목 두 개 이상을 포함합니다 <code>transitive</code>. 다음의 경우 없을 수 있습니다 <code>direct</code> 이전 스캐너 버전에서 보고된 결과.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.name</code><br>(사용 중단됨) 영향받는 리소스를 보유한 모듈의 Terraform 레이블. Use <code>@iac_resource.module.module_path.name</code> instead.</td>
    </tr>
    <tr>
      <td><code>source</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.source</code><br>다음을 보유한 리포지토리 또는 패키지의 정규화된, 자격 증명이 없는 소스 <code>code_location</code>, 하위 디렉터리 제외. 다음 경우에는 설정되지 않음: <code>source_type</code> is <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>source_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.source_type</code><br>다음을 포함하는 소스 유형 <code>code_location</code>. 유효한 값: <code>registry</code>, <code>git</code>, <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.version</code><br>다음에 대한 확인된 레지스트리 버전 또는 Git 참조 <code>source</code>. 다음 경우에는 설정되지 않음: <code>source_type</code> is <code>local</code>.</td>
    </tr>
  </tbody>
</table>

### Code Location {#code-location}

`source`의 루트를 기준으로 한 영향받는 리소스의 위치, 또는 `source_type`가 `local`일 때 스캔된 리포지토리를 기준으로 한 위치.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.code_location.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Module Path {#module-path}

리포지토리 선언부터 영향받는 리소스를 보유한 모듈까지 순서대로 나열된 모듈 호출. `direct`에 대한 항목 하나와 `transitive`에 대한 항목 두 개 이상을 포함합니다. 이전 스캐너 버전에서 보고된 `direct` 결과의 경우 없을 수 있습니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>code_location</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location</code><br>모듈 호출을 선언하는 리포지토리 또는 패키지의 루트를 기준으로 한 모듈 호출의 위치.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.name</code><br>Terraform label of the module call.</td>
    </tr>
    <tr>
      <td><code>source</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.source</code><br>Normalized, credential-free source of the called module.</td>
    </tr>
    <tr>
      <td><code>source_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.source_type</code><br>Type of source used by the called module. Valid values: <code>registry</code>, <code>git</code>, <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.version</code><br>Resolved registry version or Git reference of the called module.</td>
    </tr>
  </tbody>
</table>

### Code Location {#code-location-1}

모듈 호출을 선언하는 리포지토리 또는 패키지의 루트를 기준으로 한 모듈 호출의 위치.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@iac_resource.module.module_path.code_location.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Kubernetes" level="h3" id="k8s" %}}

Kubernetes information for findings generated against Kubernetes resources.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cluster_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@k8s.cluster_id</code><br>Kubernetes cluster identifier.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Metadata" level="h3" id="metadata" %}}

Additional metadata about the finding, such as schema version or source context.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>schema_version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@metadata.schema_version</code><br>Indicates the findings schema version used for the finding.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Package" level="h3" id="package" %}}

Package manager information. A package manager automates the installation, upgrading, configuration, and removal of software packages.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>additional_names</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@package.additional_names</code><br>Additional affected package names, if the cloud vulnerability impacted multiple packages derived from the same source package.</td>
    </tr>
    <tr>
      <td><code>declaration</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.declaration</code><br>Code locations of the package definition.</td>
    </tr>
    <tr>
      <td><code>dependency_location_text</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.dependency_location_text</code><br>(deprecated) Text representation of the dependency location, such as the file path where the vulnerable package is declared. Use <code>custom.package.disk_locations</code> for on-disk file paths, or <code>custom.package.declaration</code> for the code location where the package is declared.</td>
    </tr>
    <tr>
      <td><code>dependency_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.dependency_type</code><br>Whether the package is a direct dependency, transitive dependency, or not supported if the information cannot be retrieved.</td>
    </tr>
    <tr>
      <td><code>disk_locations</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@package.disk_locations</code><br>On-disk locations where the package was found.</td>
    </tr>
    <tr>
      <td><code>has_suid</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.has_suid</code><br><code>true</code> if the package has the SUID bit set; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_running</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.is_running</code><br><code>true</code> if the package is currently running; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_running_as_root</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.is_running_as_root</code><br><code>true</code> if the package is currently running as root; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>loading_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.loading_type</code><br>Whether the component is always loaded and running (<code>hot</code>), running infrequently (<code>cold</code>), or loaded on demand (<code>lazy</code>).</td>
    </tr>
    <tr>
      <td><code>manager</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.manager</code><br>Package management ecosystem or source registry the vulnerable component originates from.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.name</code><br>Name of the package or library where the vulnerability was identified.</td>
    </tr>
    <tr>
      <td><code>normalized_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.normalized_name</code><br>Normalized name according to the ecosystem of the package or library where the vulnerability was identified.</td>
    </tr>
    <tr>
      <td><code>purl</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.purl</code><br>Package URL (PURL), a standardized format that identifies the package's type, namespace, name, and version.</td>
    </tr>
    <tr>
      <td><code>root_parents</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@package.root_parents</code><br>List of dependencies for which the package is a transitive dependency.</td>
    </tr>
    <tr>
      <td><code>scope</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.scope</code><br>Intended usage scope of the package (<code>production</code> 또는 <code>development</code>).</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.type</code><br>Indicates the category of the package. Valid values: <code>application</code> (package managed by an application-level package manager, such as npm, PyPI, or Maven) and <code>os</code> (package managed by an OS-level package manager, such as apt, apk, or yum).</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.version</code><br>Version of the package or library where the vulnerability was identified.</td>
    </tr>
  </tbody>
</table>

### Declaration {#declaration}

Code locations of the package definition.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>block</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.declaration.block</code><br>Location of the code that declares the whole dependency declaration.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.declaration.name</code><br>Location of the code that declares the dependency name.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.declaration.version</code><br>Version declared for the root parent.</td>
    </tr>
  </tbody>
</table>

### Block {#block}

Location of the code that declares the whole dependency declaration.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.block.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Name {#name}

Location of the code that declares the dependency name.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.name.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Version {#version}

Version declared for the root parent.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.declaration.version.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Disk Locations {#disk-locations}

패키지가 발견된 디스크상의 위치.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.disk_locations.filename</code><br>Path to the file on disk where the package was found.</td>
    </tr>
  </tbody>
</table>

### Root Parents {#root-parents}

List of dependencies for which the package is a transitive dependency.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>declaration</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration</code><br>Location of the code that declares the version of a root parent.</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.language</code><br>Dependency language for which the package is a transitive dependency.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.name</code><br>Dependency name for which the package is a transitive dependency.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.version</code><br>Dependency version for which the package is a transitive dependency.</td>
    </tr>
  </tbody>
</table>

### Declaration {#declaration-1}

Location of the code that declares the version of a root parent.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>block</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block</code><br>Location of the code that declares the whole dependency declaration.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name</code><br>Location of the code that declares the dependency name.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version</code><br>Version declared for the root parent.</td>
    </tr>
  </tbody>
</table>

### Block {#block-1}

Location of the code that declares the whole dependency declaration.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.block.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Name {#name-1}

Location of the code that declares the dependency name.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.name.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

### Version {#version-1}

Version declared for the root parent.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.column_end</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.column_start</code><br>Ending column position.</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.is_test_file</code><br><code>true</code> if the code file is a test file; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.line_end</code><br>Ending line number.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.symbol</code><br>Symbol name at the code location.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@package.root_parents.declaration.version.url</code><br>URL to view the file online (for example, in GitHub), highlighting the code location.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Remediation" level="h3" id="remediation" %}}

Information about the finding's remediation. `workload_activity` 결과의 경우, 워크로드 강화 규칙만 이를 설정하며 다른 워크로드 활동 결과에는 수정 조치가 없습니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>applies_to_image</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.applies_to_image</code><br>권장 수정 조치가 적용되는 이미지입니다. 이미지 업그레이드의 경우 교체할 이미지입니다. 패키지 수정의 경우, 패키지를 업그레이드해야 하는 이미지입니다. 수정 조치가 없거나 이미지에 알려진 다이제스트가 없는 경우 표시되지 않습니다.</td>
    </tr>
    <tr>
      <td><code>base_image</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.base_image</code><br>Public base image upgrade that may remediate the inherited vulnerability.</td>
    </tr>
    <tr>
      <td><code>code_update</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.code_update</code><br>Code changes to apply to remediate the finding.</td>
    </tr>
    <tr>
      <td><code>codegen</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.codegen</code><br>Finding status for the code generation platform.</td>
    </tr>
    <tr>
      <td><code>container_image</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.container_image</code><br>Newer container image version that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.description</code><br>Description of the remediation.</td>
    </tr>
    <tr>
      <td><code>host_image</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.host_image</code><br>Latest host image version that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>is_available</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.is_available</code><br><code>true</code> if a remediation is currently available for the finding; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>microsoft_kb</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.microsoft_kb</code><br>Remediation strategy using a Microsoft Knowledge Base (KB) article.</td>
    </tr>
    <tr>
      <td><code>package</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.package</code><br>Remediation package information.</td>
    </tr>
    <tr>
      <td><code>recommended</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.recommended</code><br>권장 수정 조치의 세부 정보. 그 형태는 결과 유형에 따라 다릅니다. 취약점 결과의 경우, 권장 패키지가 포함되며 그 유형은 <code>recommended_type</code>. 다음 <code>workload_activity</code> 결과의 경우, 구성 조각이 포함됩니다: <code>format</code> (<code>yaml</code> 또는 <code>json</code>), <code>fragment</code> (적용할 콘텐츠) 및 선택 사항인 <code>target_path</code>. 존재할 경우, <code>target_path</code> 워크로드 매니페스트에서 삽입 지점의 JSONPath이며, 호스트 워크로드와 JSON seccomp 프로필에는 없습니다.</td>
    </tr>
    <tr>
      <td><code>recommended_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.recommended_type</code><br>Recommended remediation type for the finding.</td>
    </tr>
    <tr>
      <td><code>root_package</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.root_package</code><br>Remediation root package information.</td>
    </tr>
  </tbody>
</table>

### 이미지에 적용 {#applies-to-image}

권장 수정 조치가 적용되는 이미지입니다. 이미지 업그레이드의 경우 교체할 이미지입니다. 패키지 수정의 경우, 패키지를 업그레이드해야 하는 이미지입니다. 수정 조치가 없거나 이미지에 알려진 다이제스트가 없는 경우 표시되지 않습니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.applies_to_image.catalog_source</code><br>참조된 이미지가 식별된 카탈로그입니다. Valid values: <code>public_catalog</code>, <code>private_registry</code>. 값은 <code>catalog_source</code> 해당 이미지의 <code>container_image</code> 체인에 있는 값과 같습니다. 소스를 확인할 수 없는 경우 부재합니다.</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@remediation.applies_to_image.repo_digests</code><br>이미지의 리포지토리 다이제스트 (<code>sha256:...</code>)입니다. 목록은 <code>repo_digests</code> 참조된 이미지의 <code>container_image</code> 체인에 있는 값과 같습니다.</td>
    </tr>
  </tbody>
</table>

### Base Image {#base-image}

Public base image upgrade that may remediate the inherited vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.base_image.latest_major</code><br>Latest major version of the public base image that may remediate the inherited vulnerability.</td>
    </tr>
  </tbody>
</table>

### Latest Major {#latest-major}

Latest major version of the public base image that may remediate the inherited vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>image_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.base_image.latest_major.image_url</code><br>URL of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.base_image.latest_major.name</code><br>Name of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>repo_digest</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.base_image.latest_major.repo_digest</code><br>Manifest digest (<code>sha256:...</code>) of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>tag</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.base_image.latest_major.tag</code><br>Tag of the container image that may remediate the vulnerability.</td>
    </tr>
  </tbody>
</table>

### Code Update {#code-update}

Code changes to apply to remediate the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>edits</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits</code><br>Code changes required to remediate the finding.</td>
    </tr>
  </tbody>
</table>

### Edits {#edits}

Code changes required to remediate the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.column_end</code><br>Ending column position of the code change.</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.column_start</code><br>Starting column position of the code change.</td>
    </tr>
    <tr>
      <td><code>content</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.content</code><br>변경 사항에 의해 삽입된 코드를 포함합니다. 일 때 필수입니다. <code>type</code> is <code>add</code>, <code>update</code>, or <code>unknown</code>. 일 때 생략할 수 있습니다. <code>type</code> is <code>remove</code>.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.line_end</code><br>Ending line number of the code change.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.line_start</code><br>Starting line number of the code change.</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.code_update.edits.type</code><br>Nature of the code change.</td>
    </tr>
  </tbody>
</table>

### Codegen {#codegen}

Finding status for the code generation platform.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.codegen.id</code><br>Identifier used to track the remediation in the code generation backend.</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.codegen.status</code><br>Status of the automated fix generation. Valid values: <code>generated</code>, <code>not_available_non_default_branch</code>, <code>not_available_unsupported_tool</code>, <code>not_available_unsupported_rule</code>, <code>not_available_disabled</code>, <code>not_available_git_provider_not_supported</code>, <code>not_available_confidence_too_low</code>, <code>error</code>, <code>not_available_has_deterministic_fixes</code>, <code>not_available_unknown_reason</code>, <code>not_available_org_not_onboarded</code>, <code>not_available_repository_disabled</code>, <code>not_available_unsupported_resource_type</code>, <code>not_available_unsupported_ecosystem</code>, <code>not_available_severity_too_low</code>, <code>not_available_transitive_library</code>, <code>not_available_no_remediation</code>, <code>not_available_unsupported_vulnerability_type</code>.</td>
    </tr>
  </tbody>
</table>

### Container Image {#container-image}

Newer container image version that may remediate the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.container_image.latest_major</code><br>Latest major version of the container image that may remediate the vulnerability.</td>
    </tr>
  </tbody>
</table>

### Latest Major {#latest-major-1}

Latest major version of the container image that may remediate the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>image_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.container_image.latest_major.image_url</code><br>URL of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.container_image.latest_major.name</code><br>Name of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>repo_digest</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.container_image.latest_major.repo_digest</code><br>Manifest digest (<code>sha256:...</code>) of the container image that may remediate the vulnerability.</td>
    </tr>
    <tr>
      <td><code>tag</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.container_image.latest_major.tag</code><br>Tag of the container image that may remediate the vulnerability.</td>
    </tr>
  </tbody>
</table>

### Host Image {#host-image}

Latest host image version that may remediate the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.host_image.latest_major</code><br>Information about the latest Amazon Machine Image (AMI) that may remediate the vulnerability.</td>
    </tr>
  </tbody>
</table>

### Latest Major {#latest-major-2}

Information about the latest Amazon Machine Image (AMI) that may remediate the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.host_image.latest_major.name</code><br>Name of the latest Amazon Machine Image (for example, <code>ami-12345678</code>) that may remediate the vulnerability.</td>
    </tr>
  </tbody>
</table>

### Microsoft KB {#microsoft-kb}

Remediation strategy using a Microsoft Knowledge Base (KB) article.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>closest_fix_advisory</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@remediation.microsoft_kb.closest_fix_advisory</code><br>The closest patch available to address the current advisory.</td>
    </tr>
  </tbody>
</table>

### Closest Fix Advisory {#closest-fix-advisory}

The closest patch available to address the current advisory.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>article</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.microsoft_kb.closest_fix_advisory.article</code><br>Article name for the closest patch.</td>
    </tr>
  </tbody>
</table>

### Package {#package}

Remediation package information.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.base</code><br>Current package version that the finding was detected on, before any remediation is applied.</td>
    </tr>
    <tr>
      <td><code>closest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities</code><br>Closest package version that only contains vulnerabilities for which no fix is available, minimizing risk exposure.</td>
    </tr>
    <tr>
      <td><code>closest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical</code><br>Closest package version with no critical vulnerabilities (based on base score).</td>
    </tr>
    <tr>
      <td><code>closest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities</code><br>Closest package version with no vulnerabilities.</td>
    </tr>
    <tr>
      <td><code>latest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities</code><br>수정 방법이 제공되지 않은 취약점만 포함하는 최신 패키지 버전으로, 위험 노출을 최소화합니다.</td>
    </tr>
    <tr>
      <td><code>latest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical</code><br>The latest remediation package version with no critical vulnerabilities (based on base score).</td>
    </tr>
    <tr>
      <td><code>latest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities</code><br>Latest package version with no vulnerabilities.</td>
    </tr>
  </tbody>
</table>

### Base {#base}

Current package version that the finding was detected on, before any remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.published_at</code><br>권장 패키지 버전이 게시된 시점의 타임스탬프(밀리초 단위, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.fixed_advisories.severity</code><br>권고의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.new_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.base.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest Minimum Risk Only No Fix Vulnerabilities {#closest-minimum-risk-only-no-fix-vulnerabilities}

Closest package version that only contains vulnerabilities for which no fix is available, minimizing risk exposure.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 시점의 타임스탬프(밀리초 단위, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-1}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-1}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-1}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest No Critical {#closest-no-critical}

Closest package version with no critical vulnerabilities (based on base score).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.published_at</code><br>권장 패키지 버전이 게시된 시점의 타임스탬프(밀리초 단위, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-2}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.fixed_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-2}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.new_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-2}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_critical.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest No Vulnerabilities {#closest-no-vulnerabilities}

Closest package version with no vulnerabilities.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 시간(밀리초, UTC 기준)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-3}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-3}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.new_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-3}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 수정 방법이 없는 취약점만 포함하는 위험 최소화 최신 버전 {#latest-minimum-risk-only-no-fix-vulnerabilities}

수정 방법이 없는 취약점만 포함하여 위험 노출을 최소화하는 최신 패키지 버전입니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 시간(밀리초, UTC 기준)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-4}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-4}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-4}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Latest No Critical {#latest-no-critical}

The latest remediation package version with no critical vulnerabilities (based on base score).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.published_at</code><br>권장 패키지 버전이 게시된 시간(밀리초, UTC 기준)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-5}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.fixed_advisories.severity</code><br>권고 사항의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-5}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.new_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-5}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_critical.remaining_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Latest No Vulnerabilities {#latest-no-vulnerabilities}

Latest package version with no vulnerabilities.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 타임스탬프(밀리초, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-6}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-6}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.new_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-6}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Root Package {#root-package}

Remediation root package information.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base</code><br>Current package version that the finding was detected on, before any remediation is applied.</td>
    </tr>
    <tr>
      <td><code>closest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities</code><br>Closest package version that only contains vulnerabilities for which no fix is available, minimizing risk exposure.</td>
    </tr>
    <tr>
      <td><code>closest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical</code><br>Closest package version with no critical vulnerabilities (based on base score).</td>
    </tr>
    <tr>
      <td><code>closest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities</code><br>Closest package version with no vulnerabilities.</td>
    </tr>
    <tr>
      <td><code>latest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities</code><br>수정 방법이 제공되지 않는 취약점만 포함하여 위험 노출을 최소화하는 최신 패키지 버전입니다.</td>
    </tr>
    <tr>
      <td><code>latest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical</code><br>The latest remediation package version with no critical vulnerabilities (based on base score).</td>
    </tr>
    <tr>
      <td><code>latest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities</code><br>Latest package version with no vulnerabilities.</td>
    </tr>
  </tbody>
</table>

### Base {#base-1}

Current package version that the finding was detected on, before any remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.published_at</code><br>권장 패키지 버전이 게시된 타임스탬프(밀리초, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-7}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.fixed_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-7}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.new_advisories.severity</code><br>권고 사항의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-7}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.base.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest Minimum Risk Only No Fix Vulnerabilities {#closest-minimum-risk-only-no-fix-vulnerabilities-1}

Closest package version that only contains vulnerabilities for which no fix is available, minimizing risk exposure.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 시점의 타임스탬프(밀리초 단위, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-8}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-8}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-8}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest No Critical {#closest-no-critical-1}

Closest package version with no critical vulnerabilities (based on base score).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.published_at</code><br>권장 패키지 버전이 게시된 시점의 타임스탬프(밀리초 단위, UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-9}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.fixed_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-9}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.new_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-9}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_critical.remaining_advisories.severity</code><br>권고문의 조정된 심각도를 포함합니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Closest No Vulnerabilities {#closest-no-vulnerabilities-1}

Closest package version with no vulnerabilities.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 밀리초 단위의 타임스탬프(UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-10}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-10}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-10}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 수정 방법이 없는 취약점만 포함하는 최신 최소 위험 버전 {#latest-minimum-risk-only-no-fix-vulnerabilities-1}

수정 방법이 제공되지 않는 취약점만 포함하여 위험 노출을 최소화하는 최신 패키지 버전입니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 밀리초 단위의 타임스탬프(UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### Fixed Advisories {#fixed-advisories-11}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### New Advisories {#new-advisories-11}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Remaining Advisories {#remaining-advisories-11}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Latest No Critical {#latest-no-critical-1}

The latest remediation package version with no critical vulnerabilities (based on base score).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.published_at</code><br>권장 패키지 버전이 게시된 밀리초 단위의 타임스탬프(UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### 수정된 권고문 {#fixed-advisories-12}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.fixed_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 새 권고문 {#new-advisories-12}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.new_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 남은 권고 사항 {#remaining-advisories-12}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_critical.remaining_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### Latest No Vulnerabilities {#latest-no-vulnerabilities-1}

Latest package version with no vulnerabilities.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories</code><br>Advisories that the remediation will fix.</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.has_incomplete_data</code><br>Flag to indicate whether the remediation may have incomplete dependency data and therefore may not be 100% accurate.</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.is_auto_solvable</code><br>Flag to indicate whether the remediation is autosolvable (only recompiling is needed).</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.name</code><br>Recommended package name that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.new_advisories</code><br>Advisories that will appear if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.original_name</code><br>Original name of the recommended package that fixes the finding.</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.published_at</code><br>권장 패키지 버전이 게시된 밀리초 단위의 타임스탬프(UTC)입니다.</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories</code><br>Advisories that will remain unfixed if the remediation is applied.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.version</code><br>Recommended package version that fixes the finding.</td>
    </tr>
  </tbody>
</table>

### 해결된 권고 사항 {#fixed-advisories-13}

Advisories that the remediation will fix.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 새 권고 사항 {#new-advisories-13}

Advisories that will appear if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 남은 권고 사항 {#remaining-advisories-13}

Advisories that will remain unfixed if the remediation is applied.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.base_severity</code><br>Base severity of the advisory.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.id</code><br>Identifier of the advisory.</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.severity</code><br>권고문의 조정된 심각도가 포함되어 있습니다. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Risk" level="h3" id="risk" %}}

Risk-related attributes for the finding. Each key must have a matching key in the `risk_details` namespace.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>has_exploit_available</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.has_exploit_available</code><br><code>true</code> if known exploits exist for the finding; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_high_exploitability_chance</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.has_high_exploitability_chance</code><br><code>true</code> if the EPSS (Exploit Prediction Scoring System) score is above 1%; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_privileged_access</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.has_privileged_access</code><br><code>true</code> if the finding's resource is running with elevated privileges or has the ability to assume a privileged role; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_sensitive_data</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.has_sensitive_data</code><br><code>true</code> if the finding has access to a resource that contains sensitive data; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_authenticated</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_authenticated</code><br><code>true</code> if the API endpoint requires authentication to access; <code>false</code> if the endpoint does not require authentication. Omitted if authentication status is unknown.</td>
    </tr>
    <tr>
      <td><code>is_crown_jewel</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_crown_jewel</code><br><code>true</code> if the affected resource is critical to your business; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_emerging</code><br><code>true</code> if the vulnerability is linked to an advisory classified as an emerging vulnerability; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_exposed_to_attacks</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_exposed_to_attacks</code><br><code>true</code> if attacks have already been detected on the resource; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_function_reachable</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_function_reachable</code><br><code>true</code> if the vulnerable function can be executed; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_image_running</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_image_running</code><br><code>true</code> if the image of the finding's resource has running containers or hosts; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_kernel_running</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_kernel_running</code><br><code>true</code> if the vulnerability affects the kernel currently running on the host; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_package_running</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_package_running</code><br><code>true</code> if the package of the finding's resource is running; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_production</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_production</code><br><code>true</code> if the finding's resource is running in production; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_publicly_accessible</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_publicly_accessible</code><br><code>true</code> if the finding's resource is publicly accessible; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_database</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_tainted_from_database</code><br><code>true</code> if the string is tainted due to originating from an untrusted database source; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_query_string</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_tainted_from_query_string</code><br><code>true</code> if the string is tainted with elements derived from an HTTP query string; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_request_url</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_tainted_from_request_url</code><br><code>true</code> if the final URL contains tainted parts originating from the request URL; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_using_sha1</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk.is_using_sha1</code><br><code>true</code> if SHA1 is used in a weak hash; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Risk Details" level="h3" id="risk-details" %}}

Contextual risk factors that help assess the potential impact of a finding. These fields describe characteristics like exposure, sensitivity, and signs of active exploitation.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>has_exploit_available</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available</code><br>Information about whether a known exploit exists for the finding advisory.</td>
    </tr>
    <tr>
      <td><code>has_high_exploitability_chance</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance</code><br>Evidence and indicators about whether the vulnerability is likely to be exploited based on EPSS (Exploit Prediction Scoring System).</td>
    </tr>
    <tr>
      <td><code>has_privileged_access</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_privileged_access</code><br>Evidence and indicators about whether the resource has privileged access.</td>
    </tr>
    <tr>
      <td><code>has_sensitive_data</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_sensitive_data</code><br>Evidence and indicators about whether the affected resource has sensitive data.</td>
    </tr>
    <tr>
      <td><code>is_authenticated</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_authenticated</code><br>Evidence and indicators about whether the API endpoint requires authentication.</td>
    </tr>
    <tr>
      <td><code>is_crown_jewel</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel</code><br>Evidence and indicators about whether the affected resource is critical.</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_emerging</code><br>Evidence and indicators about whether the vulnerability is classified as an emerging vulnerability.</td>
    </tr>
    <tr>
      <td><code>is_exposed_to_attacks</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks</code><br>Evidence and indicators about whether the service where the finding was detected is exposed to attacks.</td>
    </tr>
    <tr>
      <td><code>is_function_reachable</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable</code><br>Evidence and indicators about whether the vulnerable function or module is used in the code.</td>
    </tr>
    <tr>
      <td><code>is_image_running</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_image_running</code><br>Evidence and indicators about whether the affected image has running containers or hosts.</td>
    </tr>
    <tr>
      <td><code>is_kernel_running</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_kernel_running</code><br>Evidence and indicators about whether the vulnerability affects the kernel currently running on the host.</td>
    </tr>
    <tr>
      <td><code>is_package_running</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_package_running</code><br>Evidence and indicators about whether the affected package is running.</td>
    </tr>
    <tr>
      <td><code>is_production</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_production</code><br>Evidence and indicators about whether the resource associated with the finding is running in a production environment.</td>
    </tr>
    <tr>
      <td><code>is_publicly_accessible</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_publicly_accessible</code><br>Information about whether the affected resource is accessible from the public internet.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_database</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_database</code><br>Information about whether tainted parts originate from a database.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_query_string</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_query_string</code><br>Information about whether the tainted parts originated from a query string.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_request_url</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_request_url</code><br>Information about whether the tainted parts originate from the request URL.</td>
    </tr>
    <tr>
      <td><code>is_using_sha1</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_using_sha1</code><br>Information about whether SHA1 is used in a weak hash.</td>
    </tr>
  </tbody>
</table>

### Has Exploit Available {#has-exploit-available}

Information about whether a known exploit exists for the finding advisory.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.evidence</code><br>Evidence of exploit availability.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.impact_cvss</code><br>How the availability of known exploits changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.value</code><br><code>true</code> if known exploits exist for the finding; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence}

Evidence of exploit availability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>exploit_sources</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.evidence.exploit_sources</code><br>Exploit sources associated with the finding (for example, <code>NIST</code>, <code>CISA</code>, <code>Exploit-DB</code>).</td>
    </tr>
    <tr>
      <td><code>exploit_urls</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.evidence.exploit_urls</code><br>Exploit URLs associated with the finding.</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_exploit_available.evidence.type</code><br>Type of exploit availability evidence. Valid values: <code>production_ready</code>, <code>poc</code>, <code>unavailable</code>.</td>
    </tr>
  </tbody>
</table>

### Has High Exploitability Chance {#has-high-exploitability-chance}

Evidence and indicators about whether the vulnerability is likely to be exploited based on EPSS (Exploit Prediction Scoring System).

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.evidence</code><br>Evidence for the EPSS score.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.impact_cvss</code><br>How high exploitability chance affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.value</code><br><code>true</code> if the EPSS score is above 1%; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-1}

Evidence for the EPSS score.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>epss_score</code></td>
      <td>number</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.evidence.epss_score</code><br>EPSS score as a percentage representing the chance of exploitation.</td>
    </tr>
    <tr>
      <td><code>epss_severity</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.evidence.epss_severity</code><br>EPSS score severity level. Valid values: <code>Critical</code>, <code>High</code>, <code>Medium</code>, <code>Low</code>.</td>
    </tr>
    <tr>
      <td><code>threshold</code></td>
      <td>number</td>
      <td><strong>Path:</strong> <code>@risk_details.has_high_exploitability_chance.evidence.threshold</code><br>Minimum EPSS score required for a vulnerability to be considered as having a high exploitability chance.</td>
    </tr>
  </tbody>
</table>

### Has Privileged Access {#has-privileged-access}

Evidence and indicators about whether the resource has privileged access.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_privileged_access.evidence</code><br>Evidence showing proof of privileged access.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_privileged_access.impact_cvss</code><br>How privileged access changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.has_privileged_access.value</code><br><code>true</code> if the resource associated with the finding has privileged access; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-2}

Evidence showing proof of privileged access.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>resource_key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_privileged_access.evidence.resource_key</code><br>Canonical Cloud Resource Identifier with proof of privileged access.</td>
    </tr>
  </tbody>
</table>

### Has Sensitive Data {#has-sensitive-data}

Evidence and indicators about whether the affected resource has sensitive data.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.has_sensitive_data.evidence</code><br>Evidence supporting the presence of sensitive data.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_sensitive_data.impact_cvss</code><br>How sensitive data presence changes the CVSS score. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.has_sensitive_data.value</code><br>Same as <code>risk.has_sensitive_data</code>.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-3}

Evidence supporting the presence of sensitive data.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>sds_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.has_sensitive_data.evidence.sds_id</code><br>Identifier of a sensitive data entry that Datadog Sensitive Data Scanner detected.</td>
    </tr>
  </tbody>
</table>

### Is Authenticated {#is-authenticated}

Evidence and indicators about whether the API endpoint requires authentication.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_authenticated.value</code><br>Same as <code>risk.is_authenticated</code>.</td>
    </tr>
  </tbody>
</table>

### Is Crown Jewel {#is-crown-jewel}

Evidence and indicators about whether the affected resource is critical.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.evidence</code><br>Evidence used to identify the resource as being critical.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.impact_cvss</code><br>How resource criticality changes the CVSS score. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.value</code><br><code>true</code> if the resource is critical to your business; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-4}

Evidence used to identify the resource as being critical.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>explanation</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.evidence.explanation</code><br>Explanation detailing why the resource or related resource is identified as critical.</td>
    </tr>
    <tr>
      <td><code>related_resource_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.evidence.related_resource_name</code><br>Name of a long-lived critical asset, such as a critical service, that justifies why the affected resource is considered critical.</td>
    </tr>
    <tr>
      <td><code>related_resource_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.evidence.related_resource_type</code><br>Type of the long-lived critical asset that justifies why the affected resource is considered critical.</td>
    </tr>
    <tr>
      <td><code>sensitive_data</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@risk_details.is_crown_jewel.evidence.sensitive_data</code><br>Sensitive data types detected on the resource that contribute to its classification as a critical asset (for example, <code>visa_credit_card</code>).</td>
    </tr>
  </tbody>
</table>

### Is Emerging {#is-emerging}

Evidence and indicators about whether the vulnerability is classified as an emerging vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_emerging.evidence</code><br>해당 취약점을 새롭게 나타나는 취약점으로 분류하는 근거.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_emerging.impact_cvss</code><br>How emerging vulnerability status affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_emerging.value</code><br>Same as <code>risk.is_emerging</code>.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-5}

해당 취약점을 새롭게 부상하는 취약점으로 분류하는 근거.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>emerging_card_ids</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@risk_details.is_emerging.evidence.emerging_card_ids</code><br>해당 취약점을 새롭게 부상하는 취약점으로 분류하는 보안 연구 카드의 ID를 포함합니다.</td>
    </tr>
  </tbody>
</table>

### Is Exposed To Attacks {#is-exposed-to-attacks}

Evidence and indicators about whether the service where the finding was detected is exposed to attacks.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.evidence</code><br>Evidence for the presence of attacks.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.impact_cvss</code><br>How the resource's exposure affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.value</code><br>Same as <code>risk.is_exposed_to_attacks</code>.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-6}

Evidence for the presence of attacks.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>attacks_details</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.evidence.attacks_details</code><br>Details about one of the detected attacks.</td>
    </tr>
    <tr>
      <td><code>trace_example</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.evidence.trace_example</code><br>Example of a trace with attacks detected on the finding's resource.</td>
    </tr>
    <tr>
      <td><code>trace_query</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_exposed_to_attacks.evidence.trace_query</code><br>Query used to find traces with attacks related to the finding's resource.</td>
    </tr>
  </tbody>
</table>

### Is Function Reachable {#is-function-reachable}

Evidence and indicators about whether the vulnerable function or module is used in the code.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence</code><br>Evidence used to determine whether the function is reachable.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.impact_cvss</code><br>How function reachability changes the CVSS risk assessment. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.value</code><br><code>true</code> if the function is reachable; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-7}

Evidence used to determine whether the function is reachable.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>is_supported</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.is_supported</code><br><code>true</code> if reachability analysis is supported for this finding, <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>locations</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.locations</code><br>Array of code locations where the function is called.</td>
    </tr>
    <tr>
      <td><code>not_supported_reason</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.not_supported_reason</code><br>Reason why reachability analysis is not supported for this finding. Valid values: <code>language_not_supported</code>, <code>vulnerable_symbol_not_available</code>.</td>
    </tr>
    <tr>
      <td><code>unreachable_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.unreachable_at</code><br>Timestamp in milliseconds (UTC) at which the finding transitions to an unreachable state if the vulnerable function is not called.</td>
    </tr>
  </tbody>
</table>

### Locations {#locations}

Array of code locations where the function is called.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.locations.filename</code><br>Relative path to the file.</td>
    </tr>
    <tr>
      <td><code>last_detected_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.locations.last_detected_at</code><br>Timestamp in milliseconds (UTC) of the most recent detection of this function at the code location.</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.locations.line_start</code><br>Starting line number.</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_function_reachable.evidence.locations.symbol</code><br>Symbol name at the code location.</td>
    </tr>
  </tbody>
</table>

### Is Image Running {#is-image-running}

Evidence and indicators about whether the affected image has running containers or hosts.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_image_running.evidence</code><br>Evidence showing proof of running containers or hosts.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_image_running.impact_cvss</code><br>How running containers or hosts affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_image_running.value</code><br><code>true</code> if the image of the finding's resource has running containers or hosts; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-8}

Evidence showing proof of running containers or hosts.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>detected_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@risk_details.is_image_running.evidence.detected_at</code><br>Timestamp when the running containers or hosts were detected.</td>
    </tr>
  </tbody>
</table>

### Is Kernel Running {#is-kernel-running}

Evidence and indicators about whether the vulnerability affects the kernel currently running on the host.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_kernel_running.evidence</code><br>Evidence showing proof that the vulnerability affects the running kernel.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_kernel_running.value</code><br><code>true</code> if the vulnerability affects the kernel currently running on the host; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Evidence {#evidence-9}

Evidence showing proof that the vulnerability affects the running kernel.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>kernel_version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_kernel_running.evidence.kernel_version</code><br>Version of the kernel currently running on the host.</td>
    </tr>
  </tbody>
</table>

### Is Package Running {#is-package-running}

Evidence and indicators about whether the affected package is running.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_package_running.impact_cvss</code><br>How a running package affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_package_running.value</code><br><code>true</code> if the package of the finding's resource is running; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Is Production {#is-production}

Evidence and indicators about whether the resource associated with the finding is running in a production environment.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_production.evidence</code><br>The <code>env</code> tag value that determines whether the resource is in production.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_production.impact_cvss</code><br>How production environment status affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_production.value</code><br>Same as <code>risk.is_production</code>.</td>
    </tr>
  </tbody>
</table>

### Is Publicly Accessible {#is-publicly-accessible}

Information about whether the affected resource is accessible from the public internet.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@risk_details.is_publicly_accessible.evidence</code><br>Evidence showing proof of access from the internet.</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_publicly_accessible.impact_cvss</code><br>How public accessibility affects the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_publicly_accessible.value</code><br>Same as <code>risk.is_publicly_accessible</code>.</td>
    </tr>
  </tbody>
</table>

### 근거 {#evidence-10}

Evidence showing proof of access from the internet.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>resource_key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_publicly_accessible.evidence.resource_key</code><br>Canonical Cloud Resource Identifier of the resource accessible from the internet.</td>
    </tr>
  </tbody>
</table>

### Is Tainted From Database {#is-tainted-from-database}

Information about whether tainted parts originate from a database.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_database.impact_cvss</code><br>How database tainting changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_database.value</code><br><code>true</code> if the string is tainted due to originating from an untrusted database source; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Is Tainted From Query String {#is-tainted-from-query-string}

Information about whether the tainted parts originated from a query string.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_query_string.impact_cvss</code><br>How query string tainting changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_query_string.value</code><br><code>true</code> if the string contains elements derived from an HTTP query string; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Is Tainted From Request Url {#is-tainted-from-request-url}

Information about whether the tainted parts originate from the request URL.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_request_url.impact_cvss</code><br>How request URL tainting changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_tainted_from_request_url.value</code><br><code>true</code> if the final URL contains tainted parts originating from the request URL; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### Is Using SHA1 {#is-using-sha1}

Information about whether SHA1 is used in a weak hash.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@risk_details.is_using_sha1.impact_cvss</code><br>How SHA1 usage changes the CVSS scoring. Valid values: <code>riskier</code>, <code>neutral</code>, <code>safer</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@risk_details.is_using_sha1.value</code><br><code>true</code> if SHA1 is used in a weak hash; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Rule" level="h3" id="rule" %}}

How to discover a vulnerability. Vulnerability findings with rules indicate the vulnerability was detected in source code or running code. Rules are also used for non-vulnerability findings such as misconfigurations or API security.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>default_rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@rule.default_rule_id</code><br>Default rule identifier of the rule. Empty if it's a custom rule.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@rule.id</code><br>Identifier of the rule that generated the finding.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@rule.name</code><br>Name of the rule that generated the finding.</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@rule.type</code><br>Type of the rule that generated the finding.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@rule.version</code><br>Version of the rule that generated the finding.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Runtime Context" level="h3" id="runtime-context" %}}

Groups attributes related to runtime context.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>database_monitoring</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@runtime_context.database_monitoring</code><br>Contains database monitoring context associated with the finding.</td>
    </tr>
    <tr>
      <td><code>is_available</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@runtime_context.is_available</code><br><code>true</code> 결과에 런타임 컨텍스트가 있는 경우: 실행 중인 서비스에서 해당 결과가 감지되었거나 정적 결과에 관련 서비스가 있는 경우입니다. <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>span_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.span_id</code><br>Span identifier where the finding was detected. Available only for IAST (Interactive Application Security Testing).</td>
    </tr>
    <tr>
      <td><code>stacktrace_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.stacktrace_id</code><br>Stack trace identifier where the finding was detected. Available only for IAST (Interactive Application Security Testing).</td>
    </tr>
    <tr>
      <td><code>trace_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.trace_id</code><br>Trace identifier where the finding was detected. Available only for IAST (Interactive Application Security Testing).</td>
    </tr>
    <tr>
      <td><code>vulnerable_services</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@runtime_context.vulnerable_services</code><br>Lists running service versions affected by the finding, each identified by deployment environment, version, and Git commit SHA.</td>
    </tr>
  </tbody>
</table>

### Database Monitoring {#database-monitoring}

Contains database monitoring context associated with the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>database_instances</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@runtime_context.database_monitoring.database_instances</code><br>Identifiers for the database instances affected by the finding.</td>
    </tr>
    <tr>
      <td><code>query_signature</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.database_monitoring.query_signature</code><br>Hash of the normalized SQL query associated with the finding.</td>
    </tr>
  </tbody>
</table>

### Vulnerable Services {#vulnerable-services}

Lists running service versions affected by the finding, each identified by deployment environment, version, and Git commit SHA.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>commit_sha</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.vulnerable_services.commit_sha</code><br>Contains the Git commit SHA of the vulnerable service.</td>
    </tr>
    <tr>
      <td><code>env</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.vulnerable_services.env</code><br>Indicates the deployment environment of the vulnerable service (for example, <code>prod</code>, <code>staging</code>).</td>
    </tr>
    <tr>
      <td><code>service_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.vulnerable_services.service_name</code><br>Contains the name of the vulnerable service.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@runtime_context.vulnerable_services.version</code><br>Contains the version identifier of the vulnerable service.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Secret" level="h3" id="secret" %}}

Information specific to secret findings, such as the secret's validation status.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>is_git_history_only</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@secret.is_git_history_only</code><br><code>true</code> if the secret appears only in past commits and not at the branch <code>HEAD</code>; <code>false</code> if the secret is present at <code>HEAD</code>.</td>
    </tr>
    <tr>
      <td><code>validation_status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@secret.validation_status</code><br>Result of attempting to validate if the secret is active.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Sensitive Data" level="h3" id="sensitive-data" %}}

Sensitive Data 결과에 특화된 속성입니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>match_action_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@sensitive_data.match_action_type</code><br>Indicates the match action configured on the Sensitive Data Scanner rule, such as <code>redact</code> 또는 <code>hash</code>.</td>
    </tr>
    <tr>
      <td><code>unstable</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@sensitive_data.unstable</code><br>Sensitive Data 결과에 대한 미리 보기 속성을 포함합니다. 이러한 속성은 예고 없이 변경될 수 있습니다.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Service" level="h3" id="service" %}}

Information about the service where the finding was detected, including its name and source code metadata.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git_commit_sha</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@service.git_commit_sha</code><br>Git commit SHA of the latest commit where the finding was detected for the service. Available only when Source Code Integration is configured.</td>
    </tr>
    <tr>
      <td><code>git_repository_url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@service.git_repository_url</code><br>URL of the Git repository for the service associated with the finding. Available only when Source Code Integration is configured.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@service.name</code><br>Name of the service where the finding was detected.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Severity Details" level="h3" id="severity-details" %}}

Detailed severity information for the finding, including base and adjusted severity.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>adjusted</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@severity_details.adjusted</code><br>Adjusted severity of the finding after accounting for contextual or environmental factors.</td>
    </tr>
    <tr>
      <td><code>base</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@severity_details.base</code><br>Base severity of the finding as defined by the original rule, advisory, or scanner, before any contextual adjustments.</td>
    </tr>
    <tr>
      <td><code>user_adjusted</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@severity_details.user_adjusted</code><br>Severity of the finding after application of user-defined severity modifications.</td>
    </tr>
  </tbody>
</table>

### Adjusted {#adjusted}

Adjusted severity of the finding after accounting for contextual or environmental factors.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>Path:</strong> <code>@severity_details.adjusted.score</code><br>Numeric severity score (CVSS scale).</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity_details.adjusted.value</code><br>Severity level. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@severity_details.adjusted.value_id</code><br>Numeric representation of the severity. Values: <code>critical</code> = <code>10</code>, <code>high</code> = <code>9</code>, <code>medium</code> = <code>7</code>, <code>low</code> = <code>4</code>, <code>none</code> = <code>0</code>.</td>
    </tr>
    <tr>
      <td><code>vector</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity_details.adjusted.vector</code><br>CVSS vector string.</td>
    </tr>
  </tbody>
</table>

### Base {#base-2}

Base severity of the finding as defined by the original rule, advisory, or scanner, before any contextual adjustments.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>Path:</strong> <code>@severity_details.base.score</code><br>Numeric severity score (CVSS scale).</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity_details.base.value</code><br>Severity level. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@severity_details.base.value_id</code><br>Numeric representation of the severity. Values: <code>critical</code> = <code>10</code>, <code>high</code> = <code>9</code>, <code>medium</code> = <code>7</code>, <code>low</code> = <code>4</code>, <code>none</code> = <code>0</code>.</td>
    </tr>
    <tr>
      <td><code>vector</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity_details.base.vector</code><br>CVSS vector string.</td>
    </tr>
  </tbody>
</table>

### User Adjusted {#user-adjusted}

Severity of the finding after application of user-defined severity modifications.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>Path:</strong> <code>@severity_details.user_adjusted.score</code><br>Numeric severity score (CVSS scale).</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@severity_details.user_adjusted.value</code><br>Severity level. Valid values: <code>critical</code>, <code>high</code>, <code>medium</code>, <code>low</code>, <code>info</code>, <code>none</code>, <code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@severity_details.user_adjusted.value_id</code><br>Numeric representation of the severity. Values: <code>critical</code> = <code>10</code>, <code>high</code> = <code>9</code>, <code>medium</code> = <code>7</code>, <code>low</code> = <code>4</code>, <code>none</code> = <code>0</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Vulnerability" level="h3" id="vulnerability" %}}

Information specific to vulnerabilities.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cisa</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.cisa</code><br>Cybersecurity and Infrastructure Security Agency (CISA) metadata for the vulnerability.</td>
    </tr>
    <tr>
      <td><code>confidence</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.confidence</code><br>The assessed likelihood of the vulnerability being a true positive.</td>
    </tr>
    <tr>
      <td><code>confidence_reason</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.confidence_reason</code><br>The rationale behind the assigned confidence level.</td>
    </tr>
    <tr>
      <td><code>cwes</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@vulnerability.cwes</code><br>CWE (Common Weakness Enumeration) identifier associated with the vulnerability. Each entry must use the <code>CWE-&lt;id&gt;</code> format (for example, <code>CWE-416</code>).</td>
    </tr>
    <tr>
      <td><code>first_commit</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.first_commit</code><br>The commit in which the vulnerability was first introduced.</td>
    </tr>
    <tr>
      <td><code>hash</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.hash</code><br>SCA(Software Composition Analysis) 런타임 및 정적 분석 전반에서 동일한 취약점을 연관 짓는 데 사용되는 취약점 해시입니다. 특정 정적-런타임 결과 일치가 아닌 스캔 전반에서 동일한 취약점을 식별합니다.</td>
    </tr>
    <tr>
      <td><code>introduced_at_commit</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit</code><br>Contains details of the Git commit that introduced the vulnerability.</td>
    </tr>
    <tr>
      <td><code>introduced_in_images</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_in_images</code><br>취약한 패키지를 도입하는 이미지입니다. 귀속은 다음에서 식별된 이미지로 제한됩니다 <code>container_image</code> 체인. <code>is_inherited_from_base_image</code> 패키지가 기본 이미지에서 오는지 여부를 나타내며, 이 필드는 해당 이미지를 식별합니다. 도입하는 이미지 중 알려진 다이제스트가 없는 이미지가 있을 경우 표시되지 않습니다.</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@vulnerability.is_emerging</code><br><code>true</code> if the vulnerability is classified as an emerging threat; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_inherited_from_base_image</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@vulnerability.is_inherited_from_base_image</code><br><code>true</code> if the vulnerability originates in a base image layer, <code>false</code> if it originates in a layer added by the container image author.</td>
    </tr>
    <tr>
      <td><code>last_commit</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.last_commit</code><br>The commit in which the vulnerability was fixed.</td>
    </tr>
    <tr>
      <td><code>owasp_top10_years</code></td>
      <td>array (integer)</td>
      <td><strong>Path:</strong> <code>@vulnerability.owasp_top10_years</code><br>The years the vulnerability appeared in the OWASP Top 10 list of critical vulnerabilities.</td>
    </tr>
    <tr>
      <td><code>removed_at_commit</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit</code><br>Contains details of the Git commit that removed the vulnerability.</td>
    </tr>
    <tr>
      <td><code>stack</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.stack</code><br>The technological stack where the vulnerability was found.</td>
    </tr>
  </tbody>
</table>

### Cisa {#cisa}

취약점에 대한 Cybersecurity and Infrastructure Security Agency (CISA) 메타데이터입니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>bod2604_remediation_timeline</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.cisa.bod2604_remediation_timeline</code><br>Maximum time, in calendar days, to remediate the vulnerability under CISA Binding Operational Directive (BOD) 26-04. Valid values: <code>three_days_and_forensic_triage</code>, <code>three_days</code>, <code>fourteen_days</code>, <code>sixty_days</code>, <code>fix_on_system_upgrade</code>. Datadog recomputes this value when CISA or exposure inputs change.</td>
    </tr>
    <tr>
      <td><code>kev_added_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@vulnerability.cisa.kev_added_at</code><br>Timestamp in milliseconds (UTC) when the vulnerability was added to the CISA Known Exploited Vulnerabilities (KEV) catalog.</td>
    </tr>
  </tbody>
</table>

### Introduced At Commit {#introduced-at-commit}

Contains details of the Git commit that introduced the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.author</code><br>Contains details about the original author of the commit.</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.committer</code><br>Contains details about the person who applied the commit to the repository.</td>
    </tr>
    <tr>
      <td><code>message</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.message</code><br>Contains the Git commit message.</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.sha</code><br>Git commit identifier (SHA).</td>
    </tr>
  </tbody>
</table>

### Author {#author-1}

Contains details about the original author of the commit.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.author.authored_at</code><br>Timestamp in milliseconds (UTC) when the original changes were made.</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.author.email</code><br>Email address of the commit author.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.author.name</code><br>Name of the commit author.</td>
    </tr>
  </tbody>
</table>

### Committer {#committer-1}

Contains details about the person who applied the commit to the repository.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.committer.committed_at</code><br>Timestamp in milliseconds (UTC) when the changes were last significantly modified (for example, during a rebase or amend operation).</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.committer.email</code><br>Email address of the committer.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_at_commit.committer.name</code><br>Name of the committer.</td>
    </tr>
  </tbody>
</table>

### 취약한 패키지가 도입된 이미지 {#introduced-in-images}

취약한 패키지를 도입하는 이미지입니다. 귀속은 `container_image` 체인에서 식별된 이미지로 제한됩니다. `is_inherited_from_base_image`는 패키지가 기본 이미지에서 오는지 여부를 나타내며, 이 필드는 해당 이미지를 식별합니다. 도입하는 이미지 중 알려진 다이제스트가 없는 이미지가 있을 경우 표시되지 않습니다.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_in_images.catalog_source</code><br>참조된 이미지가 식별된 카탈로그입니다. Valid values: <code>public_catalog</code>, <code>private_registry</code>. 값은 <code>catalog_source</code> 해당 이미지의 <code>container_image</code> 체인에 있는 값과 같습니다. 소스를 확인할 수 없는 경우 표시되지 않습니다.</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@vulnerability.introduced_in_images.repo_digests</code><br>저장소 다이제스트 (<code>sha256:...</code>)는 이미지의 것입니다. 목록은 <code>repo_digests</code> 참조된 이미지의 <code>container_image</code> 체인에 있는 값과 같습니다.</td>
    </tr>
  </tbody>
</table>

### Removed At Commit {#removed-at-commit}

Contains details of the Git commit that removed the vulnerability.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.author</code><br>Contains details about the original author of the commit.</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.committer</code><br>Contains details about the person who applied the commit to the repository.</td>
    </tr>
    <tr>
      <td><code>message</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.message</code><br>Contains the Git commit message.</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.sha</code><br>Git commit identifier (SHA).</td>
    </tr>
  </tbody>
</table>

### Author {#author-2}

Contains details about the original author of the commit.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.author.authored_at</code><br>Timestamp in milliseconds (UTC) when the original changes were made.</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.author.email</code><br>Email address of the commit author.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.author.name</code><br>Name of the commit author.</td>
    </tr>
  </tbody>
</table>

### Committer {#committer-2}

Contains details about the person who applied the commit to the repository.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.committer.committed_at</code><br>Timestamp in milliseconds (UTC) when the changes were last significantly modified (for example, during a rebase or amend operation).</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.committer.email</code><br>Email address of the committer.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.removed_at_commit.committer.name</code><br>Name of the committer.</td>
    </tr>
  </tbody>
</table>

### Stack {#stack}

The technological stack where the vulnerability was found.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ecosystem</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.stack.ecosystem</code><br>The package management ecosystem or source registry the vulnerable component originated from.</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@vulnerability.stack.language</code><br>The language where the vulnerability was found.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Workflow" level="h3" id="workflow" %}}

All mutable information related to the management of a finding after it was detected. Includes fields that can be updated manually through the UI or automatically through pipelines.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>auto_closed_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.auto_closed_at</code><br>Timestamp in milliseconds (UTC) when the finding was automatically closed by the system.</td>
    </tr>
    <tr>
      <td><code>automations</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@workflow.automations</code><br>Information about any automation rules that apply to the finding.</td>
    </tr>
    <tr>
      <td><code>due_date</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.due_date</code><br>Due date rule applied to the finding.</td>
    </tr>
    <tr>
      <td><code>integrations</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations</code><br>Integrations like Jira, Case Management, or ServiceNow used to triage and remediate the finding.</td>
    </tr>
    <tr>
      <td><code>mute</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.mute</code><br>Muting information and metadata.</td>
    </tr>
    <tr>
      <td><code>severity_override</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override</code><br>Metadata about user-defined severity modifications applied to the finding.</td>
    </tr>
    <tr>
      <td><code>triage</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.triage</code><br>Assignment and status information. Assignment may be synchronized with case or Jira information.</td>
    </tr>
  </tbody>
</table>

### Automations {#automations}

Information about any automation rules that apply to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.automations.rule_id</code><br>Unique identifier for the automation rule.</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.automations.rule_name</code><br>Human-readable name of the automation rule applying to the finding.</td>
    </tr>
    <tr>
      <td><code>rule_type</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.automations.rule_type</code><br>Type of the automation rule applying to the finding. Valid values: <code>due_date</code>, <code>mute</code>, <code>security_inbox</code>, <code>severity_modifier</code>, <code>ticket_creation</code>.</td>
    </tr>
  </tbody>
</table>

### Due Date {#due-date}

Due date rule applied to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>due_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.due_date.due_at</code><br>Timestamp in milliseconds (UTC) for the finding's due date.</td>
    </tr>
    <tr>
      <td><code>is_overdue</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@workflow.due_date.is_overdue</code><br><code>true</code> if the due date has been reached; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.due_date.rule_id</code><br>Unique identifier for the due date rule applied to the finding.</td>
    </tr>
  </tbody>
</table>

### Integrations {#integrations}

Integrations like Jira, Case Management, or ServiceNow used to triage and remediate the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cases</code></td>
      <td>array (object)</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases</code><br>Array of cases attached to the finding.</td>
    </tr>
    <tr>
      <td><code>jira</code></td>
      <td>array (string)</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.jira</code><br>Jira issue keys attached to the finding in the format <code>&lt;PROJECT&gt;-&lt;NUMBER&gt;</code> (for example, <code>PROJ-123</code>).</td>
    </tr>
  </tbody>
</table>

### Cases {#cases}

Array of cases attached to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>assignee</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.assignee</code><br>User assigned to the case.</td>
    </tr>
    <tr>
      <td><code>created_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.created_at</code><br>Timestamp in milliseconds (UTC) when the case was created.</td>
    </tr>
    <tr>
      <td><code>created_by</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.created_by</code><br>User who created the case.</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.id</code><br>Unique identifier of the case in UUID format.</td>
    </tr>
    <tr>
      <td><code>jira_issue</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.jira_issue</code><br>Jira issue attached to the case.</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.key</code><br>Human-readable identifier for the case in the format <code>PROJECT-NUMBER</code> (for example, <code>CSMINV-66</code>).</td>
    </tr>
    <tr>
      <td><code>linear_issue</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.linear_issue</code><br>Linear issue attached to the case.</td>
    </tr>
    <tr>
      <td><code>servicenow_ticket</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.servicenow_ticket</code><br>ServiceNow ticket attached to the case.</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.status</code><br>Status of the case.</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.title</code><br>Title of the case.</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.updated_at</code><br>Timestamp in milliseconds (UTC) when the case was last updated.</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.updated_by</code><br>User who last updated the case.</td>
    </tr>
  </tbody>
</table>

### Assignee {#assignee}

User assigned to the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.assignee.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.assignee.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

### Created By {#created-by}

User who created the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.created_by.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.created_by.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

### Jira Issue {#jira-issue}

Jira issue attached to the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.jira_issue.key</code><br>Jira issue identifier in the format <code>PROJECT-NUMBER</code> (for example, <code>CSMSEC-103991</code>).</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.jira_issue.status</code><br>Current status of the Jira issue.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.jira_issue.url</code><br>Full URL to the Jira issue.</td>
    </tr>
  </tbody>
</table>

### Linear Issue {#linear-issue}

Linear issue attached to the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.linear_issue.key</code><br>Linear issue identifier in the format <code>TEAM-NUMBER</code> (for example, <code>SEC-42</code>).</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.linear_issue.status</code><br>Current status of the Linear issue.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.linear_issue.url</code><br>Full URL to the Linear issue.</td>
    </tr>
  </tbody>
</table>

### Servicenow Ticket {#servicenow-ticket}

ServiceNow ticket attached to the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>state</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.servicenow_ticket.state</code><br>Current state of the ServiceNow ticket.</td>
    </tr>
    <tr>
      <td><code>sys_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.servicenow_ticket.sys_id</code><br>ServiceNow 32-character hexadecimal ticket identifier (for example, 9f8c7e2d3b4a5c6d7e8f9a0b1c2d3e4f).</td>
    </tr>
    <tr>
      <td><code>table_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.servicenow_ticket.table_name</code><br>The name of the table where the ticket is stored. Valid values: <code>incident</code>, <code>em_event</code>.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.servicenow_ticket.url</code><br>Direct URL to the ServiceNow ticket.</td>
    </tr>
  </tbody>
</table>

### Updated By {#updated-by}

User who last updated the case.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.updated_by.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.integrations.cases.updated_by.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

### Mute {#mute}

Muting information and metadata.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.description</code><br>Free-text explanation for why the finding was muted.</td>
    </tr>
    <tr>
      <td><code>expire_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.mute.expire_at</code><br>Timestamp in milliseconds (UTC) when the mute expires. If not set, the mute is permanent.</td>
    </tr>
    <tr>
      <td><code>is_muted</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@workflow.mute.is_muted</code><br><code>true</code> if the finding is muted; <code>false</code> if it is active.</td>
    </tr>
    <tr>
      <td><code>is_muted_by_rule</code></td>
      <td>boolean</td>
      <td><strong>Path:</strong> <code>@workflow.mute.is_muted_by_rule</code><br><code>true</code> if the finding is muted by an automation rule; <code>false</code> otherwise. If <code>true</code>, the relevant automation rule is referenced in the workflow.automations section.</td>
    </tr>
    <tr>
      <td><code>muted_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.mute.muted_at</code><br>Timestamp in milliseconds (UTC) when the finding was muted.</td>
    </tr>
    <tr>
      <td><code>muted_by</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.mute.muted_by</code><br>User who muted the finding.</td>
    </tr>
    <tr>
      <td><code>reason</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.reason</code><br>Reason provided for muting the finding. Valid values: <code>none</code>, <code>no_pending_fix</code>, <code>human_error</code>, <code>no_longer_accepted_risk</code>, <code>other</code>, <code>pending_fix</code>, <code>false_positive</code>, <code>accepted_risk</code>, <code>no_fix</code>, <code>duplicate</code>, <code>risk_accepted</code>, <code>muted_in_code</code>.</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.rule_id</code><br>Unique identifier for the automation rule that muted the finding. Only set when <code>is_muted_by_rule</code> is <code>true</code>.</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.rule_name</code><br>Human-readable name of the automation rule that muted the finding. Only set when <code>is_muted_by_rule</code> is <code>true</code>.</td>
    </tr>
  </tbody>
</table>

### Muted By {#muted-by}

User who muted the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.muted_by.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.mute.muted_by.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

### Severity Override {#severity-override}

Metadata about user-defined severity modifications applied to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.description</code><br>Description of the user-defined severity modification applied to the finding.</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.rule_id</code><br>Identifier of the severity modifier automation rule that applied this severity override. Only set when the override was applied by an automation rule.</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.rule_name</code><br>Name of the severity modifier automation rule that applied this severity override. Only set when the override was applied by an automation rule.</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.updated_at</code><br>Timestamp in milliseconds (UTC) when the manual severity override was applied.</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.updated_by</code><br>User who applied the manual severity override.</td>
    </tr>
  </tbody>
</table>

### Updated By {#updated-by-1}

User who applied the manual severity override.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.updated_by.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.severity_override.updated_by.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

### Triage {#triage}

Assignment and status information. Assignment may be synchronized with case or Jira information.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>assignee</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee</code><br>User assigned to the finding.</td>
    </tr>
  </tbody>
</table>

### Assignee {#assignee-1}

User assigned to the finding.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.id</code><br>Unique identifier in UUID format for the assignee.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.name</code><br>Display name of the assignee.</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.updated_at</code><br>Timestamp in milliseconds (UTC) when the assignee was last modified.</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.updated_by</code><br>User who last modified the assignee.</td>
    </tr>
  </tbody>
</table>

### Updated By {#updated-by-2}

User who last modified the assignee.

<table>
  <thead>
    <tr>
      <th style="width: 25%;">Attribute name</th>
      <th style="width: 15%;">Type</th>
      <th style="width: 60%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.updated_by.id</code><br>Unique identifier of the user in UUID format.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>Path:</strong> <code>@workflow.triage.assignee.updated_by.name</code><br>Display name of the user.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}