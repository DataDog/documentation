{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiling_tab_in_explorer.png" 
alt="Browser profiling tab in the Sessions Explorer." 
style="width:100%;" /%}

Browser profiling provides visibility into how your application behaves in your users' browsers, helping you understand root causes behind unresponsive applications at page load or during the page life cycle. Use profiling data alongside RUM insights to identify which code executes during a [Long Animation Frame (LoAF)][1] and how JavaScript execution and rendering tasks impact user-perceived performance.

To get started, enable browser profiling in your RUM SDK configuration. After enabling it, click on a profiled event sample to see detailed profiling data.

### Setup

#### Step 1 - Set up RUM

{% alert %}
Browser SDK version 7.17 or later is *recommended* (version 6.12 or later is required).
{% /alert %}

To start collecting data, set up [RUM Browser Monitoring][2].

#### Step 2 - Configure the profiling sampling rate

1. Initialize the RUM SDK and configure `profilingSampleRate`, which determines the percentage of sessions that are profiled (for example, 25% means profiling runs on 25 out of 100 ingested sessions).
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      profilingSampleRate: 25,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

2. Configure your web servers to serve HTML pages with the HTTP response header `Document-Policy: js-profiling`:
    ```javascript
        app.get("/", (request, response) => {
            … 
            response.set("Document-Policy", "js-profiling");
            …
        });
    ```

3. **Quota check**: Before starting a profiled session, the SDK makes a request to a quota API to determine whether the current RUM session receives profiling data.

    If you use a [proxy][3] or [CSP][4], you must also allow the `quota.` subdomain of your site's standard intake origin (for example, `https://quota.browser-intake-datadoghq.com` for US1, serving the `/api/v2/profiling/quota` endpoint). See the full list of quota endpoints per site in the [Supported endpoints][5] section, and see the [proxy setup documentation][3] for details on routing subdomain-specific requests.

