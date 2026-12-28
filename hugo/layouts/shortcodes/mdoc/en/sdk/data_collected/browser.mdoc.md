<!--
This partial contains data collected information for the Browser SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Overview

The RUM Browser SDK generates events that have associated telemetry and attributes. Every RUM event has all of the [default attributes](#default-attributes), for example, the URL of the page (`view.url`) and user information such as their device type (`device.type`) and their country (`geo.country`).

There are additional [attributes specific to a given event type](#event-specific-attributes). For example, the `view.loading_time` telemetry is associated with view events, and the `resource.method` attribute is associated with resource events.

| Event Type     | Retention | Description                                                                                                                                                                                                                                                   |
|----------------|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Session   | 30 days   | A user session begins when a user starts browsing the web application. It contains high-level information about the user (browser, device, geolocation). It aggregates all RUM events collected during the user journey with a unique `session.id` attribute. **Note:** The session resets after 15 minutes of inactivity. |
| View      | 30 days   | A view event is generated each time a user visits a page of the web application. While the user remains on the same page, resource, long-task, error, and action events are linked to the related RUM view with the `view.id` attribute.                       |
| Resource  | 15 days   | A resource event is generated for images, XHR, Fetch, CSS, or JS libraries loaded on a web page. It includes detailed loading timing information.                                                                                                              |
| Long Task | 15 days   | A long task event is generated for any task in the browser that blocks the main thread for more than 50ms.                                                                                                                                                    |
| Error     | 30 days   | RUM collects every frontend error emitted by the browser.                                                                                                                                                                                                     |
| Action    | 30 days   | RUM action events track user interactions during a user session and can also be manually sent to monitor custom user actions.                                                                                                                                 |

The following diagram illustrates the RUM event hierarchy:

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM Event hierarchy" style="width:50%;" /%}

## Default attributes

See a complete list of [standard attributes][1] for RUM Browser. By default, the attributes are attached to each event type, so you can use them regardless of the RUM event type being queried.

### Account attributes

You can enable [tracking account info][22] globally to associate an account, such as an organization, workspace, or tenant, with all RUM events.

| Attribute name | Type   | Description                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | string | Identifier of the account.                                  |
| `account.name` | string | Name of the account, displayed by default in the RUM UI.    |

## Event-specific attributes

### Session timing attributes

| Attribute  | Type   | Description                |
|------------|--------|----------------------------|
| `session.time_spent` | number (ns) | Duration of the user session. |
| `session.view.count`        | number      | Count of all views collected for this session. |
| `session.error.count`      | number      | Count of all errors collected for this session.  |
| `session.resource.count`         | number      | Count of all resources collected for this session. |
| `session.action.count`      | number      | Count of all actions collected for this session. |
| `session.long_task.count`      | number      | Count of all long tasks collected for this session. |

### Session attributes

| Attribute name                 | Type   | Description                                                                                                    |
|--------------------------------|--------|----------------------------------------------------------------------------------------------------------------|
| `session.id`                      | string | Randomly generated ID for each session.                                                                      |
| `session.ip`                      | string | Client IP address. If you want to stop collecting this attribute, change the setting in your [application details][2].                                                                       |
| `session.is_active`                      | Boolean | Indicates if the session is currently active. The session ends after 4 hours of activity or 15 minutes of inactivity.                                                                     |
| `session.type`                     | string | The type of session: `user` or `synthetics`. Sessions from [Synthetic Monitoring Browser Tests][3] are excluded from billing. |
| `session.referrer`                | string | The URL of the previous web page from which a link to the currently requested page was followed. |
| `session.initial_view.id`        | string | The ID of the first RUM view generated by the user. |
| `session.initial_view.url_host`        | string | The host part of the URL. |
| `session.initial_view.url_path`        | string | The path part of the URL. |
| `session.initial_view.url_path_group`  | string | The automatic URL group generated for similar URLs (for example, `/dashboard/?` for `/dashboard/123` and `/dashboard/456`). |
| `session.initial_view.url_query` | object | The query string parts of the URL decomposed as query params key-value attributes. |
| `session.initial_view.url_scheme` | object | The scheme part of the URL. |
| `session.last_view.id`        | string | The ID of the last RUM view generated by the user. |
| `session.last_view.url_host`        | string | The host part of the URL. |
| `session.last_view.url_path`        | string | The path part of the URL. |
| `session.last_view.url_path_group`  | string | The automatic URL group generated for similar URLs (for example, `/dashboard/?` for `/dashboard/123` and `/dashboard/456`). |
| `session.last_view.url_query` | object | The query string parts of the URL decomposed as query params key-value attributes. |
| `session.last_view.url_scheme` | object | The scheme part of the URL. |

### View timing attributes

**Note**: View timing telemetry includes time that a page is open in the background.

| Attribute                       | Type        | Description                                                                                                                                                                                                           |
|---------------------------------|-------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `view.time_spent`               | number (ns) | Time spent on the current view.                                                                                                                                                                                       |
| `view.first_byte`               | number (ns) | Time elapsed until the first byte of the view has been received.                                                                                                |
| `view.largest_contentful_paint` | number (ns) | Time in the page load where the largest DOM object in the viewport (visible on screen) is rendered.                                                                                                |
| `view.largest_contentful_paint_target_selector` | string (CSS selector) | CSS Selector of the element corresponding to the largest contentful paint.                                                                                     |
| `view.performance.lcp.sub_parts.load_delay`     | number (ns) | Time between `view.first_byte` and the start of the LCP resource load. `0` when the LCP element does not require a resource. |
| `view.performance.lcp.sub_parts.load_time`      | number (ns) | Time to load the LCP resource. `0` when the LCP element does not require a resource. |
| `view.performance.lcp.sub_parts.render_delay`   | number (ns) | Time between the LCP resource finishing loading and the LCP element being painted. |
| `view.first_input_delay`        | number (ns) | Time elapsed between a user's first interaction with the page and the browser's response.                                                                                                                             |
| `view.first_input_delay_target_selector`      | string (CSS selector) | CSS selector of the first element the user interacted with.                                                                                                                |
| `view.interaction_to_next_paint`| number (ns) | Longest duration between a user's interaction with the page and the next paint.                                                                                                                              |
| `view.interaction_to_next_paint_target_selector`| string (CSS selector) | CSS selector of the element associated with the longest interaction to the next paint.                                                                                                          |
| `view.performance.inp.sub_parts.input_delay`        | number (ns) | Time from the user input until the event handler starts running. |
| `view.performance.inp.sub_parts.processing_duration`| number (ns) | Duration of the event handler execution for the INP interaction. |
| `view.performance.inp.sub_parts.presentation_delay` | number (ns) | Time the browser took to render the next frame after the INP interaction. |
| `view.cumulative_layout_shift`  | number      | Quantifies unexpected page movement due to dynamically loaded content (for example, third-party ads) where `0` means that no shifts are happening.                                                                               |
| `view.cumulative_layout_shift_target_selector`  | string (CSS selector) | CSS selector of the most shifted element contributing to the page CLS.                                           |
| `view.loading_time`             | number (ns) | Time until the page is ready and no network request or DOM mutation is currently occurring. [More info from Monitoring Page Performance][4].                                                                             |
| `view.first_contentful_paint`   | number (ns) | Time when the browser first renders any text, image (including background images), non-white canvas, or SVG. For more information about browser rendering, see the [w3c definition][5].                               |
| `view.dom_interactive`          | number (ns) | Time until the parser finishes its work on the main document. [More info from the MDN documentation][6].                                                                                                         |
| `view.dom_content_loaded`       | number (ns) | Time until the load event is fired and the initial HTML document is completely loaded and parsed, without waiting for non-render blocking stylesheets, images, and subframes to finish loading. [More info from the MDN documentation][7]. |
| `view.dom_complete`             | number (ns) | Time until the page and all of the subresources are ready. The loading spinner has stopped spinning for the user. [More info from the MDN documentation][8].                                                                       |
| `view.load_event`               | number (ns) | Time until the load event is fired, indicating the page is fully loaded. Usually a trigger for additional application logic. [More info from the MDN documentation][9].                                                                             |
| `view.error.count`              | number      | Count of all errors collected for this view.                                                                                                                                                                          |
| `view.long_task.count`          | number      | Count of all long tasks collected for this view.                                                                                                                                                                      |
| `view.resource.count`           | number      | Count of all resources collected for this view.                                                                                                                                                                       |
| `view.action.count`             | number      | Count of all actions collected for this view.                                                                                                                                                                         |

### Resource timing attributes

Detailed network timing data for the loading of an application's resources are collected with the [Performance Resource Timing API][10].

| Attribute                              | Type           | Description                                                                                                                               |
|----------------------------------------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `resource.duration`            | number         | Entire time spent loading the resource.                                                                                                   |
| `resource.size`                | number (bytes) | Resource size.                                                                                                                            |
| `resource.connect.duration`    | number (ns)    | Time spent establishing a connection to the server (connectEnd - connectStart).                                                            |
| `resource.ssl.duration`        | number (ns)    | Time spent for the TLS handshake. If the last request is not over HTTPS, this attribute does not appear (connectEnd - secureConnectionStart). |
| `resource.dns.duration`        | number (ns)    | Time spent resolving the DNS name of the last request (domainLookupEnd - domainLookupStart).                                               |
| `resource.redirect.duration`   | number (ns)    | Time spent on subsequent HTTP requests (redirectEnd - redirectStart).                                                                      |
| `resource.first_byte.duration` | number (ns)    | Time spent waiting for the first byte of response to be received (responseStart - RequestStart).                                           |
| `resource.download.duration`   | number (ns)    | Time spent downloading the response (responseEnd - responseStart).                                                                         |

### Resource attributes

| Attribute                  | Type   | Description                                                                                          |
|----------------------------|--------|------------------------------------------------------------------------------------------------------|
| `resource.type`            | string | The type of resource being collected (for example, `css`, `javascript`, `media`, `XHR`, `image`, or `websocket`). |
| `resource.method`          | string | The HTTP method (for example `POST` or `GET`).                                                       |
| `resource.status_code`     | number | The response status code (available for fetch/XHR resources only).                                   |
| `resource.url`             | string | The resource URL.                                                                                    |
| `resource.url_host`        | string | The host part of the URL.                                                                            |
| `resource.url_path`        | string | The path part of the URL.                                                                            |
| `resource.url_query`       | object | The query string parts of the URL decomposed as query params key-value attributes.                   |
| `resource.url_scheme`      | string | The protocol name of the URL (HTTP or HTTPS).                                                        |
| `resource.provider.name`   | string | The resource provider name. Default is `unknown`.                                                    |
| `resource.provider.domain` | string | The resource provider domain.                                                                        |
| `resource.provider.type`   | string | The resource provider type (for example, `first-party`, `cdn`, `ad`, or `analytics`).                |

### Resource network headers

When `trackResourceHeaders` is enabled, the SDK automatically collects additional network header metadata. See [`RumInitConfiguration.trackResourceHeaders`][16] for configuration details.

| Attribute                   | Type   | Description                                                                                                              |
|-----------------------------|--------|--------------------------------------------------------------------------------------------------------------------------|
| `resource.request.headers`  | object | Request headers as key-value pairs (available only if `trackResourceHeaders` is enabled, for Fetch resources only).      |
| `resource.response.headers` | object | Response headers as key-value pairs (available only if `trackResourceHeaders` is enabled, for Fetch and XHR resources).  |

### GraphQL attributes

For GraphQL requests configured in `allowedGraphQlUrls`, additional metadata is automatically collected. See [Track GraphQL requests][15] for configuration details.

| Attribute                       | Type   | Description                                                                                          |
|---------------------------------|--------|------------------------------------------------------------------------------------------------------|
| `resource.graphql.operation_type` | string | The GraphQL operation type: `query`, `mutation`, or `subscription`.                                  |
| `resource.graphql.operation_name` | string | The GraphQL operation name, if provided in the request.                                              |
| `resource.graphql.variables`      | string | The GraphQL variables sent with the request.                                            |
| `resource.graphql.payload`        | string | The GraphQL query (limited to 32 KB, available only if `trackPayload` is enabled).                   |
| `resource.graphql.errors_count`   | number | Number of errors returned in the GraphQL response (available only if `trackResponseErrors` is enabled). |
| `resource.graphql.errors`         | array  | Array of GraphQL errors with `message`, `code`, `locations`, and `path` (available only if `trackResponseErrors` is enabled). |

### WebSocket attributes

{% callout url="" header="Preview" btn_hidden=true %}
WebSocket monitoring is in Preview. The collected attributes may change before general availability. You do not need to request access. To enable it, set `betaTrackWebSockets` to `true`.
{% /callout %}

For WebSocket connections (`resource.type:websocket`) collected with `betaTrackWebSockets`, the following attributes are collected in addition to the other [resource attributes](#resource-attributes). See [Track WebSocket connections][19] for configuration details.

Some standard resource attributes have WebSocket-specific values:

- `resource.url` does not include the query string.
- `resource.duration` is the time the connection was tracked, from its creation until it closed or tracking ended.
- `resource.method` is `GET`, the method of the opening handshake defined in [RFC 6455][20].

| Attribute                                     | Type        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `resource.websocket.id`                       | string      | The unique identifier of the WebSocket connection. Same value as `resource.id`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `resource.websocket.requested_protocols`      | array       | The subprotocols requested by the application when creating the connection. Only present if the application requested any.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `resource.websocket.selected_protocol`        | string      | The subprotocol selected by the server. Only present if the connection opened with a subprotocol.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `resource.websocket.selected_extensions`      | string      | The extensions negotiated with the server (for example, `permessage-deflate`). Only present if the connection opened with extensions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `resource.websocket.connecting_date`          | number (ms) | The date the connection was created, in milliseconds since the Unix epoch.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `resource.websocket.connecting_duration`      | number (ns) | Time between the creation of the connection and the completion of the opening handshake. If the handshake fails, this is the time before the browser gives up.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `resource.websocket.open_handshake_succeeded` | Boolean     | Whether the opening handshake succeeded.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `resource.websocket.open_date`                | number (ms) | The date the connection opened, in milliseconds since the Unix epoch. Only present if the connection opened.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `resource.websocket.open_duration`            | number (ns) | Time the connection stayed open, until it closed or tracking ended. `0` if the connection never opened.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `resource.websocket.closing_date`             | number (ms) | The date the application called `close()`, in milliseconds since the Unix epoch. Only present if the application closed the connection.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `resource.websocket.closing_duration`         | number (ns) | Time spent in the closing state, between the start of the closing handshake and the closure of the connection. `0` if there was no closing handshake.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `resource.websocket.closed_date`              | number (ms) | The date the connection closed or, if tracking ended first, the date tracking ended, in milliseconds since the Unix epoch.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `resource.websocket.close_code`               | number      | The close status code, as defined in [RFC 6455, section 7.4][21]. Only present if `resource.websocket.tracking_end_reason` is `close_event`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `resource.websocket.close_reason`             | string      | The reason the connection was closed, as provided by the application or the server. Empty if no reason was provided. Only present if `resource.websocket.tracking_end_reason` is `close_event`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `resource.websocket.was_clean`                | Boolean     | Whether the connection was closed cleanly, meaning the closing handshake completed. Only present if `resource.websocket.tracking_end_reason` is `close_event`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `resource.websocket.close_initiator`          | string      | Which side started the closing handshake: `client` if the application called `close()`, `server` if the server started the closing handshake, or `unknown` if no closing handshake was observed (for example, if the opening handshake failed or the connection was lost).                                                                                                                                                                                                                                                                                                                                                                                               |
| `resource.websocket.tracking_end_reason`      | string      | Why tracking of the connection ended: `close_event` (the connection closed), `session_end` (the RUM session ended), `page_terminated` (the user left the page), or `heartbeat_timeout` (the SDK stopped reporting without a close event, for example because the tab crashed or the device went offline). With `session_end` and `page_terminated`, the connection can still be open when tracking ends, so the dates and durations reflect the tracked interval. With `heartbeat_timeout`, `resource.websocket.closed_date` is estimated, the close event attributes (`close_code`, `close_reason`, `was_clean`) are not set, and `resource.duration` is a lower bound. |
| `resource.websocket.start_view.id`            | string      | The ID of the view that was active when the connection was created.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `resource.websocket.end_view.id`              | string      | The ID of the view that was active when tracking ended. Not set when `resource.websocket.tracking_end_reason` is `heartbeat_timeout`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

Message statistics are reported separately for messages received by the browser (`inbound`) and messages sent by the application (`outbound`). They are not set if the connection never opened.

| Attribute                                                     | Type           | Description                                                                                                                                                                                                                  |
| ------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource.websocket.{inbound,outbound}.message_count`         | number         | Number of messages.                                                                                                                                                                                                          |
| `resource.websocket.{inbound,outbound}.message_size_total`    | number (bytes) | Total size of all messages.                                                                                                                                                                                                  |
| `resource.websocket.{inbound,outbound}.message_size_max`      | number (bytes) | Size of the largest message.                                                                                                                                                                                                 |
| `resource.websocket.{inbound,outbound}.time_to_first_message` | number (ns)    | Time between the opening of the connection and the first message. Only present if at least one message was exchanged.                                                                                                        |
| `resource.websocket.{inbound,outbound}.longest_silence`       | number (ns)    | Longest gap after the first message in this direction, including the final gap until tracking ends. Excludes the wait for the first message; `0` if no messages were observed in this direction.                             |
| `resource.websocket.{inbound,outbound}.silence_before_close`  | number (ns)    | Time between the last message in this direction and the end of tracking. Only present if at least one message was exchanged in this direction. Not set when `resource.websocket.tracking_end_reason` is `heartbeat_timeout`. |
| `resource.websocket.outbound.buffered_amount_max`             | number (bytes) | Highest amount of outgoing data queued in the browser and not yet sent to the network.                                                                                                                                       |
| `resource.websocket.outbound.buffered_amount_at_close`        | number (bytes) | Amount of outgoing data still queued when tracking ended. Not set when `resource.websocket.tracking_end_reason` is `heartbeat_timeout`.                                                                                      |

### Long task timing attributes

| Attribute  | Type   | Description                |
|------------|--------|----------------------------|
| `long_task.duration` | number | Duration of the long task. |

### Error attributes

| Attribute       | Type   | Description                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.source`  | string | Where the error originates from (for example, `console`). See [Error sources][11].   |
| `error.type`    | string | The error type (or error code in some cases).                   |
| `error.message` | string | A concise, human-readable, one-line message explaining the event. |
| `error.stack`   | string | The stack trace or complementary information about the error.     |
| `error.causes`  | [Array][17] | An optional list of errors providing additional context. This attribute is used to display errors separately and enhance formatting. For more information, see the [MDN documentation][18]. |

#### Source errors

Source errors include code-level information about the error. For more information about different error types, see the [MDN documentation][12].

| Attribute       | Type   | Description                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.type`    | string | The error type (or error code in some cases).                   |

### Action timing attributes

| Attribute    | Type   | Description              |
|--------------|--------|--------------------------|
| `action.loading_time` | number (ns) | The loading time of the action. See how it is calculated in the [Tracking User Actions documentation][13]. |
| `action.long_task.count`        | number      | Count of all long tasks collected for this action. |
| `action.resource.count`         | number      | Count of all resources collected for this action. |
| `action.error.count`      | number      | Count of all errors collected for this action.|

### Action attributes

| Attribute    | Type   | Description              |
|--------------|--------|--------------------------|
| `action.id` | string | UUID of the user action. |
| `action.type` | string | Type of the user action. For [Custom User Actions][14], it is set to `custom`. |
| `action.target.name` | string | Element that the user interacted with. Only for automatically collected actions. |
| `action.name` | string | User-friendly name created (for example, `Click on #checkout`). For [Custom User Actions][14], the action name given in the API call. |

### Frustration signals fields

| Field                | Type   | Description                                                   |
|-------------------------------|--------|---------------------------------------------------------------|
| `session.frustration.count`     | number | Count of all frustration signals associated with one session. |
| `view.frustration.count`        | number | Count of all frustration signals associated with one view.    |
| `action.frustration.type:dead_click`  | string | The dead clicks detected by the RUM Browser SDK.              |
| `action.frustration.type:rage_click`  | string | The rage clicks detected by the RUM Browser SDK.              |
| `action.frustration.type:error_click` | string | The error clicks detected by the RUM Browser SDK.             |

### UTM attributes

| Field                | Type   | Description                                                   |
|-------------------------------|--------|---------------------------------------------------------------|
| `view.url_query.utm_source`     | string | The parameter in the URL tracking the source of traffic. |
| `view.url_query.utm_medium`        | string | The parameter in the URL tracking the channel where the traffic is coming from.    |
| `view.url_query.utm_campaign`  | string | The parameter in the URL identifying the specific marketing campaign tied to that view.              |
| `view.url_query.utm_content`  | string | The parameter in the URL identifying the specific element a user clicked within a marketing campaign.           |
| `view.url_query.utm_term` | string | The parameter in the URL tracking the keyword a user searched to trigger a given campaign.             |

[1]: /standard-attributes/?product=browser
[2]: /data_security/real_user_monitoring/#ip-address
[3]: /synthetics/browser_tests/
[4]: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#how-loading-time-is-calculated
[5]: https://www.w3.org/TR/paint-timing/#sec-terminology
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceTiming/domInteractive
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Window/DOMContentLoaded_event
[9]: https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[11]: /real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#error-sources
[12]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[13]: /real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser#automatically-track-user-interactions
[14]: /real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser#manually-track-actions-and-send-custom-events
[15]: /real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-graphql-requests
[16]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackresourceheaders
[17]: https://github.com/DataDog/rum-events-format/blob/69147431d689b3e59bff87e15bb0088a9bb319a9/lib/esm/generated/rum.d.ts#L185-L203
[18]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause
[19]: /real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-websocket-connections
[20]: https://datatracker.ietf.org/doc/html/rfc6455
[21]: https://datatracker.ietf.org/doc/html/rfc6455#section-7.4
[22]: /real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser
