// 홈페이지 문의를 수파베이스로 넘깁니다.
// 수파베이스 주소는 Vercel 환경변수 SUPABASE_URL에서 읽고, 열쇠는 여기에 두지 않습니다.
// 실제 저장은 수파베이스 함수 inquiry(supabase/functions/inquiry)가 공개용 열쇠로 합니다.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST만 받아요' });
  const url = process.env.SUPABASE_URL;
  if (!url) return res.status(500).json({ ok: false, error: '저장소 설정이 아직 없어요' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/functions/v1/inquiry`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}),
    });
    const d = await r.json().catch(() => ({ ok: false, error: '응답을 읽지 못했어요' }));
    res.status(r.status).json(d);
  } catch {
    res.status(502).json({ ok: false, error: '저장소에 닿지 못했어요' });
  }
};
