/** Compare the system Git client with the one reached by the installed app on Windows. */
import * as fs from "node:fs"
import * as path from "node:path"
import {tmpdir} from "node:os"
import {repositoryRoot,gitSites} from "../packages/app/src/bun/git"
console.log("Bun",Bun.version,"Git",Bun.which("git",{PATH:process.env.PATH}))
const root=fs.mkdtempSync(path.join(tmpdir(),"webette-check-"))
const sites=path.join(root,"sites")
for (const name of ["atelier", "journal"]) {
  await Bun.write(path.join(sites, name, "webette.config.ts"), 'throw new Error("Not a build")')
}
const run=(options:string[])=>{
  const result=Bun.spawnSync(["git",...options],{cwd:sites,stdin:"ignore",stderr:"pipe"})
  console.log(options[0],result.exitCode,result.stdout.toString().trim(),result.stderr.toString().trim())
}
run(["init","-q","--template=","-b","dev"])
run(["add","."])
run(["-c","user.name=webette","-c","user.email=check@example.org","-c","commit.gpgSign=false","-c","core.hooksPath=/dev/null","commit","-qm","Two sites"])
run(["rev-parse","--show-toplevel"])
run(["ls-files","-z","--",":(glob)**/webette.config.ts"])
console.log("folder",sites,"real",fs.realpathSync(sites),"found",repositoryRoot(sites))
const git=gitSites(async()=>root,async()=>false)
const local=await git.open(sites)
if(!local.ok || local.data.sites.length !== 2) throw Error(JSON.stringify(local))
console.log("Local site count", local.data.sites.length)
const copy=await git.clone({url:"https://github.com/ArtwoXYZ/webette.git",branch:"t3/webette-nightly",name:"Dossier été"})
if(!copy.ok || copy.data.sites.length!==12) throw Error(JSON.stringify(copy))
console.log("Remote",copy.data.branch,copy.data.revision,copy.data.sites.length)
const check=await git.review(path.join(copy.data.root,"websites","documentation"))
if(check.ok || check.reason!=="current")throw Error(JSON.stringify(check))
console.log("Remote branch is current")
const file=path.join(copy.data.root,"websites","webette.org","notes.txt")
await Bun.write(file,"Essai")
const dirty=await git.review(copy.data.root)
if(dirty.ok || dirty.reason!=="dirty" || !dirty.files?.includes("websites/webette.org/notes.txt"))throw Error(JSON.stringify(dirty))
console.log("Untracked edits protected")
