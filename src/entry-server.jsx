import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import GravLangCase from "./components/GravLangCase.jsx";
import PlaydexCase from "./components/PlaydexCase.jsx";
import TalkSpaceCase from "./components/TalkSpaceCase.jsx";

/**
 * Build-time render of each page, consumed by scripts/prerender.js. Doesn't import index.css
 * (the client build already links it). Nothing may read `window` during render, so this
 * output matches the client's first pass.
 */
export const pages = {
  main: () =>
    renderToString(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  gravlang: () =>
    renderToString(
      <StrictMode>
        <GravLangCase />
      </StrictMode>,
    ),
  talkspace: () =>
    renderToString(
      <StrictMode>
        <TalkSpaceCase />
      </StrictMode>,
    ),
  playdex: () =>
    renderToString(
      <StrictMode>
        <PlaydexCase />
      </StrictMode>,
    ),
};
