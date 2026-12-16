/**
 * Assertions about what the build actually publishes.
 *
 * These exist because the expensive failures here are silent ones. If the
 * prerender step stops injecting markup, every page still returns 200 and
 * still looks perfect in a browser — it is only crawlers, link unfurlers and
 * anything else that does not run JavaScript that sees an empty div, and
 * nobody finds out for months.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import assert from "node:assert/strict";
import test, { before, describe } from "node:test";

const ROOT = resolve(import.meta.dirname, "..");

const PAGES = [
  { path: "dist/index.html", route: "/", marker: "Full-Stack Developer" },
  { path: "dist/gravlang/index.html", route: "/gravlang/", marker: "GravLang" },
  { path: "dist/talkspace/index.html", route: "/talkspace/", marker: "TalkSpace" },
  { path: "dist/playdex/index.html", route: "/playdex/", marker: "Playdex" },
];

const html = {};

before(async () => {
  for (const page of PAGES) {
    try {
      html[page.path] = await readFile(resolve(ROOT, page.path), "utf8");
    } catch {
      throw new Error(
        `${page.path} is missing — run \`npm run build\` before the tests.`,
      );
    }
  }
});

/**
 * Text a JavaScript-less client would see, with decoration stripped out.
 *
 * `joiner` matters more than it looks. Replacing a tag with a space is right
 * for measuring readable text, but it invents whitespace that is not in the
 * document: the heading `Talk<span>Space</span>` has no space in it and is
 * read as one word, so a word-level check has to strip tags to nothing.
 */
const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  copy: "©",
  uarr: "↑",
  larr: "←",
  rarr: "→",
  hellip: "…",
};

/**
 * Entities are decoded, not deleted.
 *
 * Deleting them was wrong in the same way replacing tags with a space was:
 * it silently rewrites the document. "internships &amp; entry-level" became
 * "internships  entry-level", so a search for the real sentence failed
 * against a page that renders it perfectly.
 */
function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name.toLowerCase()] ?? whole);
}

function textOf(source, joiner) {
  const body = source.slice(source.indexOf('<div id="root">'));
  return decodeEntities(
    body.replace(/<svg[\s\S]*?<\/svg>/g, joiner).replace(/<[^>]+>/g, joiner),
  )
    .replace(/\s+/g, " ")
    .trim();
}

/** Readable text, for measuring how much of it there is. */
const visibleText = (source) => textOf(source, " ");

/** Tag-free text, for asking whether a specific word is present. */
const wordsOf = (source) => textOf(source, "");

describe("prerendering", () => {
  for (const page of PAGES) {
    test(`${page.route} ships real markup, not an empty root`, () => {
      const source = html[page.path];
      assert.doesNotMatch(
        source,
        /<div id="root"><\/div>/,
        "root is empty — the prerender step did not run or did not inject",
      );

      const text = visibleText(source);
      assert.ok(
        text.length > 2000,
        `only ${text.length} characters of text without JavaScript`,
      );
      assert.ok(
        wordsOf(source).includes(page.marker),
        `expected to find ${JSON.stringify(page.marker)} in the markup`,
      );
    });
  }

  test("/ names its author where a non-rendering scraper will find it", () => {
    // The specific thing prerendering was added for: a résumé scraper or a
    // link unfurler reading raw HTML.
    assert.match(visibleText(html["dist/index.html"]), /Divyansh\s+Garg/);
  });
});

describe("head metadata", () => {
  for (const page of PAGES) {
    test(`${page.route} carries a title, canonical and og:image`, () => {
      const source = html[page.path];
      assert.match(source, /<title>[^<]{10,}<\/title>/);
      assert.match(source, /<link rel="canonical" href="https:\/\/[^"]+"/);
      assert.match(source, /property="og:image" content="https:\/\/[^"]+"/);
    });
  }
});

