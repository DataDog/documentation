---
build:
  list: never
  render: never
---
{{% collapse-content title="基本属性" level="h3" id="core-attributes" %}}

これらの属性はすべてのセキュリティ検出結果に存在し、検出結果の基本的な性質とステータスを説明します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>additional_resources</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@additional_resources</code><br>追加リソース。例えば、AWS EC2 インスタンスには、追加リソースとしてセキュリティグループや Auto Scaling グループが含まれる場合があります。</td>
    </tr>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@base_severity</code><br>調整前の検出結果の基本重大度レベル。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@description</code><br>検出結果の人間が読める形式の説明。Markdown形式を含めることができます。</td>
    </tr>
    <tr>
      <td><code>detection_changed_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@detection_changed_at</code><br>検出結果の評価または検出状態が最後に変更された日時（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>exposure_time_seconds</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@exposure_time_seconds</code><br>検出結果が最初に検出されてから最後にクローズされるまでの経過時間（秒単位）を示します。</td>
    </tr>
    <tr>
      <td><code>finding_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@finding_id</code><br>検出結果の一意の識別子。</td>
    </tr>
    <tr>
      <td><code>finding_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@finding_type</code><br>検出結果のカテゴリ。有効な値:<code>api_security</code>,<code>attack_path</code>,<code>runtime_code_vulnerability</code>,<code>static_code_vulnerability</code>,<code>host_and_container_vulnerability</code>,<code>iac_misconfiguration</code>,<code>identity_risk</code>,<code>library_vulnerability</code>,<code>misconfiguration</code>,<code>secret</code>,<code>workload_activity</code>,<code>sensitive_data</code>,<code>code_quality</code>,<code>security_testing</code>.</td>
    </tr>
    <tr>
      <td><code>first_seen_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@first_seen_at</code><br>検出結果が最初に検出された日時（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>is_in_security_inbox</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@is_in_security_inbox</code><br><code>true</code> 検出結果が [Security Inbox](セキュリティインボックス) に表示される場合は; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>last_detected_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@last_detected_at</code><br>検出結果プラットフォームが最後の検出を受信した時点の検出タイムスタンプ（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>last_seen_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@last_seen_at</code><br>検出結果が最後に検出された時点のタイムスタンプ（ミリ秒、UTC）。</td>
    </tr>
    <tr>
      <td><code>origin</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@origin</code><br>エージェントレススキャン、APM(アプリケーションパフォーマンスモニタリング)、SCA(ソフトウェア構成分析)、CI(継続的インテグレーション) など、検出結果を生成した検出元。</td>
    </tr>
    <tr>
      <td><code>related_services</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@related_services</code><br>Source Code Integration から推定されるサービス(SAST の検出結果など)。</td>
    </tr>
    <tr>
      <td><code>resource_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@resource_id</code><br>検出結果の影響を受けるリソースの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@resource_name</code><br>検出結果の影響を受けるリソースの人間が読める形式の名前。</td>
    </tr>
    <tr>
      <td><code>resource_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@resource_type</code><br>リソースのタイプ。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity</code><br>Datadog による調整およびユーザー定義の重大度の変更を適用した後の、検出結果の最終的な重大度レベル。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>source_finding_raw_data</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@source_finding_raw_data</code><br>検出結果を生成したサードパーティ統合からの生データ。</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@status</code><br>検出結果のワークフローステータス。有効な値:<code>open</code>,<code>muted</code>,<code>auto_closed</code>,<code>resolved</code>,<code>in-progress</code>.</td>
    </tr>
    <tr>
      <td><code>time_to_acknowledge</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@time_to_acknowledge</code><br>検出結果が最初に検出されてから、担当者への割り当てまたはチケットの作成によって確認されるまでの時間(秒)。</td>
    </tr>
    <tr>
      <td><code>time_to_resolution</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@time_to_resolution</code><br>検出結果が最初に検出されてから、解決されるまでの時間（秒）。</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@title</code><br>検出結果の人間が読める形式のタイトル。</td>
    </tr>
  </tbody>
</table>

### 追加リソース {#additional-resources}

追加リソース。例えば、AWS EC2 インスタンスには、追加リソースとしてセキュリティグループや Auto Scaling グループが含まれる場合があります。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>category</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@additional_resources.category</code><br>追加リソースのカテゴリ。有効な値:<code>cloud_resource</code>,<code>k8s</code>,<code>host</code>,<code>service</code>,<code>git</code>,<code>iac_resource</code>,<code>serverless_function</code>.</td>
    </tr>
    <tr>
      <td><code>configuration</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@additional_resources.configuration</code><br>追加リソースの構成。</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@additional_resources.key</code><br>リソースがクラウドに基づく場合の追加リソースの正規クラウドリソース識別子(CCRID)(例えば、 <code>category</code> が <code>cloud_resource</code>).このフィールドは、次のようなクラウド以外のカテゴリでは省略される場合があります <code>k8s</code>,<code>host</code>,<code>service</code>、または <code>git</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="アドバイザリ" level="h3" id="advisory" %}}

脆弱性を特定のソフトウェアバージョンのセットに関連付けます。アドバイザリを伴う脆弱性の調査結果は、（通常はSBOMを通じて）ソフトウェアの脆弱なバージョンが検出されたことを示します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>aliases</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@advisory.aliases</code><br>他のエンティティによって作成された、同一の脆弱性を指す追加の識別子。</td>
    </tr>
    <tr>
      <td><code>cve</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@advisory.cve</code><br>セキュリティ脆弱性について世界的に認められている主要な識別子で、 <code>CVE-YYYY-NNNN</code> format.</td>
    </tr>
    <tr>
      <td><code>first_remediation_available_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@advisory.first_remediation_available_at</code><br>アドバイザリに対する最初の修正が利用可能になった日時（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@advisory.id</code><br>アドバイザリの内部識別子。</td>
    </tr>
    <tr>
      <td><code>modified_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@advisory.modified_at</code><br>アドバイザリが最後に更新された日時（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@advisory.published_at</code><br>アドバイザリが公開された日時（UTC、ミリ秒単位）。</td>
    </tr>
    <tr>
      <td><code>summary</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@advisory.summary</code><br>アドバイザリの短い概要。</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@advisory.type</code><br>アドバイザリのタイプ。有効な値:<code>component_with_known_vulnerability</code>,<code>unmaintained</code>,<code>end_of_life</code>,<code>dangerous_workflows</code>,<code>risky_license</code>,<code>malicious_package</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="API エンドポイント" level="h3" id="api-endpoint" %}}

HTTP エンドポイントの表現。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>method</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@api_endpoint.method</code><br>エンドポイントのメソッド(HTTP 動詞または gRPC メソッド)。</td>
    </tr>
    <tr>
      <td><code>operation_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@api_endpoint.operation_name</code><br>サービスへのエントリーポイントの名前(例: <code>http.request</code>,<code>grpc.server</code>).</td>
    </tr>
    <tr>
      <td><code>path</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@api_endpoint.path</code><br>エンドポイントの相対テンプレートパス。</td>
    </tr>
    <tr>
      <td><code>request_path</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@api_endpoint.request_path</code><br>エンドポイントの相対パス。</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@api_endpoint.resource_name</code><br>次の形式のエンドポイントの内部識別子 <code>&lt;method&gt; &lt;path&gt;</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="クラウドリソース" level="h3" id="cloud-resource" %}}

検出結果の影響を受けるクラウドリソースを識別する属性。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.account</code><br>クラウドリソースを所有するクラウドアカウント (例: AWS (Amazon Web Services) アカウント、Azure サブスクリプション、GCP (Google Cloud Platform) プロジェクト、OCI (Oracle Cloud Infrastructure) テナンシー)。</td>
    </tr>
    <tr>
      <td><code>account_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.account_name</code><br>リソースを所有するクラウドアカウントの人が読める名前。</td>
    </tr>
    <tr>
      <td><code>category</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.category</code><br>リソースタイプが属するカテゴリ。</td>
    </tr>
    <tr>
      <td><code>cloud_provider</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.cloud_provider</code><br>リソースをホストしているクラウドプロバイダー。有効な値: <code>aws</code>,<code>azure</code>,<code>gcp</code>,<code>oci</code>.</td>
    </tr>
    <tr>
      <td><code>cloud_provider_url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.cloud_provider_url</code><br>クラウドプロバイダーコンソール内のリソースへのリンク。</td>
    </tr>
    <tr>
      <td><code>configuration</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@cloud_resource.configuration</code><br>クラウドプロバイダーによって返される、クラウドリソースの構成。リソースタイプごとのプロバイダーの属性が含まれるため、属性はリソースタイプによって異なります。クエリは任意の属性でフィルタリングできます。例えば、 <code>@cloud_resource.configuration.architecture</code> 対象： <code>aws_ec2_instance</code> resources.</td>
    </tr>
    <tr>
      <td><code>context</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@cloud_resource.context</code><br>クラウドリソースのコンテキスト。</td>
    </tr>
    <tr>
      <td><code>display_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.display_name</code><br>リソースの表示名。</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.key</code><br>正規クラウドリソース識別子 (CCRID)。</td>
    </tr>
    <tr>
      <td><code>public_accessibility_paths</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@cloud_resource.public_accessibility_paths</code><br>パブリックインターネットからリソースにアクセス可能なネットワークパス。</td>
    </tr>
    <tr>
      <td><code>public_port_ranges</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@cloud_resource.public_port_ranges</code><br>パブリックインターネットに公開されているリソース上のポート範囲。</td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@cloud_resource.region</code><br>リソースが配置されているクラウドリージョン。</td>
    </tr>
  </tbody>
</table>

### パブリックポート範囲 {#public-port-ranges}

パブリックインターネットに公開されているリソース上のポート範囲。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>from_port</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@cloud_resource.public_port_ranges.from_port</code><br>公開範囲の開始ポート番号。</td>
    </tr>
    <tr>
      <td><code>to_port</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@cloud_resource.public_port_ranges.to_port</code><br>公開範囲の終了ポート番号。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="コードの場所" level="h3" id="code-location" %}}

検出結果が存在するファイルと行番号を特定する属性。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@code_location.column_end</code><br>終了列位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@code_location.column_start</code><br>開始列位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@code_location.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@code_location.is_test_file</code><br><code>true</code> コードファイルがテストファイルである場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@code_location.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@code_location.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@code_location.symbol</code><br>コードの位置にあるシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@code_location.url</code><br>コードの位置を強調表示して、オンラインでファイルを表示するための URL (GitHub など)。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="コンプライアンス" level="h3" id="compliance" %}}

コンプライアンスルールや評価 (`pass`/`fail`) など、コンプライアンスの検出結果に固有の情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>agent</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@compliance.agent</code><br>検出結果を生成したコンプライアンスエージェントに関するメタデータ。</td>
    </tr>
    <tr>
      <td><code>evaluation</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.evaluation</code><br>コンプライアンス評価結果。有効な値: <code>pass</code> (リソースが適切に構成されている場合)、<code>fail</code> (リソースの構成に誤りがある場合)。</td>
    </tr>
    <tr>
      <td><code>frameworks</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@compliance.frameworks</code><br>検出結果にマッピングされたコンプライアンスフレームワーク。</td>
    </tr>
  </tbody>
</table>

### エージェント {#agent}

検出結果を生成したコンプライアンスエージェントに関するメタデータ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>agent_framework_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.agent.agent_framework_id</code><br>エージェントが使用したコンプライアンスフレームワークの識別子。</td>
    </tr>
    <tr>
      <td><code>agent_rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.agent.agent_rule_id</code><br>検出結果をトリガーしたエージェントルールの識別子。</td>
    </tr>
    <tr>
      <td><code>agent_version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.agent.agent_version</code><br>検出結果を生成したコンプライアンスエージェントのバージョン。</td>
    </tr>
    <tr>
      <td><code>data</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@compliance.agent.data</code><br>コンプライアンスエージェントの評価によって生成された追加データ。</td>
    </tr>
    <tr>
      <td><code>evaluator</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.agent.evaluator</code><br>コンプライアンスの検出結果を評価した評価器の名前。</td>
    </tr>
  </tbody>
</table>

### フレームワーク {#frameworks}

検出結果にマッピングされたコンプライアンスフレームワーク。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>control</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.frameworks.control</code><br>コンプライアンスフレームワーク内の管理策の識別子。</td>
    </tr>
    <tr>
      <td><code>framework</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.frameworks.framework</code><br>コンプライアンスフレームワークの識別子 (例: <code>cis</code>,<code>pci-dss</code>).</td>
    </tr>
    <tr>
      <td><code>is_default</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@compliance.frameworks.is_default</code><br><code>true</code> これが検出結果のデフォルトのフレームワークマッピングである場合、<code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>requirement</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.frameworks.requirement</code><br>管理策内の要件の識別子。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@compliance.frameworks.version</code><br>コンプライアンスフレームワークのバージョン。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="コンテナイメージ" level="h3" id="container-image" %}}

