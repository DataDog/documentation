---
aliases:
- /ja/security/application_security/software_composition_analysis/setup/compatibility/
title: 互換性要件
type: multi-code-lang
---
各言語の SDK に関して、以下の機能がサポートされています。

| Code Security 機能                        | Java    | .NET     | Node.js                                          | Python        | Go              | Ruby          | PHP           | Rust          |
|------------------------------------------------|---------|----------|--------------------------------------------------|---------------|-----------------|---------------|---------------|---------------|
| ランタイムソフトウェア構成解析 (SCA)    | 1.1.4   | 2.16.0   | 4.0.0                                            | 1.5.0         | 1.49.0          | 1.11.0        | 0.90.0        | 0.7.0         |

**注**: **静的ソフトウェア構成解析 (SCA)**および**静的コード解析 (SAST)**機能には、Datadog SDK は不要です。そのため、以下に記載されている要件は、これら 2 つの Code Security 機能には適用されません。

フレームワークの互換性と機能サポートの詳細を確認するには、アプリケーションの言語を選択します。

{{< card-grid card_width="170px" >}}
  {{< image-card href="java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="dotnet/" src="integrations_logos/dotnet_text.png" alt=".Net" >}}
  {{< image-card href="go/" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="rust/" src="integrations_logos/rust.png" alt="Rust" >}}
{{< /card-grid >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}