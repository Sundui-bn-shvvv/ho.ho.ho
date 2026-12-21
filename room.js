const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const cmd=a=>fetch(U,{method:"POST",headers:{Authorization:"Bearer "+T},body:JSON.stringify(a)}).then(r=>r.json());
module.exports=async(req,res)=>{
  let b=req.body;if(typeof b==="string"){try{b=JSON.parse(b)}catch(e){b={}}}b=b||{};
  const code=String((req.method==="GET"?req.query.code:b.code)||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);
  if(!code)return res.status(400).json({error:"code"});
  const key="room:"+code;
  const r=await cmd(["GET",key]);let s={};try{s=r.result?JSON.parse(r.result):{}}catch(e){}
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST")return res.status(200).json({s});
  let slot;
  if(b.join){
    if(b.slot===0||b.slot===1){slot=b.slot;if((s.n||0)<=slot)s.n=slot+1}
    else if((s.n||0)<2){slot=s.n||0;s.n=slot+1}
    else return res.status(409).json({error:"full"});
  }
  if(b.patch&&typeof b.patch==="object")Object.assign(s,b.patch);
  const j=JSON.stringify(s);if(j.length>20000)return res.status(413).end();
  await cmd(["SET",key,j,"EX",21600]);
  res.status(200).json({s,slot});
};
