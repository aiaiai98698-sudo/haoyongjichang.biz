import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'docs/data');

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const brands = readJson('brands.json');
const packages = readJson('packages.json');
const clients = readJson('clients.json');
const promotionLinks = readJson('promotion_links.json');
const performanceTests = readJson('performance_tests.json');
const streamingTests = readJson('streaming_tests.json');

const errors = [];

if (brands.length !== 33) {
  errors.push(`Expected 33 brands, got ${brands.length}`);
}

const slugSet = new Set(brands.map((b) => b.slug));
if (slugSet.size !== 33) {
  errors.push(`Duplicate brand slugs detected (${slugSet.size} unique)`);
}

const commercialBrands = brands.filter((b) => b.commercialOrder !== null).sort((a, b) => a.commercialOrder - b.commercialOrder);
if (commercialBrands.length !== 14) {
  errors.push(`Expected 14 commercial slots, got ${commercialBrands.length}`);
}
for (let i = 0; i < commercialBrands.length; i++) {
  if (commercialBrands[i].commercialOrder !== i + 1) {
    errors.push(`Commercial slot gap at position ${i + 1}`);
  }
}

const gsy = brands.find((b) => b.slug === 'guangsuyun');
if (!gsy) {
  errors.push('Missing guangsuyun brand');
} else {
  if (gsy.commercialOrder !== 1) errors.push('Guangsuyun must be commercialOrder 1');
  if (gsy.couponCode !== 'AMM') errors.push(`Guangsuyun coupon expected AMM, got ${gsy.couponCode}`);
  if (gsy.affiliateUrl !== 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y') {
    errors.push(`Guangsuyun URL mismatch: ${gsy.affiliateUrl}`);
  }
  const gsyPkgs = packages.filter((p) => p.brandSlug === 'guangsuyun');
  if (gsyPkgs.length !== 7) {
    errors.push(`Guangsuyun expected 7 packages, got ${gsyPkgs.length}`);
  }
}

const expectedHistorical = ['yuzhouyun', 'lingdongyun', 'langwang', 'edgenova'];
for (const hSlug of expectedHistorical) {
  const b = brands.find((x) => x.slug === hSlug);
  if (!b || b.status !== 'historical') {
    errors.push(`Brand ${hSlug} must have status=historical`);
  }
}

for (const p of packages) {
  if (p.isOneTime && p.isMonthlyEquivalent) {
    errors.push(`One-time package ${p.id} must never have monthly equivalent`);
  }
}

for (const link of promotionLinks) {
  if (link.rel !== 'nofollow sponsored noopener' || link.target !== '_blank') {
    errors.push(`Affiliate link ${link.brandSlug} missing required rel/target`);
  }
}

const allowedStreamStatus = new Set(['Measured Supported', 'Measured Unavailable', 'Partial', 'Vendor Data', 'Historical', 'Not Tested']);
for (const st of streamingTests) {
  for (const svc of st.services) {
    if (!allowedStreamStatus.has(svc.status)) {
      errors.push(`Invalid streaming status ${svc.status} on ${st.brandSlug}/${svc.service}`);
    }
  }
}

const priorityClients = clients.filter((c) => c.isPriority);
if (priorityClients.length !== 10) {
  errors.push(`Expected 10 priority clients, got ${priorityClients.length}`);
}

if (errors.length > 0) {
  console.error('DATA VALIDATION FAILED:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`DATA VALIDATION PASSED: ${brands.length} brands, ${packages.length} packages, ${clients.length} clients, ${performanceTests.length} perf records.`);
