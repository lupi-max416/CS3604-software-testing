// Run against a freshly seeded local PrestaShop instance. See README.md.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const [baseURL, round = 'replay', only] = process.argv.slice(2);
const assets = path.join(__dirname, 'assets');
const detail = 'Hummingbird detail t-shirt';
const cartShirt = 'Hummingbird cart t-shirt';
const wishlistShirt = 'Hummingbird wishlist t-shirt';
const role = (scope, type, name) => scope.getByRole(type, { name, exact: true });
const button = (scope, name) => role(scope, 'button', name);
const link = (scope, name) => role(scope, 'link', name);
const region = (scope, name) => role(scope, 'region', name);
const label = (scope, name) => scope.getByLabel(name, { exact: true });
const nav = (page) => role(page, 'navigation', 'Global navigation');
const cartLink = (page) => link(nav(page), 'Cart');
const quantity = (scope) => role(scope, 'spinbutton', 'Quantity');
const office = (page) => role(page, 'article', 'Office');
const wishlist = (page, name) => role(page, 'listitem', name);

async function openProduct(page, name) {
  await link(nav(page), 'CLOTHES').hover();
  await link(nav(page), 'Men').click();
  await link(region(region(page, 'Product list'), 'Product ' + name), name).click();
  await role(page, 'heading', name).waitFor();
}

async function login(page, account) {
  await button(nav(page), 'Sign in').click();
  await label(page, 'Email').fill('prestashop_' + account + '@example.com');
  await label(page, 'Password').fill('ShopPass123!');
  await button(page, 'Sign in').click();
  await link(nav(page), 'My account').waitFor();
}

async function accountArea(page, name) {
  await link(nav(page), 'My account').click();
  await link(region(page, 'Account overview'), name).click();
}

async function addToCart(page, name) {
  await button(page, 'Add to cart').click();
  const confirmation = role(page, 'dialog', 'Product successfully added to your shopping cart');
  assert.match(await confirmation.innerText(), new RegExp(name));
  await link(confirmation, 'Proceed to checkout').click();
  await role(page, 'heading', 'Shopping cart').waitFor();
}

async function selectBlackLarge(page, units) {
  await openProduct(page, detail);
  await label(page, 'Size').selectOption({ label: 'L' });
  await role(page, 'radio', 'Black').check();
  assert.match(await role(page, 'status', 'Stock').innerText(), /Available stock:\s*2$/);
  await quantity(page).fill(String(units));
}

async function cartState(page, name) {
  const row = role(page, 'row', name);
  const summary = region(page, 'Cart summary');
  return {
    count: await cartLink(page).innerText(),
    quantity: await quantity(row).inputValue(),
    product: await region(row, 'Product ' + name).innerText(),
    subtotal: await region(row, 'Subtotal').innerText(),
    shipping: await region(summary, 'Shipping').innerText(),
    total: await region(summary, 'Total').innerText(),
  };
}

async function createOffice(page, street) {
  await button(page, 'Create new address').click();
  const fields = {
    Alias: 'Office', 'First name': 'Store', 'Last name': 'User',
    Address: street, 'Postal code': '200000', City: 'Shanghai', Phone: '13800000020',
  };
  for (const [name, value] of Object.entries(fields)) {
    await label(page, name).fill(value);
  }
  await label(page, 'Country').selectOption({ label: 'China' });
  const saved = page.waitForResponse((res) => (
    res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/addresses'
  ));
  await button(page, 'Save').click();
  const response = await saved;
  assert.equal(response.status(), 200);
  await office(page).getByText(street, { exact: true }).waitFor();
  return (await response.json()).address;
}

