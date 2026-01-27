\# Hydra Architecture | Bitburner Script Suite



A high-performance, automated dashboard-driven script suite for Bitburner. Optimized for BitNode-1, this suite focuses on aggressive hacking automation, intelligent resource management, and a clean, responsive UI.



\## 🛠 Features



\- \*\*Central Command (`hydra.js`)\*\*: Automated distributed hacking manager with dynamic target selection and XP/Income tracking.

\- \*\*Auto-Breach Logic\*\*: Automatically opens ports and Nukes servers as you acquire new programs.

\- \*\*Intelligent Resource Manager (`manager.js`)\*\*: Automated Hacknet upgrades with safety-floor capital protection.

\- \*\*Darkweb Advisor (`darkweb.js`)\*\*: Real-time program purchase tracking with Terminal Command Injection for automated buying.

\- \*\*Fleet Manager (`pserv.js`)\*\*: Dynamic private server purchasing and upgrading logic.

\- \*\*Target Recon (`scanner.js`)\*\*: Real-time network-wide target analysis including profit and security metrics.

\- \*\*Contract Hunter (`contractor.js`)\*\*: Automated detection and solving of Coding Contracts.



---



\## 🖥 Dashboard Layout



The suite uses a "Golden Ratio" layout (615px/500px columns) to create a perfect 3-column command center on a 1080p display.



| Column 1: Command | Column 2: Management | Column 3: Recon \& Ops |

| :--- | :--- | :--- |

| `hydra.js` | `manager.js` | `scanner.js` |

| | `darkweb.js` | `contractor.js` |

| | `pserv.js` | |



---



\## 🚀 Installation \& Startup



1\. \*\*Upload Scripts\*\*: Download all `.js` files to your `home` server.

2\. \*\*Execute Bootstrapper\*\*: Run the startup script to initialize the dashboard.



```bash

run startup.js

```



\### Module Diagnostics



The `startup.js` script includes a pre-flight diagnostic check. It will report the cause of any failure (Missing File, Low RAM, or Syntax Error) directly in the terminal during the boot sequence.



---



\## ⚙️ Technical Details



\### Automated Buying (DOM Injection)



The `darkweb.js` script utilizes DOM injection to bypass the lack of Singularity access in early BitNodes. It directly interacts with the game terminal to execute buy commands when your surplus funds exceed the safety threshold.



\### Safety Threshold Math



Resources are managed using a strict capital protection formula to ensure you never go broke while upgrading:



$$Threshold = (HomeRAM \\times 150,000) + (HomeCores \\times 5,000,000)$$



\### Scaling



Windows are built with a Manual Layout Engine and Auto-Resize functionality. Windows will grow or shrink vertically based on the number of active targets or servers, ensuring a snug fit without text clipping.



---



\## 📝 Configuration



To adjust the aggressiveness of your server upgrades, modify the budget multiplier in `pserv.js`:



```javascript

// Default: Spends 10% of surplus cash

let budget = (surplus > 0) ? surplus \* 0.10 : 0;

```



---



\*\*Authored by Hydra Architecture | Updated: 2026-01-27\*\*

