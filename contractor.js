/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL"); ns.ui.openTail();
    
    // --- UI CONFIGURATION ---
    const WINDOW_WIDTH = 485;  // Editable window width
    const WINDOW_HEIGHT = 274; // Editable window height
    ns.ui.resizeTail(WINDOW_WIDTH, WINDOW_HEIGHT); 

    const spinner = ["|", "/", "-", "\\"];
    let tick = 0, lifetimeSolved = 0, lifetimeSkipped = 0, lastActivity = "System: Initializing Recon...";

    while (true) {
        let found = 0, servers = ["home"], currentSkipped = 0;
        for (let i = 0; i < servers.length; i++) {
            for (let s of ns.scan(servers[i])) if (!servers.includes(s)) servers.push(s);
        }

        for (let server of servers) {
            let files = ns.ls(server, ".cct");
            found += files.length;
            for (let file of files) {
                let type = ns.codingcontract.getContractType(file, server);
                let data = ns.codingcontract.getData(file, server);
                
                // --- INTELLIGENT SYSTEM CHECK ---
                let check = checkSkillRequirement(ns, type);
                if (!check.ready) {
                    currentSkipped++;
                    lastActivity = `SKIPPED: ${type.substring(0,15)}... (${check.reason})`;
                    continue;
                }

                let solution = solveContract(type, data); 
                if (solution !== null) {
                    let reward = ns.codingcontract.attempt(solution, file, server);
                    if (reward) { 
                        lifetimeSolved++; 
                        lastActivity = `SOLVED: ${type}`; 
                        ns.toast(`Solved: ${type}`, "success", 4000);
                    } else { 
                        lastActivity = `CRITICAL FAILURE: ${type}`; 
                    }
                } else {
                    currentSkipped++;
                    lastActivity = `UNKNOWN: ${type}`;
                }
            }
        }
        if (currentSkipped > lifetimeSkipped) lifetimeSkipped = currentSkipped;

        // --- RENDER ENGINE ---
        ns.clearLog(); // Absolute top gap flush
        const bLine = (l="┌", r="┐") => ns.print(l + "─".repeat(48) + r);
        const pLine = (left, right) => {
            let lStr = String(left), rStr = String(right);
            ns.print(`│ ${lStr}${" ".repeat(46 - lStr.length - rStr.length)}${rStr} │`);
        };

        bLine();
        pLine(`HYDRA CONTRACT HUNTER v3.7 [${spinner[tick % 4]}]`, "");
        bLine("├", "┤");
        pLine("Contracts Found:", found);
        pLine("Total Solved:", lifetimeSolved);
        pLine("Skipped (Needs Work):", lifetimeSkipped);
        bLine("├", "┤");
        pLine("LAST ACTIVITY:", "");
        pLine("", lastActivity); // Maximized horizontal space
        bLine("└", "┘");
        
        tick++; await ns.sleep(1000); 
    }
}

/** --- SKILL & TOOL VALIDATION --- **/
function checkSkillRequirement(ns, type) {
    let myLvl = ns.getHackingLevel();
    const reqs = {
        "Find All Valid Math Expressions": 500,
        "Sanitize Parentheses in Expression": 450,
        "Shortest Path in a Grid": 400,
        "HammingCodes: Encoded Binary to Integer": 350,
        "Generate IP Addresses": 300
    };

    if (reqs[type] && myLvl < reqs[type]) {
        return { ready: false, reason: `Need ${reqs[type]} Skill` };
    }
    return { ready: true };
}

// Switchboard and full Solver functions

function solveContract(type, data) {
    switch (type) {
        case "Find Largest Prime Factor": return solvePrimeFactor(data);
        case "Subarray with Maximum Sum": return solveMaxSubArray(data);
        case "Total Ways to Sum": return solveWaysToSum(data);
        case "Spiralize Matrix": return solveSpiral(data);
        case "Proper 2-Coloring of a Graph": return solveColorGraph(data);
        case "Array Jumping Game": return solveJumpGame(data);
        case "Array Jumping Game II": return solveJumpGameII(data);
        case "Merge Overlapping Intervals": return solveMergeIntervals(data);
        case "Minimum Path Sum in a Triangle": return solveTrianglePath(data);
        case "Unique Paths in a Grid I": return solveUniquePathsI(data);
        case "Unique Paths in a Grid II": return solveUniquePathsII(data);
        case "Shortest Path in a Grid": return solveShortestPath(data);
        case "Sanitize Parentheses in Expression": return solveSanitizeParens(data);
        case "Find All Valid Math Expressions": return solveMathExpr(data);
        case "HammingCodes: Integer to Encoded Binary": return solveHammingEncode(data);
        case "HammingCodes: Encoded Binary to Integer": return solveHammingDecode(data);
        case "Compression I: RLE Compression": return solveRLE(data);
        case "Compression II: LZ Decompression": return solveLZDecode(data);
        case "Compression III: LZ Compression": return solveLZEncode(data);
        case "Algorithmic Stock Trader I": return solveStock(data, 1);
        case "Algorithmic Stock Trader II": return solveStock(data, "unlimited");
        case "Algorithmic Stock Trader III": return solveStock(data, 2);
        case "Algorithmic Stock Trader IV": return solveStock(data[0], data[1]);
        case "Generate IP Addresses": return solveGenerateIPs(data);
        default: return null;
    }
}

