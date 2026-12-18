import dotenv from 'dotenv';import pg from 'pg';import {fileURLToPath} from 'node:url';import {scryptSync,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
dotenv.config({path:fileURLToPath(new URL('.env',import.meta.url))});
export const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
export const hashToken=t=>createHash('sha256').update(t).digest('hex');
export function hashPassword(p){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')}
export function checkPassword(p,h){const [s,k]=h.split(':');return timingSafeEqual(Buffer.from(k,'hex'),scryptSync(p,s,64))}
export async function tx(fn){const c=await db.connect();try{await c.query('BEGIN');const v=await fn(c);await c.query('COMMIT');return v}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
