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
const git=gitSites(async()=>null,async()=>false)
console.log("result",await git.open(sites))
for(const overrides of [{},{GIT_DIR:undefined,GIT_WORK_TREE:undefined,GIT_INDEX_FILE:undefined},{GIT_ALLOW_PROTOCOL:"https:ssh",GIT_ASKPASS:""}]){
 const r=Bun.spawnSync([Bun.which('git')!,'-C',sites,'rev-parse','--show-toplevel'],{env:{...process.env,...overrides}})
 console.log(Object.keys(overrides),r.exitCode,r.stdout.toString().trim(),r.stderr.toString().trim())
}