describe("values the build derives", () => {
  test("no unsubstituted %VITE_% placeholder reaches the output", async () => {
    for (const page of PAGES) {
      assert.doesNotMatch(
        html[page.path],
        /%VITE_[A-Z_]+%/,
        `${page.route} shipped a literal env placeholder`,
      );
    }
  });

  test("every page busts og:image with the image's real content hash", async () => {
    const hash = async (file) =>
      createHash("sha256")
        .update(await readFile(resolve(ROOT, "public", file)))
        .digest("hex")
        .slice(0, 8);

    for (const page of PAGES) {
      const tags = [...html[page.path].matchAll(/(og(?:-\w+)?\.png)\?v=([^"']*)/g)];
      assert.ok(tags.length >= 2, `${page.route} should tag og and twitter`);
      // Every occurrence, not just the first: these used to be bumped by hand
      // in six places, and the failure was always one of them being missed.
      for (const [, file, key] of tags) {
        assert.equal(key, await hash(file), `${page.route} ${file}`);
      }
    }
  });

  test("the repo count is a real number, not a placeholder", () => {
    const text = visibleText(html["dist/index.html"]);
    const match = text.match(/(\d+) of (\d+) public repositories/);
    assert.ok(match, "the work section should state a repository count");

    const [, shown, total] = match.map(Number);
    assert.ok(total > 0 && Number.isInteger(total));
    assert.ok(
      shown <= total,
      `claims to show ${shown} of ${total}, which cannot be right`,
    );
  });
});

describe("analytics", () => {
  test("the beacon is injected once per page with a well-formed token", () => {
    for (const page of PAGES) {
      const tags = [
        ...html[page.path].matchAll(/data-cf-beacon="([^"]*)"/g),
      ].map((m) => m[1]);

      assert.equal(tags.length, 1, `${page.route} should carry one beacon`);
      const token = JSON.parse(tags[0].replaceAll("&quot;", '"')).token;
      assert.match(token, /^[0-9a-f]{32}$/, "token is not a CF site token");
    }
  });
});

describe("availability", () => {
  test("the home page says it is open to work, without JavaScript", () => {
    // Hardcoded rather than imported from site.js: that module reads
    // import.meta.env and the __REPO_COUNT__ define, so it only resolves
    // inside Vite. If the wording changes, change it here too - deliberately,
    // because this is the line the whole site exists to deliver.
    assert.ok(
      wordsOf(html["dist/index.html"]).includes(
        "Open to SWE internships & entry-level roles",
      ),
      "the availability line is missing from the rendered markup",
    );
  });
});

/**
 * The text of a PDF, without a PDF library.
 *
 * Content streams are Flate-compressed, and the text in them is glyph ids
 * (`<0058> Tj`), not characters: each font's ToUnicode map says which
 * character a glyph id stands for. Inflate every stream, collect the maps,
 * then translate the glyph strings.
 *
 * shortcut: the fonts' maps are merged into one, so this assumes two fonts never
 * give the same glyph id different characters. It holds for the current
 * export; if a new one breaks it, the DIVYANSH GARG check fails rather than
 * the test passing blind. Map glyphs per font (via each Tf) if that happens.
 */
function pdfText(pdf) {
  const raw = pdf.toString("latin1");
  const streams = [];
  for (const m of raw.matchAll(/stream\r?\n/g)) {
    const start = m.index + m[0].length;
    try {
      streams.push(
        inflateSync(pdf.subarray(start, raw.indexOf("endstream", start))).toString("latin1"),
      );
    } catch {
      // Not a Flate stream (an image, say): no text in it.
    }
  }

  const hex = (h) => parseInt(h, 16);
  // Map targets are UTF-16BE and can be several units long ("fi" ligature).
  const utf16 = (h) => String.fromCharCode(...h.match(/.{4}/g).map(hex));
  const glyphs = new Map();
  for (const s of streams) {
    for (const [, body] of s.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const [, g, u] of body.matchAll(/<(\w+)>\s*<(\w+)>/g)) glyphs.set(hex(g), utf16(u));
    }
    for (let [, body] of s.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      // Array form: one target per glyph, <first> <last> [<u> <u> ...].
      body = body.replace(/<(\w+)>\s*<\w+>\s*\[([^\]]*)\]/g, (_, a, list) => {
        [...list.matchAll(/<(\w+)>/g)].forEach(([, u], i) => glyphs.set(hex(a) + i, utf16(u)));
        return "";
      });
      for (const [, a, z, u] of body.matchAll(/<(\w+)>\s*<(\w+)>\s*<(\w+)>/g)) {
        for (let g = hex(a); g <= hex(z); g++) glyphs.set(g, String.fromCharCode(hex(u) + g - hex(a)));
      }
    }
  }

  // A shown string is either hex glyph ids (CID fonts, mapped above) or a
  // literal in a one-byte font (Word's exports), read as Latin-1. Kerning
  // splits words across a TJ array, so pieces are joined with nothing.
  const ESC = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
  const show = (str) =>
    str.startsWith("<")
      ? str.slice(1, -1).match(/.{1,4}/g)?.map((g) => glyphs.get(hex(g)) ?? "").join("") ?? ""
      : str.slice(1, -1).replace(/\\([0-7]{1,3}|.)/gs, (_, e) =>
          /\d/.test(e) ? String.fromCharCode(parseInt(e, 8)) : (ESC[e] ?? e),
        );
  const STRING = /<[0-9A-Fa-f]*>|\((?:\\.|[^\\)])*\)/gs;
  let text = "";
  for (const s of streams) {
    for (const [, array, single] of s.matchAll(
      /\[((?:<[0-9A-Fa-f]*>|\((?:\\.|[^\\)])*\)|[^\]<(])*)\]\s*TJ|(<[0-9A-Fa-f]*>|\((?:\\.|[^\\)])*\))\s*Tj/gs,
    )) {
      for (const [str] of (array ?? single).matchAll(STRING)) text += show(str);
    }
  }
  // Where one piece ends and the next begins is layout, not text, so all
  // whitespace goes: callers match "DIVYANSHGARG", not "DIVYANSH GARG".
  return text.replace(/\s+/g, "");
}

