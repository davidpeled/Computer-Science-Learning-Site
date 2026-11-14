import { AuthClient, LoggingClient, RealClient, RetryClient, type HttpClient } from "./http-client";

/** Decorators the playground can switch on. */
export type Layer = "auth" | "logging" | "retry";
export const LAYERS: Layer[] = ["auth", "logging", "retry"];

/** The url every call in the lesson asks for. */
export const URL_PATH = "/users";

export interface StackOptions {
  /** Which decorators are on. */
  layers: readonly Layer[];
  /** Put Logging outside Retry (logs once) instead of inside it (logs every attempt). */
  loggingOutside: boolean;
  /** How many times the real server answers 503 before it works. RetryClient gives up after 3 tries. */
  failures: number;
}

export interface Call {
  /** The expression that built the stack, as the reader would write it. */
  expression: string;
  response: string;
  /** What LoggingClient wrote, line by line. */
  log: string[];
}

interface Wrapper {
  layer: Layer;
  /** The class name, for the printed expression. */
  name: string;
  extraArg?: string;
  make: (inner: HttpClient, log: (line: string) => void) => HttpClient;
}

const WRAPPERS: Record<Layer, Wrapper> = {
  auth: { layer: "auth", name: "AuthClient", make: (inner) => new AuthClient(inner) },
  logging: { layer: "logging", name: "LoggingClient", extraArg: "log", make: (inner, log) => new LoggingClient(inner, log) },
  retry: { layer: "retry", name: "RetryClient", make: (inner) => new RetryClient(inner) },
};

/** Innermost first. Logging sits on one side of Retry or the other. */
function wrapOrder(layers: readonly Layer[], loggingOutside: boolean): Wrapper[] {
  const order: Layer[] = loggingOutside ? ["auth", "retry", "logging"] : ["auth", "logging", "retry"];
  return order.filter((layer) => layers.includes(layer)).map((layer) => WRAPPERS[layer]);
}

/** Wrap RealClient in the chosen decorators, then make one call through the whole stack. */
export function callThroughStack(url: string, { layers, loggingOutside, failures }: StackOptions): Call {
  const log: string[] = [];
  const append = (line: string) => log.push(line);

  let client: HttpClient = new RealClient(failures);
  let expression = failures > 0 ? `new RealClient(${failures})` : "new RealClient()";
  for (const wrapper of wrapOrder(layers, loggingOutside)) {
    client = wrapper.make(client, append);
    expression = `new ${wrapper.name}(${expression}${wrapper.extraArg ? `, ${wrapper.extraArg}` : ""})`;
  }

  return { expression, response: client.get(url), log };
}

/** Switch a layer on if it is off, off if it is on. */
export function toggleLayer(layers: readonly Layer[], layer: Layer): Layer[] {
  return layers.includes(layer) ? layers.filter((l) => l !== layer) : [...layers, layer];
}