const cases = {
  async '12'(page, snap) {
    await openProduct(page, cartShirt);
    await quantity(page).fill('1.5');
    // Observe the native numeric control without changing its validation state.
    const input = await quantity(page).evaluate((element) => ({
      value: element.value, stepMismatch: element.validity.stepMismatch,
    }));
    assert.deepEqual(input, { value: '1.5', stepMismatch: true });
    await snap('before');
    await addToCart(page, cartShirt);
    const cart = await cartState(page, cartShirt);
    assert.equal(cart.count, 'Cart (1.5)');
    assert.equal(cart.quantity, '1.5');
    assert.equal(cart.subtotal, '$37.50');
    assert.equal(cart.shipping, '$5.00');
    assert.equal(cart.total, '$42.50');
    await snap('actual');
    return { input, cart };
  },

  async '13'(page, snap) {
    await login(page, 'user');
    await selectBlackLarge(page, 2);
    const stock = await role(page, 'status', 'Stock').innerText();
    await snap('stock');
    await addToCart(page, detail);
    const signedIn = await cartState(page, detail);
    assert.equal(signedIn.quantity, '2');
    await button(nav(page), 'Sign out').click();
    await button(nav(page), 'Sign in').waitFor();
    await selectBlackLarge(page, 1);
    await addToCart(page, detail);
    const guest = await cartState(page, detail);
    assert.equal(guest.quantity, '1');
    await login(page, 'user');
    await cartLink(page).click();
    const afterLogin = await cartState(page, detail);
    assert.match(afterLogin.product, /Size:\s*L/);
    assert.match(afterLogin.product, /Color:\s*Black/);
    assert.equal(afterLogin.count, 'Cart (3)');
    assert.equal(afterLogin.quantity, '3');
    assert.equal(afterLogin.subtotal, '$108.00');
    assert.equal(afterLogin.total, '$113.00');
    await snap('actual');
    return { stock, signedIn, guest, afterLogin };
  },

  async '14'(page, snap) {
    await login(page, 'address_create_user');
    await accountArea(page, 'Addresses');
    await page.getByText('You have no saved addresses.', { exact: true }).waitFor();
    const before = await createOffice(page, '1 Commerce Road');
    await snap('before');
    const after = await createOffice(page, '88 Market Street');
    assert.equal(await office(page).count(), 1);
    assert.equal(after.id, before.id);
    const visibleAfter = await office(page).innerText();
    assert.match(visibleAfter, /88 Market Street/);
    assert.doesNotMatch(visibleAfter, /1 Commerce Road/);
    await snap('actual');
    return {
      first: { id: before.id, alias: before.alias, street: before.address },
      second: { id: after.id, alias: after.alias, street: after.address },
      officeCards: 1, visibleAfter,
    };
  },

  async '15'(page, snap) {
    await login(page, 'wishlist_view_user');
    await accountArea(page, 'Wishlist');
    const favorites = wishlist(page, 'Favorites');
    await link(favorites, 'Favorites').click();
    await role(page, 'listitem', wishlistShirt).waitFor();
    const source = new URL(page.url()).pathname;
    await accountArea(page, 'Wishlist');
    await button(page, 'Create new wishlist').click();
    const create = role(page, 'dialog', 'Create new wishlist');
    await label(create, 'Name').fill('Holiday Picks');
    await button(create, 'Save').click();
    const holiday = wishlist(page, 'Holiday Picks');
    await link(holiday, 'Holiday Picks').click();
    await page.getByText('This wishlist is empty.', { exact: true }).waitFor();
    const targetBefore = new URL(page.url()).pathname;
    assert.notEqual(source, targetBefore);
    await snap('before');
    await accountArea(page, 'Wishlist');
    await button(favorites, 'Edit').click();
    const edit = role(page, 'dialog', 'Edit wishlist');
    await label(edit, 'Name').fill('Holiday Picks');
    await button(edit, 'Save').click();
    await favorites.waitFor({ state: 'hidden' });
    assert.equal(await holiday.count(), 1);
    await snap('list');
    await link(holiday, 'Holiday Picks').click();
    await role(page, 'listitem', wishlistShirt).waitFor();
    const targetAfter = new URL(page.url()).pathname;
    assert.equal(targetAfter, targetBefore);
    await snap('actual');
    return {
      source, targetBefore, targetAfter,
      favoritesRemaining: 0, targetItemsBefore: [], targetItemsAfter: [wishlistShirt],
    };
  },
};

async function main() {
  if (!baseURL || !['replay', 'A', 'B'].includes(round)) {
    throw new Error('Usage: node reproduce-extra.cjs <baseURL> [replay|A|B] [12,13,14,15]');
  }
  const selected = only ? only.split(',') : Object.keys(cases);
  if (selected.some((id) => !Object.hasOwn(cases, id))) {
    throw new Error('Invalid case ID. Use 12, 13, 14 or 15.');
  }
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXE || undefined });
  try {
    for (const id of selected) {
      const context = await browser.newContext({ baseURL, viewport: { width: 1360, height: 900 }, locale: 'en-US' });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(7000);
        await page.goto('/');
        await role(page, 'heading', 'Popular Products').waitFor();
        assert.equal(await cartLink(page).innerText(), 'Cart (0)');
        const snap = async (suffix) => {
          if (round === 'A') {
            await page.screenshot({ path: path.join(assets, 'case-' + id + '-' + suffix + '.png'), fullPage: true });
          }
        };
        const observed = await cases[id](page, snap);
        if (round !== 'replay') {
          const evidence = { case: id, round, baseURL, browser: browser.version(), observed };
          await fs.writeFile(path.join(assets, 'case-' + id + '-' + round + '.json'), JSON.stringify(evidence, null, 2) + '\n');
        }
        console.log(id + ' REPRODUCED ' + JSON.stringify(observed));
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
