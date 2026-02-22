import { runCladevPipeline } from './pipeline.js';

async function main(): Promise<void> {
  const request = process.argv.slice(2).join(' ').trim();
  if (!request) {
    console.error('Usage: npm run cladev:run -- "<request>"');
    process.exit(1);
  }

  const result = await runCladevPipeline({
    request,
    initiatedBy: 'cli',
    runSat: true,
  });

  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
