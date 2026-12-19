# Grounded or not

A small, deterministic checker for customer-support answers. It compares each answer statement with a policy document and quotes the policy text for every match.

## Run

Use Node.js 20 or later. There are no dependencies to install.

```sh
node cli.mjs examples/policy.txt examples/mixed.txt
```

| Answer file | Overall verdict | What the checker finds |
| --- | --- | --- |
| `examples/supported.txt` | `supported` | The policy states the return window and payment method. |
| `examples/unsupported.txt` | `unsupported` | The policy says nothing about free return shipping. |
| `examples/mixed.txt` | `mixed` | The policy states the payment method and gives no refund timeline. |

The CLI prints JSON containing the overall `verdict` and an ordered `claims` list. Each claim has its original wording, a `supported` or `unsupported` verdict, and either a policy quote or `null` as evidence. A successful check exits with status 0 for all three verdicts. Use `checkGrounding(reference, answer)` from `checker.mjs` to pass in strings directly.

## Test

```sh
node --test
```

## How it works

The checker treats each sentence or list item as one claim. It compares whole statements after normalizing case, whitespace, and terminal periods and exclamation marks. Whole-statement comparison preserves wording that affects meaning, such as `unopened`, `30 days`, or `not`. Use UTF-8 plain text and keep a single statement on the same line when formatting the inputs.

An `unsupported` verdict means the checker found no matching policy statement. A valid paraphrase such as “We refund to the payment method you originally used” will get that verdict. Compound sentences get one verdict, and the checker can miss conditions that apply across separate sentences or under headings.

The first change I would make is to add a small set of policy-specific paraphrase rules, with tests that confirm the rules preserve numbers, negation, and eligibility conditions.
