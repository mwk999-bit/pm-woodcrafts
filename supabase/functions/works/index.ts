// 수파베이스에 배포된 works 함수의 원본입니다(verify_jwt 꺼짐, 공개 실적용).
// 작업대 erp_works 표에서 공개 칸(이름 · 종류 · 나무 · 끝난 날 · 어려웠던 점)만 읽어 돌려줍니다.
// 걸린 시간과 사진은 표의 열 권한으로 막혀 있어 읽을 수도 없습니다. 열쇠는 수파베이스가 주는 공개용(anon)만 씁니다.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'content-type' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'GET') return json({ ok: false, error: 'GET만 받아요' }, 405);
  const url = Deno.env.get('SUPABASE_URL')!, key = Deno.env.get('SUPABASE_ANON_KEY')!;
  const r = await fetch(`${url}/rest/v1/erp_works?select=name,kind,wood,finished_on,difficulty&order=finished_on.desc.nullslast,id.desc&limit=200`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!r.ok) return json({ ok: false, error: '실적을 읽지 못했어요' }, 502);
  return json({ ok: true, works: await r.json() });
});
