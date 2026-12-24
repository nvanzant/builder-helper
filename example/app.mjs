// A tiny shop that uses the rule. For practice on your own computer only: it has
// no sign-in, and its buttons stand in for a payment company's messages.
import { createServer } from "node:http";
const { start, next, events } = await import(
  process.env.RULE === "broken" ? "./broken-rule.mjs" : "./rule.mjs"
);
const port = Number(process.env.PORT || 4173);
let order = start;
const page = () => `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>Practice shop</title>
<h1>Practice shop</h1>
<p role="status">${order.access ? "Your download is ready" : order.refunded ? "This order was refunded" : "Not paid yet"}</p>
${order.access ? '<p><a href="/download">Download</a></p>' : ""}
<form method="post"><button name="event" value="paid">Send payment message</button>
<button name="event" value="wrong-amount">Send wrong amount</button>
<button name="event" value="refund">Send refund message</button>
<button name="event" value="reset">Start over</button></form></html>`;
createServer(async (request, response) => {
  if (request.method === "POST") {
    let body = "";
    for await (const part of request) {
      body += part;
      if (body.length > 1000) return response.writeHead(413).end();
    }
    const event = new URLSearchParams(body).get("event");
    if (event === "reset") order = start;
    else if (events.includes(event)) order = next(order, event);
    return response.writeHead(303, { Location: "/" }).end();
  }
  if (request.url === "/download")
    return response
      .writeHead(order.access ? 200 : 403, { "Content-Type": "text/plain" })
      .end(order.access ? "The file" : "Refused");
  response.writeHead(200, { "Content-Type": "text/html" }).end(page());
}).listen(port, "127.0.0.1", () =>
  console.log(`Practice shop: http://127.0.0.1:${port}`),
);
