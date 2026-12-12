import { assertEquals, assertThrows } from "@std/assert";
import { Args, cli, opt } from "../mod.ts";

@cli({ name: "demo", exitOnError: false })
class Demo extends Args {
  @opt({ type: "string" })
  url: string = "";
  @opt({ type: "string", short: "f" })
  filter: string = "";
  @opt({ type: "number", short: "o" })
  offset: number = 0;
  @opt({ type: "number[]" })
  nums: number[] = [];
  @opt({ short: "v" })
  verbose: boolean = false;
}

Deno.test("Option values - long option value keeps every '='", () => {
  assertEquals(
    Demo.parse(["--url=https://example.com/?a=1&b=2"]).url,
    "https://example.com/?a=1&b=2",
  );
  assertEquals(Demo.parse(["--filter=x=1"]).filter, "x=1");
  assertEquals(Demo.parse(["--filter="]).filter, "");
});

Deno.test("Option values - number options take negative numbers", () => {
  assertEquals(Demo.parse(["--offset", "-5"]).offset, -5);
  assertEquals(Demo.parse(["-o", "-5"]).offset, -5);
  assertEquals(Demo.parse(["--offset=-5"]).offset, -5);
  assertEquals(Demo.parse(["-o", "-.5"]).offset, -0.5);
  assertEquals(Demo.parse(["--nums", "-1,2"]).nums, [-1, 2]);
});

Deno.test("Option values - short option with attached value", () => {
  assertEquals(Demo.parse(["-o=-5"]).offset, -5);
  assertEquals(Demo.parse(["-o=7"]).offset, 7);
  assertEquals(Demo.parse(["-f=a=b"]).filter, "a=b");
  assertEquals(Demo.parse(["-v=false"]).verbose, false);
  assertEquals(Demo.parse(["-v=true"]).verbose, true);
});

Deno.test("Option values - flags are still flags", () => {
  // A string option does not swallow a following flag.
  assertThrows(() => Demo.parse(["--filter", "-v"]), Error, "Missing value");
  // A number option does not swallow a following non-numeric flag.
  assertThrows(() => Demo.parse(["-o", "-v"]), Error, "Missing value");
  const result = Demo.parse(["-o", "3", "-v"]);
  assertEquals(result.offset, 3);
  assertEquals(result.verbose, true);
});
