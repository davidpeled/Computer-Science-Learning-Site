/** Code beside the players. timeline.ts looks its lines up, and the test runs it. */
export const ORDER_SOURCE = `console.log("start");

setTimeout(() => console.log("timeout"), 0);

Promise.resolve().then(() => console.log("promise"));

console.log("end");`;

export const AWAIT_SOURCE = `async function load(page: string) {
  console.log("ask " + page);
  await fetchPage(page);
  console.log("got " + page);
}

load("A");
load("B");
console.log("free");`;

export const ONE_BY_ONE_SOURCE = `const user = await getUser();
const orders = await getOrders();
const news = await getNews();`;

export const TOGETHER_SOURCE = `const [user, orders, news] = await Promise.all([
  getUser(),
  getOrders(),
  getNews(),
]);`;

export const BLOCKING_SOURCE = `button.onclick = () => {
  for (const row of millionRows) check(row); // nobody else gets a turn
};`;

export const YIELDING_SOURCE = `button.onclick = async () => {
  for (let i = 0; i < millionRows.length; i++) {
    check(millionRows[i]);
    // Every 1,000 rows, go to the back of the line.
    if (i % 1000 === 999) await new Promise((next) => setTimeout(next, 0));
  }
};`;
