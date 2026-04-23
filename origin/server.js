const express=require("express");const app=express();app.use(express.json());let version=1;
app.get("/static/image.jpg",(q,s)=>{s.set("Cache-Control","public, max-age=120, stale-while-revalidate=30");s.send(`IMAGE_CONTENT_V${version}`);});
app.get("/dynamic/data",(q,s)=>{s.set("Cache-Control","public, max-age=10, stale-while-revalidate=20");s.json({version,ts:Date.now(),msg:"dynamic content"});});
app.post("/update",(q,s)=>{version++;s.json({message:"content updated",version});});
app.get("/health",(_,s)=>s.send("ok"));app.listen(8080,()=>console.log("Origin running on 8080"));
