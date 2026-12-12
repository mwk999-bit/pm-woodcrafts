// 홈페이지 문의를 수파베이스 inquiries 표에 저장합니다.
// 주소와 공개용 열쇠는 Vercel 환경변수(SUPABASE_URL, SUPABASE_ANON_KEY)에서 읽습니다.
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST만 받아요' });
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: '저장소 설정이 아직 없어요' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // 자동 스팸 거르기
  const row = { name: clip(b.name, 50), contact: clip(b.contact, 100), item: clip(b.item, 50), message: clip(b.message, 2000) };
  if (!row.name || row.contact.length < 3) return res.status(400).json({ ok: false, error: '이름과 연락처를 적어 주세요' });

  const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/inquiries`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: '저장하지 못했어요' });
  res.status(200).json({ ok: true });
};