レジストリ、リポジトリ、ダイジェストの情報を含む、検出結果が見つかったコンテナイメージ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>architectures</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.architectures</code><br>コンテナイメージに関連付けられたアーキテクチャ。</td>
    </tr>
    <tr>
      <td><code>base_image</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@container_image.base_image</code><br>このコンテナイメージの基盤となるベースイメージ。ベースイメージ自体もコンテナイメージであり、独自の <code>base_image</code>。ベースイメージが特定されない場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>built_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@container_image.built_at</code><br>コンテナイメージがビルドされた時刻をミリ秒単位で表すタイムスタンプ (UTC(協定世界時))。ビルド時刻が不明な場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.catalog_source</code><br>コンテナイメージが特定された場所を示します。有効な値: <code>public_catalog</code>,<code>private_registry</code>.<code>public_catalog</code> Datadog の公開イメージカタログからイメージが特定された場合。<code>private_registry</code> 組織のプライベートレジストリ (そこに保存されている公開イメージのコピーを含む) からイメージが特定された場合。ソースを特定できない場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>git_repository_url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.git_repository_url</code><br>コンテナイメージのビルドに使用されたコードの Git リポジトリの URL。Source Code Integration が設定されている場合にのみ利用可能です。</td>
    </tr>
    <tr>
      <td><code>image_layer_diff_ids</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.image_layer_diff_ids</code><br>イメージレイヤーの Diff ID を、適用された順に示します。各 Diff ID は、圧縮されていないレイヤーの内容の SHA256 です。</td>
    </tr>
    <tr>
      <td><code>image_layer_digests</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.image_layer_digests</code><br>イメージレイヤーのダイジェストを、適用された順に示します。各ダイジェストは、圧縮されたレイヤーのブロブの SHA256 です。</td>
    </tr>
    <tr>
      <td><code>is_running_as_serverless_function</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@container_image.is_running_as_serverless_function</code><br><code>true</code> コンテナイメージがサーバーレス関数として実行されている場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.name</code><br>コンテナイメージのフルネーム。</td>
    </tr>
    <tr>
      <td><code>oses</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@container_image.oses</code><br>コンテナイメージに関連付けられたオペレーティングシステム。</td>
    </tr>
    <tr>
      <td><code>registries</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.registries</code><br>イメージが保存されている、またはプルされたコンテナレジストリ。</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.repo_digests</code><br>検出結果が見つかったコンテナイメージのリポジトリダイジェスト。</td>
    </tr>
    <tr>
      <td><code>repository</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.repository</code><br>コンテナイメージのリポジトリ。</td>
    </tr>
    <tr>
      <td><code>tags</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.tags</code><br>コンテナイメージ名のタグ部分 (例: <code>latest</code> または <code>1.2.3</code>).</td>
    </tr>
    <tr>
      <td><code>versions</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@container_image.versions</code><br>検出結果が見つかったコンテナイメージのバージョン。</td>
    </tr>
  </tbody>
</table>

### オペレーティングシステム {#operating-systems}

コンテナイメージに関連付けられたオペレーティングシステム。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.oses.name</code><br>オペレーティングシステム名。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@container_image.oses.version</code><br>オペレーティングシステムのバージョン。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="検出ツール" level="h3" id="detection-tool" %}}

検出結果を特定したツールまたはエンジンに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@detection_tool.name</code><br>検出結果を生成した検出ツールまたはエンジンの名前。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@detection_tool.version</code><br>検出結果を生成した検出ツールまたはエンジンのバージョン。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Git" level="h3" id="git" %}}

検出結果をソースコードのコンテキストにリンクする Git メタデータ。リポジトリ、ブランチ、コミット、作成者、コミッターに関する情報が含まれます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@git.author</code><br>コミットの元の作成者に関する詳細（名前、メールアドレス、作成タイムスタンプなど）が含まれます。コミットがリベース、チェリーピック、または再適用されても変更されません。</td>
    </tr>
    <tr>
      <td><code>branch</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.branch</code><br>検出結果に関連する Git ブランチの名前。</td>
    </tr>
    <tr>
      <td><code>codeowners</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@git.codeowners</code><br>GitHub などのプラットフォーム上で、SCM (ソースコード管理) プロバイダーの CODEOWNERS ファイルから抽出されたコードオーナーチーム。</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@git.committer</code><br>リポジトリに最後にコミットを適用した人物に関する詳細（名前、メールアドレス、コミットタイムスタンプなど）が含まれます。コミットがリベース、修正、または何かを使用して適用された場合、作成者と異なることがあります。 <code>git am</code>.</td>
    </tr>
    <tr>
      <td><code>default_branch</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.default_branch</code><br>Git リポジトリに対して定義されたデフォルトブランチ。</td>
    </tr>
    <tr>
      <td><code>is_default_branch</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@git.is_default_branch</code><br><code>true</code> 現在のブランチがリポジトリのデフォルトブランチである場合; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>repository_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.repository_id</code><br>Git リポジトリの正規化された識別子。</td>
    </tr>
    <tr>
      <td><code>repository_url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.repository_url</code><br>検出結果に関連する Git リポジトリの URL。</td>
    </tr>
    <tr>
      <td><code>repository_visibility</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.repository_visibility</code><br>リポジトリの可視性。有効な値: <code>public</code>,<code>private</code>,<code>not_detected</code>.</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.sha</code><br>Git コミット識別子 (SHA (Secure Hash Algorithm))。</td>
    </tr>
  </tbody>
</table>

### 作成者 {#author}

名前、メールアドレス、作成日時など、コミットの元の作成者に関する詳細が含まれます。コミットがリベース、チェリーピック、または再適用されても変更されません。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@git.author.authored_at</code><br>元の変更が行われた時刻をミリ秒単位で表したタイムスタンプ (UTC (協定世界時))。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.author.email</code><br>コミット作成者のメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.author.name</code><br>コミット作成者の名前。</td>
    </tr>
  </tbody>
</table>

### コミッター {#committer}

リポジトリに最後にコミットを適用した人物に関する詳細（名前、メールアドレス、コミット日時など）が含まれます。コミットがリベース、修正、または `git am` を使用して適用された場合、作成者と異なる可能性があります。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@git.committer.committed_at</code><br>変更が最後に大幅に修正された時刻をミリ秒単位で表したタイムスタンプ (UTC) (例: リベースや修正操作中)。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.committer.email</code><br>コミッターのメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@git.committer.name</code><br>コミッターの名前。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="ホスト" level="h3" id="host" %}}

検出事項が見つかったホストマシンに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>architectures</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@host.architectures</code><br>ホストに関連付けられたアーキテクチャ。</td>
    </tr>
    <tr>
      <td><code>cloud_provider</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.cloud_provider</code><br>ホストが属するクラウドプロバイダー。</td>
    </tr>
    <tr>
      <td><code>image</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.image</code><br>ホストの構築に使用されたホストイメージの名前 (例: <code>ami-1234</code>).</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.key</code><br>Canonical Cloud Resource Identifier (CCRID)。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.name</code><br>ホスト名。</td>
    </tr>
    <tr>
      <td><code>os</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@host.os</code><br>ホスト上で実行されているオペレーティングシステムの属性。</td>
    </tr>
  </tbody>
</table>

### オペレーティングシステム {#operating-system}

ホスト上で実行されているオペレーティングシステムの属性。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.os.name</code><br>オペレーティングシステム名。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@host.os.version</code><br>オペレーティングシステムのバージョン。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="IaC (Infrastructure as Code) リソース" level="h3" id="iac-resource" %}}

検出結果に関連する Infrastructure as Code (IaC) リソースを識別する属性。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>change</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@iac_resource.change</code><br>Terraform プランが影響を受けるリソースに対して行う変更について説明します。プランのアクションが不明な場合は設定されません。つまり、検出結果のうち、 <code>detection_sources</code> 含める <code>plan</code> しかし、～がない <code>change</code> は、アクションが不明なプランの検出結果です。HCL (HashiCorp Configuration Language) ファイルでのみ検出された検出結果では、 <code>detection_sources</code> に設定され <code>hcl</code> のみであり、～は設定されません <code>change</code>。～の場合は設定されません <code>platform</code> が～ではない <code>terraform</code>.</td>
    </tr>
    <tr>
      <td><code>detection_sources</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@iac_resource.detection_sources</code><br>スキャナーが検出結果を検出した Terraform 入力の、ソート済みで重複のない一覧。有効な値: <code>hcl</code> HCL (HashiCorp Configuration Language) ファイルの場合、<code>plan</code> Terraform プランの場合。～の場合は設定されません <code>platform</code> が～ではない <code>terraform</code>。以前のスキャナーバージョンによって報告された検出結果には存在しない場合があります。</td>
    </tr>
    <tr>
      <td><code>module</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@iac_resource.module</code><br>影響を受けるリソースを含むモジュールと、スキャン対象のリポジトリがそのモジュールに到達する方法を説明します。</td>
    </tr>
    <tr>
      <td><code>platform</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.platform</code><br>脆弱性が検出された IaC (Infrastructure as Code) プラットフォーム (例: <code>terraform</code>,<code>kubernetes</code>).</td>
    </tr>
    <tr>
      <td><code>provider</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.provider</code><br>リソースが定義されている IaC (Infrastructure as Code) プロバイダー (例: <code>aws</code>,<code>gcp</code>,<code>azure</code>).</td>
    </tr>
  </tbody>
</table>

### 変更 {#change}

Terraform プランが影響を受けるリソースに対して行う変更を説明します。プランのアクションが不明な場合は設定されません。`detection_sources` に `plan` が含まれているにもかかわらず `change` がない検出結果は、アクションが不明なプランの検出結果です。HCL ファイルでのみ検出された検出結果は、`detection_sources` が `hcl` のみに設定され、`change` を持つことはありません。`platform` が `terraform` でない場合は設定されません。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>action</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.change.action</code><br>Terraform プランが影響を受けるリソースに対して行う変更を示します。有効な値: <code>create</code>,<code>update</code>,<code>replace</code>,<code>delete</code>,<code>forget</code>,<code>read</code> (データソースの読み取り)、<code>no_op</code> (変更なし)。<code>replace</code> 既存のオブジェクトを破棄するかTerraformの管理対象から除外し、その代わりに新しいオブジェクトを作成します。<code>forget</code> Terraform の状態からオブジェクトを削除しますが、インフラストラクチャは保持するため、インフラストラクチャの削除ではありません。複数のリソースインスタンスまたはプランからマージされた検出結果は、それらの最も重要なアクションを保持します: <code>replace</code>、その次に <code>create</code>,<code>update</code>、不明なアクション、<code>forget</code>,<code>delete</code>,<code>read</code>、そして <code>no_op</code>.<code>change</code> 最も重要なアクションが不明な場合は設定されません。</td>
    </tr>
    <tr>
      <td><code>is_importing</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@iac_resource.change.is_importing</code><br><code>true</code> プランが影響を受けるリソースを Terraform の状態にインポートする場合、アクションが何であれ (インポートは <code>no_op</code>)、<code>false</code> それ以外の場合。次の場合は必ず設定されます <code>change</code> が設定されている場合。マージされた検出結果は、 <code>true</code> そのプランの検出結果のいずれかでリソースがインポートされる場合に該当します。ただし、最も重要なアクションが不明な場合は、 <code>change</code> は設定されません。</td>
    </tr>
  </tbody>
</table>

### モジュール {#module}

影響を受けるリソースを含むモジュールと、スキャンされたリポジトリからそのモジュールに至る経路を説明します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>code_location</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@iac_resource.module.code_location</code><br>ルートに対する影響を受けるリソースの場所 <code>source</code>、またはスキャンされたリポジトリに対する場所（ <code>source_type</code> は <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>dependency_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.module.dependency_type</code><br>影響を受けるリソースを保持するモジュールにリポジトリがどのように到達するかを示します。有効な値: <code>direct</code> 1 つのモジュール呼び出しの場合、<code>transitive</code> 2 つ以上の場合。</td>
    </tr>
    <tr>
      <td><code>module_path</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong> <code>@iac_resource.module.module_path</code><br>リポジトリ宣言から影響を受けるリソースを保持するモジュールまでの、順序付けられたモジュール呼び出し。1 つのエントリを含み、 <code>direct</code> の場合は2つ以上のエントリを含み、 <code>transitive</code>。次の場合は存在しないことがあります: <code>direct</code> findings reported by earlier scanner versions.</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.name</code><br>(非推奨) 影響を受けるリソースを含むモジュールの Terraform ラベル。使用します <code>@iac_resource.module.module_path.name</code> instead.</td>
    </tr>
    <tr>
      <td><code>source</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.source</code><br>対象を含むリポジトリまたはパッケージの、正規化され、認証情報を含まないソース <code>code_location</code>(サブディレクトリを除く)。次の場合は設定されません:  <code>source_type</code> は <code>local</code>.</td>
    </tr>
    <tr>
      <td><code>source_type</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.source_type</code><br>ソースの種類 <code>code_location</code>。有効な値: <code>registry</code>,<code>git</code>,<code>local</code>.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.version</code><br>解決済みのレジストリバージョンまたは Git 参照 <code>source</code>。次の場合は設定されません:  <code>source_type</code> は <code>local</code>.</td>
    </tr>
  </tbody>
</table>

### コードの場所 {#code-location}

`source` のルートを基準とした影響を受けるリソースの場所、または `source_type` が `local` である場合はスキャン対象リポジトリのルートを基準とした場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.column_end</code><br>終了列の位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.column_start</code><br>開始列の位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.is_test_file</code><br><code>true</code> コードファイルがテストファイルの場合は、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.symbol</code><br>コード位置のシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.code_location.url</code><br>コードの場所を強調表示してファイルをオンラインで表示するための URL (GitHub など)。</td>
    </tr>
  </tbody>
