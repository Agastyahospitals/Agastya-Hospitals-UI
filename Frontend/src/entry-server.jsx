import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.jsx";
import { createAppStore } from "./store.js";
import { queryClient } from "./api/queryClient.js";

/**
 * Renders the real React application for a given route and preloaded Redux state.
 * Used at build time by scripts/generate-ssg.js so every static HTML file
 * contains the exact React DOM and Helmet SEO head tags.
 */
export function render(url, preloadedState) {
  const helmetContext = {};
  const store = createAppStore(preloadedState);

  const appHtml = renderToString(
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={queryClient}>
        <StaticRouter location={url}>
          <Provider store={store}>
            <App />
          </Provider>
        </StaticRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );

  return {
    appHtml,
    helmet: helmetContext.helmet,
  };
}
