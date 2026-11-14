export interface HttpClient {
  get(url: string): string;
}

/** The real thing at the center. Answers 503 for its first `failures` calls. */
export class RealClient implements HttpClient {
  constructor(private failures = 0) {}

  get(url: string) {
    if (this.failures-- > 0) return "503 Unavailable";
    return `200 OK ${url}`;
  }
}

/** Every decorator is an HttpClient that wraps another HttpClient. */
export class AuthClient implements HttpClient {
  constructor(private inner: HttpClient) {}

  get(url: string) {
    return this.inner.get(`${url}?token=abc`);
  }
}

export class LoggingClient implements HttpClient {
  constructor(
    private inner: HttpClient,
    private log: (line: string) => void,
  ) {}

  get(url: string) {
    this.log(`GET ${url}`);
    const response = this.inner.get(url);
    this.log(`-> ${response}`);
    return response;
  }
}

export class RetryClient implements HttpClient {
  constructor(
    private inner: HttpClient,
    private tries = 3,
  ) {}

  get(url: string) {
    let response = this.inner.get(url);
    for (let i = 1; i < this.tries && response.startsWith("503"); i++) {
      response = this.inner.get(url);
    }
    return response;
  }
}
