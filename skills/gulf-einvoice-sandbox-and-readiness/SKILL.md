---
name: gulf-einvoice-sandbox-and-readiness
description: Validate many Gulf e-invoices at once, run an invoice through the ZATCA non-production sandbox with the user's own simulation credentials, and produce a one-time readiness report. Use when someone is preparing for go-live and wants batch results, a sandbox test, or a written readiness summary.
---

# Gulf e-invoice sandbox and readiness

Batch checks, ZATCA sandbox runs and the readiness report. This skill never connects to ZATCA production and never acts as an Accredited Service Provider.

## When to use

- The user wants to check a folder or export of invoices in one pass.
- The user wants to test an invoice against ZATCA's non-production environment before onboarding.
- The user wants a written readiness report for a team, an auditor or a project plan.

Do not use it to issue, report or clear real invoices.

## Inputs

- `country`: `AE`, `SA`, or `both` for the report.
- For a batch: up to 100 invoices, each with a name and its XML.
- For the sandbox: `environment` (`developer_portal` or `simulation`), the invoice XML, and a `credential_ref`, which is the ID of a simulation credential the user saved in their ReadyRegs account.
- For the report: the `batch_id` from a completed batch, an optional company name, and `pdf` or `json`.

## Sequence

1. Run `batch_validate` on the invoices. Review the grouped failures with the user.
2. Fix the recurring problems first, then re-run the batch until the results are stable.
3. For a sandbox test, confirm the invoice already passes `validate_invoice`. Then follow the approval steps below and call `run_zatca_sandbox`.
4. When the user wants the written report, follow the approval steps below and call `readiness_report` with the `batch_id`.

## Validation

- The sandbox is Saudi Arabia only. If the invoices are UAE invoices, say that no equivalent sandbox is offered here and stay with batch validation.
- Only accept `developer_portal` or `simulation` as the environment. If anyone asks for production, refuse and explain that production submission is outside this tool.
- Never ask the user to paste a CSID, secret, certificate or private key into the chat. If they have no `credential_ref`, tell them to save their simulation credentials in their ReadyRegs account and bring back the reference ID.
- Use simulation credentials only. If the user says the credentials are production credentials, stop.
- Confirm the `batch_id` belongs to the batch the user means before building a report.
- Report limit or plan messages as returned. Do not retry in a loop.

## Return

For a batch: totals for pass and fail, then the most frequent rule failures with counts and fixes. For the sandbox: the environment used, the response status, and each ZATCA message with the matching rule ID. For the report: the report ID, the download link, and the top findings in plain language. Always say which checks ran and which did not.

## Approval

Two calls need an explicit yes from the user in this conversation before you make them.

- `run_zatca_sandbox`: say which invoice, which environment and which saved credential reference will be used, and that it is a non-production environment. Wait for a clear yes. A general instruction to "test it" is not enough.
- `readiness_report`: say that it creates a one-time paid report on their ReadyRegs account, which invoices and batch it covers, and wait for a clear yes.

If the user says no or does not answer, do not make the call and do not ask again. `batch_validate` needs no approval but does need a paid plan. If it returns an upgrade link, show it and let the user decide.
