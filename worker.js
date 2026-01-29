/**
 * @file worker.js
 * @version 1.0
 * @description UNIVERSAL WORKER SCRIPT (Replaces simple_hack, simple_grow, simple_weaken)
 * 
 * CHANGE LOG:
 * v1.0 (2026-01-28):
 *   - Initial release
 *   - Consolidated H/G/W operations into single script
 *   - Added delay support for HWGW batch coordination
 *   - Same RAM cost as original simple scripts (1.75GB)
 * 
 * USAGE:
 *   ns.exec("worker.js", server, threads, operation, target, [delay])
 *   
 *   operation: 'h' (hack), 'g' (grow), 'w' (weaken)
 *   target: hostname to operate on
 *   delay: optional delay in milliseconds before executing
 * 
 * EXAMPLES:
 *   ns.exec("worker.js", "pserv-0", 10, 'h', "n00dles");           // Hack immediately
 *   ns.exec("worker.js", "pserv-0", 10, 'g', "n00dles", 5000);     // Grow after 5s delay
 *   ns.exec("worker.js", "pserv-0", 10, 'w', "n00dles", 0);        // Weaken immediately
 * 
 * DEV NOTES:
 * - Delays are critical for HWGW batching - do not remove
 * - All three operations cost the same RAM, so no optimization possible
 * - This replaces three separate files, simplifying deployment
 * 
 * @author Hydra Architecture
 * @date 2026-01-28
 */

/** @param {NS} ns **/
export async function main(ns) {
  const [operation, target, delay = 0] = ns.args;
  
  // Apply delay if specified (for batch coordination)
  if (delay > 0) {
    await ns.sleep(delay);
  }
  
  // Execute operation
  switch(operation) {
    case 'h':
      await ns.hack(target);
      break;
      
    case 'g':
      await ns.grow(target);
      break;
      
    case 'w':
      await ns.weaken(target);
      break;
      
    default:
      ns.tprint(`ERROR: Unknown operation '${operation}'. Use 'h', 'g', or 'w'.`);
      ns.tprint(`Usage: run worker.js [h|g|w] <target> [delay]`);
  }
}