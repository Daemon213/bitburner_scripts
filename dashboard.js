/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL"); ns.ui.openTail();
    const WIDTH = 92; 
    const spinner = ["|", "/", "-", "\\"];
    let tick = 0;

    while (true) {
        // THE TOP-LOCK: Clearing and printing a newline forces scroll to top
        ns.clearLog();
        ns.print("\n"); 

        let servers = ["home"];
        for (let i = 0; i < servers.length; i++) {
            for (let s of ns.scan(servers[i])) { if (!servers.includes(s)) servers.push(s); }
        }
        let targets = servers.filter(s => ns.getServerMaxMoney(s) > 0 && ns.hasRootAccess(s))
            .sort((a, b) => ns.getServerMaxMoney(b) - ns.getServerMaxMoney(a)).slice(0, 10);

        const bLine = (l="┌", r="┐") => ns.print(l + "─".repeat(WIDTH - 2) + r);
        const bRow = (c1, c2, c3, c4, c5) => {
            let line = `│ ${String(c1).padEnd(12)} | ${String(c2).padEnd(26)} | ${String(c3).padEnd(9)} | ${String(c4).padEnd(7)} | ${String(c5).padEnd(12)}`;
            let gap = WIDTH - line.length - 1;
            ns.print(line + " ".repeat(Math.max(0, gap)) + "│");
        };

        bLine();
        ns.print(`│ HYDRA CORE v66.0 TACTICAL ENGINE [${spinner[tick % 4]}]`.padEnd(WIDTH - 1) + "│");
        bLine("├", "┤");

        let inc = ns.formatNumber(ns.getTotalScriptIncome()[0]);
        let xp = ns.formatNumber(ns.getTotalScriptExpGain());
        ns.print(`│ STRAT: ${(ns.getHackingLevel() > 500 ? "SAT" : "EXP").padEnd(4)} | INC: $${inc}/s | XP: ${xp}/s | LVL: ${ns.getHackingLevel()}`.padEnd(WIDTH-1) + "│");
        bLine("├", "┤");

        bRow("TARGET", "CASH (Avail  /  Max)", "RAM REQ", "DELTA", "TIME/STATUS");
        bLine("├", "┤");
        for (let t of targets) {
            let cur = ns.getServerMoneyAvailable(t), max = ns.getServerMaxMoney(t);
            let cashStr = `${ns.formatNumber(cur).padStart(7)}  /  ${ns.formatNumber(max).padEnd(7)}`;
            
            let isWeak = ns.getServerSecurityLevel(t) > ns.getServerMinSecurityLevel(t) + 5;
            let time = isWeak ? ns.getWeakenTime(t) : (cur < max * 0.9 ? ns.getGrowTime(t) : ns.getHackTime(t));
            let status = isWeak ? "WEAK" : (cur < max * 0.9 ? "GROW" : "HACK");

            bRow(t.substring(0, 12), cashStr, ns.formatRam(ns.getServerMaxRam(t)), ((cur/max)*100).toFixed(1) + "%", `${status} (${(time / 1000).toFixed(0)}s)`);
        }
        bLine("└", "┘");

        // HEIGHT CALIBRATION: Added +10 for buffer room
        ns.ui.resizeTail(950, 220 + (targets.length * 24));
        tick++; await ns.sleep(1000);
    }
}