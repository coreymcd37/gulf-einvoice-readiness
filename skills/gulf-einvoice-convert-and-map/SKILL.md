---
name: gulf-einvoice-convert-and-map
description: Map ERP or spreadsheet invoice fields to UAE PINT-AE or Saudi ZATCA invoice terms, convert JSON or CSV invoice data to UBL XML, and generate synthetic test invoices. Use when someone is building or testing an integration that has to produce Gulf e-invoices.
---

# Gulf e-invoice mapping, conversion and fixtures

Builds and tests invoice XML. It never transmits an invoice anywhere.

## When to use

- The user has an ERP, accounting export or database and needs to know which field becomes which invoice term.
- The user has invoice data as JSON or CSV and wants UBL XML for PINT-AE or ZATCA.
- The user needs sample invoices, valid or deliberately invalid, to test a validator, a parser or a pipeline.

Do not use it to produce invoices that will be issued to real customers without the user's own review. The output is for testing and integration work.

## Inputs

- `country`: `AE` or `SA`.
- For mapping: the list of source field or column names, and optionally one sample record with synthetic or masked values.
- For conversion: `input_format` (`json` or `csv`), the data, and the mapping from `map_fields` if there is one.
- For fixtures: the `scenario`, how many, and whether to include invalid variants.

## Sequence

1. Run `map_fields` with the source field names. Show the user the mappings and the required target fields that nothing maps to.
2. Let the user settle any gaps or low-confidence mappings. Do not guess values for missing required fields.
3. Run `convert_invoice` with the data and the agreed mapping.
4. Read the validation summary that comes back with the XML. Fix the data and convert again if there are errors. Use the `gulf-einvoice-validate` skill for the details of any finding.
5. Use `generate_fixtures` when the user needs test input, with `include_invalid` set when they want negative tests.

## Validation

- Check that every mapping target is an invoice term the tool returned. Do not invent XPath targets.
- Confirm numbers, currency and dates in the source data look right before converting. Tax totals that do not add up will fail validation.
- Never put real customer data into `sample_record` or fixtures requests. Use synthetic or masked values.
- Treat fixtures as test data only. Do not present them as real invoices.
- Report a quota or plan message exactly as returned and stop. Do not retry in a loop.

## Return

For mapping, a table of source field, target term, XPath and confidence, followed by the unmapped required fields. For conversion, the XML, the warnings, and the validation result. For fixtures, each file name with its scenario and expected result. Say plainly what is still open.

## Approval

No approval is needed for these tools. `convert_invoice` needs a paid plan. If the tool answers that a plan is required, give the user the upgrade link it returned and wait. Do not sign up, enter payment details or buy anything for them.
