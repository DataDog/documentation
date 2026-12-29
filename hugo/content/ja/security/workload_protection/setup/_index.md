---
aliases:
- /ja/security/workload_protection/setup/agent
- /ja/security/workload_protection/supported_linux_distributions
- /ja/security/threats/supported_linux_distributions
description: Datadog で Workload Protection を有効にし、保護したいワークロードに Datadog Agent をデプロイします。
disable_toc: false
title: Workload Protection のセットアップ
---
{{< partial name="security-platform/WP-billing-note.html" >}}

Workload Protection は、Datadog Agent を通じてランタイムアクティビティを収集します。セットアップするには、Datadog で Workload Protection を有効にし、保護したいワークロードに Agent をデプロイします。

Agent が稼働したら、プレイグラウンドスクリプトを使用して Workload Protection を安全に試すことができます。Agent が検出した脅威に対してアクションを実行できるようにする Enforcement には、個別のアクセス権が必要です。

Agent が収集したアクティビティの処理については、[Workload Protection の仕組み][6] を参照してください。

## 要件 {#requirements}

Workload Protection は、Datadog Agent を利用してワークロードを監視し、脅威の検出とセキュリティ態勢の監視のためにセキュリティ関連のイベントを収集します。

<div class="alert alert-info">Datadog では、Infrastructure Monitoring が有効になっていない組織またはサブ組織で Workload Protection を実行することは推奨していません。</div>

### Agent のオプション {#agent-options}

Workload Protection には、環境やオペレーティングシステムに応じて 3 種類の方式があります。
- **Linux** では、**eBPF エージェント**をインストールします。このエージェントは、最高のパフォーマンスと機能サポートを提供します。
- **AWS Fargate** では、Datadog Agent をサイドカーとしてインストールし、**cws-instrumentation** トレーサーでワークロードをインスツルメントします。Fargate は eBPF へのアクセスを提供しないため、このトレーサーは代わりに ptrace を使用します。
- **Windows** では、Workload Protection エージェントが Windows ドライバーをインストールして、イベントとテレメトリを収集します。

### Linuxのサポート {#linux-support}

Linux では、一部のクラウドコンピューティングサービスが eBPF へのアクセスを制限しているため、Linux カーネルのバージョンとディストリビューションのバージョン、および基盤となるクラウド環境 (該当する場合) を確認する必要があります。

#### サポートされている Linux ディストリビューション {#supported-linux-distributions}

| Linux ディストリビューション                                           | サポートされているバージョン                    |
|---------------------------------------------------------------|---------------------------------------|
| Ubuntu LTS                                                    | 18.04、20.04、22.04、24.04 以降 |
| Debian                                                        | 10 以降                         |
| Amazon Linux 2                                                | カーネル 4.14 以降               |
| Amazon Linux 2023                                             | すべてのバージョン                          |
| SUSE Linux Enterprise Server                                  | 12 および 15                             |
| Red Hat Enterprise Linux                                      | 7、8、および9                           |
| Oracle Linux                                                  | 7、8、および9                           |
| CentOS                                                        | 7                                     |
| Google Container Optimized OS (GKE のデフォルト)                | 93 以降                         |

**注記:**

- カスタムカーネルビルドは、Agent が適切に機能するために必要な重要なフックポイントを変更する可能性があります。サポートは保証されません。
- Workload Protection には、Linux カーネルバージョン 4.14.0 以降が必要です。
- 古いカーネルバージョンを使用しているディストリビューションでも、必要な eBPF 機能がバックポートされていれば、Workload Protection を実行できます。ただし、一部の機能にはより新しいカーネルバージョンが必要となる場合があるため、機能が制限されたモードで動作します。例えば、CentOS/RHEL 7 はバックポートされた eBPF 機能を持つカーネル 3.10 を使用しており、サポートされていますが、ネットワーク監視などの一部の機能は無効になります。
- Cilium や Calico などのカスタム Kubernetes ネットワークプラグインとの互換性の問題については、[Workload Protection のトラブルシューティング][2] を参照してください。

#### サポートされているクラウド環境 {#supported-cloud-environments}

