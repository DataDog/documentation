---
title: Billing
description: Understand billing cycles, payment methods, usage calculations, and host counting with detailed pricing information for Datadog products.
---

## Overview

The billing cycle begins the first of the month (UTC) regardless of when you sign up. Your first month is prorated based on your actual sign-up date.

Datadog meters the count of hosts and custom metrics hourly. The billable count of hosts is calculated at the end of the month using the maximum count (high-water mark) of the lower 99 percent of usage for those hours. Datadog excludes the top 1 percent to reduce the impact of spikes in usage on your bill. The billable count of custom metrics is based on the average number of custom metric hours for the month. See your [Usage][1] in Datadog. Billing pages are only accessible to users with the Datadog Admin Role.

### Hosts

A host is any physical or virtual OS instance that you monitor with Datadog. It could be a server, VM, node (in the case of Kubernetes), App Service Plan instance (in the case of Azure App Service), or Heroku dyno (in the case of the Heroku platform). Hosts can be instances with the Datadog Agent installed plus any Amazon EC2s, Google Cloud, Azure, or vSphere VMs monitored with Datadog integrations. Any EC2s or VMs with the Agent installed count as a single instance (no double-billing).

Non-reporting hosts (status `INACTIVE` in your [Infrastructure list][2]) do not count towards billing. It could take up to 2 hours for these hosts to drop out of the [Infrastructure List][2]. Datadog retains the historical data for these hosts (paid accounts). Metrics can be graphed on a dashboard by knowing the specific host name or tags.

### Containers

It is recommended that containers are monitored with a single containerized Agent per host. This Agent collects both container and host metrics. If you choose to install the Agent directly in each container, each container is counted as a host from a billing perspective. More details can be found in the [Agent installation][3] documentation.

### Serverless

Datadog bills based on the average number of functions per hour across the month for your accounts. Every hour, Datadog records the number of functions that were executed one or more times and monitored by your Datadog account. At the end of the month, Datadog charges by calculating the average of the hourly number of functions recorded. Pro and Enterprise plans include five custom metrics per billable function.

Billing for serverless APM is based on the sum of AWS Lambda invocations connected to APM ingested spans in a given month. You will also be billed for the total number of [indexed spans][4] submitted to the Datadog APM service exceeding the bundled quantity at the end of the month. There are no billable [APM Hosts][4] when using serverless.

For more information, see the [Serverless billing page][5] and the [Datadog Pricing page][6].

### IoT

Datadog meters the count of IoT devices hourly. The billable count of IoT devices is calculated at the end of the month using the maximum count (high-water mark) of the lower 99 percent of usage for those hours, excluding the top 1 percent to reduce the impact of spikes in usage on your bill.

For more information about IoT billing, see the [Datadog Pricing page][7].

## Plan details

To manage your {{< ui >}}Payment Method{{< /ui >}} and view {{< ui >}}Subscription Details{{< /ui >}}, you must be a Datadog Admin user.

Alternatively, roles with the Billing Read (`billing_read`) and Contract Read (`contract_read`) [permissions][8] can view this data. Managing your payment method also requires Billing Edit (`billing_edit`).

### Managing your payment method

The [**Payment Method**][9] section contains details on your payment options. 

{{< img src="account_management/billing/PaymentMethodOverview.png" alt="Payment method on the Plan page" style="width:90%;" >}}

{{< ui >}}Edit Payment{{< /ui >}} provides options to manage payment methods. You can edit or remove cards, and request to change your payment method from card to invoice and vice versa. 

{{< img src="account_management/billing/PaymentSettingsDetails.png" alt="Payment settings on the Plan page" style="width:90%;" >}}

### Managing your billing contact details

You can view your billing contact details on the [**Billing Contact Details**][9] section. 

{{< img src="account_management/billing/BillingContactDetailsOverview.png" alt="Billing contact details on the Plan page" style="width:90%;" >}}

{{< ui >}}Edit Details{{< /ui >}} to add, edit, or remove your billing address. You can also specify the email addresses where invoices should be sent.