describe("contact details", () => {
  test("no page publishes a phone number", () => {
    // Removed on purpose: a public page is scraped, and a number on it is
    // spam calls for years. Email, GitHub, LinkedIn and the résumé remain.
    for (const page of PAGES) {
      assert.doesNotMatch(html[page.path], /href="tel:/, `${page.route} links a phone`);
      // A pattern rather than the number itself, so the test does not
      // republish what it guards against.
      assert.doesNotMatch(
        html[page.path],
        /\+91[\s-]*\d{5}/,
        `${page.route} prints a phone number`,
      );
    }
  });

  test("the published résumé does not print a phone number either", async () => {
    // The HTML check above never looked inside the PDF, which is the file a
    // recruiter actually downloads.
    const text = pdfText(
      await readFile(resolve(ROOT, "dist/Divyansh_Garg_Resume.pdf")),
    );
    // Proves the decoding worked. Without it, a PDF this cannot read would
    // pass the phone check below by containing no text at all.
    assert.ok(text.includes("DIVYANSHGARG"), "could not decode the résumé's text");
    assert.doesNotMatch(text, /\+91-?\d{5}/, "the résumé prints a phone number");
  });
});

describe("the code specimen", () => {
  test("real source is on the home page, not just claims about it", () => {
    // Tag-free, because each keyword is wrapped in its own span for colour -
    // so `def _add_sub` is never contiguous in the raw markup even though it
    // is exactly what the page displays.
    const code = wordsOf(html["dist/index.html"]);
    // Verbatim from gravlang/core/parser.py. If this drifts from the repo it
    // should be corrected there and here, not quietly reworded to fit.
    assert.ok(code.includes("def _add_sub(self):"), "signature missing");
    assert.ok(code.includes("ast.BinOp(left=left"), "node construction missing");
  });

  test("it is prerendered, so it reads as code without JavaScript", () => {
    // Which also means the home page carries the words a search engine would
    // need to believe there is engineering here, not only design.
    const text = wordsOf(html["dist/index.html"]);
    assert.ok(text.includes("_mul_div"), "the snippet should be in the markup");
    assert.match(text, /Recursive descent/);
  });

  test("it sends the reader on to the case study", () => {
    assert.match(html["dist/index.html"], /href="\/gravlang\/"/);
  });
});

describe("fonts", () => {
  test("no page reaches out to Google for them", () => {
    // Self-hosting is the whole point; a stray link would quietly reinstate
    // two third-party origins, two handshakes, and the privacy cost.
    for (const page of PAGES) {
      assert.doesNotMatch(
        html[page.path],
        /fonts\.(googleapis|gstatic)\.com/,
        `${page.route} still loads fonts from Google`,
      );
    }
  });

  test("each page preloads the display face, with crossorigin", () => {
    for (const page of PAGES) {
      const preloads = [
        ...html[page.path].matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g),
      ].map((m) => m[0]);

      assert.equal(
        preloads.length,
        1,
        `${page.route} should preload exactly one face, not ${preloads.length}`,
      );
      // Without crossorigin the preload does not match the real anonymous
      // font request, so the browser ignores it and downloads the file twice.
      assert.match(preloads[0], /crossorigin/);
      assert.match(preloads[0], /href="\/assets\/[^"]+\.woff2"/);
    }
  });

  test("the preloaded file is one the build actually emitted", async () => {
    const href = html["dist/index.html"].match(
      /<link rel="preload"[^>]*as="font"[^>]*href="([^"]+)"/,
    )[1];
    // A hardcoded filename would go stale the moment the font changed, and a
    // preload for a missing file fails silently.
    await readFile(resolve(ROOT, "dist", href.replace(/^\//, "")));
  });
});

describe("the error page", () => {
  test("404.html is published and asks not to be indexed", async () => {
    const source = await readFile(resolve(ROOT, "dist/404.html"), "utf8");
    assert.match(source, /name="robots" content="noindex"/);
    // Self-contained on purpose: it must not depend on a hashed bundle that
    // will not exist the next time the site is rebuilt.
    assert.doesNotMatch(source, /\/assets\//);
    // Which rules out the bundled webfonts too, so it must not ask for them
    // from anywhere else either.
    assert.doesNotMatch(source, /fonts\.(googleapis|gstatic)\.com/);
  });
});