4. Set up Cross-Origin Resource Sharing (CORS) if needed.

      This step is required only if your JavaScript files are served from a different origin than your HTML. For example, if your HTML is served from `cdn.com` and JavaScript files from `static.cdn.com`, you must enable CORS to make JavaScript files visible to the profiler. For more information, see the [Browser profiling and CORS](#cors) section.
    
    To enable CORS:

    - Add a `crossorigin="anonymous"` attribute to `<script/>` tags
    - Make sure that JavaScript response includes the `Access-Control-Allow-Origin: *` HTTP header (or the proper origin value)
    
       ```javascript
       app.get("/", (request, response) => {
           … 
           response.header("Access-Control-Allow-Origin", "*");
           response.header("Access-Control-Allow-Headers",
           …
       });
       ```

{% collapse-content title="Browser profiling and CORS" id="cors"%}

##### Requirements for cross-origin scripts (CORS)

If a script's execution or attribution information is to be surfaced in performance entries (and thus captured in browser profiling), the resource (for example, a JavaScript file) needs to be fetched with CORS headers that explicitly allow it to be shared with the origin making the measurement (your application).

To summarize:

- If a script is loaded from a same-origin source, then attribution is allowed, and you can see profiling data attributed to this script.
- If a script is loaded cross-origin _without_ a permissive CORS policy (like `Access-Control-Allow-Origin` allowing the page origin), then attribution is blocked, and you do not see profiling data attributed to this script.

This CORS policy restricts profiling to only scripts that are explicitly intended to be profiled by other origins.

##### How does CORS relate to browser profiling?

When you start Datadog's browser profiler (which uses the [JS Self-Profiling API][6]), the profiler can capture stack traces of JavaScript execution—but it only includes _attribution_ (function names, URLs, etc.) for the following scripts:

- Scripts that have the same origin as the page initiating the profiling
- Cross-origin scripts that explicitly opt-in using CORS

This protects third-party content and users from leaking execution details across security boundaries.

##### Why is the crossorigin="anonymous" attribute needed?

Without the `crossorigin="anonymous"` attribute, the browser does not make a CORS-enabled request for the script. The browser fetches the script without CORS, meaning:

- No CORS policy applies.
- No credentials (cookies, HTTP auth, etc.) are sent.
- The fetched script is not eligible for detailed attribution in performance entries or stack traces. These stack frames are displayed as "(anonymous)" or with no attribution.

To protect cross-origin script privacy, _both_ sides must agree to share information:
- The page must explicitly request a CORS-enabled fetch, with `crossorigin="anonymous"`.
- The server must permit this, with an `Access-Control-Allow-Origin` header in the response.

A script is eligible for attribution in the JS Self-Profiling API only when both of these conditions are met.

{% /collapse-content %}

#### Step 3 - Upload your source maps

Profiles collected from production code contain minified function names, file paths, and line and column numbers. Datadog uses JavaScript source maps to resolve them to your original source code in flame graphs, call hierarchies, and function lists.

Upload your source maps with [`datadog-ci`][11] or a [Datadog build plugin][12] as part of your build or CI pipeline. Without uploaded source maps, profiles show the minified function names and locations.

Datadog recommends matching source maps with Debug IDs. A Debug ID associates a JavaScript bundle with its source map without relying on the bundle URL, service, or version. Browser SDK version 7.16.0 or later sends Debug IDs with profiles. This minimum is later than the one for unminifying error stack traces, which is described in [Upload JavaScript source maps][11].

To match source maps with Debug IDs, run the following commands after your build. This requires `@datadog/datadog-ci` version 5.24.0 or later:

```shell
# Inject Debug IDs into your bundles and source maps after the build
datadog-ci sourcemaps inject /path/to/dist

# Upload the source maps and the corresponding JavaScript bundles
datadog-ci sourcemaps upload /path/to/dist --debug-id
```

Do not pass `--service`, `--release-version`, or `--minified-path-prefix` with `--debug-id`.

If you use an earlier Browser SDK version, upload your source maps by service and version instead. The `--service` and `--release-version` values must match the `service` and `version` set in your RUM SDK initialization. For both methods, and for the build plugin options, see [Upload JavaScript source maps][11].

#### Step 4 - Collect profiles during page load (optional)

By default, the Browser SDK starts the profiler when you call `datadogRum.init()`. Everything between the page load and that point is not captured.

To profile the entire page load, add the early collection script to your page. It is a very small script (about 250 bytes gzipped) that starts the profiler before anything else runs. When the SDK starts, it takes over the running profiler, so the first profile covers the time from the start of the page.

{% alert %}
Early collection requires Browser SDK version 7.20.0 or later and the setup described in [Step 1](#step-1---set-up-rum) and [Step 2](#step-2---configure-the-profiling-sampling-rate), including the `Document-Policy: js-profiling` HTTP response header. It is supported in browsers that implement the [JS Self-Profiling API][6] (Chromium-based browsers such as Chrome and Edge).
{% /alert %}

Add the early collection script as the first script of your page, before any application script and before the RUM SDK bundle:

```html
<head>
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js"></script>

  <!-- Your RUM SDK bundle and other scripts come after -->
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"></script>
  <script>
    window.DD_RUM.init({ /* ... */ profilingSampleRate: 25 })
  </script>
</head>
```

Do not add the `async` or `defer` attributes: the script must run synchronously, before your other scripts. The script is served from the Datadog CDN, with the same datacenter path and major version as the RUM SDK bundle (`us1/v7` in this example), and receives updates automatically within that major version. The browser caches it, so it is downloaded only once and later page loads use the cached copy.

Do not modify the script. It has no configuration option.

{% collapse-content title="Inline the early collection script" id="early-collection-inline" %}

Instead of loading the script from the CDN, you can copy the content of `https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js` and paste it in an inline `<script>` tag, as the first script of your page. This avoids a request for the script, but your copy does not receive updates. Loading the script from the CDN is the most future-proof option.

```html
<head>
  <script>
    /* Content of datadog-early-collection.js */
  </script>
  <!-- Your RUM SDK bundle and other scripts come after -->
</head>
```

{% /collapse-content %}

##### What to expect

- **The script does not send any data**: It only starts the profiler. The collected profile is sent by the SDK, like any other profile.
- **Silent fallback**: If the `Document-Policy: js-profiling` header is missing or the browser does not support the JS Self-Profiling API, the script does nothing and does not log any error. The SDK then starts profiling when you call `init()`, as it does without early collection.
- **Safe to include more than once**: If the script is evaluated more than once (for example, from both a shared layout and a page template), the first evaluation is used and the others do nothing.
- **Identify early profiles**: View events that occur while the first profile is being collected have the `@profiling.collection_type` attribute set to `early`. Use it to filter views in the Sessions Explorer. This attribute is absent for profiles started by the SDK.

### Explore profiling

#### Within the Sessions Explorer

Profiling data is captured on long tasks and rolls up to actions, views, vitals, and sessions. Use `@profiling.has_profile` to filter to profiled events and understand what code ran and how it affected the user's experience. This is available for sessions, views, actions, vitals, and long tasks.
- **View panel**: Profiling data in a new tab.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_view_panel.png" alt="Browser profiling tab in the View panel." style="width:100%;" /%}

- **Long Task panel**: Profiling data in the performance tab.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer.png" alt="Browser profiling data in the Long Task panel." style="width:100%;" /%}

- **Vitals panel**: Profiling data in a new tab.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_vitals_panel.png" alt="Browser profiling tab in the Vitals panel." style="width:100%;" /%}

- **Action panel**: Profiling data in a new tab.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_action_panel.png" alt="Browser profiling tab in the Action panel." style="width:100%;" /%}

#### Within the Profiling page
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience.png" alt="Browser profiling aggregate experience." style="width:100%;" /%}

The Profiling page, in [**Real User Monitoring > Investigate > Profiles**][10], lets you analyze and compare profiling data across sessions in one place. Use it to spot system-level patterns, compare top-consuming functions, and prioritize optimizations instead of inspecting profiled sessions one by one. The guided experience walks you through:

1. **Focus on views**: Choose the views you'd like to analyze.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_1.png" alt="Step 1 of the browser profiling aggregate experience showing which views to select." style="width:100%;" /%}

2. **Select a measurement**: Pick a Core Web Vital, custom vital, or RUM action to dive into. Optionally, filter by RUM attributes such as version or OS, or narrow to a specific distribution such as p95.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_2.png" alt="Step 2 of the browser profiling aggregate experience showing which measurement to focus on." style="width:100%;" /%}

3. **Compare (Optional)**: Define two groups to compare side by side—for example, different versions, OS types, or percentile ranges—to isolate performance differences between them.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_3.png" alt="Step 3 of the browser profiling aggregate experience showing how to compare." style="width:100%;" /%}

4. **Investigate slowest functions**: Review which functions consume the most time in the aggregated profile so you can prioritize what to optimize first. Explore the call hierarchy to see how those functions relate and where time is spent across the stack, or, if you chose to compare, see the differences between group A and group B.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4a.png" alt="Step 4 of the browser profiling aggregate experience showing results to compare between groups." style="width:100%;" /%}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4b.png" alt="Step 4 of the browser profiling aggregate experience showing a flamegraph and top methods list." style="width:100%;" /%}


#### Within the Optimization page

The **Optimization page** surfaces profiling data in several contexts:

- In the **Troubleshoot section**, Datadog samples long tasks across multiple views to identify your top contributing functions. Use this overview to find where JavaScript execution time is spent and which functions block the main thread, then optimize those functions to improve responsiveness.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_troubleshoot_section.png" alt="Browser profiling troubleshoot section example within the Optimization page." style="width:100%;" /%}

- Within the **Event Waterfall**, any long task that includes profiling data is marked with a yellow profiling icon. Click one of these long task events to open a Long Task view panel with detailed profiling data. Use this panel to identify blocking functions, trace their call stacks, and understand how script execution contributes to poor responsiveness.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_event_waterfall.png" alt="Browser profiling event waterfall example within the Optimization page." style="width:100%;" /%}

#### Analyze profiling data with AI

- **[Bits Chat][7]**: From the side panel of a view, action, vital, or long task, ask Bits Chat what made the event slow. On the Profiling page, ask Bits Chat to identify system-level bottlenecks across sessions.
- **[Datadog MCP Server][8]**: From your AI agents and IDEs, look up RUM events and analyze their profiling data. Requires the [`profiling` toolset][9].

[1]: /real_user_monitoring/guide/browser-sdk-upgrade/#collect-long-animation-frames-as-long-tasks
[2]: /real_user_monitoring/setup/install/?platform=browser
[3]: /real_user_monitoring/guide/proxy-rum-data
[4]: /integrations/content_security_policy_logs
[5]: /real_user_monitoring/setup/#supported-endpoints-for-sdk-domains
[6]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[7]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[8]: /mcp_server/tools/#profiling
[9]: /mcp_server/setup/#toolsets
[10]: https://app.datadoghq.com/rum/profiling
[11]: /real_user_monitoring/guide/upload-javascript-source-maps/
[12]: /real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
