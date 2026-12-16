import "./site.scss";
import "./utils.scss";

import "src/handlebars/register_helpers.side-effects";

import { ApolloProvider } from "@apollo/client";
import {
  ConnectedRouter,
  routerMiddleware,
  connectRouter,
} from "connected-react-router";
import { createHashHistory } from "history";
import React from "react";
import ReactDOM from "react-dom";
import { Provider } from "react-redux";
import { createStore, combineReducers, applyMiddleware } from "redux";
import WebFont from "webfontloader";

import { load_datasets } from "src/models/finances/dataset_rows";
import { populate_initial_stores_from_lookups } from "src/models/populate_initial_stores_from_lookups";

import { initialize_analytics } from "src/core/analytics";
import { ensure_loaded } from "src/core/ensure_loaded";

import {
  get_client,
  wake_up_graphql_cloud_function,
} from "src/graphql_utils/graphql_utils";

import { app_reducer } from "./AppState";

const load_fonts = () =>
  WebFont.load({
    google: {
      families: [
        "Roboto:300,300i,400,400i,700,700i",
        "Lato:700",
        "Noto Sans:400,400i",
      ],
    },
  });

function bootstrapper(App, done) {
  load_fonts();

  initialize_analytics();
  wake_up_graphql_cloud_function();

  populate_initial_stores_from_lookups().then(() => {
    const history = createHashHistory({ hashType: "noslash" });

    const middleware = routerMiddleware(history);

    const store = createStore(
      combineReducers({
        app: app_reducer,
        router: connectRouter(history),
      }),
      applyMiddleware(middleware)
    );

    const client = get_client();

    // Result counts and program FTEs feed every late banner. Load them before
    // first paint so the banners are present with the page instead of popping in.
    Promise.all([
      ensure_loaded({
        requires_result_counts: true,
      }),
      load_datasets(["programFtes"]),
    ])
      .catch((error) => {
        console.warn("Failed to preload late-warning data", error);
      })
      .then(() => {
        done();
        ReactDOM.render(
          <ApolloProvider client={client}>
            <Provider store={store}>
              {/* ConnectedRouter will use the store from Provider automatically */}
              <ConnectedRouter history={history}>
                <App />
              </ConnectedRouter>
            </Provider>
          </ApolloProvider>,
          document.getElementById("app")
        );
      });
  });
}

export { bootstrapper };
