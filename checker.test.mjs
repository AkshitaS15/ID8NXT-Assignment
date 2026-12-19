import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkGrounding } from './checker.mjs';

function example(name) {
  return readFileSync(new URL(`./examples/${name}.txt`, import.meta.url), 'utf8');
}

test('checks the supported, unsupported, and mixed examples', () => {
  const reference = example('policy');
  const cases = [
    ['supported', [
      'Customers can return unopened items within 30 days.',
      'Refunds go to the original payment method.',
    ]],
    ['unsupported', [null]],
    ['mixed', ['Refunds go to the original payment method.', null]],
  ];

  for (const [name, expectedEvidence] of cases) {
    const result = checkGrounding(reference, example(name));
    assert.equal(result.verdict, name);
    assert.deepEqual(result.claims.map(({ verdict, evidence }) => [verdict, evidence]),
      expectedEvidence.map((evidence) => [evidence ? 'supported' : 'unsupported', evidence]), name);
  }
});

test('ignores surface formatting while preserving qualifications and negation', () => {
  const reference = '- Refunds may take 2.5 days for card payments.\n- Gift cards are not refundable.';
  const answer = '1. REFUNDS MAY TAKE 2.5 DAYS FOR CARD PAYMENTS\n'
    + '2. Refunds may take 2.5 days.\n'
    + '3. Refunds may take 2 days for card payments.\n'
    + '4. Gift cards are refundable.';

  assert.deepEqual(checkGrounding(reference, answer), {
    verdict: 'mixed',
    claims: [
      {
        claim: 'REFUNDS MAY TAKE 2.5 DAYS FOR CARD PAYMENTS',
        verdict: 'supported',
        evidence: 'Refunds may take 2.5 days for card payments.',
      },
      { claim: 'Refunds may take 2.5 days.', verdict: 'unsupported', evidence: null },
      { claim: 'Refunds may take 2 days for card payments.', verdict: 'unsupported', evidence: null },
      { claim: 'Gift cards are refundable.', verdict: 'unsupported', evidence: null },
    ],
  });
});