| クラウド環境                      | サポート対象 |
|-----------------------------------------|----------------------|
| Amazon Elastic Compute Cloud (EC2)      | ✅                    |
| Amazon Elastic Kubernetes Service (EKS) | ✅                    |
| Amazon Elastic Container Service (ECS)  | ✅                    |
| AWS Fargate                             | ✅ (cws-instrumentation トレーサーを使用)                    |
| Azure Virtual Machines (Azure VMs)      | ✅                    |
| Google Compute Engine (GCE)             | ✅                    |
| Google Kubernetes Engine (GKE)          | ✅                    |

**注記:**

- これらのクラウド環境で使用される基盤となる Linux ディストリビューションとシステム構成は、Workload Protection がサポートされているかどうかを決定する主要な要因です。
- Linux ディストリビューションとカーネルバージョンを選択できるクラウド環境では、上記の要件を満たす構成を選択します。

### Windowsのサポート {#windows-support}

Workload Protection の Windows エージェントは、Windows Server 2019 以降をサポートしています。

## Datadog で Workload Protection を有効にする {#enable-workload-protection-in-datadog}

Workload Protection を開始するには、Datadog で Workload Protection 製品を有効にする必要があります。そのためには、Datadog アカウントにログインし、[Get Started][1] をクリックします。Datadog に表示される Agent のデプロイ手順に従うか、詳しい手順を確認するためにこのページに戻ります。

<div class="alert alert-info">Workload Protection を有効にするには、Org Management <a href="https://docs.datadoghq.com/account_management/rbac/permissions/">権限</a>が必要です。</div>

## Datadog Agent をデプロイする {#deploy-the-datadog-agent}

### Linux {#linux}

以下の手順に従って、Datadog Agent で Workload Protection の eBPF エージェントを有効にします。

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/workload_protection/setup/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/security/workload_protection/setup/docker/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/security/workload_protection/setup/ecs_ec2/" src="integrations_logos/amazon_ecs.png" alt="ECS EC2" >}}
  {{< image-card href="/security/workload_protection/setup/linux_ebpf/" src="integrations_logos/linux.png" alt="Linux eBPF" >}}
{{< /card-grid >}}

### AWS Fargate {#aws-fargate}

以下の手順に従って、AWS Fargate で Workload Protection の cws-instrumentation トレーサーをセットアップします。

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/workload_protection/setup/fargate/" src="integrations_logos/amazon_fargate.png" alt="Amazon Fargate" >}}
{{< /card-grid >}}

### Windows {#windows}

以下の手順に従って、Datadog Agent で Workload Protection の Windows エージェントを有効にします。

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/workload_protection/setup/windows/" src="integrations_logos/windows.png" alt="Windows" >}}
{{< /card-grid >}}

## 次のステップ {#next-steps}

セットアップ後、Workload Protection を試したり、環境に合わせて Agent を設定したり、自動対応をセットアップしたりできます。

### Workload Protectionを探索する {#explore-workload-protection}

Datadogは、Workload Protectionに触れ、その機能を学べるテスト用プレイグラウンドを提供しています。このプレイグラウンドでは、テスト環境で安全に実行できるさまざまなシナリオを提供しており、Workload Protectionが検出し、防御できる脅威や現実の攻撃をシミュレートできます。開始するには、[プレイグラウンドリポジトリ][3]を参照してください。

### Agent を設定する {#configure-the-agent}

[高度な Agent 設定ページ][5] では、環境やニーズに合わせて Agent を設定および調整する方法を説明しています。

### 自動対応を有効にする {#enable-automated-response}

自動対応は、デフォルトで有効になっている Agent の強制適用と、`security_monitoring_cws_agent_rules_actions` 権限に依存します。要件を確認し、自動対応アクションを設定するには、[脅威への対応][4] を参照します。

[1]: https://app.datadoghq.com/security/workload-protection/onboarding
[2]: /ja/security/workload_protection/troubleshooting/threats
[3]: https://github.com/DataDog/datadog-security-playground
[4]: /ja/security/workload_protection/respond_and_report/#response-requirements
[5]: /ja/security/workload_protection/setup/advanced_configuration
[6]: /ja/security/workload_protection/#evaluating-activity