</table>

### モジュールパス {#module-path}

リポジトリの宣言から影響を受けるリソースを含むモジュールまで、順序に沿って並んだモジュール呼び出し。`direct` には 1 つ、`transitive` には 2 つ以上のエントリが含まれます。以前のスキャナーバージョンで報告された `direct` の調査結果については、存在しない場合があります。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>code_location</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@iac_resource.module.module_path.code_location</code><br>モジュール呼び出しを宣言するリポジトリまたはパッケージのルートを基準とした、モジュール呼び出しの場所。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.module_path.name</code><br>モジュール呼び出しの Terraform ラベル。</td>
    </tr>
    <tr>
      <td><code>source</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.module_path.source</code><br>正規化された、認証情報を含まない呼び出し先モジュールのソース。</td>
    </tr>
    <tr>
      <td><code>source_type</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.module_path.source_type</code><br>呼び出し先モジュールが使用するソースの種類。有効な値: <code>registry</code>,<code>git</code>,<code>local</code>.</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@iac_resource.module.module_path.version</code><br>呼び出し先モジュールの解決済みのレジストリバージョンまたは Git 参照。</td>
    </tr>
  </tbody>
</table>

### コードの場所 {#code-location-1}

モジュール呼び出しを宣言するリポジトリまたはパッケージのルートを基準とした、モジュール呼び出しの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.column_end</code><br>終了列位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.column_start</code><br>開始列位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.is_test_file</code><br><code>true</code> コードファイルがテストファイルの場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.symbol</code><br>コード位置のシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@iac_resource.module.module_path.code_location.url</code><br>コード位置を強調表示して、オンライン(GitHub など)でファイルを表示するための URL(Uniform Resource Locator)。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="Kubernetes" level="h3" id="k8s" %}}

Kubernetes リソースに対して生成された検出結果に関する Kubernetes 情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cluster_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@k8s.cluster_id</code><br>Kubernetes クラスター識別子。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="メタデータ" level="h3" id="metadata" %}}

スキーマバージョンやソースコンテキストなど、検出結果に関する追加のメタデータ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>schema_version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@metadata.schema_version</code><br>検出結果に使用された検出結果スキーマのバージョンを示します。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="パッケージ" level="h3" id="package" %}}

パッケージマネージャー情報。パッケージマネージャーは、ソフトウェアパッケージのインストール、アップグレード、構成、および削除を自動化します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>additional_names</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@package.additional_names</code><br>同じソースパッケージから派生した複数のパッケージがクラウドの脆弱性の影響を受けた場合、影響を受ける追加のパッケージ名。</td>
    </tr>
    <tr>
      <td><code>declaration</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.declaration</code><br>パッケージ定義のコード内の位置。</td>
    </tr>
    <tr>
      <td><code>dependency_location_text</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.dependency_location_text</code><br>(非推奨) 脆弱なパッケージが宣言されているファイルパスなど、依存関係の場所のテキスト表現。使用します <code>custom.package.disk_locations</code> ディスク上のファイルパスには <code>custom.package.declaration</code> 、またはパッケージを宣言しているコードの場所にはを使用します。</td>
    </tr>
    <tr>
      <td><code>dependency_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.dependency_type</code><br>パッケージが直接依存関係か、推移的依存関係か、情報を取得できない場合はサポート対象外かを示します。</td>
    </tr>
    <tr>
      <td><code>disk_locations</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@package.disk_locations</code><br>パッケージが見つかったディスク上の場所。</td>
    </tr>
    <tr>
      <td><code>has_suid</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.has_suid</code><br><code>true</code> パッケージに SUID(Set User ID) ビットが設定されている場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_running</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.is_running</code><br><code>true</code> パッケージが現在実行中の場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_running_as_root</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.is_running_as_root</code><br><code>true</code> パッケージが現在 root として実行中の場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>loading_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.loading_type</code><br>コンポーネントが常に読み込まれて実行されるか(<code>hot</code>), まれに実行されるか(<code>cold</code>), またはオンデマンドで読み込まれるか(<code>lazy</code>).</td>
    </tr>
    <tr>
      <td><code>manager</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.manager</code><br>脆弱なコンポーネントの由来となるパッケージ管理エコシステムまたはソースレジストリ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.name</code><br>脆弱性が特定されたパッケージまたはライブラリの名前。</td>
    </tr>
    <tr>
      <td><code>normalized_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.normalized_name</code><br>脆弱性が特定されたパッケージまたはライブラリのエコシステムに従って正規化された名前。</td>
    </tr>
    <tr>
      <td><code>purl</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.purl</code><br>パッケージのタイプ、名前空間、名前、バージョンを識別するための標準化された形式であるパッケージ URL(PURL)。</td>
    </tr>
    <tr>
      <td><code>root_parents</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@package.root_parents</code><br>そのパッケージが推移的依存関係となっている依存関係のリスト。</td>
    </tr>
    <tr>
      <td><code>scope</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.scope</code><br>パッケージの想定される使用範囲(<code>production</code> または <code>development</code>).</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.type</code><br>パッケージのカテゴリを示します。有効な値: <code>application</code> (npm、PyPI、Maven などのアプリケーションレベルのパッケージマネージャーによって管理されるパッケージ)および <code>os</code> (apt、apk、yum などの OS(オペレーティングシステム)レベルのパッケージマネージャーによって管理されるパッケージ)。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.version</code><br>脆弱性が特定されたパッケージまたはライブラリのバージョン。</td>
    </tr>
  </tbody>
</table>

### 宣言 {#declaration}

パッケージ定義のコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>block</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.declaration.block</code><br>依存関係宣言全体を宣言しているコードの場所。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.declaration.name</code><br>依存関係名を宣言しているコードの場所。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.declaration.version</code><br>ルート親に対して宣言されたバージョン。</td>
    </tr>
  </tbody>
</table>

### ブロック {#block}

依存関係宣言全体を宣言しているコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.block.column_end</code><br>終了列位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.block.column_start</code><br>開始列位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.block.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.declaration.block.is_test_file</code><br><code>true</code> コードファイルがテストファイルの場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.block.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.block.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.block.symbol</code><br>コード位置のシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.block.url</code><br>コード位置を強調表示して、オンライン(GitHub など)でファイルを表示するための URL。</td>
    </tr>
  </tbody>
</table>

### 名前 {#name}

依存関係名を宣言しているコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.name.column_end</code><br>終了列位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.name.column_start</code><br>開始列位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.name.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.declaration.name.is_test_file</code><br><code>true</code> コードファイルがテストファイルの場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.name.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.name.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.name.symbol</code><br>コード位置のシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.name.url</code><br>コード位置を強調表示して、オンライン (GitHub など) でファイルを表示するための URL。</td>
    </tr>
  </tbody>
</table>

### バージョン {#version}

ルート親に対して宣言されたバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.version.column_end</code><br>終了列位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.version.column_start</code><br>開始列位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.version.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.declaration.version.is_test_file</code><br><code>true</code> コードファイルがテストファイルの場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.version.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.declaration.version.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.version.symbol</code><br>コード位置のシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.declaration.version.url</code><br>コードの該当箇所を強調表示して、ファイルをオンライン (GitHub など) で表示するための URL。</td>
    </tr>
  </tbody>
</table>

### ディスク上の場所 {#disk-locations}

パッケージが見つかったディスク上の場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.disk_locations.filename</code><br>パッケージが見つかったディスク上のファイルへのパス。</td>
    </tr>
  </tbody>
</table>

### ルート親 {#root-parents}

そのパッケージが推移的依存関係となっている依存関係のリスト。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>declaration</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration</code><br>ルート親のバージョンを宣言しているコードの場所。</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.language</code><br>そのパッケージが推移的依存関係となっている依存関係の言語。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.name</code><br>そのパッケージが推移的依存関係となっている依存関係の名前。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.version</code><br>そのパッケージが推移的依存関係となっている依存関係のバージョン。</td>
    </tr>
  </tbody>
</table>

### 宣言 {#declaration-1}

ルート親のバージョンを宣言しているコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>block</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block</code><br>依存関係の宣言全体が記述されているコードの場所。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name</code><br>依存関係の名前を宣言しているコードの場所。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version</code><br>ルート親に対して宣言されたバージョン。</td>
    </tr>
  </tbody>
</table>

### ブロック {#block-1}

依存関係の宣言全体が記述されているコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.column_end</code><br>終了列の位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.column_start</code><br>開始列の位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.is_test_file</code><br><code>true</code> コードファイルがテストファイルである場合は、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.symbol</code><br>コードの場所におけるシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.block.url</code><br>コードの該当箇所を強調表示して、ファイルをオンライン (GitHub など) で表示するための URL。</td>
    </tr>
  </tbody>
</table>

### 名前 {#name-1}

依存関係名を宣言しているコードの場所。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.column_end</code><br>終了列の位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.column_start</code><br>開始列の位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.is_test_file</code><br><code>true</code> コードファイルがテストファイルである場合は、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.symbol</code><br>コードの場所におけるシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.name.url</code><br>コードの該当箇所を強調表示して、ファイルをオンライン (GitHub など) で表示するための URL。</td>
    </tr>
  </tbody>
</table>

### バージョン {#version-1}

ルート親に対して宣言されたバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.column_end</code><br>終了列の位置。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.column_start</code><br>開始列の位置。</td>
    </tr>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>is_test_file</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.is_test_file</code><br><code>true</code> コードファイルがテストファイルである場合は、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.line_end</code><br>終了行番号。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.symbol</code><br>コードの場所におけるシンボル名。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@package.root_parents.declaration.version.url</code><br>コードの該当箇所を強調表示して、ファイルをオンライン (GitHub など) で表示するための URL。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="修復" level="h3" id="remediation" %}}

検出結果の修復に関する情報。`workload_activity` の検出結果では、ワークロード強化ルールのみが修復情報を設定し、その他のワークロードアクティビティの検出結果には修復情報がありません。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>applies_to_image</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.applies_to_image</code><br>推奨される修復が適用されるイメージ。イメージアップグレードの場合、これは置き換え対象のイメージです。パッケージ修正の場合、これはパッケージをアップグレードする必要があるイメージです。修復が利用できない場合、またはイメージに既知のダイジェストがない場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>base_image</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.base_image</code><br>継承された脆弱性を修復できる可能性があるパブリックベースイメージのアップグレード。</td>
    </tr>
    <tr>
      <td><code>code_update</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.code_update</code><br>検出結果を修復するために適用するコード変更。</td>
    </tr>
    <tr>
      <td><code>codegen</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.codegen</code><br>コード生成プラットフォームの検出結果ステータス。</td>
    </tr>
    <tr>
      <td><code>container_image</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.container_image</code><br>脆弱性を修復できる可能性がある新しいコンテナイメージバージョン。</td>
    </tr>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.description</code><br>修正の説明。</td>
    </tr>
    <tr>
      <td><code>host_image</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.host_image</code><br>脆弱性を修正できる可能性があるホストイメージの最新バージョン。</td>
    </tr>
    <tr>
      <td><code>is_available</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.is_available</code><br><code>true</code> 検出結果に対する修正が現在利用可能な場合、 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>microsoft_kb</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.microsoft_kb</code><br>Microsoft ナレッジベース (KB) の記事を使用した修正戦略。</td>
    </tr>
    <tr>
      <td><code>package</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.package</code><br>修正パッケージ情報。</td>
    </tr>
    <tr>
      <td><code>recommended</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.recommended</code><br>推奨される修正の詳細。その構造は検出結果のタイプによって異なります。脆弱性の検出結果の場合、推奨されるパッケージが保持され、その型は <code>recommended_type</code>。また、 <code>workload_activity</code> の検出結果の場合、構成フラグメントが保持されます: <code>format</code> (<code>yaml</code> または <code>json</code>)、<code>fragment</code> (適用する内容) と省略可能な <code>target_path</code>。存在する場合、<code>target_path</code> は、ワークロードマニフェスト内の挿入位置の JSONPath であり、ホストワークロードと JSON seccomp プロファイルには存在しません。</td>
    </tr>
    <tr>
      <td><code>recommended_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.recommended_type</code><br>検出結果に対する推奨される修正タイプ。</td>
    </tr>
    <tr>
      <td><code>root_package</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.root_package</code><br>修正ルートパッケージ情報。</td>
    </tr>
  </tbody>
</table>

### 適用対象イメージ {#applies-to-image}

推奨される修正が適用されるイメージ。イメージアップグレードの場合、これは置き換え対象のイメージです。パッケージ修正の場合、これはパッケージをアップグレードする必要があるイメージです。修正が利用できない場合、またはイメージに既知のダイジェストがない場合は省略されます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.applies_to_image.catalog_source</code><br>参照イメージが特定されたカタログ。有効な値: <code>public_catalog</code>,<code>private_registry</code>。値は、 <code>catalog_source</code> そのイメージの、 <code>container_image</code> チェーン内の値と等しくなります。ソースを特定できない場合は省略されます。</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@remediation.applies_to_image.repo_digests</code><br>イメージのリポジトリダイジェスト (<code>sha256:...</code>)。リストは、 <code>repo_digests</code> チェーン内の参照イメージの、 <code>container_image</code> chain.</td>
    </tr>
  </tbody>
</table>

### ベースイメージ {#base-image}

