---
title: Continuous Profiler
aliases:
    - /tracing/profiling/
    - /tracing/profiler/
further_reading:
    - link: '/profiler/enabling'
      tag: 'Documentation'
      text: 'Enable continuous profiler for your application'
    - link: 'getting_started/profiler'
      tag: 'Documentation'
      text: 'Getting Started with Continuous Profiler'
    - link: 'profiler/profile_visualizations'
      tag: 'Documentation'
      text: 'Learn more about available profile types'
    - link: '/extend/guide/data-collection-resolution/'
      tag: 'Documentation'
      text: 'Data collection and resolution'
    - link: "https://learn.datadoghq.com/courses/profiling-timeline"
      tag: "Learning Center"
      text: "Optimize Request Latency with Profiling Timeline"
    - link: 'https://www.datadoghq.com/blog/source-code-preview/'
      tag: 'Blog'
      text: 'Focus on code that matters with source code previews in Continuous Profiler'
    - link: 'https://www.datadoghq.com/blog/introducing-datadog-profiling/'
      tag: 'Blog'
      text: 'Introducing always-on production profiling in Datadog'
    - link: 'https://www.datadoghq.com/blog/datadog-github-action-vulnerability-analysis/'
      tag: 'Blog'
      text: 'Datadog GitHub Action for continuous vulnerability analysis'
    - link: 'https://www.datadoghq.com/blog/code-optimization-datadog-profile-comparison/'
      tag: 'Blog'
      text: 'Compare and optimize your code with Datadog Profile Comparison.'
    - link: 'https://www.datadoghq.com/blog/engineering/how-we-optimized-our-akka-application-using-datadogs-continuous-profiler/'
      tag: 'Blog'
      text: "How we optimized our Akka application using Datadog's Continuous Profiler"
    - link: 'https://www.datadoghq.com/blog/ruby-profiling-datadog-continuous-profiler/'
      tag: 'Blog'
      text: 'Analyze Ruby code performance with Datadog Continuous Profiler'
    - link: 'https://www.datadoghq.com/blog/continuous-profiler-context-attributes/'
      tag: 'Blog'
      text: 'How our Cloud SIEM team uses context attributes with Continuous Profiler to get crucial performance insights'
    - link: 'https://www.datadoghq.com/blog/profiling-visualizations/'
      tag: 'Blog'
      text: 'Making profiling visualizations accessible to engineers at all levels'
    - link: 'https://www.datadoghq.com/blog/continuous-profiling-fourth-pillar/'
      tag: 'Blog'
      text: 'Why continuous profiling is the fourth pillar of observability'
    - link: https://www.datadoghq.com/blog/kubernetes-operator-performance
      tag: Blog
      text: Monitor your Kubernetes operators to keep applications running smoothly
    - link: "https://www.datadoghq.com/blog/gitlab-source-code-integration"
      tag: "Blog"
      text: "Troubleshoot faster with the GitLab Source Code integration in Datadog"
cascade:
    algolia:
        rank: 70
algolia:
  tags: ["profiler"]
---

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/441865141/rendition/1080p/file.mp4?loc=external&signature=ebc774b892f062e45922dcae82f4ebff0a906c8ec30f34b9d77494b0051748ad" poster="/images/poster/profiler.png" >}}

<br>

Find CPU, memory, and IO bottlenecks, broken down by method name, class name, and line number, to significantly reduce end-user latency and infrastructure costs.

### Low impact in production

Continuous Profiler runs in production across all services by using technologies such as JDK Flight Recorder to have minimal impact on your host's CPU and memory usage.

## Getting started

Profiling your service to visualize all your stack traces in one place takes just minutes.

### Instrument your application

{{< card-grid image_width="400" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=java&runtime=graalvm_native_image" src="integrations_logos/graalvm.png" alt="GraalVM" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=node_js" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=php" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=python" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/profiler/enabling/?prog_lang=dot_net" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/profiler/enabling/full_host/" src="integrations_logos/rust.png" alt="Rust" >}}
  {{< image-card href="/profiler/enabling/full_host/" src="integrations_logos/c.png" alt="C" >}}
  {{< image-card href="/profiler/enabling/full_host/" src="integrations_logos/cpp.png" alt="C++" >}}
  {{< image-card href="/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser" src="integrations_logos/javascript_large.svg" alt="Chromium-based browsers" title="Chromium-based browsers" image_width="110" >}}
  {{< image-card href="/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios" src="integrations_logos/ios_large.svg" alt="iOS" title="iOS" image_width="110" >}}
  {{< image-card href="/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android" src="integrations_logos/android_large.svg" alt="Android" title="Android" image_width="110" >}}
{{< /card-grid >}}

### Deploy to the entire host

The Full-Host Profiler collects CPU profiles from every process on a Kubernetes host, regardless of language or runtime, without instrumenting each application. Use it to profile software that doesn't use Datadog SDKs, such as open source components and third-party binaries. The Full-Host Profiler is in Limited Availability.

{{< card-grid image_width="400" >}}
  {{< image-card href="/profiler/enabling/full_host/" src="integrations_logos/otel.png" alt="Full-Host Profiler" >}}
{{< /card-grid >}}

## Guide to using the profiler

The [Getting Started with Profiler][1] guide takes a sample service with a performance problem and shows you how to use Continuous Profiler to understand and fix the problem.

## Explore Datadog profiler

After you configure your application to send profiles to Datadog, start getting insights into your code performance.

By default, flame graphs, call graphs, and thread timelines are retained for eight days, and profile metrics are retained for one month. Export a flame graph to a notebook to retain it for one year.

{{< learning-center-callout header="Try Diagnose Code Performance Issues in the Learning Center" btn_title="Enroll Now" btn_url="https://learn.datadoghq.com/courses/continuous-profiler-course">}}
  The Datadog Learning Center is full of hands-on courses to help you learn about this topic. Enroll at no cost to investigate and improve application code performance in production with Datadog Continuous Profiler.
{{< /learning-center-callout >}}

### Profile types

See [Profile Types][6] for descriptions of the kinds of profile data collected for each supported language.

{{< img src="profiler/profile-types2.png" alt="The list of profile types collected for Java applications" style="width:100%;" >}}

### Search profiles by tags

[Use tags to search profiles][2] across any dimension—whether it's a specific host, service, version, or any combination.

{{< img src="profiler/search_profiles4.mp4" alt="Search profiles by tags" video=true >}}

### Track function performance over deployments

Obtain key profiling metrics from services such as top CPU usage by method, top memory allocations by thread, and CPU usage by version to visualize in your dashboards.

{{< img src="profiler/profiling-metric-dashboard.mp4" alt="Add profiling metrics to your dashboards." video=true >}}

### Connect traces to profiling data

Application processes that have both [APM distributed tracing][3] and continuous profiler enabled are automatically linked, so you can move directly from span information to profiling data on the [{{< ui >}}Profiles{{< /ui >}} tab][4] to find specific lines of code related to performance issues.

{{< img src="profiler/profiles_tab.png" alt="Profiles tab shows profiling information for a APM trace span" >}}

### Find changes in performance by comparing profiles

Comparing similar profiles from different times, environments, or deployments can help you understand the possible causes of and solutions to performance problems. The Datadog profiler offers [comparison visualizations][5] to make sense of why profiles are different based on time frames or tags that you scope by.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /getting_started/profiler/
[2]: /profiler/search_profiles
[3]: /tracing/
[4]: /profiler/connect_traces_and_profiles/
[5]: /profiler/compare_profiles/
[6]: /profiler/profile_types/
