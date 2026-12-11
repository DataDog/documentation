---
title: Image Map Widget
description: Place live Datadog data on an uploaded image, such as a floor plan or process diagram, to show the status of each entity at its location.
widget_type: image_map
further_reading:
- link: "/dashboards/guide/graphing_json/"
  tag: "Documentation"
  text: "Building Dashboards using JSON"
- link: "/dashboards/widgets/geomap/"
  tag: "Documentation"
  text: "Geomap Widget"
- link: "/dashboards/querying/"
  tag: "Documentation"
  text: "Querying"
- link: "/dashboards/guide/context-links/"
  tag: "Documentation"
  text: "Context Links"
- link: "/notebooks/"
  tag: "Documentation"
  text: "Notebooks"
---

The Image Map widget places live Datadog data on an image you upload, such as a floor plan, rack diagram, factory layout, or process diagram. Each point on the image represents one entity, such as a device, a production area, or a step in a business process. The point's color shows that entity's status. Use the Image Map widget to:
- Monitor the health of network devices, such as access points, switches, and firewalls, at their locations on an office floor plan.
- See which machines or production areas on a factory floor need attention.
- Track the status of each step in a business process or application flow.
- Show overall system status on a command center or TV dashboard.

{{< img src="dashboards/widgets/image_map/image_map_overview.mp4" alt="Image Map widget showing colored status points on a floor plan." video=true >}}

## Setup

To set up an Image Map widget, configure its image and data, and then place points on the image.

### Configuration

1. Upload an image. Supported formats are PNG, JPEG (`.jpg` or `.jpeg`), and GIF.
2. Choose the data to graph. Each group in the query results becomes one point that you can place on the image.

   | Data source | Notes |
   | ----------- | ----- |
   | Agent Observability | Plot data from your LLM applications and agents, such as error count or latency for each application. See the [Agent Observability documentation][3] to configure a query. |
   | APM Metrics | Plot trace metrics, such as request count, error rate, or latency, for each service or resource. See the [APM metrics documentation][1] to configure a query. |
   | APM Spans | Plot values computed from indexed spans, such as error count or duration for each service. See the [Trace Explorer query syntax documentation][2] to configure a span query. |
   | Audit Trail | Plot activity from Audit Trail events, such as the number of actions for each user or resource. See the [Log search documentation][4] to configure a query. |
   | CI Pipelines | Plot CI pipeline results, such as failure count or duration for each pipeline. See the [CI Visibility search syntax documentation][5] to configure a query. |
   | CI Tests | Plot test results, such as failure count or duration for each test service. See the [Test Optimization search syntax documentation][6] to configure a query. |
   | Database Queries | Plot query performance from Database Monitoring, such as latency or execution count for each database host. See the [Database Monitoring documentation][7] to configure a query. |
   | Events | Plot Datadog events, such as deployments or alerts, for each source or tag. See the [Event search documentation][8] to configure an event query. |
   | Logs | Plot log counts or log attribute values, such as the number of error logs for each host. See the [Log search documentation][4] to configure a log event query. |
   | Metrics | Plot any metric, such as CPU or memory usage, for each host or device. See the [querying documentation][9] to configure a metric query. |
   | NetFlow | Plot network flow data, such as traffic volume for each device or interface. See the [NetFlow Monitoring documentation][10] to configure a query. |
   | Product Analytics | Plot user activity, such as sessions or actions for each page or feature. See the [Product Analytics documentation][11] to configure a query. |
   | RUM | Plot browser and mobile user data, such as sessions, errors, or load time for each view or country. See the [RUM documentation][12] to configure a RUM query. |
   | Synthetic Runs | Plot Synthetic test results, such as pass rate or response time for each test or location. See the [Synthetic Monitoring results documentation][13] to configure a query. |

   **Note**: To show more than one value for each point, add more queries with the same group by. You can combine queries with formulas.