継承された脆弱性を修正できる可能性がある、公開ベースイメージのアップグレード。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@remediation.base_image.latest_major</code><br>継承された脆弱性を修正する可能性のある、公開ベースイメージの最新メジャーバージョンです。</td>
    </tr>
  </tbody>
</table>

### 最新メジャー {#latest-major}

継承された脆弱性を修正する可能性のある、公開ベースイメージの最新メジャーバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>image_url</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.base_image.latest_major.image_url</code><br>脆弱性を修正できる可能性があるコンテナイメージの URL です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.base_image.latest_major.name</code><br>脆弱性を修正できる可能性があるコンテナイメージの名前です。</td>
    </tr>
    <tr>
      <td><code>repo_digest</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.base_image.latest_major.repo_digest</code><br>脆弱性を修正できる可能性があるコンテナイメージのマニフェストダイジェスト (<code>sha256:...</code>) です。</td>
    </tr>
    <tr>
      <td><code>tag</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.base_image.latest_major.tag</code><br>脆弱性を修正できる可能性があるコンテナイメージのタグです。</td>
    </tr>
  </tbody>
</table>

### コード更新 {#code-update}

検出結果を修正するために適用するコード変更です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>edits</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits</code><br>検出結果を修正するために必要なコード変更です。</td>
    </tr>
  </tbody>
</table>

### 編集 {#edits}

検出結果を修正するために必要なコード変更です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>column_end</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.column_end</code><br>コード変更の終了列位置です。</td>
    </tr>
    <tr>
      <td><code>column_start</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.column_start</code><br>コード変更の開始列位置です。</td>
    </tr>
    <tr>
      <td><code>content</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.content</code><br>変更によって挿入されたコードが含まれています。必要な場合 <code>type</code> です <code>add</code>,<code>update</code>、または <code>unknown</code>。～の場合は省略可能です。 <code>type</code> です <code>remove</code>.</td>
    </tr>
    <tr>
      <td><code>line_end</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.line_end</code><br>コード変更の終了行番号です。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.line_start</code><br>コード変更の開始行番号です。</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.code_update.edits.type</code><br>コード変更の性質です。</td>
    </tr>
  </tbody>
</table>

### コード生成 {#codegen}

コード生成プラットフォームにおける検出結果のステータスです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.codegen.id</code><br>コード生成バックエンドでの修正を追跡するために使用される識別子です。</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.codegen.status</code><br>自動修正生成のステータスです。有効な値: <code>generated</code>,<code>not_available_non_default_branch</code>,<code>not_available_unsupported_tool</code>,<code>not_available_unsupported_rule</code>,<code>not_available_disabled</code>,<code>not_available_git_provider_not_supported</code>,<code>not_available_confidence_too_low</code>,<code>error</code>,<code>not_available_has_deterministic_fixes</code>,<code>not_available_unknown_reason</code>,<code>not_available_org_not_onboarded</code>,<code>not_available_repository_disabled</code>,<code>not_available_unsupported_resource_type</code>,<code>not_available_unsupported_ecosystem</code>,<code>not_available_severity_too_low</code>,<code>not_available_transitive_library</code>,<code>not_available_no_remediation</code>,<code>not_available_unsupported_vulnerability_type</code>.</td>
    </tr>
  </tbody>
</table>

### コンテナイメージ {#container-image}

脆弱性を修正できる可能性がある、より新しいコンテナイメージのバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@remediation.container_image.latest_major</code><br>脆弱性を修正できる可能性があるコンテナイメージの最新メジャーバージョンです。</td>
    </tr>
  </tbody>
</table>

### 最新メジャー {#latest-major-1}

脆弱性を修正できる可能性があるコンテナイメージの最新メジャーバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>image_url</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.container_image.latest_major.image_url</code><br>脆弱性を修正できる可能性があるコンテナイメージの URL です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.container_image.latest_major.name</code><br>脆弱性を修正できる可能性があるコンテナイメージの名前です。</td>
    </tr>
    <tr>
      <td><code>repo_digest</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.container_image.latest_major.repo_digest</code><br>脆弱性を修正できる可能性があるコンテナイメージのマニフェストダイジェスト(<code>sha256:...</code>) です。</td>
    </tr>
    <tr>
      <td><code>tag</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.container_image.latest_major.tag</code><br>脆弱性を修正できる可能性があるコンテナイメージのタグです。</td>
    </tr>
  </tbody>
</table>

### ホストイメージ {#host-image}

脆弱性を修正できる可能性がある最新のホストイメージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>latest_major</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@remediation.host_image.latest_major</code><br>脆弱性を修正できる可能性がある最新の Amazon Machine Image (AMI) に関する情報です。</td>
    </tr>
  </tbody>
</table>

### 最新メジャー {#latest-major-2}

脆弱性を修正できる可能性がある最新の Amazon Machine Image (AMI) に関する情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.host_image.latest_major.name</code><br>最新の Amazon Machine Image の名前 (例: <code>ami-12345678</code>) で、脆弱性を修正できる可能性があるものです。</td>
    </tr>
  </tbody>
</table>

### Microsoft KB {#microsoft-kb}

Microsoft Knowledge Base (KB) の記事を使用する修正戦略です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>closest_fix_advisory</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@remediation.microsoft_kb.closest_fix_advisory</code><br>現在のアドバイザリに対応する、最も近い適用可能なパッチです。</td>
    </tr>
  </tbody>
</table>

### 最も近い修正アドバイザリ {#closest-fix-advisory}

現在のアドバイザリに対応する、最も近い適用可能なパッチです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>article</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.microsoft_kb.closest_fix_advisory.article</code><br>最も近い適用可能なパッチの記事名です。</td>
    </tr>
  </tbody>
</table>

### パッケージ {#package}

修正パッケージ情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.base</code><br>修正が適用される前に検出結果が確認された時点のパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities</code><br>修正が提供されていない脆弱性のみを含み、リスクを最小限に抑える最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_critical</code><br>重大な脆弱性 (基本スコアに基づく) を含まない最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities</code><br>脆弱性を含まない最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities</code><br>修正が提供されていない脆弱性のみを含み、リスクを最小限に抑える最新のパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_no_critical</code><br>重大な脆弱性 (基本スコアに基づく) を含まない最新の修正パッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_no_vulnerabilities</code><br>脆弱性を含まない最新のパッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### ベース {#base}

修正が適用される前に検出結果が確認された、現在のパッケージバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.base.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.base.has_incomplete_data</code><br>修正に関する依存関係データが不完全で、修正が 100% 正確ではない可能性があるかどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.base.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.base.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.package.base.published_at</code><br>推奨パッケージバージョンが公開された時点を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.base.remaining_advisories</code><br>修正を適用しても修正されずに残るアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.version</code><br>検出結果を修正する推奨パッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories}

修正によって修正されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新しいアドバイザリ {#new-advisories}

修正を適用した場合に表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.new_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories}

修正を適用しても未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.remaining_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.remaining_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.base.remaining_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 修正方法のない脆弱性のみを含む、リスクが最小の最も近いパッケージバージョン{#closest-minimum-risk-only-no-fix-vulnerabilities}

修正方法のない脆弱性のみを含み、リスクを最小限に抑える最も近いパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>修正に関する依存関係データが不完全なため、修正が 100% 正確ではない可能性を示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名です。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>修正を適用した場合に新たに現れるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前です。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>推奨パッケージのバージョンが公開された時点のタイムスタンプ (UTC、ミリ秒単位) です。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-1}

修正によって解決されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-1}

修正を適用した場合に新たに現れるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-1}

修正を適用しても未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 重大な脆弱性なし (最も近い) {#closest-no-critical}

最も近い、重大な脆弱性がないパッケージバージョン (ベーススコアに基づく) です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.fixed_advisories</code><br>修正によって解決されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.has_incomplete_data</code><br>修正に関する依存関係データが不完全なため、修正が 100% 正確ではない可能性を示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.name</code><br>検出結果を修正する推奨パッケージ名です。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.new_advisories</code><br>修正を適用した場合に新たに現れるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.original_name</code><br>検出結果を修正する推奨パッケージの元の名前です。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.published_at</code><br>推奨パッケージバージョンが公開された時点のタイムスタンプ (UTC、ミリ秒単位) です。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.version</code><br>検出結果を修正する推奨パッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-2}

修正によって解決されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.fixed_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.fixed_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-2}

修正を適用した場合に新たに現れるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.new_advisories.base_severity</code><br>アドバイザリの基本深刻度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.new_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-2}

修正を適用しても未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.remaining_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_critical.remaining_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれています。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 脆弱性のない最も近いバージョン {#closest-no-vulnerabilities}

脆弱性がない最も近いパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.closest_no_vulnerabilities.has_incomplete_data</code><br>修正に関する依存関係データが不完全である可能性があり、そのため修正が 100% 正確ではない可能性があることを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.published_at</code><br>推奨パッケージのバージョンが公開された時刻を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のまま残るアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージのバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正対象のアドバイザリ {#fixed-advisories-3}

この修正によって解決されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新しいアドバイザリ {#new-advisories-3}

修正を適用した場合に表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-3}

修正を適用しても修正されないまま残るアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.closest_no_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 修正方法のない脆弱性のみを含む、リスクが最小の最新バージョン {#latest-minimum-risk-only-no-fix-vulnerabilities}

修正方法のない脆弱性のみを含み、リスクを最小限に抑えた最新のパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>修正に不完全な依存関係データが含まれている可能性があり、100%正確ではない可能性があることを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>推奨パッケージのバージョンが公開された時刻を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のまま残るアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージのバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正対象のアドバイザリ {#fixed-advisories-4}

この修正によって解決されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新しいアドバイザリ {#new-advisories-4}

修正を適用すると新たに現れるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-4}

修正を適用しても修正されないまま残るアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 重大な脆弱性のない最新バージョン {#latest-no-critical}

ベーススコアに基づいて判定した重大な脆弱性を含まない、修正パッケージの最新バージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.fixed_advisories</code><br>修正によって解決されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.has_incomplete_data</code><br>修正に使用される依存関係データが不完全で、そのため修正が 100% 正確ではない可能性があることを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.name</code><br>検出結果を修正する推奨パッケージ名です。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.original_name</code><br>検出結果を修正する推奨パッケージの元の名前です。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.published_at</code><br>推奨パッケージのバージョンが公開された時刻を表すタイムスタンプ (UTC、ミリ秒単位) です。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.remaining_advisories</code><br>修正を適用しても未修正のまま残るアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.version</code><br>検出結果を修正する推奨パッケージのバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-5}

この修正によって解決されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.fixed_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新しいアドバイザリ {#new-advisories-5}

修正を適用した場合に表示されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.new_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 未修正のアドバイザリ {#remaining-advisories-5}

修復を適用した場合に未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.remaining_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.remaining_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_critical.remaining_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 脆弱性なしの最新バージョン {#latest-no-vulnerabilities}

脆弱性がない最新のパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.fixed_advisories</code><br>修復によって修正されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.has_incomplete_data</code><br>修復の依存関係データが不完全で、そのため修復が 100% 正確ではない可能性があるかどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.is_auto_solvable</code><br>修復が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名です。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.new_advisories</code><br>修復を適用すると新たに現れるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前です。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.published_at</code><br>推奨パッケージバージョンが公開された時刻を示す UTC(協定世界時) のタイムスタンプ (ms 単位) です。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.remaining_advisories</code><br>修復を適用しても未修正のままとなるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-6}

修復によって修正されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-6}

修復を適用すると新たに現れるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 未修正のアドバイザリ {#remaining-advisories-6}

修復を適用した場合に未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.package.latest_no_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### ルートパッケージ {#root-package}

修復のルートパッケージ情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base</code><br>修復を適用する前に検出結果が見つかった、現在のパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities</code><br>修正できない脆弱性だけが残り、リスクを最小限に抑えられる最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical</code><br>重大な脆弱性がない (基本スコアに基づく) 最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>closest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities</code><br>脆弱性がない最も近いパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_minimum_risk_only_no_fix_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities</code><br>修正できない脆弱性だけが残り、リスクを最小限に抑えられる最新のパッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_no_critical</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical</code><br>重大な脆弱性がない (基本スコアに基づく) 最新の修復パッケージバージョンです。</td>
    </tr>
    <tr>
      <td><code>latest_no_vulnerabilities</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities</code><br>脆弱性がない最新のパッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### ベース {#base-1}

修復を適用する前に検出結果が見つかった、現在のパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base.fixed_advisories</code><br>修復によって修正されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base.has_incomplete_data</code><br>修復の依存関係データが不完全で、そのため修復が 100% 正確ではない可能性があるかどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.is_auto_solvable</code><br>再コンパイルだけで修復できるかどうかを示すフラグです。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.name</code><br>検出結果を修正する推奨パッケージ名です。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.new_advisories</code><br>修復を適用した場合に表示されるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.original_name</code><br>検出結果を修正する推奨パッケージの元の名前です。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.published_at</code><br>推奨パッケージのバージョンが公開された時点のタイムスタンプ (UTC、ミリ秒単位) です。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.remaining_advisories</code><br>修復を適用しても修正されないアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.version</code><br>検出結果を修正する推奨パッケージのバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-7}

修復によって修正されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.fixed_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-7}

修復を適用すると表示されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.new_advisories.base_severity</code><br>アドバイザリの基本重大度です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.new_advisories.id</code><br>アドバイザリの識別子です。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.base.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-7}

修正を適用した場合に未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.base.remaining_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 修正が提供されていない脆弱性のみを含む、最も近い低リスクのバージョン {#closest-minimum-risk-only-no-fix-vulnerabilities-1}

修正が提供されていない脆弱性のみを含む最も近いパッケージバージョンで、リスクを最小限に抑えます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>修正に関する依存関係データが不完全な可能性があり、そのため修正が 100% 正確ではない可能性を示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>修正を適用した場合に新たに現れるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>推奨パッケージバージョンが公開された時点のタイムスタンプ (UTC、ミリ秒単位)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-8}

修正によって解決されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-8}

修正を適用した場合に新たに現れるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-8}

修正を適用した場合に未修正のままとなるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 重大な脆弱性なし (最も近い){#closest-no-critical-1}

ベーススコアに基づき、重大な脆弱性がない最も近いパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.has_incomplete_data</code><br>修正に関する依存関係データが不完全な可能性があり、そのため修正が 100% 正確ではない可能性を示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.new_advisories</code><br>修正を適用した場合に新たに現れるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.published_at</code><br>推奨パッケージバージョンが公開された時点のタイムスタンプ (UTC、ミリ秒単位)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリです。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.version</code><br>検出結果を修正する推奨パッケージバージョンです。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-9}

修正によって解決されるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_critical.fixed_advisories.severity</code><br>アドバイザリの調整後の深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-9}

