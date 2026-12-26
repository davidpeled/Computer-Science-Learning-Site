/** Code beside the players. timeline.ts looks its lines up, and the test runs it. */
export const UNSAFE_SOURCE = `async function buySeat(buyer: string) {
  const free = await db.get("free");
  if (free === 0) return "sold out";
  await db.set("free", free - 1);
  await db.add("tickets", buyer);
  return "ticket";
}`;

export const ATOMIC_SOURCE = `async function buySeat(buyer: string) {
  const taken = await db.run(
    "UPDATE show SET free = free - 1 WHERE free > 0"
  );
  if (taken.rows === 0) return "sold out";
  await db.add("tickets", buyer);
  return "ticket";
}`;

export const SEARCH_SOURCE = `async function search(text: string) {
  const results = await fetchResults(text);
  show(results);
}`;

export const GUARDED_SOURCE = `let latest = 0;

async function search(text: string) {
  const mine = ++latest;
  const results = await fetchResults(text);
  if (mine !== latest) return; // a newer search has started
  show(results);
}`;

export const CACHE_SOURCE = `const users = new Map<string, User>();

async function getUser(id: string) {
  if (!users.has(id)) {
    users.set(id, await fetchUser(id)); // two callers, two requests
  }
  return users.get(id);
}`;

export const CACHE_FIXED_SOURCE = `const users = new Map<string, Promise<User>>();

function getUser(id: string) {
  let user = users.get(id);
  if (!user) {
    user = fetchUser(id);
    users.set(id, user); // no await in between: the next caller finds it
    user.catch(() => users.delete(id)); // do not remember a failure
  }
  return user;
}`;
