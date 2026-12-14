const dns = require("node:dns").promises;
const net = require("node:net");

function isPrivate(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 ||
      (p[0] === 169 && p[1] === 254) ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || p[0] >= 224;
  }
  if (net.isIPv6(ip)) {
    const s = ip.toLowerCase();
    return s === "::1" || s === "::" || s.startsWith("fc") ||
      s.startsWith("fd") || s.startsWith("fe80:") || s.startsWith("::ffff:127.");
  }
  return true;
}
async function validate(url) {
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only http and https URLs are allowed");
  if (url.username || url.password) throw new Error("URLs with embedded credentials are not allowed");
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) throw new Error("Local network URLs are blocked");
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map(x => x.address);
  if (!ips.length || ips.some(isPrivate)) throw new Error("Private or local network addresses are blocked");
}
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({error:"Method not allowed"});
  try {
    const raw = req.query.url;
    if (!raw || raw.length > 2048) return res.status(400).json({error:"A valid URL is required"});
    let target = new URL(raw);
    let response;
    for (let i = 0; i < 4; i++) {
      await validate(target);
      response = await fetch(target, { redirect:"manual", signal:AbortSignal.timeout(12000), headers:{"User-Agent":"MishraJiHTMLViewer/1.0","Accept":"text/html,text/plain;q=0.9,*/*;q=0.5"} });
      if (![301,302,303,307,308].includes(response.status)) break;
      const location = response.headers.get("location");
      if (!location) break;
      target = new URL(location, target);
      if (i === 3) throw new Error("Too many redirects");
    }
    if (!response.ok) throw new Error("Remote server returned HTTP " + response.status);
    const type = response.headers.get("content-type") || "";
    if (!/text\/html|text\/plain|application\/xhtml\+xml/i.test(type)) throw new Error("URL did not return HTML or text content");
    const html = await response.text();
    if (Buffer.byteLength(html, "utf8") > 2 * 1024 * 1024) throw new Error("HTML file is larger than 2 MB");
    res.setHeader("Cache-Control","no-store");
    return res.status(200).json({html});
  } catch (e) {
    return res.status(400).json({error:e.message || "Unable to fetch URL"});
  }
};
