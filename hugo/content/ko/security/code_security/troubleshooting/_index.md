---
aliases:
- /ko/code_analysis/troubleshooting/
disable_toc: false
title: Troubleshooting
---
If you experience issues setting up or configuring Datadog Code Security, use this page to start troubleshooting. If you continue to have trouble, [contact Datadog Support][1].

## Static Code Analysis (SAST) {#static-code-analysis-sast}

For issues with the Datadog static analyzer, include the following information in a bug report to Datadog Support.

- Your `code-security.datadog.yaml` (or legacy `static-analysis.datadog.yml`) file
- The output of your static analysis tool (such as a CLI) that is run locally or in a CI/CD pipeline
- The SARIF file produced (if there are any available)
- The URL of your repository (public or private)
- The name of the branch you ran the analysis on
- The exact command line used to run the Datadog Static Analyzer

### Performance issues {#performance-issues}

If you are experiencing performance issues, you can enable the `--performance-statistics` flag when running the static analysis tool from the command line.

For performance issues, include the following information:

- Your `code-security.datadog.yaml` (or legacy `static-analysis.datadog.yml`) file
- The output of your static analysis tool (such as a CLI) that is run locally or in a CI/CD pipeline
- The URL of your repository (public or private)

**Note:** If you are using [Static Analysis and GitHub Actions][2], set the [`enable_performance_statistics`][3] parameter to true.

### Blocking issues {#blocking-issues}

If you are experiencing issues unrelated to performance or if the Datadog Static Analyzer fails to exit, run the Datadog Static Analyzer with the `--debug true --performance-statistics` flag.

### Getting a 403 error when running the analyzer {#getting-a-403-error-when-running-the-analyzer}

Ensure that the following variables are correctly specified: `DD_APP_KEY`, `DD_API_KEY`, and `DD_SITE` when running the analyzer and `datadog-ci`.

### Issues with SARIF uploads {#issues-with-sarif-uploads}

<div class="alert alert-info">
  SARIF importing has been tested for Snyk, CodeQL, Semgrep, Checkov, Gitleaks, and Sysdig. Please reach out to <a href="/help">Datadog Support</a> if you experience any issues with other SARIF-compliant tools.
</div>

When uploading results from third-party static analysis tools to Datadog, ensure that they are in the interoperable [Static Analysis Results Interchange Format (SARIF) Format][5]. Node.js version 14 or later is required.

To upload a SARIF report, follow the steps below:

1. Ensure the [`DD_API_KEY` and `DD_APP_KEY` variables are defined][4].
2. Optionally, set a [`DD_SITE` variable][24] (this defaults to `datadoghq.com`).
3. Install the `datadog-ci` utility:

   ```bash
   npm install -g @datadog/datadog-ci
   ```

4. Run the third-party static analysis tool on your code and output the results in the SARIF format.
5. Upload the results to Datadog:

   ```bash
   datadog-ci sarif upload $OUTPUT_LOCATION
   ```

If reports are missing in Datadog, please define the following environment variables before invoking datadog-ci:
- `DD_GIT_REPOSITORY_URL`: URL of the repository
- `DD_GIT_BRANCH`: branch being committed to
- `DD_GIT_COMMIT_SHA`: commit sha

### SARIF file too large {#sarif-file-too-large}

We are filtering SARIF files that are too large. If your code is not being scanned because your SARIF file
is too large, consider the following options:

 - Update your configuration to scan only specific directories.
 - Configure the analyzer to run only the rulesets necessary for your codebase.

Update the configuration either through the Datadog application or by modifying the `code-security.datadog.yaml` file.

### No PR comments or PR gates for third-party SARIF uploads {#no-pr-comments-or-pr-gates-for-third-party-sarif-uploads}

[PR comments][25] and [PR gates][26] are only supported for results produced by Datadog's official static analysis tools:

