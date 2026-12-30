// Fetches GitHub activity and redraws the live card. Run daily by .github/workflows/signal.yml.
//   GITHUB_TOKEN=... node scripts/live.mjs <outDir>          fetch from GitHub
//   node scripts/live.mjs <outDir> <saved-response.json>     use a saved response
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { signalCard, summarise } from "./signal.mjs";

const [out = "dist", saved] = process.argv.slice(2);
const query = `{user(login:"AnasSAV"){
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`;

let json;
if (saved) json = JSON.parse(readFileSync(saved, "utf8"));
else {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST", body: JSON.stringify({ query }),
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
  });
  json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
}
const d = summarise(json.data.user);
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/signal.svg`, signalCard(d));
writeFileSync(`${out}/signal-mobile.svg`, signalCard(d, true));
console.log(`${d.total} contributions, ${d.active} active days, busiest ${d.busiest}, streak ${d.streak}`);
