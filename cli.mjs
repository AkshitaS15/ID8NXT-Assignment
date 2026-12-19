import { readFileSync } from 'node:fs';
import { checkGrounding } from './checker.mjs';

const args = process.argv.slice(2);
const usage = 'Usage: node cli.mjs <reference.txt> <answer.txt>';

if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
  console.log(usage);
} else if (args.length !== 2) {
  console.error(usage);
  process.exitCode = 1;
} else {
  try {
    const [referencePath, answerPath] = args;
    const reference = readFileSync(referencePath, 'utf8');
    const answer = readFileSync(answerPath, 'utf8');
    console.log(JSON.stringify(checkGrounding(reference, answer), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
