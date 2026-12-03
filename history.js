const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const cmd=a=>fetch(U,{method:"POST",headers:{Authorization:"Bearer "+T},body:JSON.stringify(a)}).then(r=>r.json());
module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).end();
  let b=req.body;if(typeof b==="string"){try{b=JSON.parse(b)}catch(e){b={}}}
  b=b||{};
  const n=(await cmd(["INCR","fails"])).result;
  if(n===1)await cmd(["EXPIRE","fails",600]);
  if(n>10)return res.status(429).json({error:"too many"});
  if(!process.env.ADMIN_CODE||String(b.code)!==process.env.ADMIN_CODE)return res.status(401).json({error:"bad"});
  await cmd(["DEL","fails"]);
  const r=await cmd(["LRANGE","log",0,199]);
  res.status(200).json({log:(r.result||[]).map(x=>JSON.parse(x))});
};
