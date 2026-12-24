import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createGuideServer } from "./guide.mjs";
serveStdio(() => createGuideServer());
