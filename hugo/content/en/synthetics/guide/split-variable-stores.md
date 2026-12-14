---
title: Prepare Synthetic Tests for Separate Variable Stores
description: "Review and update Synthetic tests that run subtests so that each test keeps its own variables and shares values only through explicit inputs and outputs."
algolia:
  tags: ['synthetics subtest', 'synthetics variables', 'subtest inputs', 'subtest outputs', 'separate variable stores']
further_reading:
- link: "/synthetics/browser_tests/test_steps/#subtests"
  tag: "Documentation"
  text: "Browser test subtests"
- link: "/synthetics/browser_tests/advanced_options/#subtests"
  tag: "Documentation"
  text: "Advanced options for browser test subtests"
- link: "/synthetics/multistep/#subtests"
  tag: "Documentation"
  text: "Subtests in multistep API tests"
- link: "/synthetics/guide/reusing-browser-test-journeys/"
  tag: "Guide"
  text: "Reuse browser test journeys across your test suite"
- link: "/synthetics/browser_tests/test_steps/#variables"
  tag: "Documentation"
  text: "Local variables in browser tests"
- link: "/synthetics/platform/settings/#global-variables"
  tag: "Documentation"
  text: "Global variables"
- link: "https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test"
  tag: "External Site"
  text: "Terraform synthetics_test resource"
- link: "/synthetics/platform/private_locations/"
  tag: "Documentation"
  text: "Run Synthetic tests from Private Locations"
---

<div class="alert alert-warning"><strong>Planned change.</strong> This guide describes a planned change to how Synthetic tests and subtests share variables. Migration dates, setup controls, and supported versions are not yet announced. Use this guide to prepare, and follow the instructions in your migration notice when you receive it.</div>

## Overview

If one of your Synthetic tests runs another test, you may need to update how the tests share information. You choose which values go into the smaller test and which values come back.

## What is changing

A _variable_ is a named piece of information that a test uses, such as a username, website address, or order number. A _subtest_ is a reusable test that another test runs as one of its steps. The larger test that runs a subtest is the _parent test_.

Parent tests and their subtests share a common set of variables. A value saved by one test can become available to the others automatically. If two tests use the same variable name, a value set earlier can take precedence.

With separate variable stores, each time a test or subtest runs, it keeps its own set of values. To share a value, you pass it into the subtest or return it to the parent. A matching variable name alone no longer shares the value.

Think of each test as having its own notebook. Instead of everyone reading the same notebook, you choose which notes to hand to another test. This helps keep values within the tests that need them and reduces accidental mix-ups.

Input
: A value sent into a subtest. For example, the parent sends a username to a Login subtest.

Output
: A value sent back to the parent. For example, a Create order subtest returns an order number to its parent.

<div class="alert alert-info">This change separates variables only. Browser subtests that reuse the same tab can still share the page, cookies, and signed-in session.</div>

## What to review

Start with tests that run subtests. Look for any of these patterns:

- The parent sets a value, such as `USERNAME`, that a subtest uses.
- A subtest captures a value, such as `ORDER_ID`, that the parent or another subtest uses later.
- Several tests use the same variable name, or the same subtest runs more than once.
- A subtest contains custom JavaScript that reads variables. Ask the person who maintains the script to check which values it needs.

Include paused tests, tests that run infrequently, and tests that run only on Private Locations. Recent runs may not reveal every dependency.

If you receive a migration warning, it does not by itself mean that a test has failed. It means that something needs review before the new behavior is required. A passing run under the current behavior does not show that the test is ready.

## Prepare your tests

Make a list of the values each subtest needs and the values it must send back. Then review each step that runs that subtest.

1. **Choose the values to send in.**

   In the subtest, define the variables it needs and allow the parent to supply the appropriate ones. In the parent's step that runs the subtest, choose which parent variable supplies each input. Check every place the subtest is used.

   For example, if Checkout sends its `USERNAME` to Login, allow Login to accept that input and connect Checkout's username to it. Naming both variables `USERNAME` is no longer enough.

   Keep the subtest's own settings for when it runs on its own. Allow only the inputs that callers should be able to change.

2. **Choose the values to send back.**

   If the parent needs a value that a subtest creates, the subtest's owner must allow that value to be shared as an output. The parent must then choose to receive it on the step that runs the subtest.

   For example, allow Create order to return `ORDER_ID`, then have Checkout receive that order number. Use a new name in the parent if the name is already in use.

   Keep passwords and other sensitive values marked as secure, including when you pass them between tests. Ask the subtest's owner before you share a secure value as an output.

