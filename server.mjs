import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createGuideServer } from "./guide-server.mjs";
serveStdio(() => createGuideServer().server);
