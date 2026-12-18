// Read-only checkout readiness check. Node 18+; no dependencies or network.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = html.match(/<script>\s*(const CONFIG = \{[\s\S]*?)<\/script>/)?.[1];
assert.ok(source, 'Cannot locate inline product configuration');

function evaluate(overrides) {
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {hidden: id.endsWith('-buy-btn'), href: '', textContent: ''});
      return elements.get(id);
    }
  };
  const context = vm.createContext({URL, document});
  vm.runInContext(source, context, {timeout: 1000});
  const config = vm.runInContext('CONFIG', context);
  if (overrides) {
    Object.assign(config, overrides);
    vm.runInContext(`configureProduct({
      priceId: "test-price", trialBtnId: "test-trial-btn", buyBtnId: "test-buy-btn",
      price: CONFIG.vocalRescuePrice, trialUrl: CONFIG.vocalRescueTrialUrl,
      gumroadUrl: CONFIG.vocalRescueGumroadUrl, productName: "Test"
    })`, context, {timeout: 1000});
  }
  return {config, elements, context};
}

// Exercise invalid and partial configuration using fake, non-routable example links.
const trial = 'https://example.invalid/trial';
const purchase = 'https://example.invalid/buy';
for (const badPrice of ['', 'free', '$0', '79', '$79.9']) {
  const {elements} = evaluate({vocalRescuePrice: badPrice, vocalRescueTrialUrl: trial, vocalRescueGumroadUrl: purchase});
  assert.equal(elements.get('test-buy-btn').hidden, true, 'Invalid price must keep Buy hidden');
}
for (const badUrl of ['http://example.invalid', 'javascript:alert(1)', 'https://user:pass@example.invalid', ' https://example.invalid']) {
  const {elements} = evaluate({vocalRescuePrice: '$79', vocalRescueTrialUrl: badUrl, vocalRescueGumroadUrl: badUrl});
  assert.equal(elements.get('test-buy-btn').hidden, true);
  assert.equal(elements.get('test-trial-btn').href, '');
}
{
  const {elements} = evaluate({vocalRescuePrice: '$79', vocalRescueTrialUrl: '', vocalRescueGumroadUrl: purchase});
  assert.equal(elements.get('test-buy-btn').hidden, false);
  assert.match(elements.get('test-price').textContent, /trial download pending/);
}
{
  const {elements} = evaluate({vocalRescuePrice: '$79', vocalRescueTrialUrl: trial, vocalRescueGumroadUrl: purchase});
  assert.equal(elements.get('test-buy-btn').hidden, false);
  assert.equal(elements.get('test-buy-btn').href, purchase);
  assert.equal(elements.get('test-trial-btn').href, trial);
  assert.equal(elements.get('test-buy-btn').rel, 'noopener noreferrer');
}
console.log('Checkout behavior regression checks PASS');

const {config, context} = evaluate();
const failures = [];
for (const p of ['vocalRescue', 'streamRescue']) {
  for (const [suffix, validator] of [['Price', 'isValidPrice'], ['TrialUrl', 'isSafeHttpsUrl'], ['GumroadUrl', 'isSafeHttpsUrl']]) {
    const key = p + suffix;
    if (!vm.runInContext(validator + '(CONFIG[' + JSON.stringify(key) + '])', context)) failures.push(key);
  }
}
if (failures.length) {
  console.log('Launch blocked: missing/invalid configuration: ' + failures.join(', '));
  if (!process.argv.includes('--prelaunch')) process.exitCode = 1;
} else {
  console.log('Static checkout configuration complete. Manually verify seller ownership, price, checkout, trial files, and license delivery before publishing.');
}
