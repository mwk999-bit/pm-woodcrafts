// 작업대에 적은 「만든 가구」를 홈페이지 실적으로 넘깁니다.
// 수파베이스 주소는 Vercel 환경변수 SUPABASE_URL에서 읽고, 열쇠는 여기에 두지 않습니다.
// 실제 읽기는 수파베이스 함수 works(supabase/functions/works)가 공개 칸만 합니다.
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'GET만 받아요' });
  const url = process.env.SUPABASE_URL;
  if (!url) return res.status(500).json({ ok: false, error: '저장소 설정이 아직 없어요' });
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/functions/v1/works`);
    const d = await r.json().catch(() => ({ ok: false, error: '응답을 읽지 못했어요' }));
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(r.status).json(d);
  } catch {
    res.status(502).json({ ok: false, error: '저장소에 닿지 못했어요' });
  }
};
