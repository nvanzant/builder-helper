# Ascension Builder Helper

Helps people with little or no coding experience plan, build, check and launch a product with Claude. It adds one skill holding a stage-by-stage guide, and connects to a free read-only server with deeper chapters and a catalog of tools.

The skill asks one question at a time, shows a mockup before writing code, and runs safety checks before anyone else uses the product. Claude handles the technical work in a test copy, proves the rules that matter, clicks through the product in a browser and reports in plain words. It asks before it starts building, and again before spending money, contacting anyone, using real data or going public.

The skill folder includes `ready.mjs`, a launch check Claude can copy into your project. It runs the test commands listed in your own `launch-check.json`, prints READY or NOT READY, and sends nothing anywhere.

Claude also keeps a plain-language `PROGRESS.md` in your project so a new chat can continue the work.

The server at `https://ascension.plus/mcp` needs no sign-in. It receives only a stage name, chapter name or general search term, and doesn't save them. Privacy policy: https://ascension.plus/privacy
