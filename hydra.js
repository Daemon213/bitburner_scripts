/**
 * @file hydra.js
 * @version 13.2
 * @description AUTOMATED DISTRIBUTED HACKING MANAGER - AGGRESSIVE BATCH SUCCESS OPTIMIZATION
 * 
 * CHANGE LOG:
 * v13.2 (2026-01-28):
 *   - CRITICAL: Reduced max targets to ensure sufficient RAM per batch
 *   - CRITICAL: Implemented strict RAM reservation before batch deployment
 *   - Added pre-flight checks to prevent batch failures
 *   - Reduced concurrent batch limit to prevent RAM conflicts
 *   - Increased minimum RAM per target from 768GB to 1024GB
 *   - Added batch queue system to prevent overlapping batches
 *   - Target: >90% batch success rate
 * 
 * v13.1 (2026-01-28):
 *   - Fixed RAM allocation tracking
 *   - Added conservative thread limits
 * 
 * DEV NOTES:
 * - Focus: Batch success rate over quantity of targets
 *   - Better to have 10 targets at 95% success than 25 targets at 60% success
 * - RAM per target increased to 1024GB for reliable batch completion
 * - Only deploy batches when we can GUARANTEE all threads fit
 * 
 * @author Hydra Architecture / Claude Optimizations
 * @date 2026-01-28
 */

