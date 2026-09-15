import { env } from "cloudflare:workers";
export const runtime="edge";

export async function GET(){
  try{
    const db=(env as any).DB;

    await db.prepare(`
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

    const p=await db.prepare(`
      SELECT platform,COUNT(*) users,
      SUM(installed_app) installed,
      SUM(sessions) sessions
      FROM app_device_analytics
      GROUP BY platform
    `).all();

    const t=await db.prepare(`
      SELECT COUNT(*) totalUsers,
      COALESCE(SUM(installed_app),0) installedUsers,
      COALESCE(SUM(sessions),0) totalSessions
      FROM app_device_analytics
    `).first();

    return Response.json({ok:true,totals:t,platforms:p.results});
  }catch(e){
    console.error(e);
    return Response.json({ok:false},{status:500});
  }
}