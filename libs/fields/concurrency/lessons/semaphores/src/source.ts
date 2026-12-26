export const FLOOD_SOURCE = `// Sends every request at the same moment.
await Promise.all(urls.map((url) => download(url)));`;

export const USE_SOURCE = `const limit = new Semaphore(2);

await Promise.all(urls.map((url) => limit.run(() => download(url))));`;
