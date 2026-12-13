---
name: gulf-einvoice-sandbox-and-readiness
description: Validate many Gulf e-invoices at once, run a signed invoice through the ZATCA non-production compliance check with the user's own stored credentials, and produce a readiness report. Use when someone is preparing for go-live and wants batch results, a sandbox test, or a written readiness summary.
---

# Gulf e-invoice sandbox and readiness

Batch checks, ZATCA sandbox runs and the readiness report. This skill never connects to ZATCA production and never acts as an Accredited Service Provider.

## When to use

- The user wants to check a folder or export of invoices in one pass, locally or in CI.
- The user wants to test a signed invoice against ZATCA's non-production compliance check before onboarding.
- The user wants a written readiness report for a team, an auditor or a project plan.

Do not use it to issue, report or clear real invoices.

## Inputs

- `country`: `AE` or `SA`, or `both` for the report.
- For a batch: `invoices`, each with an optional `id` and its `invoice_xml`. The batch size depends on the plan: 10 on the free key, 100 on Builder, 500 on Team and 1,000 on Integrator.
- For the sandbox: `environment` (`developer_portal` or `simulation`), the signed `invoice_xml`, and a `credential_ref`, which is the ID of a compliance CSID the user stored in their ReadyRegs account.
- For the report: `batch_ids` (1 to 10) from completed batches, the `company_name`, and `format` (`json`, `markdown` or `html`).

## Sequence

1. Run `batch_validate` on the invoices. Review the grouped failures in `top_rules` with the user.
2. Fix the recurring problems first, then re-run the batch until the results are stable. In CI, use `exit_code` and `ci_summary` from the result.
3. For a sandbox test, confirm the invoice already passes `validate_invoice` and is signed. Then follow the approval steps below and call `run_zatca_sandbox`.
4. When the user wants the written report, follow the approval steps below and call `readiness_report` with the `batch_ids`.

## Validation

- The sandbox is Saudi Arabia only. If the invoices are UAE invoices, say that no equivalent sandbox is offered here and stay with batch validation.
- Only accept `developer_portal` or `simulation` as the environment. If anyone asks for production, refuse and explain that production submission is outside this tool.
- ZATCA rejects unsigned invoices. The tool reads the invoice hash from the signature, so an unsigned invoice comes back as an input error before anything is sent.
- Never ask the user to paste a CSID, secret, certificate or private key into the chat. If they have no `credential_ref`, tell them to store their compliance CSID in their ReadyRegs account and bring back the reference ID.
- Confirm the `batch_ids` belong to the batches the user means before building a report. Batches are only visible to the account that ran them.
- Report limit or plan messages as returned. Do not retry in a loop.

## Return

For a batch: the `batch_id`, totals for valid and invalid, then the most frequent rule failures with counts and fixes. For the sandbox: the environment used, ZATCA's `zatca_status`, and each ZATCA error and warning with its code. For the report: the readiness score, the top findings in plain language and the next steps, plus the rendered document when `markdown` or `html` was asked for. Always say which checks ran and which did not.

## Approval

Two tools wait for an explicit yes from the user in this conversation. Called without `approved: true`, they return `status: "approval_required"` with a description of the action and do nothing else.

- `run_zatca_sandbox`: say which invoice, which environment and which stored credential reference will be used, and that it sends the invoice to a ZATCA non-production system. Wait for a clear yes, then call again with `approved: true`. A general instruction to "test it" is not enough.
- `readiness_report`: say that it uses one report from the user's plan or report credits, and which batches it covers. Wait for a clear yes, then call again with `approved: true`.

If the user says no or does not answer, do not make the call and do not ask again. `batch_validate` needs no approval; it counts one validation per invoice. If a tool returns an upgrade link, show it and let the user decide.
