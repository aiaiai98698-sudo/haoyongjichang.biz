import { execSync } from 'node:child_process';

function run(cmd) {
  console.log(`\n>>> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

run('node scripts/build-data.mjs');
run('node scripts/validate-data.mjs');
run('node scripts/build-research.mjs');
run('node scripts/build-relations.mjs');
run('node scripts/generate-pages.mjs');
run('npx vitepress build docs');
run('npx pagefind --site docs/.vitepress/dist');
run('node scripts/generate-sitemap.mjs');
run('node scripts/seo-audit.mjs');
console.log('\nALL BUILD STAGES COMPLETED CLEANLY.');
