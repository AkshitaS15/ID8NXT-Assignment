const sentenceSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

function statements(text) {
  return text.split(/\r?\n/).flatMap((line) => {
    const content = line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, '');
    return Array.from(sentenceSegmenter.segment(content), ({ segment }) => segment.trim());
  }).filter((statement) => /[\p{L}\p{N}]/u.test(statement));
}

function normalize(statement) {
  return statement.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/[.!]$/, '');
}

export function checkGrounding(reference, answer) {
  const evidenceByStatement = new Map();
  for (const statement of statements(reference)) {
    const key = normalize(statement);
    if (!evidenceByStatement.has(key)) {
      evidenceByStatement.set(key, statement);
    }
  }

  const claims = statements(answer).map((claim) => {
    const evidence = evidenceByStatement.get(normalize(claim)) ?? null;
    return { claim, verdict: evidence ? 'supported' : 'unsupported', evidence };
  });

  if (claims.length === 0) {
    throw new Error('The answer must contain at least one statement.');
  }

  const supportedCount = claims.filter(({ verdict }) => verdict === 'supported').length;
  let verdict = 'mixed';
  if (supportedCount === 0) {
    verdict = 'unsupported';
  } else if (supportedCount === claims.length) {
    verdict = 'supported';
  }

  return { verdict, claims };
}