修正を適用した場合に新たに現れるアドバイザリです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.new_advisories.base_severity</code><br>アドバイザリの基本重大度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.new_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-9}

修正を適用した場合に未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.remaining_advisories.base_severity</code><br>アドバイザリの基本重大度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_critical.remaining_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 脆弱性のない最も近いバージョン {#closest-no-vulnerabilities-1}

脆弱性がない最も近いパッケージバージョンです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_vulnerabilities.has_incomplete_data</code><br>修正に関する依存関係データが不完全である可能性があり、そのため修正が 100% 正確ではない可能性があることを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.closest_no_vulnerabilities.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.published_at</code><br>推奨パッケージのバージョンが公開された時刻を示すタイムスタンプ (UTC、ms 単位)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-10}

修正によって解決されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-10}

修正を適用した場合に表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-10}

修正を適用した場合に未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.closest_no_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 修正できない脆弱性のみを含む、リスクを最小限に抑えた最新バージョン {#latest-minimum-risk-only-no-fix-vulnerabilities-1}

修正が提供されていない脆弱性のみを含み、リスクを最小限に抑える最新のパッケージバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.has_incomplete_data</code><br>修正の依存関係データが不完全な可能性があり、そのため修正が 100% 正確でない可能性があるかどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみで対応可能) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.published_at</code><br>推奨パッケージのバージョンが公開された時刻を示すタイムスタンプ (UTC、ms 単位)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-11}

修正によって解決されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-11}

修正を適用した場合に新たに表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-11}

修正を適用した場合に未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_minimum_risk_only_no_fix_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 重大な脆弱性がない最新バージョン {#latest-no-critical-1}

ベーススコアに基づき、重大な脆弱性を含まない最新の修正パッケージバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.has_incomplete_data</code><br>修正の依存関係データが不完全な可能性があり、そのため修正が 100% 正確でない可能性があるかどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみで対応可能) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.new_advisories</code><br>修正を適用した場合に新たに表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.published_at</code><br>推奨パッケージバージョンが公開されたタイムスタンプ (ミリ秒、UTC)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.version</code><br>検出結果を修正する推奨パッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-12}

修正によって修正されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.fixed_advisories.base_severity</code><br>アドバイザリの基本重大度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.fixed_advisories.severity</code><br>アドバイザリの調整後の重大度が含まれます。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-12}

修正を適用した場合に表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.new_advisories.base_severity</code><br>アドバイザリの基本重大度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@remediation.root_package.latest_no_critical.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-12}

修正を適用しても未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_critical.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 脆弱性のない最新バージョン {#latest-no-vulnerabilities-1}

脆弱性のない最新のパッケージバージョン。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>fixed_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories</code><br>修正によって解決されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>has_incomplete_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.has_incomplete_data</code><br>修正に必要な依存関係データが不完全な可能性があり、修正が 100% 正確ではない可能性を示すフラグ。</td>
    </tr>
    <tr>
      <td><code>is_auto_solvable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.is_auto_solvable</code><br>修正が自動解決可能 (再コンパイルのみが必要) かどうかを示すフラグ。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.name</code><br>検出結果を修正する推奨パッケージ名。</td>
    </tr>
    <tr>
      <td><code>new_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.new_advisories</code><br>修正を適用した場合に表示されるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>original_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.original_name</code><br>検出結果を修正する推奨パッケージの元の名前。</td>
    </tr>
    <tr>
      <td><code>published_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.published_at</code><br>推奨パッケージバージョンが公開された日時のタイムスタンプ (UTC、ミリ秒単位)。</td>
    </tr>
    <tr>
      <td><code>remaining_advisories</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories</code><br>修正を適用しても未修正のままとなるアドバイザリ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.version</code><br>検出結果を修正する推奨パッケージバージョン。</td>
    </tr>
  </tbody>
</table>

### 修正済みアドバイザリ {#fixed-advisories-13}

修正によって解決されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.fixed_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 新規アドバイザリ {#new-advisories-13}

修正を適用すると表示されるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.new_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

### 残りのアドバイザリ {#remaining-advisories-13}

修正を適用しても未修正のままとなるアドバイザリ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>base_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.base_severity</code><br>アドバイザリの基本深刻度。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.id</code><br>アドバイザリの識別子。</td>
    </tr>
    <tr>
      <td><code>severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@remediation.root_package.latest_no_vulnerabilities.remaining_advisories.severity</code><br>アドバイザリの調整済み深刻度が含まれます。有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="リスク" level="h3" id="risk" %}}

検出結果に関するリスク関連の属性です。各キーには、`risk_details` 名前空間内に一致するキーが必要です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>has_exploit_available</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.has_exploit_available</code><br><code>true</code> 検出結果に対して既知のエクスプロイトが存在する場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_high_exploitability_chance</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.has_high_exploitability_chance</code><br><code>true</code> EPSS (Exploit Prediction Scoring System) スコアが 1% を超える場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_privileged_access</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.has_privileged_access</code><br><code>true</code> 検出結果のリソースが昇格された権限で実行されているか、特権ロールを引き受ける能力がある場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>has_sensitive_data</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.has_sensitive_data</code><br><code>true</code> 検出結果が機密データを含むリソースにアクセスできる場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_authenticated</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_authenticated</code><br><code>true</code> API エンドポイントへのアクセスに認証が必要な場合。 <code>false</code> エンドポイントに認証が不要な場合。認証ステータスが不明な場合は省略されます。</td>
    </tr>
    <tr>
      <td><code>is_crown_jewel</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_crown_jewel</code><br><code>true</code> 影響を受けるリソースがビジネスにとって重要な場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_emerging</code><br><code>true</code> 脆弱性が、新たな脆弱性として分類されたアドバイザリに関連付けられている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_exposed_to_attacks</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_exposed_to_attacks</code><br><code>true</code> リソースに対する攻撃がすでに検出されている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_function_reachable</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_function_reachable</code><br><code>true</code> 脆弱な関数が実行可能な場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_image_running</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_image_running</code><br><code>true</code> 検出結果のリソースのイメージを使用して稼働中のコンテナまたはホストがある場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_kernel_running</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_kernel_running</code><br><code>true</code> 脆弱性がホスト上で現在実行中のカーネルに影響を与える場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_package_running</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_package_running</code><br><code>true</code> 検出結果のリソースのパッケージが実行中の場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_production</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_production</code><br><code>true</code> 検出結果のリソースが本番環境で実行中の場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_publicly_accessible</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_publicly_accessible</code><br><code>true</code> 検出結果のリソースがパブリックにアクセス可能な場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_database</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk.is_tainted_from_database</code><br><code>true</code> 文字列が信頼できないデータベースソースに由来するために汚染されている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_query_string</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong> <code>@risk.is_tainted_from_query_string</code><br><code>true</code> 文字列が HTTP (ハイパーテキスト転送プロトコル) クエリ文字列に由来する要素によって汚染されている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_request_url</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@risk.is_tainted_from_request_url</code><br><code>true</code> 最終的な URL (Uniform Resource Locator) に、リクエスト URL に由来する汚染された部分が含まれている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_using_sha1</code></td>
      <td>boolean</td>
      <td><strong>パス:</strong><code>@risk.is_using_sha1</code><br><code>true</code> SHA1 (Secure Hash Algorithm 1) が弱いハッシュで使用されている場合。 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="リスクの詳細" level="h3" id="risk-details" %}}

検出結果の潜在的な影響を評価するのに役立つ、状況に応じたリスク要因。これらのフィールドは、露出、機密性、実際に悪用されている兆候などの特性を示します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>has_exploit_available</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.has_exploit_available</code><br>検出結果に関するアドバイザリについて、既知のエクスプロイトが存在するかどうかを示す情報。</td>
    </tr>
    <tr>
      <td><code>has_high_exploitability_chance</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.has_high_exploitability_chance</code><br>EPSS (Exploit Prediction Scoring System) に基づいて、脆弱性が悪用される可能性が高いかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>has_privileged_access</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.has_privileged_access</code><br>リソースが特権アクセスを持っているかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>has_sensitive_data</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.has_sensitive_data</code><br>影響を受けるリソースに機密データが含まれているかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_authenticated</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.is_authenticated</code><br>API (アプリケーションプログラミングインターフェース) エンドポイントが認証を必要とするかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_crown_jewel</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.is_crown_jewel</code><br>影響を受けるリソースが重要であるかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@risk_details.is_emerging</code><br>その脆弱性が新興の脆弱性に分類されるかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_exposed_to_attacks</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks</code><br>検出結果が見つかったサービスが攻撃にさらされているかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_function_reachable</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable</code><br>脆弱な関数またはモジュールがコード内で使用されているかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_image_running</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_image_running</code><br>影響を受けるイメージに実行中のコンテナまたはホストがあるかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_kernel_running</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_kernel_running</code><br>脆弱性がホスト上で現在実行中のカーネルに影響を与えるかどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_package_running</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_package_running</code><br>影響を受けるパッケージが実行中かどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_production</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_production</code><br>検出結果に関連付けられたリソースが本番環境で実行中かどうかに関する証拠および指標。</td>
    </tr>
    <tr>
      <td><code>is_publicly_accessible</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_publicly_accessible</code><br>影響を受けるリソースがパブリックインターネットからアクセス可能かどうかに関する情報。</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_database</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_database</code><br>汚染された部分がデータベースに由来するかどうかに関する情報。</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_query_string</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_query_string</code><br>汚染された部分がクエリ文字列に由来するかどうかに関する情報。</td>
    </tr>
    <tr>
      <td><code>is_tainted_from_request_url</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_request_url</code><br>汚染された部分がリクエスト URL(Uniform Resource Locator) に由来するかどうかに関する情報。</td>
    </tr>
    <tr>
      <td><code>is_using_sha1</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_using_sha1</code><br>SHA1(Secure Hash Algorithm 1) が弱いハッシュで使用されているかどうかに関する情報。</td>
    </tr>
  </tbody>
</table>

### 利用可能なエクスプロイトの有無{#has-exploit-available}

検出結果のアドバイザリに対して既知のエクスプロイトが存在するかどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.evidence</code><br>エクスプロイトが利用可能であるという証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.impact_cvss</code><br>既知のエクスプロイトの利用可能性が CVSS(共通脆弱性評価システム) スコアにどのような影響を与えるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.value</code><br><code>true</code> その検出結果に対して既知のエクスプロイトが存在する場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence}

エクスプロイトが利用可能であることを示す証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>exploit_sources</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.evidence.exploit_sources</code><br>その検出結果に関連付けられたエクスプロイトの情報源 (例: <code>NIST</code>,<code>CISA</code>,<code>Exploit-DB</code>).</td>
    </tr>
    <tr>
      <td><code>exploit_urls</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.evidence.exploit_urls</code><br>その検出結果に関連付けられたエクスプロイトの URL。</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_exploit_available.evidence.type</code><br>エクスプロイトが利用可能であることを示す証拠の種類。有効な値: <code>production_ready</code>,<code>poc</code>,<code>unavailable</code>.</td>
    </tr>
  </tbody>
</table>

### 悪用される可能性が高い {#has-high-exploitability-chance}

EPSS(Exploit Prediction Scoring System) に基づき、その脆弱性が悪用される可能性が高いかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.has_high_exploitability_chance.evidence</code><br>EPSS スコアの証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_high_exploitability_chance.impact_cvss</code><br>悪用される可能性が高いことが CVSS スコアにどのように影響するか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.has_high_exploitability_chance.value</code><br><code>true</code> EPSS スコアが 1% を超える場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-1}

