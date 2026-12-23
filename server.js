"use strict";
const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const ROOT=__dirname;
const PUBLIC=new Map([["/","index.html"],["/index.html","index.html"],["/styles.css","styles.css"],["/app.js","app.js"],["/config.js","config.js"],["/assets/favicon.svg","assets/favicon.svg"]]);
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png"};
function headers(){return {
"Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin",
"Permissions-Policy":"camera=(), microphone=(), geolocation=()","Cross-Origin-Opener-Policy":"same-origin"
}}
function createServer(env=process.env){
 const trust=env.TRUST_PROXY_HEADERS==="true",fallback=(env.PORTAL_DEFAULT_USER||"Utilisateur").slice(0,40);
 return http.createServer((req,res)=>{
  Object.entries(headers()).forEach(([k,v])=>res.setHeader(k,v));res.setHeader("Cache-Control","no-store");
  let url;try{url=new URL(req.url,"http://localhost")}catch{res.writeHead(400).end("Bad request");return}
  if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405,{Allow:"GET, HEAD"}).end("Method not allowed");return}
  if(url.pathname==="/api/health"){res.writeHead(200,{"Content-Type":"application/json"});res.end(JSON.stringify({status:"ok",service:"orbit-nas-portal"}));return}
  if(url.pathname==="/api/session"){
   const role=trust&&req.headers["x-portal-role"]==="admin"?"admin":"user";
   const raw=trust&&typeof req.headers["x-portal-user"]==="string"?req.headers["x-portal-user"]:fallback;
   const name=raw.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,40)||fallback;
   res.writeHead(200,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify({role,name}));return
  }
  let file=PUBLIC.get(url.pathname);
  if(!file&&url.pathname.startsWith("/assets/")){
   const asset=url.pathname.slice(8);
   if(/^[a-z0-9][a-z0-9/_-]*\.(svg|webp|png)$/i.test(asset)&&!asset.split("/").includes(".."))file=path.join("assets",asset)
  }
  if(!file){res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"}).end("Not found");return}
  const full=path.resolve(ROOT,file);if(!full.startsWith(ROOT+path.sep)){res.writeHead(404).end("Not found");return}
  fs.readFile(full,(err,data)=>{if(err){res.writeHead(404).end("Not found");return}res.writeHead(200,{"Content-Type":MIME[path.extname(full)]||"application/octet-stream"});if(req.method==="HEAD")res.end();else res.end(data)})
 })
}
if(require.main===module){
 const port=Number(process.env.PORT||8080),host=process.env.HOST||"0.0.0.0",server=createServer();
 server.listen(port,host,()=>process.stdout.write("ORBIT listening on "+host+":"+port+"\n"));
 const stop=()=>server.close(()=>process.exit(0));process.on("SIGTERM",stop);process.on("SIGINT",stop)
}
module.exports={createServer};