3. Under {{< ui >}}Select the column used to color elements{{< /ui >}}, choose the query or formula that sets each point's color and displayed value. You can choose any visible numeric query or formula. By default, the widget uses the first column. If you remove or hide the selected column, the widget uses the first visible numeric column.
4. Place each point on the image. See the [Place points on the image](#place-points-on-the-image) section.
5. (Optional) Under {{< ui >}}Visual formatting rules{{< /ui >}}, add rules to color points by value.
6. Enter a title for the widget.

### Place points on the image

After you define a query, the editor lists one row for each result group. Each row is a point that you can place on the image. The list sorts rows into tabs:

- {{< ui >}}All Available Data{{< /ui >}}: Every row that the query returns.
- {{< ui >}}Placed{{< /ui >}}: Rows that are on the image.
- {{< ui >}}Not Placed{{< /ui >}}: Rows that aren't on the image yet. These rows don't appear on the widget.
- {{< ui >}}Unresolved{{< /ui >}}: Placed points that no query result matches. This tab appears when at least one point is unresolved. See [Handle unresolved points](#handle-unresolved-points).

To place points on the image:

1. Find the row that you want to place. You can search the list, and drag rows from any tab except {{< ui >}}Unresolved{{< /ui >}}.
2. Drag the row onto the image at the entity's location, such as the device's position on a floor plan.
3. Repeat for each point that you want to show.

To move a point, drag it to a new position on the image. You can move both placed and unresolved points.

### Remove points

To remove a point, do one of the following:

- On the image, click the point and click {{< ui >}}Remove{{< /ui >}}. You can also select the point and press <kbd>Delete</kbd> or <kbd>Backspace</kbd>.
- In the point list, hover over the point's row and click {{< ui >}}Remove{{< /ui >}}. If you placed the point more than once, click {{< ui >}}Remove N{{< /ui >}} to remove every placement.

To remove every point in the {{< ui >}}Placed{{< /ui >}} or {{< ui >}}Unresolved{{< /ui >}} tab, click {{< ui >}}Remove all{{< /ui >}}.

### Handle unresolved points

Each placed point is saved with the tags of its result group. A point becomes unresolved when no query result matches all of those tags. This can happen when:

- You edit the query or rename a tag value.
- A host stops reporting.
- The selected time range has no data for the group.
- You change the group by. Points match on their full set of tags, so changing the group by makes every existing point unresolved.

Unresolved points stay on the widget in gray at their saved positions, without a value. When a matching result returns, the point regains its color and value in the same position and moves back to the {{< ui >}}Placed{{< /ui >}} tab.

How you handle an unresolved point depends on the cause:

- **Temporary gap or accidental edit**: Leave the point in place, or undo the query change. The point recovers automatically. Removing an unresolved point permanently deletes its saved position.
- **Permanent change, such as a renamed tag value**: The new tag value appears as a separate point in the {{< ui >}}Not Placed{{< /ui >}} tab, and you can't remap the existing point to it. Place the new point, then [remove](#remove-points) the unresolved one. If the change affects many points or widgets, update each point's `row_tags` in the [widget JSON](#widget-json) instead.

## Formatting options

Use the following options to customize how points look on the widget.

### Visual formatting rules

Customize the color of points in your Image Map widget with conditional rules. For example, define thresholds that turn points green, yellow, or red to show status. Rules evaluate the column selected under {{< ui >}}Select the column used to color elements{{< /ui >}}.

### Point labels

Each placed point shows a label and the value that drives its color. The label uses only the first group by value. Hover over a point to see all of its group by values.

## Widget JSON

You can edit the Image Map widget's JSON to change settings that aren't available in the editor, or to update many points at once.

### Widget fields

The following fields apply to the whole widget:

<table>
  <thead>
    <tr>
      <th style="width:35%">Field</th>
      <th style="width:65%">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>background_url</code></td>
      <td>The URL of the image that points are placed on.</td>
    </tr>
    <tr>
      <td><code>background_url_dark_theme</code></td>
      <td>(Optional) The URL of an image to show instead of <code>background_url</code> when Datadog uses the dark theme.</td>
    </tr>
  </tbody>
</table>

### Point fields

Each placed point is an entry in `requests[].elements[]` with the following fields:

<table>
  <thead>
    <tr>
      <th style="width:20%">Field</th>
      <th style="width:80%">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>type</code></td>
      <td>The point's shape. The only supported value is <code>circle</code>.</td>
    </tr>
    <tr>
      <td><code>cx</code>, <code>cy</code></td>
      <td>The position of the point's center, in pixels of the original image.</td>
    </tr>
    <tr>
      <td><code>r</code></td>
      <td>The point's radius, in pixels of the original image. The radius scales with the displayed image. The editor doesn't have a setting for the radius.</td>
    </tr>
    <tr>
      <td><code>row_tags</code></td>
      <td>The tags of the result group that the point represents, as a map of tag keys to lists of values. Edit this field to remap a point to a different group, such as after a tag value is renamed.</td>
    </tr>
  </tbody>
</table>

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/metrics/
[2]: /tracing/trace_explorer/query_syntax/
[3]: /llm_observability/
[4]: /logs/explorer/search_syntax/
[5]: /continuous_integration/explorer/search_syntax/
[6]: /tests/explorer/search_syntax/
[7]: /database_monitoring/
[8]: /events/explorer/searching/
[9]: /dashboards/querying/
[10]: /network_monitoring/netflow/
[11]: /product_analytics/
[12]: /real_user_monitoring/explorer/search_syntax/
[13]: /synthetics/explore/results_explorer/
