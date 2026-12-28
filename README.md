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

## Foreign Office and sensitivity checks

The current campaign supersedes the earlier reference fit. There are eight annual foreign decision rules in foreignYear, using distinct year-indexed random draws. The 1914 crisis can be left open, fixed at French survival, or fixed at French defeat and a German customs union. These interventions apply equally to both sides of a room, to the AI and to standard policy. They condition only the opening. France leaving the war need not end the conflict with Russia. Subsequent political opposition and trade restrictions can change independently. The bloc index and security programme are model constructs, not historical measurements. The decision rules are stylised responses, not historical cabinet transcripts, optimisers or complete national simulations.

Test assumptions shows a paired forced-opening comparison, plus 100 matched runs per sensitivity case. The latter always allow France to fall naturally. Vary the opening effect of the BEF and bloc closure separately. All later policy channels remain active. Civilian output means real production net of war outlay and external security spending. It excludes many dimensions of welfare. Deaths outside Britain, coercion into war, sovereign default and mass atrocities remain outside the simulation. Do not treat the results as evidence for the superiority of neutrality.

Run node scripts/check-history.mjs separately for the historical calibration audit. It exits non-zero if any of the original calibration thresholds are missed. The current standard run on sequence 46 ends the second war one year early and falls short of the 1946 debt level and ratio. Gameplay and regression tests run via npm run build followed by node test.mjs. Preserve the original benchmarks when changing the rules. Long campaigns use a new local save slot to avoid mixing decisions from incompatible models.

## Cabinet and campaign time

The play clock is an individual active-time estimate, stored only in the current browser. It pauses for hidden tabs, after two minutes without interaction, by manual request and during sealed-order waits. The 60, 90 and 120 minute targets are planning aids. The four-hour option is two campaigns. Solo players can keep the first result and start a matched return game with a different policy. Online opponents submit simultaneously each year and can play a second room on the reference sequence. No deadline or inactivity penalty applies.

The baseline industrial estimates are included in the primary surplus. Spending above or below the 4% baseline changes civilian output and borrowing. Service shares sum to 100%, with a minimum of 5% for aviation. Research and factory investment enter a production pipeline. Training, credit agreements and import reserves have separate effects. These are stylised economic indices. The six paired strategy experiments keep other current Cabinet choices constant from 1914. Isolation in the second war takes effect on an actual second outbreak and continues to 1946, not on an automatic calendar date. Pacific trade crises are not estimates of Asian wars or deaths. These experiments cannot establish that a different British policy would have prevented atrocities.

Run npm run build and node test.mjs for deterministic regression, play-clock and room checks. The separate historical calibration audit continues to report three misses. Browser saves made before the Cabinet expansion lack new historical programme data. Start a new campaign for consistent comparisons.

## Freight exchange

Begin in August 1914 opens 132 abstract quarterly accounting periods. Classic and existing annual saves keep their original rules. Choose Play a friend from campaign setup to create a shared exchange. National accounts close annually. Rival fleets compete within one freight market but still run separate British policy histories. Prices and wage programmes are game assumptions. Four-year elections and coalition terms are fictional. The map animates routes continuously for clarity, while cargo and money settle on submission.

Submit one commercial order and optionally bid for one port per quarter. The winner pays for first call on three cargoes over four quarters, starting immediately. Both players split remaining supply, redistributing any unused share. Ties alternate by market and quarter. Forecasts exclude new bids and rival changes. The AI can see existing fleets and expiring rights but receives no current orders. The year-end shortcut makes no further purchases or bids except explicitly delegated refits. Review the Logbook after using it.

Run npm run build and node test.mjs. The test suite includes a 132-round two-player room, sealed bid checks, supply conservation, annual reconciliation and a full solo UI run.

### Takeovers and British policy

The quarterly Boardroom opens for dealing in 1920. Each company can accumulate four 10% blocks, sell down or offer a 20% premium for all remaining shares from 30%. Deposits stay in escrow for two further quarters. Simultaneous offers cancel. Trustees can place one block with outside investors for an eight-quarter standstill, twice per company, at a fee and founder dilution. Ownership wins the commercial contest. An acquired line still trades and remits dividends to the parent above a working reserve. Both players continue governing their respective Britains through 1946.

The Policy impact panel reprices the same cargo, terminals, capacity, finance balances and processing choices under the standard policy for the same shocks. It does not reoptimise orders or verify that the alternative business could have financed them. Earlier saved games start this comparison on their first new quarter. Prices, financing terms, consolidation rules and political consequences are illustrative.

Once under common ownership the lines stop bidding against each other. A fictional merger charter requires group deliveries from two named markets over terms of up to eight quarters, measured after national trade restrictions. The parent must deliver at least two loads per quarter on average (2.5 in wartime). War and restricted access influence the assignment. A missed term puts the group on notice. Missing the next one forces a flotation at 65% of the subsidiary quotation and restores independent trading.