// --- FULL SOLVER LIBRARY ---
function solvePrimeFactor(n) { let f=2; while(f*f<=n){ if(n%f===0) n/=f; else f++; } return n; }
function solveMaxSubArray(a) { let m=a[0],c=a[0]; for(let i=1;i<a.length;i++){ c=Math.max(a[i],c+a[i]); m=Math.max(m,c); } return m; }
function solveWaysToSum(n) { let w=new Array(n+1).fill(0); w[0]=1; for(let i=1;i<n;i++) for(let j=i;j<=n;j++) w[j]+=w[j-i]; return w[n]; }
function solveJumpGame(a) { let m=0; for(let i=0;i<a.length;i++){ if(i>m) return 0; m=Math.max(m,i+a[i]); } return 1; }
function solveJumpGameII(a) { let n=0,e=0,f=0; for(let i=0;i<a.length-1;i++){ f=Math.max(f,i+a[i]); if(i==e){ n++; e=f; } } return e>=a.length-1?n:0; }
function solveMergeIntervals(i) { if(!i.length)return[]; i.sort((a,b)=>a[0]-b[0]); let m=[i[0]]; for(let x=1;x<i.length;x++){ let p=m[m.length-1],c=i[x]; if(c[0]<=p[1])p[1]=Math.max(p[1],c[1]); else m.push(c); } return m; }
function solveTrianglePath(d) { let dp=[...d[d.length-1]]; for(let i=d.length-2;i>=0;i--) for(let j=0;j<=i;j++) dp[j]=Math.min(dp[j],dp[j+1])+d[i][j]; return dp[0]; }
function solveUniquePathsI(d) { let [R,C]=d,N=R+C-2,K=R-1,r=1; for(let i=1;i<=K;i++) r=r*(N-i+1)/i; return Math.round(r); }
function solveUniquePathsII(g) { let R=g.length,C=g[0].length,dp=Array(C).fill(0); dp[0]=1; for(let i=0;i<R;i++) for(let j=0;j<C;j++){ if(g[i][j]===1)dp[j]=0; else if(j>0)dp[j]+=dp[j-1]; } return dp[C-1]; }
function solveSpiral(m) { let res=[]; if(m.length===0)return res; let r1=0,r2=m.length-1,c1=0,c2=m[0].length-1; while(r1<=r2&&c1<=c2){ for(let c=c1;c<=c2;c++)res.push(m[r1][c]); for(let r=r1+1;r<=r2;r++)res.push(m[r][c2]); if(r1<r2&&c1<c2){ for(let c=c2-1;c>c1;c--)res.push(m[r2][c]); for(let r=r2;r>r1;r--)res.push(m[r][c1]); } r1++; r2--; c1++; c2--; } return res; }
function solveColorGraph(d) { const [N,E]=d; const g=Array.from({length:N},()=>[]); for(const [u,v] of E){ g[u].push(v); g[v].push(u); } const res=Array(N).fill(-1); for(let i=0;i<N;i++){ if(res[i]!==-1)continue; res[i]=0; const q=[i]; while(q.length){ const u=q.shift(); for(const v of g[u]){ if(res[v]===-1){ res[v]=1-res[u]; q.push(v); } else if(res[v]===res[u])return []; } } } return res; }
function solveShortestPath(d) { let R=d.length,C=d[0].length,q=[[0,0,""]],v=new Set(["0,0"]); while(q.length){ let[r,c,p]=q.shift(); if(r===R-1&&c===C-1)return p; [[r+1,c,'D'],[r-1,c,'U'],[r,c+1,'R'],[r,c-1,'L']].forEach(([nr,nc,x])=>{ if(nr>=0&&nr<R&&nc>=0&&nc<C&&d[nr][nc]===0&&!v.has(`${nr},${nc}`)){ v.add(`${nr},${nc}`); q.push([nr,nc,p+x]); }}); } return ""; }
function solveStock(p,k) { if(k==="unlimited"||2*k>=p.length){ let r=0; for(let i=1;i<p.length;i++) r+=Math.max(0,p[i]-p[i-1]); return r; } let dp=Array(k+1).fill(0).map(()=>Array(p.length).fill(0)); for(let i=1;i<=k;i++){ let m=-p[0]; for(let j=1;j<p.length;j++){ dp[i][j]=Math.max(dp[i][j-1],p[j]+m); m=Math.max(m,dp[i-1][j]-p[j]); } } return dp[k][p.length-1]; }
function solveRLE(d) { let r="",c=d[0],n=1; for(let i=1;i<d.length;i++){ if(d[i]===c&&n<9)n++; else { r+=n+c; c=d[i]; n=1; } } return r+n+c; }
function solveLZDecode(d) { let r=""; for(let i=0;i<d.length;){ let l=parseInt(d[i++]); r+=d.substring(i,i+l); i+=l; if(i>=d.length)break; let o=parseInt(d[i++]),m=parseInt(d[i++]); for(let j=0;j<m;j++)r+=r[r.length-o]; } return r; }
function solveLZEncode(d) { let dp=Array(d.length+1).fill(""); for(let i=1;i<=d.length;i++){ let l=Math.min(i,9); dp[i]=dp[i-l]+l+d.substring(i-l,i); for(let o=1;o<=Math.min(i,9);o++) for(let m=2;m<=9;m++){ if(i-m<0)break; if(d.substring(i-m-o,i-o)===d.substring(i-m,i)){ let s=dp[i-m]+0+o+m; if(dp[i]===""||s.length<dp[i].length)dp[i]=s; } } } return dp[d.length]; }
function solveSanitizeParens(s) { let res=[],remL=0,remR=0; for(let c of s){ if(c==='(')remL++; else if(c===')'){ if(remL>0)remL--; else remR++; } } function dfs(idx,l,r,score,path){ if(idx===s.length){ if(l===0&&r===0&&score===0)res.push(path); return; } if(s[idx]==='('){ if(l>0)dfs(idx+1,l-1,r,score,path); dfs(idx+1,l,r,score+1,path+'('); } else if(s[idx]===')'){ if(r>0)dfs(idx+1,l,r-1,score,path); if(score>0)dfs(idx+1,l,r,score-1,path+')'); } else dfs(idx+1,l,r,score,path+s[idx]); } dfs(0,remL,remR,0,""); return [...new Set(res)]; }
function solveMathExpr(d) { let [s,t]=d,res=[]; function dfs(idx,path,val,last){ if(idx===s.length){ if(val===t)res.push(path); return; } for(let i=idx;i<s.length;i++){ if(i!==idx&&s[idx]==='0')break; let cur=parseInt(s.substring(idx,i+1)); if(idx===0)dfs(i+1,""+cur,cur,cur); else { dfs(i+1,path+"+"+cur,val+cur,cur); dfs(i+1,path+"-"+cur,val-cur,-cur); dfs(i+1,path+"*"+cur,val-last+last*cur,last*cur); } } } dfs(0,"",0,0); return res; }
function solveHammingEncode(n) { let b=n.toString(2).split("").map(Number),m=b.length,r=0; while((1<<r)<m+r+1)r++; let out=Array(m+r+1).fill(0),j=0; for(let i=1;i<out.length;i++) if((i&(i-1))!==0) out[i]=b[j++]; for(let i=0;i<r;i++){ let p=1<<i,par=0; for(let k=p;k<out.length;k++) if((k&p)!==0) par^=out[k]; out[p]=par; } let t=0; for(let x of out) t^=x; out[0]=t; return out.join(""); }
function solveHammingDecode(d) { let b=d.split("").map(Number),n=b.length,e=0; for(let i=0;i<n;i++) if(b[i]) e^=i; if(e!==0) b[e]^=1; let out=[]; for(let i=1;i<n;i++) if((i&(i-1))!==0) out.push(b[i]); return parseInt(out.join(""),2); }
function solveGenerateIPs(s) { let r=[]; function b(s,p){ if(p.length===4){ if(!s.length)r.push(p.join(".")); return; } for(let i=1;i<=3;i++){ if(s.length<i)continue; let v=s.substring(0,i); if(i>1&&v[0]==='0')continue; if(Number(v)>255)continue; b(s.substring(i),[...p,v]); } } b(s,[]); return r; }
