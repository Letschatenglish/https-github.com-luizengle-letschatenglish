import { env } from "cloudflare:workers";
export const runtime="edge";

async function table(){
  await (env as any).DB.prepare(`
    CREATE TABLE IF NOT EXISTS app_device_analytics(
      device_id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      device_type TEXT NOT NULL,
      installed_app INTEGER DEFAULT 0,
      first_seen TEXT DEFAULT CURRENT_TIMESTAMP,
      last_seen TEXT DEFAULT CURRENT_TIMESTAMP,
      sessions INTEGER DEFAULT 1
    )
  `).run();
}

export async function POST(req:Request){
  try{
    await table();
    const b:any=await req.json();
    if(!b.deviceId) return Response.json({ok:false},{status:400});

    await (env as any).DB.prepare(`
      INSERT INTO app_device_analytics
      (device_id,platform,device_type,installed_app)
      VALUES(?,?,?,?)
      ON CONFLICT(device_id) DO UPDATE SET
        platform=excluded.platform,
        device_type=excluded.device_type,
        installed_app=MAX(app_device_analytics.installed_app,excluded.installed_app),
        last_seen=CURRENT_TIMESTAMP,
        sessions=app_device_analytics.sessions+1
    `).bind(
      String(b.deviceId).slice(0,100),
      String(b.platform||"Desktop/Other").slice(0,30),
      String(b.deviceType||"Unknown").slice(0,40),
      b.installedApp?1:0
    ).run();

    return Response.json({ok:true});
  }catch(e){
    console.error(e);
    return Response.json({ok:false},{status:500});
  }
}