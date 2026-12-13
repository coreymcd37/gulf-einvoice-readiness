---
name: gulf-einvoice-convert-and-map
description: Map ERP or spreadsheet invoice fields to UAE PINT AE or Saudi ZATCA invoice terms, convert JSON or CSV invoice data to UBL XML, and generate synthetic test invoices. Use when someone is building or testing an integration that has to produce Gulf e-invoices.
---

# Gulf e-invoice mapping, conversion and fixtures

Builds and tests invoice XML. It never transmits an invoice anywhere.

## When to use

- The user has an ERP, accounting export or database and needs to know which field becomes which invoice term.
- The user has invoice data as JSON or CSV and wants UBL XML for PINT AE or ZATCA.
- The user needs sample invoices, valid or deliberately invalid, to test a validator, a parser or a pipeline.

Do not use it to produce invoices that will be issued to real customers without the user's own review. The output is for testing and integration work.

## Inputs

- `country`: `AE` or `SA`.
- For mapping: `source_fields` (up to 300 field or column names), optionally one `sample_record` with synthetic or masked values, which improves the matches, and `preset` (`odoo`, `zoho_books`, `quickbooks`, `xero` or `tally`) when the columns come from that system's standard export.
- For conversion: `input_format` (`json` or `csv`), the `data` as text, the `mapping` from `map_fields` when the source uses its own field names, and optional `defaults` such as seller details that every invoice shares. CSV rows with the same invoice number become one invoice with several lines.
- For fixtures: the `scenario` (`standard_tax_invoice`, `simplified_invoice`, `credit_note`, `debit_note`, `zero_rated`, `exempt`, `export` or `reverse_charge`), a `count` from 1 to 20, and `include_invalid` for negative tests.

## Sequence

1. Run `map_fields` with the source field names, and the `preset` when the user names their ERP or the columns clearly come from one. Show the user the mappings and the required target fields that nothing maps to.
2. Let the user settle any gaps or low-confidence mappings. Do not guess values for missing required fields.
3. Run `convert_invoice` with the data and the agreed mapping.
4. Read the validation result that comes back with each XML document. Fix the data and convert again if there are errors. Use the `gulf-einvoice-validate` skill for the details of any finding.
5. Use `generate_fixtures` when the user needs test input, with `include_invalid` set when they want negative tests.

## Validation

- Check that every mapping target is an invoice term the tool returned. Do not invent XPath targets.
- Confirm numbers, currency and dates in the source data look right before converting. Tax totals that do not add up will fail validation. Dates written as day/month/year are converted with a warning; check those.
- Not every scenario exists in both countries: the UAE has no simplified invoice or debit note scenario here, and Saudi Arabia has no reverse charge scenario. If the tool says a scenario is not supported, offer the closest one.
- Never put real customer data into `sample_record` or fixtures requests. Use synthetic or masked values.
- Treat fixtures as test data only. Do not present them as real invoices.
- Report a quota or plan message exactly as returned and stop. Do not retry in a loop.

## Return

For mapping, a table of source field, target term, XPath and confidence, followed by the unmapped required fields. For conversion, the XML for each document, the warnings, and the validation result. For fixtures, each file name with its scenario and expected result. Say plainly what is still open.

## Approval

No approval is needed for these tools. `convert_invoice` needs an API key: the free key includes 10 conversions a month and paid plans include more. If the tool returns `api_key_required`, `plan_upgrade_required` or `quota_exceeded`, give the user the link it returned and wait. Do not sign up, enter payment details or buy anything for them.