3. **Check values that use the same name.**

   Check which value each test is supposed to use. With separate variable stores, a subtest uses its own value unless its parent explicitly supplies an allowed input. A value captured inside the subtest can also become available locally where a same-name variable in another test previously prevented it.

   If you need both an old and a new value, give them different names so their purpose is clear. When the same subtest runs twice, treat the calls separately, and pass any value that needs to carry over through the parent.

4. **Connect every level of a nested test.**

   If a subtest runs another subtest, pass the required value at each level. A value no longer skips a level automatically.

   For example, a username that a verification step needs travels through each test:

   - Checkout sends the username to Login.
   - Login accepts the username and sends it to Verify code.
   - Verify code accepts the username from Login.

   Connect both handoffs, even when the variable name stays the same.

5. **Review shared subtests before editing.**

   One subtest may be used by several parent tests. Check those parents before you change the subtest's inputs, outputs, or default values. Ask the subtest's owner to make the changes if you don't have permission.

   If a shared subtest needs to behave differently for one workflow, consider cloning it and updating that parent to use the copy. See [Clone your Synthetic tests][1]. Review the copy's variables, secure settings, and permissions before you use it.

## Example: check an order after checkout

Your Checkout test runs a Create order subtest, then runs a Check order subtest to confirm that the order exists.

| | How the order number moves |
|---|---|
| **Current behavior** | Create order captures `ORDER_ID`. Check order reads it automatically from the shared set of variables. |
| **With separate variable stores** | Create order allows its order number to be shared as an output. Checkout receives that output. Check order allows an order number as an input. Checkout passes the received number to Check order. |

The order number follows an explicit route: Create order → Checkout → Check order. The workflow stays the same, and you choose exactly how the order number moves between tests.

## Terraform and private locations

### Tests managed with Terraform or code

Ask the person who maintains that configuration to make the migration changes in the source files. For Terraform, this means the HCL configuration for the [`synthetics_test` resource][2]. Use a provider or tool version that supports the new input and output settings after Datadog announces that support.

Changes made only in the Datadog test editor can be overwritten the next time your team applies its configuration. Review the proposed changes before you apply them.

### Private locations

A [Private Location][3] runs tests on your team's infrastructure. Ask its administrator to coordinate the required worker upgrade and test changes, using the version and timing in your migration notice.

Review these tests even if you receive no migration warning for them. If Datadog makes a temporary compatibility option available, use it only as directed in your migration notice.

## Check your changes

After Datadog announces the migration settings and a way to validate the new behavior, check the full parent workflow. Running a subtest by itself does not check the handoffs between tests.

Confirm that:

- Each subtest receives the intended username, address, or other input.
- Values that subtests return reach the correct later steps.
- Repeated calls use the values intended for each call.
- Nested subtests receive values at every level.
- Custom scripts use only the variables available to their own test.
- Secure values remain masked in results.
- Other parents that reuse a changed subtest still work.
- Paused tests and Private Location tests are reviewed too.

Verify your changes under the new behavior. If your migration instructions don't explain how to validate, contact [Datadog Support][4]. A migration warning alone does not change how your tests share variables.

## Common questions

Do all tests need changes?
: No. Focus on tests that depend on values being shared automatically between a parent and its subtests. Some tests already work with separate variable stores.

Why is the wrong account or order being used?
: Check for variables that share a name. The subtest may be using its own value where it previously used a value from an earlier test. Confirm the intended input and connect it explicitly.

Why can the parent no longer find an order number?
: Check both ends of the handoff. The subtest must allow the value as an output, and the parent must receive it. If another subtest needs the value, the parent must then pass it on as an input.

What about retries or failed subtests?
: Do not rely on a retry picking up values left by a failed attempt. If your workflow needs a value created before a subtest failed or was skipped, ask [Datadog Support][4] to confirm the supported behavior. Do this before you migrate the test.

## Get help

Contact [Datadog Support][4] if you need help identifying a dependency or updating a shared subtest. Include a link to the parent test, the relevant subtest or step, a recent run, and any migration warning. Share variable names where appropriate, and keep passwords, tokens, and other secret values out of the request.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /synthetics/guide/clone-test/
[2]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[3]: /synthetics/platform/private_locations/
[4]: /help/