EPSS スコアの証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>epss_score</code></td>
      <td>number</td>
      <td><strong>パス:</strong><code>@risk_details.has_high_exploitability_chance.evidence.epss_score</code><br>悪用の可能性を百分率で示す EPSS スコア。</td>
    </tr>
    <tr>
      <td><code>epss_severity</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_high_exploitability_chance.evidence.epss_severity</code><br>EPSS スコアの重大度レベル。有効な値: <code>Critical</code>,<code>High</code>,<code>Medium</code>,<code>Low</code>.</td>
    </tr>
    <tr>
      <td><code>threshold</code></td>
      <td>number</td>
      <td><strong>パス: </strong><code>@risk_details.has_high_exploitability_chance.evidence.threshold</code><br>脆弱性が悪用される可能性が高いと見なされるために必要な EPSS スコアの最小値。</td>
    </tr>
  </tbody>
</table>

### 特権アクセス権の有無{#has-privileged-access}

リソースが特権アクセス権を持っているかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.has_privileged_access.evidence</code><br>特権アクセスを証明する証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_privileged_access.impact_cvss</code><br>特権アクセスによって CVSS スコアがどのように変わるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.has_privileged_access.value</code><br><code>true</code> 検出結果に関連付けられたリソースが特権アクセスを持つ場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-2}

特権アクセスを証明する証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>resource_key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_privileged_access.evidence.resource_key</code><br>特権アクセスの証拠がある正規のクラウドリソース識別子。</td>
    </tr>
  </tbody>
</table>

### 機密データあり {#has-sensitive-data}

影響を受けるリソースが機密データを持っているかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.has_sensitive_data.evidence</code><br>機密データの存在を裏付ける証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_sensitive_data.impact_cvss</code><br>機密データの存在によって CVSS スコアがどのように変わるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.has_sensitive_data.value</code><br>以下と同じ <code>risk.has_sensitive_data</code>.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-3}

機密データの存在を裏付ける証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>sds_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.has_sensitive_data.evidence.sds_id</code><br>Datadog Sensitive Data Scanner が検出した機密データエントリの識別子。</td>
    </tr>
  </tbody>
</table>

### 認証済みか {#is-authenticated}

API(アプリケーションプログラミングインターフェース) エンドポイントが認証を必要とするかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_authenticated.value</code><br>以下と同じ <code>risk.is_authenticated</code>.</td>
    </tr>
  </tbody>
</table>

### クラウンジュエルか {#is-crown-jewel}

影響を受けるリソースが重要であるかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.evidence</code><br>リソースが重要であると特定するために使用された証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.impact_cvss</code><br>リソースの重要度が CVSS スコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.value</code><br><code>true</code> リソースがビジネスにとって重要である場合; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-4}

リソースが重要であると特定するために使用された証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>explanation</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.evidence.explanation</code><br>リソースまたは関連リソースが重要であると識別される理由を詳述した説明。</td>
    </tr>
    <tr>
      <td><code>related_resource_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.evidence.related_resource_name</code><br>影響を受けるリソースが重要と見なされる根拠となる、重要なサービスなどの長期存続する重要資産の名前。</td>
    </tr>
    <tr>
      <td><code>related_resource_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.evidence.related_resource_type</code><br>影響を受けるリソースが重要と見なされる根拠となる、長期存続する重要資産のタイプ。</td>
    </tr>
    <tr>
      <td><code>sensitive_data</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@risk_details.is_crown_jewel.evidence.sensitive_data</code><br>重要資産としての分類に寄与する、リソース上で検出された機密データの種類 (例えば、<code>visa_credit_card</code>).</td>
    </tr>
  </tbody>
</table>

### 新興脆弱性か {#is-emerging}

脆弱性が新興脆弱性に分類されるかどうかに関する証拠と指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_emerging.evidence</code><br>脆弱性が新興脆弱性に分類される根拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_emerging.impact_cvss</code><br>新興脆弱性としてのステータスが CVSS スコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_emerging.value</code><br>以下と同じ <code>risk.is_emerging</code>.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-5}

新たに出現した脆弱性として分類する根拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>emerging_card_ids</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@risk_details.is_emerging.evidence.emerging_card_ids</code><br>脆弱性を新たに出現したものとして分類するセキュリティリサーチカードのIDが含まれます。</td>
    </tr>
  </tbody>
</table>

### 攻撃にさらされているか {#is-exposed-to-attacks}

検出結果が見つかったサービスが攻撃にさらされているかどうかに関する証拠と指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks.evidence</code><br>攻撃が発生していることを示す証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@risk_details.is_exposed_to_attacks.impact_cvss</code><br>リソースの露出が CVSS (共通脆弱性評価システム) のスコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks.value</code><br>～と同じ <code>risk.is_exposed_to_attacks</code>.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-6}

攻撃が発生していることを示す証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>attacks_details</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks.evidence.attacks_details</code><br>検出された攻撃の1つに関する詳細。</td>
    </tr>
    <tr>
      <td><code>trace_example</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks.evidence.trace_example</code><br>検出結果に関連するリソースへの攻撃が検出されたトレースの例。</td>
    </tr>
    <tr>
      <td><code>trace_query</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_exposed_to_attacks.evidence.trace_query</code><br>検出結果に関連するリソースへの攻撃を含むトレースを検索するために使用されるクエリ。</td>
    </tr>
  </tbody>
</table>

### 関数は到達可能か {#is-function-reachable}

脆弱な関数またはモジュールがコード内で使用されているかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence</code><br>関数が到達可能かどうかを判断するために使用される証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.impact_cvss</code><br>関数の到達可能性が CVSS によるリスク評価をどう変えるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.value</code><br><code>true</code> 関数が到達可能な場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-7}

関数が到達可能かどうかを判断するために使用される証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>is_supported</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.is_supported</code><br><code>true</code> この検出結果に対して到達可能性分析がサポートされている場合、<code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>locations</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.locations</code><br>関数が呼び出されているコードの場所の配列。</td>
    </tr>
    <tr>
      <td><code>not_supported_reason</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.not_supported_reason</code><br>この検出結果に対して到達可能性分析がサポートされていない理由。有効な値: <code>language_not_supported</code>,<code>vulnerable_symbol_not_available</code>.</td>
    </tr>
    <tr>
      <td><code>unreachable_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.unreachable_at</code><br>脆弱な関数が呼び出されない場合に、検出結果が到達不能状態に移行するタイムスタンプ (UTC (協定世界時)、ms 単位)。</td>
    </tr>
  </tbody>
</table>

### 場所 {#locations}

関数が呼び出されているコードの場所の配列。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>filename</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.locations.filename</code><br>ファイルへの相対パス。</td>
    </tr>
    <tr>
      <td><code>last_detected_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.locations.last_detected_at</code><br>コードの場所でこの関数が最後に検出されたタイムスタンプ (UTC、ms 単位)。</td>
    </tr>
    <tr>
      <td><code>line_start</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.locations.line_start</code><br>開始行番号。</td>
    </tr>
    <tr>
      <td><code>symbol</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_function_reachable.evidence.locations.symbol</code><br>コードの場所におけるシンボル名。</td>
    </tr>
  </tbody>
</table>

### イメージが実行中かどうか {#is-image-running}

影響を受けるイメージに実行中のコンテナまたはホストがあるかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_image_running.evidence</code><br>コンテナまたはホストが実行中であることを示す証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_image_running.impact_cvss</code><br>実行中のコンテナまたはホストが CVSS のスコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_image_running.value</code><br><code>true</code> 検出結果に関連するリソースのイメージに実行中のコンテナまたはホストがある場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-8}

コンテナまたはホストが実行中であることを示す証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>detected_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@risk_details.is_image_running.evidence.detected_at</code><br>実行中のコンテナまたはホストが検出されたタイムスタンプ。</td>
    </tr>
  </tbody>
</table>

### カーネルが実行中かどうか {#is-kernel-running}

脆弱性がホストで現在実行中のカーネルに影響するかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_kernel_running.evidence</code><br>脆弱性が実行中のカーネルに影響することを示す証拠。</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_kernel_running.value</code><br><code>true</code> 脆弱性がホストで現在実行中のカーネルに影響する場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 証拠 {#evidence-9}

脆弱性が実行中のカーネルに影響することを示す証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>kernel_version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_kernel_running.evidence.kernel_version</code><br>ホストで現在実行中のカーネルのバージョン。</td>
    </tr>
  </tbody>
</table>

### パッケージが実行中かどうか {#is-package-running}

影響を受けるパッケージが実行中かどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_package_running.impact_cvss</code><br>実行中のパッケージが CVSS のスコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_package_running.value</code><br><code>true</code> 検出結果に関連するリソースのパッケージが実行中の場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### 本番環境か {#is-production}

検出結果に関連するリソースが本番環境で実行されているかどうかに関する証拠および指標。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_production.evidence</code><br>その <code>env</code> リソースが本番環境にあるかどうかを判断するタグ値。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_production.impact_cvss</code><br>本番環境のステータスが CVSS スコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_production.value</code><br>～と同じ <code>risk.is_production</code>.</td>
    </tr>
  </tbody>
</table>

### 一般公開されているか {#is-publicly-accessible}

影響を受けるリソースがパブリックインターネットからアクセス可能かどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>evidence</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@risk_details.is_publicly_accessible.evidence</code><br>インターネットからのアクセスを証明する証拠。</td>
    </tr>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_publicly_accessible.impact_cvss</code><br>一般公開されていることが CVSS スコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_publicly_accessible.value</code><br>～と同じ <code>risk.is_publicly_accessible</code>.</td>
    </tr>
  </tbody>
</table>

### エビデンス {#evidence-10}

インターネットからのアクセスを証明する証拠。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>resource_key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_publicly_accessible.evidence.resource_key</code><br>インターネットからアクセス可能なリソースの正規クラウド・リソース識別子。</td>
    </tr>
  </tbody>
</table>

### 汚染された部分がデータベースに由来するか {#is-tainted-from-database}

汚染された部分がデータベースに由来するかどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_database.impact_cvss</code><br>データベース由来の汚染が CVSS スコアに与える影響。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_database.value</code><br><code>true</code> 文字列が信頼できないデータベースのソースに由来するために汚染されている場合; <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### クエリ文字列に由来する汚染があるか {#is-tainted-from-query-string}

汚染された部分がクエリ文字列に由来するかどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_query_string.impact_cvss</code><br>クエリ文字列の汚染が CVSS スコアにどのような影響を与えるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_query_string.value</code><br><code>true</code> 文字列に HTTP クエリ文字列から派生した要素が含まれている場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### リクエスト URL に由来する汚染があるか {#is-tainted-from-request-url}

汚染された部分がリクエスト URL に由来するかどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_request_url.impact_cvss</code><br>リクエスト URL の汚染が CVSS スコアにどのような影響を与えるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_tainted_from_request_url.value</code><br><code>true</code> 最終的な URL にリクエスト URL に由来する汚染された部分が含まれている場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

### SHA1 を使用しているか {#is-using-sha1}

SHA1 が弱いハッシュで使用されているかどうかに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>impact_cvss</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@risk_details.is_using_sha1.impact_cvss</code><br>SHA1 の使用が CVSS スコアにどのような影響を与えるか。有効な値: <code>riskier</code>,<code>neutral</code>,<code>safer</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@risk_details.is_using_sha1.value</code><br><code>true</code> SHA1 が弱いハッシュで使用されている場合、 <code>false</code> otherwise.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="ルール" level="h3" id="rule" %}}

脆弱性を発見する方法。ルールによる脆弱性の検出結果は、ソースコードまたは実行中のコードで脆弱性が検出されたことを示します。ルールは、設定ミスや API セキュリティなど、脆弱性以外の検出結果にも使用されます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>default_rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@rule.default_rule_id</code><br>ルールのデフォルト識別子。カスタムルールの場合は空です。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@rule.id</code><br>その検出結果を生成したルールの識別子。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@rule.name</code><br>その検出結果を生成したルールの名前。</td>
    </tr>
    <tr>
      <td><code>type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@rule.type</code><br>その検出結果を生成したルールのタイプ。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@rule.version</code><br>その検出結果を生成したルールのバージョン。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="ランタイムコンテキスト" level="h3" id="runtime-context" %}}

ランタイムコンテキストに関連する属性をグループ化します。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>database_monitoring</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@runtime_context.database_monitoring</code><br>検出結果に関連付けられたデータベース監視コンテキストが含まれます。</td>
    </tr>
    <tr>
      <td><code>is_available</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@runtime_context.is_available</code><br><code>true</code> 検出結果のランタイムコンテキストを利用できる場合: 検出結果が稼働中のサービスで検出された場合、または静的な検出結果に関連するサービスがある場合。<code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>span_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.span_id</code><br>検出結果が検出されたスパンの識別子。IAST (インタラクティブアプリケーションセキュリティテスト) でのみ利用可能です。</td>
    </tr>
    <tr>
      <td><code>stacktrace_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.stacktrace_id</code><br>検出結果が検出されたスタックトレースの識別子。IAST (インタラクティブアプリケーションセキュリティテスト) でのみ利用可能です。</td>
    </tr>
    <tr>
      <td><code>trace_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.trace_id</code><br>検出結果が検出されたトレースの識別子。IAST (インタラクティブアプリケーションセキュリティテスト) でのみ利用可能です。</td>
    </tr>
    <tr>
      <td><code>vulnerable_services</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@runtime_context.vulnerable_services</code><br>検出結果の影響を受ける稼働中のサービスのバージョンを一覧表示し、各バージョンはデプロイ環境、バージョン、Git コミット SHA で識別されます。</td>
    </tr>
  </tbody>
</table>

