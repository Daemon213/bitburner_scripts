/**
 * @file hydra.js
 * @version 12.2
 * @description AUTOMATED DISTRIBUTED HACKING MANAGER
 * * Update: Compacted CASH column & Fixed TARGET alignment.
 * * @author Hydra Architecture
 * @date 2026-01-28
 */

/** @param {NS} ns **/
export async function main(ns) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  const CHAR_WIDTH = 63;
  const WINDOW_WIDTH = 615;

  const scripts = ["simple_hack.js", "simple_grow.js", "simple_weaken.js"];
  const reserveRam = 32;
  const ramPerTarget = 512;
  const spinner = ["|", "/", "-", "\\"];
  let tick = 0;

  while (true) {
    let servers = ["home"];
    let totalNetworkRam = 0;

    for (let i = 0; i < servers.length; i++) {
      let scanResults = ns.scan(servers[i]);
      for (let s of scanResults) if (!servers.includes(s)) servers.push(s);
    }

    const tools = [
      { name: "BruteSSH.exe", func: ns.brutessh },
      { name: "FTPCrack.exe", func: ns.ftpcrack },
      { name: "relaySMTP.exe", func: ns.relaysmtp },
      { name: "HTTPWorm.exe", func: ns.httpworm },
      { name: "SQLInject.exe", func: ns.sqlinject }
    ];

    for (let s of servers) {
      if (!ns.hasRootAccess(s)) {
        let portsOpen = 0;
        for (let tool of tools) {
          if (ns.fileExists(tool.name, "home")) { tool.func(s); portsOpen++; }
        }
        if (portsOpen >= ns.getServerNumPortsRequired(s)) ns.nuke(s);
      }
      if (ns.hasRootAccess(s)) totalNetworkRam += ns.getServerMaxRam(s);
    }

    let maxTargets = Math.max(1, Math.floor(totalNetworkRam / ramPerTarget));
    let allTargets = servers
      .filter(s => ns.hasRootAccess(s) && ns.getServerMaxMoney(s) > 0 && ns.getServerRequiredHackingLevel(s) <= ns.getHackingLevel())
      .sort((a, b) => ns.getServerMaxMoney(b) - ns.getServerMaxMoney(a));
    let activeTargets = allTargets.slice(0, maxTargets);

    ns.clearLog();
    let spinChar = spinner[tick % spinner.length];

    printBorder(ns, CHAR_WIDTH);
    let ramStr = ns.formatRam(totalNetworkRam, 0);
    printTitle(ns, `HYDRA v12.2 [${spinChar}] RAM: ${ramStr}`, CHAR_WIDTH);
    printBorder(ns, CHAR_WIDTH, "├", "┤");

    // --- UPDATED COLUMN HEADERS ---
    printRow(ns, "TARGET", "CASH (Avail / Max)", "SEC+", "ACT", "");
    printBorder(ns, CHAR_WIDTH, "├", "┤");

    for (let target of activeTargets) {
      let maxMoney = ns.getServerMaxMoney(target);
      let moneyAvail = ns.getServerMoneyAvailable(target);
      let minSec = ns.getServerMinSecurityLevel(target);
      let currSec = ns.getServerSecurityLevel(target);
      let moneyPct = (moneyAvail / maxMoney) * 100;
      let secDiff = currSec - minSec;

      let status = "HACK";
      let color = "\u001b[32m"; // Green

      if (secDiff > 3) { status = "WEAK"; color = "\u001b[31m"; }
      else if (moneyPct < 90) { status = "GROW"; color = "\u001b[33m"; }

      // Compacted format: current / max (%)
      let moneyStr = `${ns.formatNumber(moneyAvail)} / ${ns.formatNumber(maxMoney)} (${moneyPct.toFixed(0)}%)`;
      let secStr = "+" + secDiff.toFixed(1);

      printRow(ns, target, moneyStr, secStr, status, color);

      if (!ns.fileExists("simple_hack.js", target)) await ns.scp(scripts, target, "home");
      let freeRam = ns.getServerMaxRam(target) - ns.getServerUsedRam(target);
      let threads = Math.floor(freeRam / 1.75);
      if (threads > 0) {
        let script = status === "WEAK" ? "simple_weaken.js" : (status === "GROW" ? "simple_grow.js" : "simple_hack.js");
        ns.exec(script, target, threads, target);
      }
    }

    // Support Logic
    let bestTarget = activeTargets[0];
    let idleServers = servers.filter(s => !activeTargets.includes(s) && ns.hasRootAccess(s) && s !== "home");
    for (let s of idleServers) {
      if (!ns.fileExists("simple_hack.js", s)) await ns.scp(scripts, s, "home");
      let t = Math.floor((ns.getServerMaxRam(s) - ns.getServerUsedRam(s)) / 1.75);
      if (t > 0 && bestTarget) {
        if (ns.getServerSecurityLevel(bestTarget) > ns.getServerMinSecurityLevel(bestTarget) + 2) ns.exec("simple_weaken.js", s, t, bestTarget);
        else ns.exec("simple_grow.js", s, t, bestTarget);
      }
    }
    if (bestTarget) {
      let hT = Math.floor((ns.getServerMaxRam("home") - ns.getServerUsedRam("home") - reserveRam) / 1.75);
      if (hT > 0) ns.exec("simple_hack.js", "home", hT, bestTarget);
    }

    printBorder(ns, CHAR_WIDTH, "├", "┤");
    printTitle(ns, `INCOME: ${ns.formatNumber(ns.getTotalScriptIncome()[0])}/sec`, CHAR_WIDTH);
    printTitle(ns, `EXP:    ${ns.formatNumber(ns.getTotalScriptExpGain())}/sec`, CHAR_WIDTH);
    printBorder(ns, CHAR_WIDTH, "└", "┘");

    let lines = 10 + activeTargets.length;
    ns.ui.resizeTail(WINDOW_WIDTH, (lines * 23) + 34);

    tick++;
    await ns.sleep(200);
  }
}

// --- LAYOUT ENGINE ---
function printBorder(ns, width, left = "┌", right = "┐") {
  ns.print(left + "─".repeat(width - 2) + right);
}
function printTitle(ns, title, width) {
  let tStr = String(title);
  let padding = (width - 4) - tStr.length;
  ns.print(`│ ` + tStr + " ".repeat(Math.max(0, padding)) + ` │`);
}
function printRow(ns, c1, c2, c3, c4, color) {
  // --- UPDATED SPACING ANCHORS ---
  let s1 = String(c1).padEnd(16); // Anchored Target alignment
  let s2 = String(c2).padEnd(24); // Compacted Cash column
  let s3 = String(c3).padEnd(6);
  let s4 = String(c4).padEnd(4);
  if (color) ns.print(`│ ${s1} | ${s2} | ${s3} | ${color}${s4}\u001b[0m │`);
  else ns.print(`│ ${s1} | ${s2} | ${s3} | ${s4} │`);
}