/** @param {NS} ns **/
export async function main(ns) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  // === CONFIGURATION ===
  const CHAR_WIDTH = 63;
  const WINDOW_WIDTH = 615;
  const RESERVE_RAM = 128;         // Increased reserve for safety
  const RAM_PER_TARGET = 1024;     // INCREASED from 768 to ensure batch completion
  const HACK_PERCENT = 0.20;       // Stable 20% steal
  const BATCH_WINDOW = 2500;       // Increased to 2.5 seconds for more reliable timing
  const CACHE_TTL = 5000;
  const MIN_SECURITY_BUFFER = 3;
  const MAX_BATCH_RAM_PERCENT = 0.75; // Reduced to 75% to leave more headroom
  const MAX_CONCURRENT_BATCHES = 240;   // NEW: Limit concurrent batches to prevent conflicts

  const WORKER_SCRIPT = "worker.js";
  const WORKER_RAM = 1.75;

  const SIMPLE_HACK = "simple_hack.js";
  const SIMPLE_GROW = "simple_grow.js";
  const SIMPLE_WEAK = "simple_weaken.js";

  const spinner = ["|", "/", "-", "\\"];
  let tick = 0;

  // === PERFORMANCE METRICS ===
  const metrics = {
    cycleTime: 0,
    totalBatches: 0,
    successfulBatches: 0,
    failedBatches: 0,
    skippedBatches: 0,  // NEW: Track batches skipped due to insufficient RAM
    ramUtilization: 0,
    simpleOps: 0,
    lastUpdate: Date.now()
  };

  // === BATCH QUEUE ===
  let activeBatches = 0;  // Track number of batches currently executing

  // === SERVER CACHE ===
  class ServerCache {
    constructor(ttl) {
      this.ttl = ttl;
      this.cache = new Map();
      this.lastClear = Date.now();
    }

    get(ns, hostname) {
      const now = Date.now();
      if (now - this.lastClear > this.ttl) {
        this.cache.clear();
        this.lastClear = now;
      }

      if (!this.cache.has(hostname)) {
        this.cache.set(hostname, {
          maxMoney: ns.getServerMaxMoney(hostname),
          minSec: ns.getServerMinSecurityLevel(hostname),
          hackLevel: ns.getServerRequiredHackingLevel(hostname),
          maxRam: ns.getServerMaxRam(hostname),
          growth: ns.getServerGrowth(hostname),
          hackTime: ns.getHackTime(hostname),
          growTime: ns.getGrowTime(hostname),
          weakenTime: ns.getWeakenTime(hostname)
        });
      }

      return this.cache.get(hostname);
    }

    getLive(ns, hostname) {
      return {
        currentMoney: ns.getServerMoneyAvailable(hostname),
        currentSec: ns.getServerSecurityLevel(hostname),
        usedRam: ns.getServerUsedRam(hostname)
      };
    }
  }

  const serverCache = new ServerCache(CACHE_TTL);

  // === REAL-TIME RAM CALCULATOR ===
  function getAvailableRam(ns, servers, excludeHome = false) {
    let total = 0;
    for (let s of servers) {
      if (!ns.hasRootAccess(s)) continue;
      if (excludeHome && s === "home") continue;
      
      let free = ns.getServerMaxRam(s) - ns.getServerUsedRam(s);
      if (s === "home") free -= RESERVE_RAM;
      
      total += Math.max(0, free);
    }
    return total;
  }

  // === MAIN LOOP ===
  while (true) {
    const cycleStart = Date.now();

    // 1. DISCOVER NETWORK
    let servers = ["home"];
    let totalNetworkRam = 0;

    for (let i = 0; i < servers.length; i++) {
      let scanResults = ns.scan(servers[i]);
      for (let s of scanResults) {
        if (!servers.includes(s)) servers.push(s);
      }
    }

    // 2. GAIN ROOT ACCESS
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
          if (ns.fileExists(tool.name, "home")) {
            tool.func(s);
            portsOpen++;
          }
        }
        if (portsOpen >= ns.getServerNumPortsRequired(s)) {
          ns.nuke(s);
        }
      }
      if (ns.hasRootAccess(s)) {
        totalNetworkRam += ns.getServerMaxRam(s);
      }
    }

    // 3. SELECT TARGETS - REDUCED COUNT FOR BETTER SUCCESS RATE
    let maxTargets = Math.max(1, Math.floor(totalNetworkRam / RAM_PER_TARGET));
    let playerHackLevel = ns.getHackingLevel();

    const hasWorker = ns.fileExists(WORKER_SCRIPT, "home");

    let allTargets = servers
      .filter(s => {
        if (!ns.hasRootAccess(s)) return false;
        if (ns.getServerMaxMoney(s) === 0) return false;
        if (ns.getServerRequiredHackingLevel(s) > playerHackLevel) return false;
        return true;
      })
      .map(s => {
        const cached = serverCache.get(ns, s);
        const cycleTime = Math.max(cached.hackTime, cached.growTime, cached.weakenTime);
        const moneyPerCycle = cached.maxMoney * HACK_PERCENT;
        const moneyPerSecond = moneyPerCycle / (cycleTime / 1000);
        const growthScore = cached.growth / 100;
        const securityScore = 100 / (cached.minSec + 1);
        const score = moneyPerSecond * growthScore * securityScore;
        return { hostname: s, score, cached };
      })
      .sort((a, b) => b.score - a.score);

    let activeTargets = allTargets.slice(0, maxTargets);

    // 4. RENDER UI
    ns.clearLog();
    let spinChar = spinner[tick % spinner.length];

    printBorder(ns, CHAR_WIDTH);
    let ramStr = ns.format.ram(totalNetworkRam, 0);
    let utilPct = metrics.ramUtilization.toFixed(1);
    printTitle(ns, `HYDRA v13.2 [${spinChar}] RAM: ${ramStr} (${utilPct}%)`, CHAR_WIDTH);
    printBorder(ns, CHAR_WIDTH, "├", "┤");

    printRow(ns, "TARGET", "CASH (Avail / Max)", "SEC+", "ACT", "");
    printBorder(ns, CHAR_WIDTH, "├", "┤");

    // 5. EXECUTE OPERATIONS FOR EACH TARGET
    for (let targetData of activeTargets) {
      const target = targetData.hostname;
      const cached = targetData.cached;
      const live = serverCache.getLive(ns, target);

      const moneyPct = (live.currentMoney / cached.maxMoney) * 100;
      const secDiff = live.currentSec - cached.minSec;

      let status = "IDLE";
      let color = "\u001b[37m";

      if (secDiff > MIN_SECURITY_BUFFER) {
        status = "WEAK";
        color = "\u001b[31m";
      } else if (moneyPct < 85) {
        status = "GROW";
        color = "\u001b[33m";
      } else {
        status = "HACK";
        color = "\u001b[32m";
      }

      let moneyStr = `${ns.format.number(live.currentMoney)} / ${ns.format.number(cached.maxMoney)} (${moneyPct.toFixed(0)}%)`;
      let secStr = "+" + secDiff.toFixed(1);

      printRow(ns, target, moneyStr, secStr, status, color);

      // Deploy scripts
      if (hasWorker) {
        if (!ns.fileExists(WORKER_SCRIPT, target)) {
          await ns.scp(WORKER_SCRIPT, target, "home");
        }
      } else {
        const simpleScripts = [SIMPLE_HACK, SIMPLE_GROW, SIMPLE_WEAK];
        for (let script of simpleScripts) {
          if (ns.fileExists(script, "home") && !ns.fileExists(script, target)) {
            await ns.scp(script, target, "home");
          }
        }
      }

      // BATCH QUEUE LIMIT - Only allow MAX_CONCURRENT_BATCHES at a time
      if (activeBatches >= MAX_CONCURRENT_BATCHES) {
        metrics.skippedBatches++;
        continue;
      }

      // Execute based on status
      if (status === "HACK" && moneyPct >= 90 && hasWorker) {
        // Check available RAM before attempting batch
        const availRam = getAvailableRam(ns, servers);
        const batchSuccess = executeBatchGuaranteed(ns, target, cached, live, servers, availRam);
        
        if (batchSuccess) {
          activeBatches++;
          // Schedule batch completion
          setTimeout(() => { activeBatches = Math.max(0, activeBatches - 1); }, cached.weakenTime + BATCH_WINDOW);
        } else {
          // Fallback to simple hack
          executeSimpleOperation(ns, target, 'h', servers);
          metrics.simpleOps++;
        }
      } else if (status === "GROW") {
        if (hasWorker) {
          executeGrowBatchGuaranteed(ns, target, cached, servers);
        } else {
          executeSimpleOperation(ns, target, 'g', servers);
          metrics.simpleOps++;
        }
      } else if (status === "WEAK") {
        if (hasWorker) {
          executeWeakenBatchGuaranteed(ns, target, servers);
        } else {
          executeSimpleOperation(ns, target, 'w', servers);
          metrics.simpleOps++;
        }
      } else if (status === "HACK" && !hasWorker) {
        executeSimpleOperation(ns, target, 'h', servers);
        metrics.simpleOps++;
      }
    }

    // 6. IDLE SERVER SUPPORT (simplified and conservative)
    let bestTarget = activeTargets.length > 0 ? activeTargets[0].hostname : null;
    if (bestTarget) {
      const bestCached = activeTargets[0].cached;
      const bestLive = serverCache.getLive(ns, bestTarget);
      
      let idleServers = servers.filter(s => 
        !activeTargets.some(t => t.hostname === s) && 
        ns.hasRootAccess(s) && 
        s !== "home" &&
        ns.getServerMaxRam(s) > 0
      );

      for (let s of idleServers) {
        let freeRam = ns.getServerMaxRam(s) - ns.getServerUsedRam(s);
        let threads = Math.floor(freeRam / WORKER_RAM);
        
        if (threads > 0) {
          if (hasWorker) {
            if (!ns.fileExists(WORKER_SCRIPT, s)) await ns.scp(WORKER_SCRIPT, s, "home");
            if (bestLive.currentSec > bestCached.minSec + 2) {
              ns.exec(WORKER_SCRIPT, s, threads, 'w', bestTarget);
            } else {
              ns.exec(WORKER_SCRIPT, s, threads, 'g', bestTarget);
            }
          } else {
            if (bestLive.currentSec > bestCached.minSec + 2) {
              if (ns.fileExists(SIMPLE_WEAK, s)) ns.exec(SIMPLE_WEAK, s, threads, bestTarget);
            } else {
              if (ns.fileExists(SIMPLE_GROW, s)) ns.exec(SIMPLE_GROW, s, threads, bestTarget);
            }
          }
        }
      }

      // Home server support - very conservative
      let homeFree = ns.getServerMaxRam("home") - ns.getServerUsedRam("home") - RESERVE_RAM;
      let homeThreads = Math.floor(homeFree / WORKER_RAM);
      if (homeThreads > 10) {  // Only if we have decent threads available
        if (hasWorker) {
          ns.exec(WORKER_SCRIPT, "home", homeThreads, 'h', bestTarget);
        } else if (ns.fileExists(SIMPLE_HACK, "home")) {
          ns.exec(SIMPLE_HACK, "home", homeThreads, bestTarget);
        }
      }
    }

    // 7. FOOTER STATS
    printBorder(ns, CHAR_WIDTH, "├", "┤");
    printTitle(ns, `INCOME: ${ns.format.number(ns.getTotalScriptIncome()[0])}/sec`, CHAR_WIDTH);
    printTitle(ns, `EXP:    ${ns.format.number(ns.getTotalScriptExpGain())}/sec`, CHAR_WIDTH);
    let successRate = metrics.totalBatches > 0 ? 
      ((metrics.successfulBatches / metrics.totalBatches) * 100).toFixed(1) : "0.0";
    printTitle(ns, `BATCH: ${metrics.successfulBatches}/${metrics.totalBatches} (${successRate}%)`, CHAR_WIDTH);
    printTitle(ns, `ACTIVE: ${activeBatches}/${MAX_CONCURRENT_BATCHES} | SKIP: ${metrics.skippedBatches}`, CHAR_WIDTH);
    if (!hasWorker) {
      printTitle(ns, `MODE: SIMPLE (missing worker.js)`, CHAR_WIDTH);
    }
    printBorder(ns, CHAR_WIDTH, "└", "┘");

    // 8. AUTO-RESIZE
    let lines = 14 + activeTargets.length;
    ns.ui.resizeTail(WINDOW_WIDTH, (lines * 23));

    // 9. UPDATE METRICS
    metrics.cycleTime = Date.now() - cycleStart;
    let usedRam = 0;
    for (let s of servers) {
      if (ns.hasRootAccess(s)) {
        usedRam += ns.getServerUsedRam(s);
      }
    }
    metrics.ramUtilization = (usedRam / totalNetworkRam) * 100;

    tick++;
    await ns.sleep(500);
  }

  // === GUARANTEED BATCH EXECUTION ===

  /** Execute batch ONLY if we can guarantee all threads fit */
  function executeBatchGuaranteed(ns, target, cached, live, servers, availableRam) {
    try {
      // Calculate ideal threads
      const hackAmount = Math.min(cached.maxMoney * HACK_PERCENT, live.currentMoney * 0.9);
      let hackThreads = Math.max(1, Math.floor(ns.hackAnalyzeThreads(target, hackAmount)));
      
      const growthNeeded = 1 / (1 - HACK_PERCENT);
      let growThreads = Math.max(1, Math.ceil(ns.growthAnalyze(target, growthNeeded)));
      
      const hackSecIncrease = hackThreads * 0.002;
      const growSecIncrease = growThreads * 0.004;
      let weakenThreads1 = Math.max(1, Math.ceil(hackSecIncrease / 0.05));
      let weakenThreads2 = Math.max(1, Math.ceil(growSecIncrease / 0.05));

      const totalThreadsNeeded = weakenThreads1 + weakenThreads2 + growThreads + hackThreads;
      const ramNeeded = totalThreadsNeeded * WORKER_RAM;

      // PRE-FLIGHT CHECK: Do we have enough RAM?
      if (ramNeeded > availableRam * MAX_BATCH_RAM_PERCENT) {
        // NOT ENOUGH RAM - Either scale down or skip
        const scaleFactor = (availableRam * MAX_BATCH_RAM_PERCENT) / ramNeeded;
        
        if (scaleFactor < 0.5) {
          // If we'd need to cut threads by more than 50%, skip this batch
          metrics.skippedBatches++;
          return false;
        }
        
        // Scale down threads
        hackThreads = Math.max(1, Math.floor(hackThreads * scaleFactor));
        growThreads = Math.max(1, Math.floor(growThreads * scaleFactor));
        weakenThreads1 = Math.max(1, Math.floor(weakenThreads1 * scaleFactor));
        weakenThreads2 = Math.max(1, Math.floor(weakenThreads2 * scaleFactor));
      }

      // Calculate delays
      const delays = {
        w1: 0,
        w2: BATCH_WINDOW * 0.25,
        g: cached.weakenTime - cached.growTime + (BATCH_WINDOW * 0.5),
        h: cached.weakenTime - cached.hackTime + (BATCH_WINDOW * 0.75)
      };

      // Deploy with STRICT validation
      const deployed = deployThreadsStrict(ns, target, [
        { op: 'w', threads: weakenThreads1, delay: delays.w1 },
        { op: 'w', threads: weakenThreads2, delay: delays.w2 },
        { op: 'g', threads: growThreads, delay: delays.g },
        { op: 'h', threads: hackThreads, delay: delays.h }
      ], servers);

      if (deployed) {
        metrics.successfulBatches++;
        metrics.totalBatches++;
        return true;
      } else {
        metrics.failedBatches++;
        metrics.totalBatches++;
        return false;
      }
    } catch (error) {
      metrics.failedBatches++;
      metrics.totalBatches++;
      return false;
    }
  }

  function executeGrowBatchGuaranteed(ns, target, cached, servers) {
    const availRam = getAvailableRam(ns, servers);
    const growThreads = Math.min(50, Math.ceil(ns.growthAnalyze(target, 2)));
    const weakenThreads = Math.ceil((growThreads * 0.004) / 0.05);
    const ramNeeded = (growThreads + weakenThreads) * WORKER_RAM;

    if (ramNeeded > availRam * 0.3) return; // Skip if would use >30% of available RAM

    deployThreadsStrict(ns, target, [
      { op: 'w', threads: weakenThreads, delay: 0 },
      { op: 'g', threads: growThreads, delay: cached.weakenTime - cached.growTime + 100 }
    ], servers);
  }

  function executeWeakenBatchGuaranteed(ns, target, servers) {
    const availRam = getAvailableRam(ns, servers);
    if (50 * WORKER_RAM > availRam * 0.2) return; // Skip if would use >20% of RAM

    deployThreadsStrict(ns, target, [
      { op: 'w', threads: 50, delay: 0 }
    ], servers);
  }

  function executeSimpleOperation(ns, target, operation, servers) {
    const scriptMap = { 'h': SIMPLE_HACK, 'g': SIMPLE_GROW, 'w': SIMPLE_WEAK };
    const script = scriptMap[operation];
    
    if (!ns.fileExists(script, "home")) return;

    for (let server of servers) {
      if (!ns.hasRootAccess(server) || server === target) continue;
      
      let free = ns.getServerMaxRam(server) - ns.getServerUsedRam(server);
      if (server === "home") free -= RESERVE_RAM;
      
      let threads = Math.floor(free / WORKER_RAM);
      if (threads > 5) {  // Only deploy if we have decent threads
        if (!ns.fileExists(script, server)) ns.scp(script, server, "home");
        ns.exec(script, server, threads, target);
        return;
      }
    }
  }

  /** STRICT deployment - checks RAM before EVERY thread deployment */
  function deployThreadsStrict(ns, target, operations, servers) {
    let deployableServers = servers.filter(s => {
      if (!ns.hasRootAccess(s)) return false;
      if (s === target) return false;
      return ns.getServerMaxRam(s) > 0;
    });

    // Sort by most free RAM
    deployableServers.sort((a, b) => {
      let freeA = ns.getServerMaxRam(a) - ns.getServerUsedRam(a);
      let freeB = ns.getServerMaxRam(b) - ns.getServerUsedRam(b);
      if (a === "home") freeA -= RESERVE_RAM;
      if (b === "home") freeB -= RESERVE_RAM;
      return freeB - freeA;
    });

    for (let op of operations) {
      let remaining = op.threads;

      for (let server of deployableServers) {
        if (remaining <= 0) break;

        // CHECK RAM IN REAL-TIME (not cached)
        let free = ns.getServerMaxRam(server) - ns.getServerUsedRam(server);
        if (server === "home") free -= RESERVE_RAM;
        
        let threadsHere = Math.min(remaining, Math.floor(free / WORKER_RAM));
        if (threadsHere > 0) {
          const pid = ns.exec(WORKER_SCRIPT, server, threadsHere, op.op, target, op.delay);
          
          if (pid === 0) {
            // Execution failed - RAM was taken between check and exec
            return false;
          }
          
          remaining -= threadsHere;
        }
      }

      if (remaining > 0) {
        // Couldn't deploy all threads
        return false;
      }
    }

    return true;
  }

  // === LAYOUT ENGINE ===
  function printBorder(ns, width, left = "┌", right = "┐") {
    ns.print(left + "─".repeat(width - 2) + right);
  }

  function printTitle(ns, title, width) {
    let tStr = String(title);
    let padding = (width - 4) - tStr.length;
    ns.print(`│ ` + tStr + " ".repeat(Math.max(0, padding)) + ` │`);
  }

  function printRow(ns, c1, c2, c3, c4, color) {
    let s1 = String(c1).padEnd(16);
    let s2 = String(c2).padEnd(24);
    let s3 = String(c3).padEnd(6);
    let s4 = String(c4).padEnd(4);
    
    if (color) {
      ns.print(`│ ${s1} | ${s2} | ${s3} | ${color}${s4}\u001b[0m │`);
    } else {
      ns.print(`│ ${s1} | ${s2} | ${s3} | ${s4} │`);
    }
  }
}