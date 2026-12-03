const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const cmd=a=>fetch(U,{method:"POST",headers:{Authorization:"Bearer "+T},body:JSON.stringify(a)}).then(r=>r.json());
module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).end();
  let b=req.body;if(typeof b==="string"){try{b=JSON.parse(b)}catch(e){b={}}}
  b=b||{};
  const e={t:Date.now(),type:String(b.type||"").slice(0,20),d:String(b.d||"").slice(0,500)};
  await cmd(["LPUSH","log",JSON.stringify(e)]);
  await cmd(["LTRIM","log",0,499]);
  res.status(200).json({ok:true});
};
