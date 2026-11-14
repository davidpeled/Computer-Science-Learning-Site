import { useState } from "react";
import { Button, Panel, Segmented, cn } from "@/design-system";
import { LAYERS, URL_PATH, callThroughStack, toggleLayer, type Call, type Layer } from "./stack";

const LAYER_NAME: Record<Layer, string> = { auth: "Auth", logging: "Logging", retry: "Retry" };
const ORDER_OPTIONS = [
  { value: "inside", label: "Logging inside Retry" },
  { value: "outside", label: "Logging outside Retry" },
];
/** "Always fails" is 5 failures: more than the 3 tries RetryClient makes, so it gives up. */
const FAILURE_OPTIONS = [
  { value: "0", label: "Server works" },
  { value: "1", label: "Fails once" },
  { value: "5", label: "Always fails" },
];

/**
 * The lesson's playground: build a stack of the real decorators from http-client.ts, make one call,
 * and read what each layer did. Calls are instant, so nothing here animates.
 */
export function HttpWorkshop() {
  const [layers, setLayers] = useState<Layer[]>(["auth", "logging", "retry"]);
  const [outside, setOutside] = useState(false);
  const [failures, setFailures] = useState(1);
  const [call, setCall] = useState<Call>();

  const toggle = (layer: Layer) => {
    setLayers((current) => toggleLayer(current, layer));
    setCall(undefined);
  };
  const send = () => setCall(callThroughStack(URL_PATH, { layers, loggingOutside: outside, failures }));

  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Layers to wrap around RealClient</p>
          <div className="flex flex-wrap gap-2">
            {LAYERS.map((layer) => {
              const on = layers.includes(layer);
              return (
                <button
                  key={layer}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(layer)}
                  className={cn(
                    "rounded-control px-3 py-1.5 text-sm font-medium outline-none ring-2 ring-inset focus-visible:outline-2 focus-visible:outline-focus",
                    on ? "bg-surface text-ink ring-viz-change" : "bg-surface-sunken text-ink-muted ring-transparent",
                  )}
                >
                  {LAYER_NAME[layer]}Client
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-3">
          <Segmented
            aria-label="Order of logging and retry"
            options={ORDER_OPTIONS}
            value={outside ? "outside" : "inside"}
            onValueChange={(value) => {
              setOutside(value === "outside");
              setCall(undefined);
            }}
          />
          <Segmented
            aria-label="How the server behaves"
            options={FAILURE_OPTIONS}
            value={String(failures)}
            onValueChange={(value) => {
              setFailures(Number(value));
              setCall(undefined);
            }}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Button intent="accent" onClick={send}>
          {`Call get("${URL_PATH}")`}
        </Button>
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3">
        <pre className="overflow-x-auto rounded-control bg-surface-sunken px-4 py-2.5 font-mono text-xs whitespace-pre-wrap text-ink-soft">
          {call ? `client = ${call.expression}` : "Pick layers, then make a call."}
        </pre>
        {call && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-control bg-surface-sunken px-4 py-2.5">
              <p className="text-xs text-ink-muted">Log written by LoggingClient</p>
              {call.log.length > 0 ? (
                <ul className="mt-1 font-mono text-xs text-ink">
                  {call.log.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 font-mono text-xs text-ink-muted">{layers.includes("logging") ? "(nothing)" : "(Logging is off)"}</p>
              )}
            </div>
            <div className="rounded-control bg-surface-sunken px-4 py-2.5">
              <p className="text-xs text-ink-muted">The App got back</p>
              <p className="mt-1 font-mono text-xs font-semibold text-ink">{call.response}</p>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
