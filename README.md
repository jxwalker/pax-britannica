# Pax Britannica | The August Cabinet

Open the separate Pax_Britannica_1914.html in a current desktop browser. The portable edition embeds both illustrations. Choose Play against AI or Play a friend. The latter offers one-device play and correspondence between two copies. For correspondence, share the invite and the three telegrams per round in order. After each resolution London must send the opening key before making the next decision. Keep the same browser and file location. One resume slot per browser. Play by trust, since the portable version is client-side.

## Hosted edition

Node 24+ has everything needed to assemble the Worker, run the SQLite and game tests and produce the portable file.

    npm run build
    node test.mjs
    node portable.mjs
    node preview.mjs

Preview uses ephemeral SQLite on 127.0.0.1:4714. Open an invitation in a different browser profile for the second seat. Deploy dist/server/index.js as a Cloudflare Worker with a D1 binding named DB. Apply drizzle/0000_big_hydra.sql once to a fresh database before serving requests. Use HTTPS. Only schema authoring needs the packages in package-lock.json.

Online rooms store a guest credential per browser, with an unlisted first-claim invite. Commands use revision-checked updates, submitted orders are omitted from the other seat until resolution. No clock. Room expiry follows seven days of inactivity, with expired records cleaned on new room creation. This is a private playtest build. Apply request quotas before open registration. Changing browser profile loses the seat. Neither player should share local storage. Hosted invite publication and browser rendering have not been verified.

The historical premise uses the Commons debate of 3 August 1914. The subsequent negotiations, currencies, settlement and coefficients are game inventions. The synthesised chime is a UI effect. The two Edwardian-style illustrations were generated for the game.

## Cloudflare Workers Builds

Use the main branch, Node 24, build command `npm run build && node test.mjs` and deploy command `npx wrangler deploy`. Wrangler rebuilds the Worker from tracked sources. The D1 binding in wrangler.jsonc names the dedicated rooms database. Forks must use their own database and initialise the schema once. No account tokens belong in the repository.

Generate the standalone edition with `node portable.mjs` after building. For online play choose Play a friend, then Invite online. Share the generated invitation only with your opponent. They should open it on another device or in a separate browser profile.

## The Railway Age

Visit /rail for a separate single-player game against Northern & Eastern. The eight settlements form a fictional English coastal county in August 1914. Track and locomotive orders are priced in thousands of pounds. The company with the greater net asset value after 48 monthly settlements wins. Progress saves to this browser separately from the Cabinet game. The original illustration is embedded in the Worker. The tests include a full winning and losing railway campaign.

## Merchant Lines

Open /empire. Choose a separate 1914 or 1939 campaign against a computer company or create a two-player room. Friends run parallel British economies with the same calendar, external market conditions and initial capital, with independently chosen domestic policies. Each company can make two investments per settlement. A negative cash balance at settlement ends the race. Solvency takes precedence over final net asset value.

The comparison replays settled orders exactly. It allows emergency financing to avoid changing the order history, shows any shortfall, and charges 8% on negative balances immediately before trading. The access threshold is searched in whole percentage points up to 80%. Scenario assumptions and sources are available under Britain vs history. The 1914 and 1939 starts are independent, with half-year accounting periods simplified to two per year. National outcomes are sensitivity inputs scaled against historical data. The model cannot infer casualty reductions or predict geopolitical outcomes.

Physical coastlines in empire/coasts.js are derived from Natural Earth public domain land polygons at 1:110m and 1:50m (https://www.naturalearthdata.com/). The chart uses a cropped equirectangular projection. Routes are schematic. Port investments represent company terminals. Trade prices and demand shocks are fictional. The user interface, deterministic model and room handler are bundled together by assemble.mjs. Merchant Lines rooms share the D1 schema using separate prefixed IDs.

## The long campaign

Open /campaign. Annual turns cover August 1914 through the end of 1946, with separate local storage from the short games. The Cabinet sets five policies. The peace decision takes effect only in the year following the first armistice. Company construction carries through the wars. Public policy changes shipping access, overheads and lending rates. A single firm's books do not directly move national aggregates. Insolvency triggers recapitalisation with a double equity penalty. Friends play parallel histories under the same shocks. The private cabinet choices and company orders are revealed together.

The longConfig, longYear and longReplay functions in empire/model.mjs are the simulation. Military deaths accumulate from mobilised person-years and exposure rates. Civilian deaths use annual conflict exposure adjusted for disruption and intensity. Debt rolls forward from £650m, adding public war outlay, interest and programmes, less the primary surplus. Real war outlay uses the model price index. Annual economic distress, resentment and diplomacy alter radicalisation and the hazard of a second European war. Renewed war can be absent, early, late or still ongoing at the horizon. This is a European proxy for WWII. There is no independent Pacific war, no estimate of worldwide welfare and no claim of causal identification.

Sequence 46 was selected to reproduce reference war dates under the standard policy. Coefficients are illustrative and tuned to rough British historical magnitudes. The 100 paired replays change external shocks, keeping policy choices tied to the calendar, not to the events that originally prompted them. They test sensitivity to shocks, not uncertainty about equations or coefficients. See the in-game national accounts for links to the historical series and distinctions between death definitions. Do not interpret frequencies as estimated real-world probabilities.