{{< img src="account_management/billing/BillingContactDetailsEdit.png" alt="Editing billing contact details on the Plan page" style="width:90%;" >}}

**Note**: The email address does not need to be a team member within Datadog. For example, you could use `invoices@example.com`.

### View your subscription details

The [Subscription Details][9] section includes the quantity, contract price, and on-demand price for all committed products.

{{< img src="/account_management/billing/subscription_details.png" alt="Account Plan & Usage page highlighting Subscription Details section" style="width:90%;" >}}

**Note**: If your billing is managed directly through a Datadog Partner, Subscription Details are not supported.

## Payment

There are two choices for payment method:
- Credit card
- Invoicing (ACH, wire, or check)

### Credit card

If you pay by credit card, receipts are available to [Administrators][10] for previous months under [Billing History][11]. For copies of your invoice, email [Datadog billing][13].

See [Credit Card Billing][12] for more details.

### Invoicing

If you pay by check, ACH, or wire, invoices are emailed to the billing email addresses near the 10th business day of each month. To request an additional copy, email [Datadog billing][13]. Details on where to remit payment can be found on the invoice.

## Marketplace billing

<div class="alert alert-info">This section applies to pay-as-you-go and committed subscriptions purchased through a marketplace. It does not apply to drawdown subscriptions. If you're not sure which type of subscription you have, contact your account team.</div>

If you purchased Datadog through AWS Marketplace, Google Cloud Marketplace, or Azure Marketplace, your marketplace provider invoices you for your Datadog on-demand usage. Datadog calculates your costs the same way it does for customers billed directly, then reports those amounts to your marketplace, which adds them to your marketplace invoice.

Each day, Datadog calculates your month-to-date cost and reports the increase since its previous report. Your marketplace adds each reported amount to your invoice. The costs Datadog calculates for your account are available on the [Bill Overview][14] page.

### Why your marketplace invoice can differ from your Datadog costs

On any given day, the costs in {{< ui >}}Bill Overview{{< /ui >}} can differ from the amounts on your marketplace invoice for the following reasons:

- **Reporting delay**: Datadog usually reports usage the following day. If processing is delayed, usage from several days can be reported at once.
- **Month boundaries**: Because Datadog reports usage after it occurs, usage from the end of a month can appear on the following month's marketplace invoice. For example, usage on October 31 is usually reported on November 1, so it appears on your November marketplace invoice.
- **Prior-month adjustments**: Datadog finalizes each month's costs during the first several days of the following month. If finalization increases a month's cost, the difference appears as an adjustment on the following month's marketplace invoice. If the total reported for a month is higher than its final cost, see [Refunds for over-reported amounts](#refunds-for-over-reported-amounts).
- **Downward corrections**: If your month-to-date cost decreases, for example after a usage correction, Datadog does not reverse amounts it has already reported. Instead, Datadog stops reporting new amounts until your month-to-date cost is higher than the total already reported for that month.

  The following example shows how a downward correction affects reported amounts. The amounts are illustrative and do not reflect Datadog pricing.

  | Day | Month-to-date cost | Amount reported that day | Total reported for the month |
  |-----|--------------------|--------------------------|------------------------------|
  | 1   | 100                | 100                      | 100                          |
  | 2   | 300                | 200                      | 300                          |
  | 3   | 600                | 300                      | 600                          |
  | 4   | 400 (correction)   | 0                        | 600                          |
  | 5   | 900                | 300                      | 900                          |

  On day 4, a correction lowers the month-to-date cost to 400, below the 600 already reported, so Datadog reports nothing. On day 5, the month-to-date cost rises to 900, so Datadog reports only the 300 above the 600 already reported. After day 5, the total reported matches the month-to-date cost.

### Refunds for over-reported amounts

If the total Datadog reported for a month is higher than that month's final cost, Datadog refunds the difference. This can happen when a downward correction late in the month isn't offset by later usage.

