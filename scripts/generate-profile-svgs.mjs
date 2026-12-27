import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { render3DSkylineSvg } from "./svg-3d.mjs";
import {
  FLAGSHIP_PROJECTS,
  renderActivityWaveSvg,
  renderProjectCardSvg,
  renderStatsDashboardSvg,
} from "./svg-telemetry.mjs";
import {
  renderDividerSvg,
  renderFooterSvg,
  renderHeroSvg,
  renderTerminalRibbonSvg,
} from "./svg-visuals.mjs";

const USERNAME = process.env.GITHUB_USERNAME || "PhamTriHien";
const OUT_DIR = path.resolve(process.argv[2] || "assets");

function resolveGitHubToken() {
  const fromEnv = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  const fromCli = execSync("gh auth token", { encoding: "utf8" }).trim();
  if (!fromCli) {
    throw new Error("Missing GITHUB_TOKEN / GH_TOKEN and `gh auth token` returned empty.");
  }
  return fromCli;
}

async function graphql(token, query, variables) {
  const body = JSON.stringify({ query, variables });

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "PhamTriHien-Profile-Generator/1.0",
      },
      body,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`GitHub GraphQL HTTP ${res.status}: ${text.slice(0, 400)}`);
    }

    const json = await res.json();
    if (json.errors?.length) {
      throw new Error(`GitHub GraphQL error: ${JSON.stringify(json.errors)}`);
    }
    return json.data;
  } catch (err) {
    const code = err?.cause?.code || err?.code;
    if (code !== "ENOENT" && code !== "EAI_AGAIN" && code !== "ENOTFOUND") {
      throw err;
    }
    const raw = execFileSync("gh", ["api", "graphql", "--input", "-"], {
      input: body,
      encoding: "utf8",
      env: { ...process.env, GH_TOKEN: token },
    });
    const json = JSON.parse(raw);
    if (json.errors?.length) {
      throw new Error(`GitHub GraphQL error: ${JSON.stringify(json.errors)}`);
    }
    return json.data;
  }
}

const MAIN_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    createdAt
    followers { totalCount }
    following { totalCount }
    publicRepos: repositories(ownerAffiliations: OWNER, privacy: PUBLIC) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalRepositoryContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        name
        isFork
        description
        url
        stargazerCount
        forkCount
        pushedAt
        primaryLanguage {
          name
          color
        }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}`;

const YEAR_CONTRIB_QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
      }
    }
  }
}`;

function computeStreaks(days) {
  let longest = 0;
  let running = 0;
  for (const day of days) {
    if (day.contributionCount > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      current += 1;
    } else if (i === days.length - 1) {
      // Allow today to still be in progress without breaking yesterday's active streak
      continue;
    } else {
      break;
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

async function fetchLiveProfileStats(token) {
  const data = await graphql(token, MAIN_QUERY, { login: USERNAME });
  const user = data?.user;
  if (!user) throw new Error(`GitHub user '${USERNAME}' not found.`);

  const createdYear = new Date(user.createdAt).getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();

  let contributionsAllTime = 0;
  for (let yr = createdYear; yr <= currentYear; yr++) {
    const yearData = await graphql(token, YEAR_CONTRIB_QUERY, {
      login: USERNAME,
      from: `${yr}-01-01T00:00:00Z`,
      to: `${yr}-12-31T23:59:59Z`,
    });
    contributionsAllTime +=
      yearData?.user?.contributionsCollection?.contributionCalendar?.totalContributions || 0;
  }

  const allPublicNodes = user.repositories.nodes || [];
  const originalNodes = allPublicNodes.filter((r) => !r.isFork);

  const repoByName = new Map();
  for (const repo of allPublicNodes) {
    repoByName.set(repo.name, repo);
  }

  let totalStars = 0;
  let totalForks = 0;
  const langTotals = new Map();

  for (const repo of allPublicNodes) {
    totalStars += repo.stargazerCount || 0;
    totalForks += repo.forkCount || 0;
  }

  // Compute authentic language mastery strictly from original non-fork public repositories
  for (const repo of originalNodes) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      const existing = langTotals.get(name) || {
        name,
        color: edge.node.color || "#38BDF8",
        size: 0,
      };
      existing.size += edge.size;
      langTotals.set(name, existing);
    }
  }

  const totalBytes = [...langTotals.values()].reduce((acc, l) => acc + l.size, 0) || 1;
  const topLanguages = [...langTotals.values()]
    .sort((a, b) => b.size - a.size)
    .map((l) => ({
      name: l.name,
      color: l.color,
      size: l.size,
      percent: (l.size / totalBytes) * 100,
    }));

  const cc = user.contributionsCollection;
  const calendarDays = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const { currentStreak, longestStreak } = computeStreaks(calendarDays);
  const last30Days = calendarDays.slice(-30).map((d) => ({
    date: d.date,
    count: d.contributionCount,
  }));
  const contributionsLast30Days = last30Days.reduce((acc, d) => acc + d.count, 0);

  return {
    username: user.login,
    generatedDateUtc: new Date().toISOString().slice(0, 10),
    publicRepos: user.publicRepos.totalCount,
    originalPublicRepos: originalNodes.length,
    totalStars,
    totalForks,
    contributionsLastYear: cc.contributionCalendar.totalContributions,
    contributionsAllTime,
    commitsLastYear: cc.totalCommitContributions,
    pullRequestsLastYear: cc.totalPullRequestContributions,
    currentStreak,
    longestStreak,
    contributionsLast30Days,
    last30Days,
    recentWeeks: cc.contributionCalendar.weeks,
    languageCount: langTotals.size,
    topLanguages,
    repoByName,
  };
}

function writeSvg(filename, content) {
  const fullPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(fullPath, `${content.trim()}\n`, "utf8");
  return fullPath;
}

async function main() {
  const token = resolveGitHubToken();
  const stats = await fetchLiveProfileStats(token);

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const written = [];
  for (const mode of ["dark", "light"]) {
    written.push(writeSvg(`hero-${mode}.svg`, renderHeroSvg(mode, stats)));
    written.push(writeSvg(`terminal-${mode}.svg`, renderTerminalRibbonSvg(mode)));
    written.push(writeSvg(`divider-${mode}.svg`, renderDividerSvg(mode)));
    written.push(writeSvg(`stats-dashboard-${mode}.svg`, renderStatsDashboardSvg(mode, stats)));
    written.push(writeSvg(`activity-wave-${mode}.svg`, renderActivityWaveSvg(mode, stats)));
    written.push(writeSvg(`skyline-3d-${mode}.svg`, render3DSkylineSvg(mode, stats)));
    written.push(writeSvg(`footer-${mode}.svg`, renderFooterSvg(mode)));

    for (const project of FLAGSHIP_PROJECTS) {
      const repoData = stats.repoByName.get(project.repo);
      written.push(
        writeSvg(
          `card-${project.slug}-${mode}.svg`,
          renderProjectCardSvg(mode, project, repoData)
        )
      );
    }
  }

  console.log(
    `Generated ${written.length} live SVGs in ${OUT_DIR} for @${stats.username} ` +
      `(1Y=${stats.contributionsLastYear}, AllTime=${stats.contributionsAllTime}, ` +
      `Repos=${stats.publicRepos}, Stars=${stats.totalStars}, Streak=${stats.currentStreak}d)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
