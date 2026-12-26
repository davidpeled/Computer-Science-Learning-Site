export const USE_SOURCE = `const queue = new BoundedQueue<Row>(100);

async function producer() {
  for await (const row of readFile("orders.csv")) await queue.put(row);
}

async function consumer() {
  while (true) await save(await queue.take());
}`;

export const STOP_SOURCE = `const DONE = Symbol("done");

async function producer(consumers: number) {
  for await (const row of readFile("orders.csv")) await queue.put(row);
  for (let i = 0; i < consumers; i++) await queue.put(DONE); // one for each
}

async function consumer() {
  while (true) {
    const row = await queue.take();
    if (row === DONE) return;
    await save(row);
  }
}`;
