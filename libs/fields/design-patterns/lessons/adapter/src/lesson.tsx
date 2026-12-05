import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import { profile, record } from "./scenario";
import source from "./weather.ts?raw";

const PROBLEM = `function forecastLine(city: string) {
  const code = city === "Paris" ? "PAR" : city === "Oslo" ? "OSL" : "CAI";
  const f = oldWeatherApi.getTemp(code);
  return \`\${city}: \${Math.round(((f - 32) * 5) / 9)}°C\`;
}
// ...and the same translation again in the map, the widget, the alerts`;

const USAGE = `const source: WeatherSource = new OldWeatherAdapter(new OldWeatherApi());

forecastLine(source, "Paris");  // "Paris: 20°C"

// Moving to another provider later is one new adapter, in one place:
// const source: WeatherSource = new NewWeatherAdapter(newClient);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Your laptop charger has a US plug and the wall socket in Paris does not take it. Nobody rewires the hotel and
            nobody rebuilds the charger. You put a small travel adapter in between: one side fits the wall, the other fits
            the plug, and the electricity passes through unchanged.
          </p>
          <p>
            Code hits the same mismatch. The app wants <code>temperatureC(&quot;Paris&quot;)</code> in Celsius. The weather
            service you have to use is third-party code: it wants a city code and answers in Fahrenheit. The quick fix
            translates right where it is called:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Adapter" className="mt-4" />
        <Prose className="mt-4">
          <p>
            Every screen now knows the old service&rsquo;s quirks, and replacing the service means finding them all. The{" "}
            <strong>Adapter</strong> pattern puts the translation in one class that looks like what the app expects.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Adapter in a weather app, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "weather.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Database drivers behind one query interface, payment SDKs wrapped in your own <code>PaymentGateway</code>, a
            logger wrapped to look like <code>console</code>, React components that wrap a non-React chart library: each is
            an adapter.
          </Callout>
          <Callout kind="note" title="Adapter, Decorator, Facade">
            All three wrap something. A <strong>Decorator</strong> keeps the same interface and adds behavior. An{" "}
            <strong>Adapter</strong> changes the interface and adds nothing. A <strong>Facade</strong> puts one simple
            interface in front of many classes.
          </Callout>
          <Callout kind="warn">
            Keep an adapter a translator. Once it starts adding caching, retries or business rules, it is hard to swap, and
            those belong in their own classes.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
