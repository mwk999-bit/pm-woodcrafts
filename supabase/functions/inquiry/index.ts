// 수파베이스에 배포된 inquiry 함수의 원본입니다(verify_jwt 꺼짐, 공개 문의 양식용).
// inquiries 표는 RLS로 쓰기만 허용되고, 이 함수는 수파베이스가 주는 공개용(anon) 열쇠만 씁니다.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'POST만 받아요' }, 405);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* 빈 요청 */ }
  if (b.website) return json({ ok: true });
  const row = { name: clip(b.name, 50), contact: clip(b.contact, 100), item: clip(b.item, 50), message: clip(b.message, 2000) };
  if (!row.name || row.contact.length < 3) return json({ ok: false, error: '이름과 연락처를 적어 주세요' }, 400);
  const url = Deno.env.get('SUPABASE_URL')!, key = Deno.env.get('SUPABASE_ANON_KEY')!;
  const r = await fetch(`${url}/rest/v1/inquiries`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  if (!r.ok) return json({ ok: false, error: '저장하지 못했어요' }, 502);
  return json({ ok: true });
});