### データベース監視 {#database-monitoring}

検出結果に関連付けられたデータベース監視コンテキストが含まれます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>database_instances</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@runtime_context.database_monitoring.database_instances</code><br>検出結果の影響を受けるデータベースインスタンスの識別子です。</td>
    </tr>
    <tr>
      <td><code>query_signature</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.database_monitoring.query_signature</code><br>検出結果に関連付けられた正規化された SQL クエリのハッシュです。</td>
    </tr>
  </tbody>
</table>

### 脆弱なサービス {#vulnerable-services}

検出結果の影響を受ける稼働中のサービスのバージョンを一覧表示し、各バージョンはデプロイ環境、バージョン、Git コミット SHA で識別されます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>commit_sha</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.vulnerable_services.commit_sha</code><br>脆弱なサービスの Git コミット SHA が含まれます。</td>
    </tr>
    <tr>
      <td><code>env</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.vulnerable_services.env</code><br>脆弱なサービスのデプロイ環境を示します (例: <code>prod</code>,<code>staging</code>).</td>
    </tr>
    <tr>
      <td><code>service_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.vulnerable_services.service_name</code><br>脆弱なサービスの名前が含まれます。</td>
    </tr>
    <tr>
      <td><code>version</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@runtime_context.vulnerable_services.version</code><br>脆弱なサービスのバージョン識別子が含まれます。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="シークレット" level="h3" id="secret" %}}

シークレットの検証ステータスなど、シークレットの検出結果に固有の情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>is_git_history_only</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@secret.is_git_history_only</code><br><code>true</code> シークレットが過去のコミットのみに存在し、ブランチには存在しない場合 <code>HEAD</code>; <code>false</code> シークレットが次の場所に存在する場合 <code>HEAD</code>.</td>
    </tr>
    <tr>
      <td><code>validation_status</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@secret.validation_status</code><br>シークレットがアクティブかどうかを検証しようとした結果です。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="機密データ" level="h3" id="sensitive-data" %}}

機密データの検出結果に固有の属性です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>match_action_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@sensitive_data.match_action_type</code><br>Sensitive Data Scanner ルールで設定された一致アクションを示します。たとえば、 <code>redact</code> または <code>hash</code>.</td>
    </tr>
    <tr>
      <td><code>unstable</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@sensitive_data.unstable</code><br>機密データ検出結果のプレビュー属性が含まれています。これらの属性は予告なく変更される場合があります。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="サービス" level="h3" id="service" %}}

名前やソースコードのメタデータなど、検出結果が見つかったサービスに関する情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git_commit_sha</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@service.git_commit_sha</code><br>サービスで検出結果が見つかった最新のコミットの Git コミット SHA。Source Code Integration が構成されている場合にのみ利用可能です。</td>
    </tr>
    <tr>
      <td><code>git_repository_url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@service.git_repository_url</code><br>検出結果に関連付けられたサービスの Git リポジトリの URL。Source Code Integration が構成されている場合にのみ利用できます。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@service.name</code><br>検出結果が見つかったサービスの名前。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="重要度の詳細" level="h3" id="severity-details" %}}

ベース重要度および調整済み重要度を含む、検出結果の重要度に関する詳細情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>adjusted</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@severity_details.adjusted</code><br>コンテキスト要因や環境要因を考慮した後の、検出結果の調整済み重要度です。</td>
    </tr>
    <tr>
      <td><code>base</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@severity_details.base</code><br>コンテキストによる調整を行う前の、元のルール、アドバイザリ、またはスキャナーによって定義された検出結果のベース重要度です。</td>
    </tr>
    <tr>
      <td><code>user_adjusted</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@severity_details.user_adjusted</code><br>ユーザー定義の重要度変更を適用した後の、検出結果の重要度です。</td>
    </tr>
  </tbody>
</table>

### 調整済み {#adjusted}

コンテキスト要因や環境要因を考慮した後の、検出結果の調整済み重要度です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>パス: </strong><code>@severity_details.adjusted.score</code><br>重要度の数値スコア (CVSS(共通脆弱性評価システム) スケール)。</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity_details.adjusted.value</code><br>重要度レベル。有効な値:<code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@severity_details.adjusted.value_id</code><br>重要度の数値表現。値:<code>critical</code> = <code>10</code>,<code>high</code> = <code>9</code>,<code>medium</code> = <code>7</code>,<code>low</code> = <code>4</code>,<code>none</code> = <code>0</code>.</td>
    </tr>
    <tr>
      <td><code>vector</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity_details.adjusted.vector</code><br>CVSS ベクトル文字列。</td>
    </tr>
  </tbody>
</table>

### ベース {#base-2}

コンテキストによる調整を行う前の、元のルール、アドバイザリ、またはスキャナーによって定義された検出結果のベース重要度です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>パス: </strong><code>@severity_details.base.score</code><br>重要度の数値スコア (CVSS スケール)。</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity_details.base.value</code><br>深刻度レベル有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@severity_details.base.value_id</code><br>深刻度の数値表現値: <code>critical</code> = <code>10</code>,<code>high</code> = <code>9</code>,<code>medium</code> = <code>7</code>,<code>low</code> = <code>4</code>,<code>none</code> = <code>0</code>.</td>
    </tr>
    <tr>
      <td><code>vector</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity_details.base.vector</code><br>CVSS(共通脆弱性評価システム) ベクトル文字列</td>
    </tr>
  </tbody>
</table>

### ユーザー調整済み{#user-adjusted}

ユーザー定義の深刻度の変更を適用した後の、検出結果の深刻度です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>score</code></td>
      <td>number</td>
      <td><strong>パス: </strong><code>@severity_details.user_adjusted.score</code><br>数値による深刻度スコア(CVSS スケール)</td>
    </tr>
    <tr>
      <td><code>value</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@severity_details.user_adjusted.value</code><br>深刻度レベル有効な値: <code>critical</code>,<code>high</code>,<code>medium</code>,<code>low</code>,<code>info</code>,<code>none</code>,<code>unknown</code>.</td>
    </tr>
    <tr>
      <td><code>value_id</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@severity_details.user_adjusted.value_id</code><br>深刻度の数値表現値: <code>critical</code> = <code>10</code>,<code>high</code> = <code>9</code>,<code>medium</code> = <code>7</code>,<code>low</code> = <code>4</code>,<code>none</code> = <code>0</code>.</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="脆弱性" level="h3" id="vulnerability" %}}

脆弱性に関する固有の情報です。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cisa</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.cisa</code><br>脆弱性に関する米国サイバーセキュリティ・インフラセキュリティ庁(CISA)のメタデータ</td>
    </tr>
    <tr>
      <td><code>confidence</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.confidence</code><br>脆弱性が真陽性であると評価された確率。</td>
    </tr>
    <tr>
      <td><code>confidence_reason</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.confidence_reason</code><br>割り当てられた信頼レベルの根拠。</td>
    </tr>
    <tr>
      <td><code>cwes</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@vulnerability.cwes</code><br>脆弱性に関連付けられた CWE(Common Weakness Enumeration) 識別子です。各エントリは <code>CWE-&lt;id&gt;</code> 形式を使用する必要があります(例: <code>CWE-416</code>).</td>
    </tr>
    <tr>
      <td><code>first_commit</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.first_commit</code><br>脆弱性が最初に導入されたコミットです。</td>
    </tr>
    <tr>
      <td><code>hash</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.hash</code><br>SCA(ソフトウェア構成分析)のランタイム解析と静的解析の間で、同一の脆弱性を関連付けるために使用される脆弱性ハッシュです。特定の静的解析からランタイム解析への検出結果の一致ではなく、スキャン全体で同一の脆弱性を特定します。</td>
    </tr>
    <tr>
      <td><code>introduced_at_commit</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit</code><br>脆弱性を導入した Git コミットの詳細が含まれます。</td>
    </tr>
    <tr>
      <td><code>introduced_in_images</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_in_images</code><br>脆弱なパッケージを導入しているイメージです。帰属先は、チェーンで特定されたイメージに <code>container_image</code> 限定されます。<code>is_inherited_from_base_image</code> パッケージがベースイメージ由来かどうかを示します。このフィールドはイメージを特定します。導入元のイメージのいずれかでダイジェストが不明な場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>is_emerging</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@vulnerability.is_emerging</code><br><code>true</code> 脆弱性が新たな脅威として分類されている場合。 <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>is_inherited_from_base_image</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@vulnerability.is_inherited_from_base_image</code><br><code>true</code> 脆弱性がベースイメージレイヤーに起因する場合。<code>false</code> 脆弱性がコンテナイメージ作成者によって追加されたレイヤーに起因する場合。</td>
    </tr>
    <tr>
      <td><code>last_commit</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.last_commit</code><br>脆弱性が修正されたコミットです。</td>
    </tr>
    <tr>
      <td><code>owasp_top10_years</code></td>
      <td>配列(整数)</td>
      <td><strong>パス: </strong><code>@vulnerability.owasp_top10_years</code><br>脆弱性が OWASP Top 10 の重大な脆弱性リストに掲載された年です。</td>
    </tr>
    <tr>
      <td><code>removed_at_commit</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.removed_at_commit</code><br>脆弱性を削除した Git コミットの詳細が含まれています。</td>
    </tr>
    <tr>
      <td><code>stack</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.stack</code><br>脆弱性が発見された技術スタック。</td>
    </tr>
  </tbody>
</table>

### CISA {#cisa}

脆弱性に関するサイバーセキュリティ・インフラセキュリティ庁(CISA)のメタデータ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>bod2604_remediation_timeline</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.cisa.bod2604_remediation_timeline</code><br>CISA の拘束力のある運用指令(BOD)26-04 に基づく、脆弱性の修正にかかる最大日数(暦日)。有効な値: <code>three_days_and_forensic_triage</code>,<code>three_days</code>,<code>fourteen_days</code>,<code>sixty_days</code>,<code>fix_on_system_upgrade</code>。CISA またはエクスポージャーの入力が変更された場合、Datadog はこの値を再計算します。</td>
    </tr>
    <tr>
      <td><code>kev_added_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@vulnerability.cisa.kev_added_at</code><br>脆弱性が CISA の既知の悪用された脆弱性(KEV)カタログに追加されたタイムスタンプ(ミリ秒単位、UTC)。</td>
    </tr>
  </tbody>
</table>

### 脆弱性が導入されたコミット {#introduced-at-commit}

脆弱性を導入した Git コミットの詳細が含まれています。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.author</code><br>コミットの元の作成者に関する詳細が含まれています。</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.committer</code><br>リポジトリにコミットを適用した人物に関する詳細が含まれています。</td>
    </tr>
    <tr>
      <td><code>message</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.message</code><br>Git コミットメッセージが含まれています。</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.sha</code><br>Git コミット識別子(SHA)。</td>
    </tr>
  </tbody>
</table>

### 作成者 {#author-1}

コミットの元の作成者に関する詳細が含まれています。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.author.authored_at</code><br>元の変更が行われたタイムスタンプ(ミリ秒単位、UTC)。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.author.email</code><br>コミット作成者のメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.author.name</code><br>コミット作成者の名前。</td>
    </tr>
  </tbody>
</table>

### コミッター {#committer-1}

リポジトリにコミットを適用した人物に関する詳細が含まれています。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.committer.committed_at</code><br>変更内容が最後に大幅に修正された日時(リベースやアメンド操作時など)を示すタイムスタンプ(ミリ秒単位、UTC)。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.committer.email</code><br>コミッターのメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.introduced_at_commit.committer.name</code><br>コミッターの名前。</td>
    </tr>
  </tbody>
</table>

### 導入されたイメージ{#introduced-in-images}

脆弱なパッケージを導入するイメージ。帰属は `container_image` チェーンで特定されたイメージに限定されます。`is_inherited_from_base_image` は、パッケージがベースイメージに由来するかどうかを示します。このフィールドはイメージを特定します。導入元のイメージのいずれかに既知のダイジェストがない場合は存在しません。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>catalog_source</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.introduced_in_images.catalog_source</code><br>参照イメージが特定されたカタログ。有効な値:<code>public_catalog</code>,<code>private_registry</code>。値は <code>catalog_source</code> そのイメージの <code>container_image</code> チェーン内のものと等しくなります。ソースを特定できない場合は存在しません。</td>
    </tr>
    <tr>
      <td><code>repo_digests</code></td>
      <td>array (string)</td>
      <td><strong>パス:</strong><code>@vulnerability.introduced_in_images.repo_digests</code><br>リポジトリダイジェスト (<code>sha256:...</code>) はそのイメージのものです。リストは <code>repo_digests</code> 参照イメージの <code>container_image</code> chain.</td>
    </tr>
  </tbody>
</table>

### 削除時のコミット {#removed-at-commit}

脆弱性を削除した Git コミットの詳細が含まれます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>author</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.author</code><br>コミットの元の作成者に関する詳細が含まれています。</td>
    </tr>
    <tr>
      <td><code>committer</code></td>
      <td>object</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.committer</code><br>リポジトリにコミットを適用した人物に関する詳細が含まれています。</td>
    </tr>
    <tr>
      <td><code>message</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.message</code><br>Git コミットメッセージが含まれています。</td>
    </tr>
    <tr>
      <td><code>sha</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.sha</code><br>Git コミット識別子 (SHA(セキュアハッシュアルゴリズム))。</td>
    </tr>
  </tbody>
