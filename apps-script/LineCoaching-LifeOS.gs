/**
 * LineCoaching-LifeOS.gs — ให้ Life OS อ่าน "สนามเป้าหมาย" จากเว็บโค้ช LINE Coaching ได้
 * (อ่านอย่างเดียว ต้องมี a + k ของนักกีฬาคนนั้น เหมือนลิงก์แดชบอร์ด)
 *
 * ติดตั้ง:
 *   1) วางไฟล์นี้เป็นไฟล์ใหม่ในโปรเจ็ค Apps Script "LINE Coaching"
 *   2) ในฟังก์ชัน doGet(e) (ไฟล์ รหัส.gs) ใส่เป็นบรรทัดแรก:
 *        const lifeOs = coachLifeOsJson_(e); if (lifeOs) return lifeOs;
 *   3) Deploy → Manage deployments → ✎ → Version: New version → Deploy  (ลิงก์เดิมใช้ต่อได้)
 *   4) ใน Life OS หน้า กิจกรรม → เป้าหมายการแข่ง วางลิงก์ "📊 เปิดแดชบอร์ด LINE Coaching" ของโปรไฟล์เรา แล้วกดบันทึก
 *
 * คืนค่า: { ok, name, weeklyGoalKm, races:[{date, name, dist, elev, prio, skip, src}] }
 * races = สนามที่ sync มาจาก RunCoach + ที่ตั้งในแดชบอร์ด + RACE ใน intervals.icu (ชุดเดียวกับที่เว็บโค้ชใช้คำนวณเฟส)
 * ไม่ส่ง API key / token / ข้อมูลนักกีฬาคนอื่นออกไป
 */
function coachLifeOsJson_(e) {
  const p = (e && e.parameter) || {};
  if (p.format !== 'json') return null;
  let out;
  try {
    const ath = authAth_(p.a, p.k);
    const ctx = ctx_(ath, loadData_(ath, false));
    out = {
      ok: true, v: 1, name: ath.name || '',
      weeklyGoalKm: Number(ath.weeklyGoalKm) > 0 ? Number(ath.weeklyGoalKm) : null,
      races: (ctx.races || []).map(function (r) {
        return { date: r.date, name: r.name, dist: r.dist || null, elev: r.elev || 0, prio: r.prio || 'A', skip: !!r.skip, src: r.src || '' };
      })
    };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