- **When refunds are issued**: Datadog calculates refunds after the month's costs are finalized. Refunds for a given month are typically issued by the middle of the following month.
- **Where refunds appear**: Refunds appear on your marketplace invoice.

For questions about a marketplace refund or a difference between your marketplace invoice and Bill Overview, contact your [Customer Success Manager][15].

## Contact

| Question or concern                                                                                                                                                                               | Contact                      |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------|
| Dispute and credit request<br>Usage<br>Payment method change<br>Payment concern<br>General account concerns<br>Update contacts<br>Statement of account<br>Update billing and shipping information | success@datadoghq.com        |
| Invoice copies<br>Time sensitive charge requests<br>Billing breakdown<br>Portal invitation                                                                                                        | billing@datadoghq.com        |
| Payment remittance                                                                                                                                                                                | remittances@datadoghq.com    |
| Purchase order copies                                                                                                                                                                             | purchaseorders@datadoghq.com |

## Further Reading

{{< whatsnext desc="Specific billing topics:">}}
    {{< nextlink href="account_management/billing/pricing/" >}}Pricing{{< /nextlink >}}
    {{< nextlink href="account_management/plan_and_usage/usage_details/" >}}Usage details{{< /nextlink >}}
    {{< nextlink href="account_management/billing/usage_metrics/" >}}Usage Metrics{{< /nextlink >}}
    {{< nextlink href="account_management/billing/credit_card/" >}}Credit card{{< /nextlink >}}
    {{< nextlink href="account_management/billing/custom_metrics/" >}}Custom metrics{{< /nextlink >}}
    {{< nextlink href="account_management/billing/containers/" >}}Containers{{< /nextlink >}}
    {{< nextlink href="account_management/billing/log_management/" >}}Log management{{< /nextlink >}}
    {{< nextlink href="account_management/billing/apm_tracing_profiler/" >}}APM (Distributed Tracing & Continuous Profiler){{< /nextlink >}}
    {{< nextlink href="account_management/billing/serverless/" >}}Serverless{{< /nextlink >}}
    {{< nextlink href="account_management/billing/rum/" >}}Real User Monitoring{{< /nextlink >}}
    {{< nextlink href="account_management/billing/ci_visibility/" >}}CI/CD Optimization{{< /nextlink >}}
    {{< nextlink href="account_management/billing/aws/" >}}AWS integration{{< /nextlink >}}
    {{< nextlink href="account_management/billing/azure/" >}}Azure integration{{< /nextlink >}}
    {{< nextlink href="account_management/billing/alibaba/" >}}Alibaba integration{{< /nextlink >}}
    {{< nextlink href="account_management/billing/google_cloud/" >}}Google Cloud integration{{< /nextlink >}}
    {{< nextlink href="account_management/billing/vsphere/" >}}vSphere integration{{< /nextlink >}}
    {{< nextlink href="account_management/billing/usage_attribution/" >}}Usage attribution{{< /nextlink >}}
    {{< nextlink href="account_management/billing/ai_credits/" >}}AI Credits{{< /nextlink >}}
    {{< nextlink href="account_management/billing/ai_credit_limits/" >}}AI Credit Limits{{< /nextlink >}}
    {{< nextlink href="account_management/billing/data_observability/" >}}Data Observability{{< /nextlink >}}
{{< /whatsnext >}}



[1]: https://app.datadoghq.com/account/usage/hourly
[2]: /infrastructure/
[3]: /agent/
[4]: /account_management/billing/pricing/#apm
[5]: /account_management/billing/serverless
[6]: https://www.datadoghq.com/pricing/?product=serverless#serverless
[7]: https://www.datadoghq.com/pricing/
[8]: /account_management/rbac/permissions/#billing-and-usage
[9]: https://app.datadoghq.com/billing/plan
[10]: /account_management/rbac/#datadog-default-roles
[11]: https://app.datadoghq.com/account/billing_history
[12]: /account_management/billing/credit_card/
[13]: mailto:billing@datadoghq.com
[14]: https://app.datadoghq.com/billing/bill-overview
[15]: mailto:success@datadoghq.com