</table>

### 作成者 {#author-2}

コミットの元の作成者に関する詳細が含まれています。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>authored_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.author.authored_at</code><br>元の変更が行われた時刻を示すタイムスタンプ (ms 単位、UTC(協定世界時))。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.author.email</code><br>コミット作成者のメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.author.name</code><br>コミット作成者の名前。</td>
    </tr>
  </tbody>
</table>

### コミッター {#committer-2}

リポジトリにコミットを適用した人物に関する詳細が含まれています。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>committed_at</code></td>
      <td>integer</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.committer.committed_at</code><br>変更が最後に大幅に修正された時刻 (リベースやアメンド操作時など) を示すタイムスタンプ (ms 単位、UTC)。</td>
    </tr>
    <tr>
      <td><code>email</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.committer.email</code><br>コミッターのメールアドレス。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス:</strong><code>@vulnerability.removed_at_commit.committer.name</code><br>コミッターの名前。</td>
    </tr>
  </tbody>
</table>

### スタック {#stack}

脆弱性が発見された技術スタック。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ecosystem</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.stack.ecosystem</code><br>脆弱なコンポーネントの由来となったパッケージ管理エコシステムまたはソースレジストリ。</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@vulnerability.stack.language</code><br>脆弱性が発見された言語。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}

{{% collapse-content title="ワークフロー" level="h3" id="workflow" %}}

検出後の検出結果の管理に関連する、変更可能なすべての情報。UI(ユーザーインターフェース) を通じて手動で、またはパイプラインを通じて自動的に更新できるフィールドが含まれます。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>auto_closed_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.auto_closed_at</code><br>UTC(協定世界時) で表した、検出結果がシステムによって自動的にクローズされた時刻のミリ秒単位のタイムスタンプ。</td>
    </tr>
    <tr>
      <td><code>automations</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@workflow.automations</code><br>検出結果に適用される自動化ルールに関する情報。</td>
    </tr>
    <tr>
      <td><code>due_date</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.due_date</code><br>検出結果に適用された期限ルール。</td>
    </tr>
    <tr>
      <td><code>integrations</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations</code><br>検出結果のトリアージと修正に使用される、Jira、Case Management、ServiceNow などとの連携。</td>
    </tr>
    <tr>
      <td><code>mute</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.mute</code><br>ミュート情報およびメタデータ。</td>
    </tr>
    <tr>
      <td><code>severity_override</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.severity_override</code><br>検出結果に適用されたユーザー定義の重大度の変更に関するメタデータ。</td>
    </tr>
    <tr>
      <td><code>triage</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.triage</code><br>割り当ておよびステータス情報。割り当ては、ケース情報または Jira 情報と同期される場合があります。</td>
    </tr>
  </tbody>
</table>

### 自動化 {#automations}

検出結果に適用される自動化ルールに関する情報。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.automations.rule_id</code><br>自動化ルールの固有識別子。</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.automations.rule_name</code><br>検出結果に適用される自動化ルールの、人が読める名前。</td>
    </tr>
    <tr>
      <td><code>rule_type</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.automations.rule_type</code><br>検出結果に適用される自動化ルールのタイプ。有効な値: <code>due_date</code>,<code>mute</code>,<code>security_inbox</code>,<code>severity_modifier</code>,<code>ticket_creation</code>.</td>
    </tr>
  </tbody>
</table>

### 期限 {#due-date}

検出結果に適用された期限ルール。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>due_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.due_date.due_at</code><br>検出結果の期限を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>is_overdue</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@workflow.due_date.is_overdue</code><br><code>true</code> 期限に達している場合; <code>false</code> otherwise.</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.due_date.rule_id</code><br>検出結果に適用された期限ルールの固有識別子。</td>
    </tr>
  </tbody>
</table>

### 連携 {#integrations}

検出結果のトリアージおよび修正に使用される、Jira、Case Management、ServiceNow などとの連携。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>cases</code></td>
      <td>array (object)</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases</code><br>検出結果に添付されたケースの配列。</td>
    </tr>
    <tr>
      <td><code>jira</code></td>
      <td>array (string)</td>
      <td><strong>パス: </strong><code>@workflow.integrations.jira</code><br>検出結果に添付された、次の形式の Jira 課題キー <code>&lt;PROJECT&gt;-&lt;NUMBER&gt;</code> (例: <code>PROJ-123</code>).</td>
    </tr>
  </tbody>
</table>

### ケース {#cases}

検出結果に添付されたケースの配列。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>assignee</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.assignee</code><br>ケースに割り当てられたユーザー。</td>
    </tr>
    <tr>
      <td><code>created_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.created_at</code><br>ケースが作成された時刻を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>created_by</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.created_by</code><br>ケースを作成したユーザー。</td>
    </tr>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.id</code><br>UUID(汎用一意識別子) 形式のケースの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>jira_issue</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.jira_issue</code><br>ケースに添付された Jira 課題。</td>
    </tr>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.key</code><br>以下の形式で表される、人が読めるケース識別子 <code>PROJECT-NUMBER</code> (例: <code>CSMINV-66</code>).</td>
    </tr>
    <tr>
      <td><code>linear_issue</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.linear_issue</code><br>ケースに添付された Linear 課題。</td>
    </tr>
    <tr>
      <td><code>servicenow_ticket</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.servicenow_ticket</code><br>ケースに添付された ServiceNow チケット。</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.status</code><br>ケースのステータス。</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.title</code><br>ケースのタイトル。</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.updated_at</code><br>ケースが最後に更新された時刻を示すミリ秒単位のタイムスタンプ (UTC)。</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.updated_by</code><br>ケースを最後に更新したユーザー。</td>
    </tr>
  </tbody>
</table>

### 担当者 {#assignee}

ケースに割り当てられたユーザー。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.assignee.id</code><br>UUID 形式のユーザーの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.assignee.name</code><br>ユーザーの表示名。</td>
    </tr>
  </tbody>
</table>

### 作成者 {#created-by}

ケースを作成したユーザー。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.created_by.id</code><br>UUID 形式のユーザーの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.created_by.name</code><br>ユーザーの表示名。</td>
    </tr>
  </tbody>
</table>

### Jira 課題 {#jira-issue}

ケースに添付された Jira 課題。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.jira_issue.key</code><br>次の形式の Jira 課題識別子 <code>PROJECT-NUMBER</code> (例: <code>CSMSEC-103991</code>).</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.jira_issue.status</code><br>Jira 課題の現在のステータス。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.jira_issue.url</code><br>Jira 課題への完全な URL。</td>
    </tr>
  </tbody>
</table>

### Linear 課題 {#linear-issue}

ケースに添付された Linear 課題。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.linear_issue.key</code><br>次の形式の Linear 課題識別子 <code>TEAM-NUMBER</code> (例: <code>SEC-42</code>).</td>
    </tr>
    <tr>
      <td><code>status</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.linear_issue.status</code><br>Linear 課題の現在のステータス。</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.linear_issue.url</code><br>Linear 課題への完全な URL。</td>
    </tr>
  </tbody>
</table>

### ServiceNow チケット {#servicenow-ticket}

ケースに添付された ServiceNow チケット。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>state</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.servicenow_ticket.state</code><br>ServiceNow チケットの現在の状態。</td>
    </tr>
    <tr>
      <td><code>sys_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.servicenow_ticket.sys_id</code><br>ServiceNow の 32 文字の 16 進数のチケット識別子 (例: 9f8c7e2d3b4a5c6d7e8f9a0b1c2d3e4f)。</td>
    </tr>
    <tr>
      <td><code>table_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.servicenow_ticket.table_name</code><br>チケットが保存されているテーブルの名前。有効な値: <code>incident</code>,<code>em_event</code>.</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.servicenow_ticket.url</code><br>ServiceNow チケットへの直接 URL。</td>
    </tr>
  </tbody>
</table>

### 更新者 {#updated-by}

ケースを最後に更新したユーザー。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">タイプ</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.updated_by.id</code><br>UUID 形式のユーザーの一意識別子。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.integrations.cases.updated_by.name</code><br>ユーザーの表示名。</td>
    </tr>
  </tbody>
</table>

### ミュート {#mute}

ミュートに関する情報とメタデータ。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.description</code><br>検出結果がミュートされた理由の自由記述による説明。</td>
    </tr>
    <tr>
      <td><code>expire_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.mute.expire_at</code><br>ミュートが期限切れになる時点のタイムスタンプ (ミリ秒単位、UTC (協定世界時))。設定されていない場合、ミュートは永続的です。</td>
    </tr>
    <tr>
      <td><code>is_muted</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@workflow.mute.is_muted</code><br><code>true</code> 検出結果がミュートされている場合。 <code>false</code> アクティブな場合。</td>
    </tr>
    <tr>
      <td><code>is_muted_by_rule</code></td>
      <td>boolean</td>
      <td><strong>パス: </strong><code>@workflow.mute.is_muted_by_rule</code><br><code>true</code> 検出結果が自動化ルールによってミュートされている場合。 <code>false</code> それ以外の場合。If <code>true</code>の場合、関連する自動化ルールが workflow.automations セクションで参照されます。</td>
    </tr>
    <tr>
      <td><code>muted_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.mute.muted_at</code><br>検出結果がミュートされた時点のタイムスタンプ (ミリ秒単位、UTC)。</td>
    </tr>
    <tr>
      <td><code>muted_by</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.mute.muted_by</code><br>検出結果をミュートしたユーザー。</td>
    </tr>
    <tr>
      <td><code>reason</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.reason</code><br>検出結果をミュートした理由。有効な値: <code>none</code>,<code>no_pending_fix</code>,<code>human_error</code>,<code>no_longer_accepted_risk</code>,<code>other</code>,<code>pending_fix</code>,<code>false_positive</code>,<code>accepted_risk</code>,<code>no_fix</code>,<code>duplicate</code>,<code>risk_accepted</code>,<code>muted_in_code</code>.</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.rule_id</code><br>検出結果をミュートした自動化ルールの固有識別子。次の場合にのみ設定されます:  <code>is_muted_by_rule</code> は <code>true</code>.</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.rule_name</code><br>検出結果をミュートした自動化ルールの、人が読める形式の名前。次の場合にのみ設定されます:  <code>is_muted_by_rule</code> は <code>true</code>.</td>
    </tr>
  </tbody>
</table>

### ミュートしたユーザー {#muted-by}

検出結果をミュートしたユーザーです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.muted_by.id</code><br>UUID (汎用一意識別子) 形式のユーザーの一意の識別子です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.mute.muted_by.name</code><br>ユーザーの表示名です。</td>
    </tr>
  </tbody>
</table>

### 重大度のオーバーライド {#severity-override}

検出結果に適用された、ユーザー定義の重大度の変更に関するメタデータです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>description</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.description</code><br>検出結果に適用された、ユーザー定義の重大度の変更に関する説明です。</td>
    </tr>
    <tr>
      <td><code>rule_id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.rule_id</code><br>この重大度のオーバーライドを適用した、重大度変更自動化ルールの識別子です。オーバーライドが自動化ルールによって適用された場合にのみ設定されます。</td>
    </tr>
    <tr>
      <td><code>rule_name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.rule_name</code><br>この重大度のオーバーライドを適用した、重大度変更自動化ルールの名前です。オーバーライドが自動化ルールによって適用された場合にのみ設定されます。</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.updated_at</code><br>手動による重大度のオーバーライドが適用された時点のタイムスタンプ (UTC、ミリ秒単位) です。</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.updated_by</code><br>手動による重大度のオーバーライドを適用したユーザーです。</td>
    </tr>
  </tbody>
</table>

### 更新者 {#updated-by-1}

手動による重大度のオーバーライドを適用したユーザーです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.updated_by.id</code><br>UUID 形式のユーザーの一意の識別子です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.severity_override.updated_by.name</code><br>ユーザーの表示名です。</td>
    </tr>
  </tbody>
</table>

### トリアージ {#triage}

割り当ておよびステータス情報です。割り当ては、ケース情報や Jira 情報と同期される場合があります。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>assignee</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee</code><br>検出結果に割り当てられたユーザーです。</td>
    </tr>
  </tbody>
</table>

### 担当者 {#assignee-1}

検出結果に割り当てられたユーザーです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.id</code><br>担当者の UUID 形式の一意の識別子です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.name</code><br>担当者の表示名です。</td>
    </tr>
    <tr>
      <td><code>updated_at</code></td>
      <td>integer</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.updated_at</code><br>担当者が最後に変更された時点のタイムスタンプ（UTC、ミリ秒単位）です。</td>
    </tr>
    <tr>
      <td><code>updated_by</code></td>
      <td>object</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.updated_by</code><br>担当者を最後に変更したユーザーです。</td>
    </tr>
  </tbody>
</table>

### 更新者 {#updated-by-2}

担当者を最後に変更したユーザーです。

<table>
  <thead>
    <tr>
      <th style="width: 25%;">属性名</th>
      <th style="width: 15%;">型</th>
      <th style="width: 60%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.updated_by.id</code><br>ユーザーの UUID 形式の一意の識別子です。</td>
    </tr>
    <tr>
      <td><code>name</code></td>
      <td>string</td>
      <td><strong>パス: </strong><code>@workflow.triage.assignee.updated_by.name</code><br>ユーザーの表示名です。</td>
    </tr>
  </tbody>
</table>

{{% /collapse-content %}}