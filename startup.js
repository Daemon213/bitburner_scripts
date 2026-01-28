/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL"); ns.ui.openTail();
    const WIDTH = 48; const spinner = ["|", "/", "-", "\\"]; let tick = 0;

    const modules = [
        { name: "hydra.js",      x: 10,   y: 10  },
        { name: "manager.js",    x: 635,  y: 10  },
        { name: "darkweb.js",    x: 635,  y: 400, completionCheck: "Formulas.exe" },
        { name: "pserv.js",      x: 635,  y: 750 },
        { name: "scanner.js",    x: 1145, y: 10  },
        { name: "contractor.js", x: 1145, y: 570 } 
    ];

    while (true) {
        ns.clearLog(); //
        const bLine = (l="┌", r="┐") => ns.print(l + "─".repeat(WIDTH - 2) + r);
        const pRow = (c1, c2, c3) => {
            let line = `│ ${String(c1).padEnd(13)} | ${String(c2).padEnd(8)} | ${String(c3)}`;
            ns.print(line + " ".repeat(Math.max(0, WIDTH - line.length - 1)) + "│");
        };

        bLine(); ns.print(`│ HYDRA BOTNET MONITOR [${spinner[tick % 4]}]`.padEnd(WIDTH-1) + "│");
        bLine("├", "┤"); pRow("MODULE", "STATUS", "DIAGNOSTICS"); bLine("├", "┤");

        for (let mod of modules) {
            let status = "OFFLINE", diag = "Idle";
            let isRunning = ns.scriptRunning(mod.name, "home");

            // CHECK COMPLETION: If darkweb finished Formulas.exe, mark as FINISHED
            if (mod.completionCheck && ns.fileExists(mod.completionCheck, "home")) {
                status = "FINISHED"; diag = "Upgraded";
            } else if (isRunning) {
                status = "ONLINE"; diag = "Active";
            } else if (!ns.fileExists(mod.name)) {
                status = "MISSING"; diag = "Not Found";
            } else {
                let cost = ns.getScriptRam(mod.name);
                let free = ns.getServerMaxRam("home") - ns.getServerUsedRam("home");
                if (cost > free) {
                    status = "WAITING"; diag = `${ns.formatRam(cost)} RAM`;
                } else {
                    let pid = ns.run(mod.name);
                    if (pid !== 0) {
                        status = "BOOTING"; diag = `PID: ${pid}`;
                        await ns.sleep(150); ns.ui.moveTail(mod.x, mod.y, pid);
                    } else { status = "CRASHED"; diag = "Error"; }
                }
            }
            pRow(mod.name, status, diag);
        }

        bLine("├", "┤"); ns.print(`│ Last Update: ${new Date().toLocaleTimeString().padEnd(WIDTH - 16)}│`);
        bLine("└", "┘"); ns.ui.resizeTail(472, 215 + (modules.length * 26));
        tick++; await ns.sleep(2000); 
    }
}