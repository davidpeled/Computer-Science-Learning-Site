import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/compilation-shared";
import { ACCEPTS, classOf, KEYWORDS, LexError, MOVE, nextToken, tokens } from "./lexer";
import { LEXER_SOURCE } from "./source";
import { EXAMPLE, recordLexing, SHAPE } from "./timeline";
import { SUGGESTIONS } from "./your-turn";

/** The code shown on the page, run for real with the lesson's tables. */
const shown = new Function("MOVE", "ACCEPTS", "classOf", "KEYWORDS", "LexError", `${ts.transpile(LEXER_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn nextToken;`)(
  MOVE,
  ACCEPTS,
  (c: string) => classOf(c) ?? "none",
  KEYWORDS,
  LexError,
) as (src: string, start: number) => { kind: string; lexeme: string; end: number };

describe("the lexer", () => {
  it("splits the example by longest match", () => {
    expect(tokens(EXAMPLE).map((t) => `${t.kind}:${t.lexeme}`)).toEqual(["if:if", "ws: ", "id:ifx", "relop:>=", "num:10"]);
  });

  it("agrees with the code shown on the page", () => {
    for (const text of [EXAMPLE, ...SUGGESTIONS]) {
      let at = 0;
      while (at < text.length) {
        const mine = nextToken(text, at);
        const theirs = shown(text, at);
        expect({ kind: theirs.kind, lexeme: theirs.lexeme, end: theirs.end }).toEqual({ kind: mine.kind, lexeme: mine.lexeme, end: mine.end });
        at = mine.end;
      }
    }
  });

  it("reports a character no token starts with", () => {
    expect(() => nextToken("a+b", 1)).toThrow(LexError);
  });
});

describe("the lexer player", () => {
  it("fits the trace on every step, for the example and every suggestion", () => {
    for (const text of [EXAMPLE, ...SUGGESTIONS, "a+b", "x"]) {
      for (const step of recordLexing(text)) {
        checkTraceFrame(SHAPE, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("ends on the four tokens of the example", () => {
    const last = recordLexing(EXAMPLE).at(-1)!.frame;
    expect(last.output!.lines).toEqual(["if", "id    ifx", "relop >=", "num   10"]);
    expect(last.verdict).toEqual({ holds: true, text: "4 tokens from 10 characters" });
    expect(recordLexing("a+b").at(-1)!.frame.verdict!.holds).toBe(false);
  });
});
