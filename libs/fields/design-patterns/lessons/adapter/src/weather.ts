/** What the app expects: a temperature in Celsius, asked for by city name. */
export interface WeatherSource {
  temperatureC(city: string): number;
}

/** A third-party client we cannot change: it takes airport-style city codes and answers in Fahrenheit. */
export class OldWeatherApi {
  private readings: Record<string, number> = { PAR: 68, OSL: 41, CAI: 95 };

  getTemp(cityCode: string): number {
    const reading = this.readings[cityCode];
    if (reading === undefined) throw new Error(`Unknown city code ${cityCode}`);
    return reading;
  }
}

/** The adapter: it is a WeatherSource on the outside and talks to OldWeatherApi on the inside. */
export class OldWeatherAdapter implements WeatherSource {
  private codes: Record<string, string> = { Paris: "PAR", Oslo: "OSL", Cairo: "CAI" };

  constructor(private api: OldWeatherApi) {}

  temperatureC(city: string): number {
    const code = this.codes[city];
    if (!code) throw new Error(`No city code for ${city}`);
    const fahrenheit = this.api.getTemp(code);
    return Math.round(((fahrenheit - 32) * 5) / 9);
  }
}

/** App code. It only knows WeatherSource, never which service is behind it. */
export function forecastLine(source: WeatherSource, city: string): string {
  return `${city}: ${source.temperatureC(city)}°C`;
}