- [`datadog-static-analyzer`](https://github.com/DataDog/datadog-static-analyzer)
- [`datadog-saist`](https://github.com/DataDog/datadog-saist)

If you upload SARIF results from a third-party tool, findings appear in the Datadog UI but do not trigger PR comments or PR gate evaluations.

### `GLIBC_X.YY not found` error message {#glibc-xyy-not-found-error-message}

If you run the static analyzer in your CI pipeline and get an error message similar to the following line:

```
version `GLIBC_X.YY' not found
```

It means that you are either:

- running your CI pipeline with a Linux distribution that contains an old version of the glibc. In this case, Datadog recommends upgrading to the latest version. The analyzer always runs with the latest of Ubuntu/Debian based-systems.
- running your CI pipeline with a Linux distribution that does not rely on the glibc (such as Alpine Linux). Instead,
  run your CI pipeline with a distribution that supports the latest version of the glibc (such as the stable version of Ubuntu).

### Services or teams in the SAST explorer or Repositories view are not updating {#services-or-teams-in-the-sast-explorer-or-repositories-view-are-not-updating}

Results for services and teams in Static Code Analysis (SAST) are based on the `entity.datadog.yml` or `CODEOWNERS` files from your repository's default branch.
If you've made changes to these files in a feature branch, those updates are not reflected in the vulnerability for that branch.

After updating either file on your default branch, it may take up to six hours for the changes to appear in subsequent scan results.

### Results are not being surfaced in the Datadog UI {#results-are-not-being-surfaced-in-the-datadog-ui}

**If you are running Code Security on a non-GitHub repository**, ensure that the first scan is ran on your default branch. If your default branch is not one of `master`, `main`, `default`, `stable`, `source`, `prod`, or `develop`, you must attempt a SARIF upload for your repository and then manually override the default branch in-app under [{{< ui >}}Repository Settings{{< /ui >}}][4]. Afterwards, uploads from your non-default branches will succeed.

If you are using Datadog’s analyzer, [diff-aware scanning][21] is enabled by default. If you are running the tool within your CI pipeline, make sure that `datadog-ci` runs **at the root** of the repository being analyzed.

### Diff-aware is not working {#diff-aware-is-not-working}

If diff-aware is not working with the Static Analyzer, ensure that:
 1. The default branch is specific to your repository.
 2. At least one revision with the same configuration (for example, same rulesets, same arguments, or only/ignore flags) has been pushed to the repository's default branch.
 3. The current user can read the repository metadata. If they do not have the correct permissions, run this command: `git config --global --add safe.directory <repo-path>`.

You can also run datadog-static-analyzer with the `--debug` option to get more information.

**Note**: Diff-aware works only on feature branches. For more information, learn about the [implementation details of diff-aware][13].

## Software Composition Analysis (SCA) {#software-composition-analysis-sca}

For issues with Datadog Software Composition Analysis (SCA), include the following information in a bug report to Datadog Support.

- The output of your SCA tool (such as CLI) that is run locally or in a CI/CD pipeline
- The SBOM file produced (if there are any available)
- The URL of your repository (public or private)
- The name of the branch you ran the analysis on
- The list of dependency files in your repository (such as `package-lock.json`, `requirements.txt`, or `pom.xml`)

### Scan Java JAR directories {#scan-java-jar-directories}

Some Java projects rely on third-party JAR files checked into the repository — for example, in a `lib/` directory — rather than a complete Maven or Gradle manifest. When your build pulls dependencies straight from those JARs, or when your dependency manifests are incomplete or out of sync with what your build actually uses, you can scan the JAR files directly and treat them as the source of truth.

Datadog SBOM generator includes an opt-in parser that extracts Maven metadata embedded in each JAR and reports every detected artifact as a Maven component in the resulting SBOM. Use this approach when the JARs on disk are the most reliable record of what your build depends on. For projects with standard Maven or Gradle manifests, scan the supported manifests instead — they give you transitive dependencies and source-file matching that the JAR parser cannot.

#### Requirements {#requirements}

- `datadog-sbom-generator` version `1.10.2` or later. See the [releases page on GitHub][27].
- Each JAR must include Maven metadata at `META-INF/maven/<groupId>/<artifactId>/pom.properties`. JARs without this metadata are skipped with a warning, and scanning continues.

To confirm the JAR parser is available in your installed version, run:

```shell
datadog-sbom-generator parsers list
```

Look for `jar` in the output.

#### Enable the JAR parser {#enable-the-jar-parser}

The JAR parser is not part of the default parser set. Enable it explicitly with `--enable-parsers jar`:

```shell
datadog-sbom-generator scan --enable-parsers jar /path/to/lib
```

Replace `/path/to/lib` with the directory that contains your JAR files. The scanner walks the directory and reads metadata from every file with a `.jar` extension.

<div class="alert alert-warning"><code>--enable-parsers</code> replaces the default parser set. To scan JARs and standard manifests in the same run, list every parser you need. Otherwise, run separate scans.</div>

To scan JAR files and Maven manifests together:

```shell
datadog-sbom-generator scan --enable-parsers jar,maven /path/to/repository
```

#### Upload the SBOM to Datadog {#upload-the-sbom-to-datadog}

Save the SBOM to a file, then upload it with `datadog-ci`:

```shell
datadog-sbom-generator scan \
    --enable-parsers jar \
    --output sbom.json \
    /path/to/lib

datadog-ci sbom upload sbom.json
```

Set `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE` in your CI environment before you run the upload.

#### How the JAR parser identifies components {#how-the-jar-parser-identifies-components}

When Maven packages a JAR, it embeds a `pom.properties` file at:

```text
META-INF/maven/<groupId>/<artifactId>/pom.properties
```

The parser reads the `groupId`, `artifactId`, and `version` from that file and emits one Maven component per detected entry. A single JAR can contain more than one `pom.properties` entry — the parser emits one component for each.

Components detected this way carry two SBOM properties:

| Property | Value | Meaning |
|---|---|---|
| `datadog:opaque` | `true` | The component was detected from a binary, not a source manifest. |
| `datadog:is-direct` | `true` | Every JAR present on disk is treated as a direct dependency. |

#### Limitations {#limitations}

The JAR parser is intentionally narrow. Use it with these constraints in mind:

- Only files with a `.jar` extension are scanned. Other ZIP-based archives, including `.war` and `.ear`, are not scanned.
- JARs without `META-INF/maven/.../pom.properties` are skipped. Components without embedded Maven metadata are not reported.
- Transitive dependencies are not resolved. Each detected JAR is reported as a direct dependency.
- Source-file matching is not available for components detected through the JAR parser.

If you need transitive resolution, source matching, or richer dependency context, scan the standard Maven or Gradle manifests instead. The JAR parser is the right tool when your build does not have a trustworthy manifest to scan.

### Issues with SBOM uploads {#issues-with-sbom-uploads}
While the [Datadog SBOM generator][7] is recommended, Datadog supports the ingestion of any SBOM files. Please ensure your files adhere to either the Cyclone-DX 1.4 or Cyclone-DX 1.5 formats.

Ingestion of SBOM files is verified for the following third-party tools:
- [trivy][8]

To ingest your SBOM file into Datadog, follow the steps below:

1. Install the `datadog-ci` CLI (requires that Node.js is installed).
2. Ensure that your `DD_SITE`, `DD_API_KEY` and `DD_APP_KEY` environment variables are set.
3. Invoke the tool to upload the file to Datadog.
Installing and invoking the tool can be done using these two commands:

```bash
# Install datadog-ci
npm install -g @datadog/datadog-ci

# Upload SBOM file
datadog-ci sbom upload /path/to/sbom-file.json
```

### Services or teams in SCA libraries are not updating {#services-or-teams-in-sca-libraries-are-not-updating}

Results for services and teams in SCA are based on the `entity.datadog.yml` or `CODEOWNERS` files from your repository's default branch.
If you've made changes to these files in a feature branch, those updates are not reflected in the vulnerability or library data for that branch.

After updating either file on your default branch, it may take up to six hours for the changes to appear in subsequent scan results.

### Results are not being surfaced in the Datadog UI {#results-are-not-being-surfaced-in-the-datadog-ui-1}

**If you are running Code Security on a non-GitHub repository**, ensure that the first scan is ran on your default branch. If your default branch is not one of `master`, `main`, `default`, `stable`, `source`, `prod`, or `develop`, you must attempt an SBOM upload for your repository and then manually override the default branch in-app under [{{< ui >}}Repository Settings{{< /ui >}}][4]. Afterwards, uploads from your non-default branches will succeed.

### No package detected for C# projects {#no-package-detected-for-c-projects}

The Datadog SBOM generator, ([`datadog-sbom-generator`][7]), extracts dependencies from a `packages.lock.json` file. If you do not have
this file, you can update your project definition to generate it. Follow these [instructions to update your project definition][9] to generate a `packages.lock.json` file.

The generated lock file is used by [`datadog-sbom-generator`][7] to extract dependencies and generate an SBOM.

### No results from Datadog-hosted scans {#no-results-from-datadog-hosted-scans}

Datadog-hosted SCA scans do **not** support repositories that:

- Use [Git Large File Storage][18] (`git-lfs`)
- Contain invalid or reserved file paths (such as `/` or `\\`)
- Contain file paths with parent directory traversal (`..`)
- Contain file names longer than 255 characters

이러한 조건 중 하나라도 리포지토리에 적용되고 이러한 제약 조건을 고려하여 리포지토리를 업데이트할 수 없는 경우, [CI 파이프라인에서 분석을 설정][32]하여 SCA를 실행하고 결과를 Datadog에 업로드하세요.

### Missing libraries {#missing-libraries}

To ensure data quality, Datadog applies validation rules during SBOM processing. Libraries that meet any of the following criteria are excluded:

- **Missing version**: The library does not specify a version.
- **Non-ASCII name**: The library name contains characters outside the ASCII character set.
- **Empty purl**: The package URL (purl) field is missing or blank.
- **Invalid purl**: The package URL is present but not in a valid purl format.
- **Unsupported language**: The library is associated with a programming language that Datadog does not support.

### No vulnerabilities detected by Software Composition Analysis {#no-vulnerabilities-detected-by-software-composition-analysis}

There are a series of steps that must run successfully for vulnerability information to appear either in the [Catalog][16] {{< ui >}}Security{{< /ui >}} view or in the [Vulnerabilities explorer][12]. It is important to check each step when investigating this issue.

#### Confirming runtime detection is enabled {#confirming-runtime-detection-is-enabled}

If you have enabled Runtime Software Composition Analysis (SCA) on your services, you can use the metric `datadog.appsec.risk_management.sca.host_instance` to check if it is running.

1. Datadog의 {{< ui >}}Metrics Catalog{{< /ui >}} 페이지로 이동합니다.
2. Search for the metric `datadog.appsec.risk_management.sca.host_instance`. If the metric doesn't exist, then there are no services running Runtime Software Composition Analysis (SCA). If the metric exists, the services are reported with the metric tags `host` and `service`.
3. Select the metric, and in the {{< ui >}}Tags{{< /ui >}} section, search for `service` to see which services are running AAP.

If you are not seeing `datadog.appsec.risk_management.sca.host_instance`, check the [in-app instructions][3] to confirm that all steps for the initial setup are complete.

Runtime application security data is sent with APM traces. See [APM troubleshooting][22] to [confirm APM setup][23] and check for [connection errors][6].

#### Confirm tracer versions are updated {#confirm-tracer-versions-are-updated}

See the Application Security product set up documentation to validate you you are using the right version of the SDK. These minimum versions are required to start sending telemetry data that includes library information.

#### Ensure the communication of telemetry data {#ensure-the-communication-of-telemetry-data}

Ensure the `DD_INSTRUMENTATION_TELEMETRY_ENABLED` environment variable (`DD_TRACE_TELEMETRY_ENABLED` for Node.js) is set to `true`, or the corresponding system property for your language is enabled. For example in Java: `-Ddd.instrumentation.telemetry.enabled=true`.

### Bits Code remediation fails or produces incomplete fixes {#bits-code-remediation-fails-or-produces-incomplete-fixes}

Bits Code requires internet access to apply library upgrades when remediating SCA findings. If Bits Code fails to generate a fix or produces an incomplete patch, confirm that your internet access policy allows Bits Code to reach the package registries required for your language (for example, `registry.npmjs.org` for JavaScript or `pypi.org` for Python). See [Configure internet access][30] for more information.

## Runtime Code Analysis (IAST) {#runtime-code-analysis-iast}

### Confirm IAST is enabled {#confirm-iast-is-enabled}
Ensure the `DD_IAST_ENABLED` environment variable is set to `true` or the corresponding system property for your language is enabled.

If you have enabled Runtime Code Analysis (IAST) on your services, you can use the metric `datadog.appsec.risk_management.iast.host_instance` to check if it is running.

1. Datadog의 {{< ui >}}Metrics Catalog{{< /ui >}} 페이지로 이동합니다.
2. Search for the metric `datadog.appsec.risk_management.iast.host_instance`. If the metric doesn't exist, then there are no services running Runtime Code Analysis (IAST). If the metric exists, the services are reported with the metric tags `host` and `service`.
3. Select the metric, and in the {{< ui >}}Tags{{< /ui >}} section, search for `service` to see which services are running AAP.

If you are not seeing `datadog.appsec.risk_management.iast.host_instance`, check the [in-app instructions][20] to confirm that all steps for the initial setup are complete.

Runtime application security data is sent with APM traces. See [APM troubleshooting][22] to [confirm APM setup][23] and check for [connection errors][6].

### Issues with Python and Flask instrumentation {#issues-with-python-and-flask-instrumentation}
If you're running a Flask application, ensure that you are calling the `ddtrace_iast_flask_patch()` function at the top level of the module and before calling `app.run()`. For more information, see the [Flask integration documentation][19].

## Secret Scanning {#secret-scanning}

### A Git history finding is still open after I removed the secret {#a-git-history-finding-is-still-open-after-i-removed-the-secret}

After the initial Git history scan, scans analyze only the latest commit and do not close history-only findings. Rewriting Git history does not close these findings either. Rotate or revoke the exposed credential with its provider, then [mute the finding][31].

## How committers are calculated for Code Security {#how-committers-are-calculated-for-code-security}
A **committer** is an active Git contributor identified by the `author_email` field in Git commit metadata.

Code Security가 활성화된 모든 리포지토리에 걸쳐 **한 역월 동안 최소 3번의 커밋**을 수행하면 커미터가 청구 대상에 포함됩니다. 예를 들어, 한 리포지토리에서 2번의 커밋과 다른 리포지토리에서 1번의 커밋은 총 3번의 커밋으로 계산됩니다. 커밋은 커밋 날짜가 아닌 푸시된 달을 기준으로 계산됩니다.

각 Code Security 제품(SAST, SCA, Secret Scanning, IaC Security)은 해당 제품이 활성화된 리포지토리의 커밋만 사용하여 커미터를 별도로 계산합니다. 예를 들어, 개발자가 SAST와 SCA가 활성화된 리포지토리에서 2번 커밋하고 SAST만 활성화된 리포지토리에서 1번 커밋합니다. 이 개발자는 SAST 커미터로는 계산되지만 SCA 커미터로는 계산되지 않습니다.

Multiple commits with the same `author_email` count as one committer. By default, commits with different email addresses count separately. For GitHub repositories that meet the requirements in [Deduplicating committers across email addresses](#deduplicating-committers-across-email-addresses), multiple emails belonging to the same GitHub user are counted as one committer.

### How email addresses are counted as committers {#how-email-addresses-are-counted-as-committers}
Committers are identified based on the normalized `author_email` value in Git commit metadata.

작성자 이메일이 `@users.noreply.github.com`으로 끝나는 커밋은 GitHub 시스템 계정 `noreply@github.com` 또는 `actions@github.com`에 의해 완료될 때 계산되지 않습니다. 예를 들어, 이메일을 숨긴 개발자가 GitHub 웹 UI에서 수행한 커밋은 계산되지 않습니다.

`@users.noreply.github.com`을 사용하는 다른 커밋은 계산됩니다. These addresses are commonly used by developers who choose to hide their public email in GitHub.

작성자 이메일이 GitHub 이외의 Git 제공업체에서 사용하는 `@users.noreply.gitlab.com`과 같은 noreply 주소인 커밋은 계산되지 않습니다.

For clarification on how committers are counted in your environment, [contact Datadog Support][1].

### Deduplicating committers across email addresses {#deduplicating-committers-across-email-addresses}
In some cases, a single developer's commits can be split across multiple Git author emails. For example, a developer might set a different email with `git config user.email` in different repositories. If more than one of those emails passes the three-commit billing threshold, each counts as a separate committer.

For repositories hosted on GitHub, Datadog can map each Git author email to the underlying GitHub user so that the developer is counted once, even when they push under different emails. This requires a Datadog [GitHub App][28] installed on the affected repositories with the `Contents: Read` permission.

This mapping is available for GitHub repositories only. Repositories hosted on GitLab, Azure DevOps, or Bitbucket are not deduplicated.

If your committer count looks higher than expected for GitHub repositories, check that the Datadog GitHub App is installed on those repositories with the `Contents: Read` permission. You can review your installation from the [GitHub integration tile][29].

### Code Security 활성화 전 커미터 수 추정 {#estimating-committers-before-enabling-code-security}

커미터 기반 청구를 계획하려면 Code Security를 활성화하기 전에 커미터 수를 추정하세요. 추정 명령은 모든 브랜치와 리포지토리에 걸쳐 지난 30일 동안 최소 3번의 커밋을 수행한 Git 작성자 이메일을 계산합니다.

이 명령은 [이메일 주소가 커미터로 계산되는 방식](#how-email-addresses-are-counted-as-committers)에 설명된 이메일 제외 사항을 적용합니다. 일부 제외 사항은 명령의 주석에 명시된 대로 GitHub에만 적용됩니다. 추정치는 로컬 클론에서 나오므로 이 명령은 GitHub, GitLab, Azure DevOps, Bitbucket을 포함한 모든 Git 제공업체에서 작동합니다.

이 명령은 macOS 또는 Linux의 기본 셸과 같은 Bash 호환 셸이 필요합니다. Windows에서는 Windows Subsystem for Linux 또는 Git for Windows에 포함된 Git Bash를 사용합니다. 이 명령은 PowerShell이나 명령 프롬프트에서 실행되지 않습니다.

1. 스캔하려는 각 리포지토리를 동일한 상위 디렉터리로 복제합니다. 복제 시간과 디스크 사용량을 줄이려면 `git clone --bare --filter=tree:0 <REPOSITORY_URL>`을 사용합니다. 필터링된 베어 복제본은 파일 콘텐츠 없이 커밋 기록만 다운로드합니다.
2. 기존 복제본을 사용하는 경우, 명령이 모든 브랜치의 최근 커밋을 읽을 수 있도록 업데이트합니다.
   - 표준 복제본의 경우 `git fetch --all`을 실행합니다.
   - 베어 복제본의 경우 `git fetch origin '+refs/heads/*:refs/heads/*'`을 실행합니다. `git fetch --all`를 실행해도 베어 복제본의 브랜치는 업데이트되지 않습니다.
3. 상위 디렉터리에서 다음 명령을 실행합니다.

    ```bash
    SINCE=$(( $(date +%s) - 30*86400 ))
    for repo in */; do
      git -C "$repo" log --all --format='%ct%x09%ae%x09%ce'
    done | awk -F'\t' -v since="$SINCE" '
      $1 < since { next }
      { a = tolower($2); c = tolower($3) }
      # GitHub only: skip web UI commits by developers who hide their email
      a ~ /@users\.noreply\.github\.com$/ && (c == "noreply@github.com" || c == "actions@github.com") { next }
      # Other Git providers: skip noreply addresses, such as @users.noreply.gitlab.com
      a ~ /@users\.noreply\./ && a !~ /@users\.noreply\.github\.com$/ { next }
      { print a }' | sort | uniq -c | awk '$1 >= 3' | wc -l
    ```

    The command prints the estimated number of committers.

명령의 결과는 추정치입니다. 다음과 같은 점에서 청구 방식과 다릅니다.

- 이 명령은 30일 롤링 윈도우와 커밋 날짜를 사용합니다. 청구는 역월을 기준으로 하며 각 커밋을 푸시된 월에 집계합니다.
- 이 명령은 각 이메일 주소를 별도로 집계합니다. Datadog GitHub App이 설치된 GitHub 리포지토리의 경우, 청구 시 동일한 개발자의 여러 이메일 주소를 하나로 집계하므로 청구된 수가 추정치보다 낮을 수 있습니다.
- 이 명령은 디렉터리에 있는 모든 리포지토리의 커밋을 집계합니다. 청구는 각 Code Security 제품에 대해 커미터를 별도로 집계합니다. 한 제품에 대한 커미터를 추정하려면 해당 제품을 활성화하려는 리포지토리만 포함된 디렉터리에서 명령을 실행하세요.

Code Security를 활성화한 후 [예상 사용량 메트릭][33]을 사용하여 각 제품의 월간 누적 커미터 수를 추적할 수 있습니다.

## Disabling Code Security capabilities {#disabling-code-security-capabilities}
### Disabling static repository scanning {#disabling-static-repository-scanning}
To disable scanning Static Code Analysis (SAST) or static Software Composition Analysis:
- If you are scanning your repositories through Datadog-hosted scanning, navigate to Code Security [{{< ui >}}Setup{{< /ui >}}][17], click {{< ui >}}Enable scanning for your repositories{{< /ui >}}, and disable the toggles previously enabled for scanning either all connected repositories or each repository.
- If you are scanning source code repositories through your CI pipelines, remove the relevant job(s) from your CI pipelines.

### Disabling runtime SCA on your services {#disabling-runtime-sca-on-your-services}

SCA can be enabled on your running services using one of the following two methods:
- From the Datadog UI.
- Manually, using the `DD_APPSEC_SCA_ENABLED` environment variable.

To disable SCA, you must use the *same method* you used to enable SCA.

{{< tabs >}}
{{% tab "Enabled in the UI" %}}
<div class="alert alert-danger">
If you enabled SCA through the <code>DD_APPSEC_SCA_ENABLED</code> environment variable, you cannot disable it using the UI.
</div>

To disable SCA through the UI, you can:

* Go to the [Code Security Setup page][1] and select {{< ui >}}Activate runtime detection of library vulnerabilities{{< /ui >}}. In this table, you can disable services that were previously activated.

또는

* Go to [Services][2], select {{< ui >}}Software Composition Analysis (SCA){{< /ui >}}. Under {{< ui >}}Coverage{{< /ui >}}, hover over a service's SCA icon and then click {{< ui >}}Deactivate{{< /ui >}}.
* To disable Software Composition Analysis on your services in bulk, click the check box in the list header and then under {{< ui >}}Bulk Actions{{< /ui >}} select {{< ui >}}Deactivate Software Composition Analysis (SCA) on x services{{< /ui >}}.

[1]: https://app.datadoghq.com/security/configuration/code-security/setup
[2]: https://app.datadoghq.com/security/code-security/inventory/services
{{% /tab %}}
{{% tab "Enabled using environment variable" %}}
<div class="alert alert-danger">
If you enabled SCA through the UI, you cannot disable it by removing the <code>DD_APPSEC_SCA_ENABLED</code> environment variable.
</div>

* Remove the `DD_APPSEC_SCA_ENABLED=true` environment variable from your application configuration, and restart your service. This does not apply to PHP applications.

{{% /tab %}}

{{< /tabs >}}

### Disabling Runtime Code Analysis (IAST) {#disabling-runtime-code-analysis-iast}

To disable IAST, remove the `DD_IAST_ENABLED=true` environment variable from your application configuration or set it to `false` as `DD_IAST_ENABLED=false`, and restart your service.

[1]: /ko/help/
[2]: /ko/security/code_security/static_analysis/github_actions
[3]: /ko/security/code_security/static_analysis/github_actions#inputs
[4]: https://app.datadoghq.com/source-code/repositories
[5]: https://www.oasis-open.org/committees/tc_home.php?wg_abbrev=sarif
[6]: /ko/tracing/troubleshooting/connection_errors/
[7]: https://github.com/DataDog/datadog-sbom-generator
[8]: https://github.com/aquasecurity/trivy
[9]: https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files#enabling-the-lock-file
[12]: https://app.datadoghq.com/security/appsec/vm/library
[13]: https://github.com/DataDog/datadog-static-analyzer/blob/main/doc/diff-aware.md
[17]: https://app.datadoghq.com/security/configuration/code-security/setup
[16]: https://app.datadoghq.com/services?&lens=Security
[18]: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
[19]: /ko/tracing/trace_collection/dd_libraries/python/
[20]: /ko/security/configuration/code-security/setup?steps=iast
[21]: /ko/security/code_security/static_analysis/setup/#diff-aware-scanning
[22]: /ko/tracing/troubleshooting/
[23]: /ko/tracing/troubleshooting/#confirm-apm-setup-and-agent-status
[24]: /ko/getting_started/site/
[25]: /ko/security/code_security/dev_tool_int/pull_request_comments/
[26]: /ko/pr_gates/
[27]: https://github.com/DataDog/datadog-sbom-generator/releases
[28]: /ko/integrations/github/
[29]: https://app.datadoghq.com/integrations/github/
[30]: /ko/bits_ai/bits_code/setup/#configure-internet-access
[31]: /ko/security/code_security/secret_scanning/#mute-findings
[32]: /ko/security/code_security/software_composition_analysis/setup_static/?tab=github#scan-in-ci-pipelines
[33]: /ko/account_management/billing/usage_metrics/