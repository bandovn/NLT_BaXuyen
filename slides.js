/* =============================================================================
 * TRÌNH BÀY — bộ slide báo cáo UBND phường Bá Xuyên
 * Nội dung theo Báo cáo tóm tắt Phương án (biểu tổng hợp 27/11/2026).
 * Các bảng số liệu tính trực tiếp từ dữ liệu thửa của WebGIS (data/*.geojson).
 * Điều khiển: ← → / PageUp PageDown / Space, Home End, F toàn màn hình, Esc thoát.
 * ========================================================================== */
const SL = { i: 0, list: [], built: false };

const slAll = () => state.features.map(f => f.properties);
const slHa = v => ha(v);
const slBar = (val, max, color) => `<span class="sl-bar"><span style="width:${max ? Math.max(0.6, val / max * 100).toFixed(1) : 0}%;background:${color}"></span></span>`;
const slGo = (label, opts) => `<button class="sl-go" data-go='${JSON.stringify(opts)}'>🗺 ${label}</button>`;
const SEC = ['', 'Quá trình thực hiện', 'Căn cứ pháp lý', 'Thông tin thửa đất', 'Quy hoạch sử dụng đất', 'Cơ sở lập phương án', 'Kết quả phương án', 'Tổ chức thực hiện'];

function slide(sec, title, body, cls = '') {
  return { sec, title, html: `
    <div class="sl-head"><div class="sl-kicker">${sec ? `${sec}. ${SEC[sec]}` : ''}</div><h2>${title}</h2></div>
    <div class="sl-body ${cls}">${body}</div>` };
}

function buildSlides() {
  const fs = slAll();
  const tot = fs.reduce((s, p) => s + p.dt, 0);
  const K1 = 'Khu vực 1', K2 = 'Khu vực 2';
  const byXa = x => fs.filter(p => p.xa_cu === x);
  const sumDt = a => a.reduce((s, p) => s + p.dt, 0);
  const paSum = (a, k) => a.reduce((s, p) => s + ((p.pa || {})[k] || 0), 0);
  const ctSum = (a, k) => a.reduce((t, p) => t + ((p.pa_ct || {})[k] || 0), 0);
  const nPa = k => fs.filter(p => (p.pa || {})[k]).length;
  const nhieu = fs.filter(p => paKeys(p).length > 1).length;
  const vp = fs.filter(p => p.vi_pham), gcnCu = fs.filter(p => p.da_gcn);
  const S = [];

  /* ---------- Bìa ---------- */
  S.push({ sec: 0, title: 'Trang bìa', cover: true, html: `
    <div class="sl-cover">
      <div class="sl-cover-top">UBND PHƯỜNG BÁ XUYÊN • TỈNH THÁI NGUYÊN</div>
      <div class="sl-cover-kicker">BÁO CÁO</div>
      <h1>Phương án sử dụng đất đối với diện tích đất<br>có nguồn gốc nông, lâm trường<br>bàn giao về địa phương quản lý</h1>
      <div class="sl-cover-stats">
        <div><strong>${fmt(fs.length, 0)}</strong><span>thửa đất</span></div>
        <div><strong>${slHa(tot)}</strong><span>ha</span></div>
        <div><strong>${slHa(sumDt(byXa(K1)))}</strong><span>ha KV1 – Cty Lâm nghiệp TN</span></div>
        <div><strong>${slHa(sumDt(byXa(K2)))}</strong><span>ha KV2 – Cty TNHH May Bắc Sơn</span></div>
      </div>
      <div class="sl-cover-foot">
        <div>Cơ quan tổ chức lập: <strong>UBND phường Bá Xuyên</strong></div>
        <div>Đơn vị tư vấn: <strong>Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội</strong></div>
        <div class="sl-cover-date">Bá Xuyên, tháng 11 năm 2026</div>
      </div>
    </div>` });

  S.push(slide(0, 'Nội dung báo cáo', `<div class="sl-agenda">${SEC.slice(1).map((s, i) =>
    `<button class="sl-agenda-item" data-jump-sec="${i + 1}"><span class="n">${i + 1}</span><span>${s}</span></button>`).join('')}</div>
    <p class="sl-note">Số liệu theo biểu tổng hợp phương án ngày 27/11/2026; tính trực tiếp từ dữ liệu ${fs.length} thửa của WebGIS.</p>`));

  /* ---------- 1. Quá trình ---------- */
  const tl = items => `<div class="sl-tl">${items.map(([d, t, s]) => `<div class="sl-tl-item${s ? ' ' + s : ''}"><div class="d">${d}</div><div class="t">${t}</div></div>`).join('')}</div>`;
  S.push(slide(1, 'Nguồn gốc đất và quá trình bàn giao về địa phương', `<div class="sl-2col"><div>
    <div class="sl-card-t">Khu vực 1 — đất Lâm trường Phúc Tân</div>${tl([
    ['10/12/1991', 'QĐ 493/UB-QĐ — UBND tỉnh Bắc Thái cấp đất cho Lâm trường Phúc Tân (giao theo khung tọa độ, không có bản đồ thửa)'],
    ['05/9/1998', 'QĐ 2298/QĐ-UB — cấp GCN; tại xã Vinh Sơn <strong>233,81 ha</strong> (bản đồ UTM khoanh vẽ)'],
    ['01/9/2014', 'Lâm trường chuyển về Công ty Lâm nghiệp Thái Nguyên'],
    ['25/12/2020', 'Biên bản thống nhất phần trả về địa phương tại xã Vinh Sơn (130,65 ha; ghi nhận 24,82 ha đã cấp GCN cho hộ)'],
    ['02/4/2024', 'QĐ 671/QĐ-UBND — thu hồi <strong>149,80 ha / 496 thửa</strong>, giao địa phương quản lý', 'hl'],
  ])}</div><div>
    <div class="sl-card-t">Khu vực 2 — đất Nông trường Bắc Sơn</div>${tl([
    ['03/12/1996', 'QĐ 2319/QĐ-UB — cấp GCN <strong>797,76 ha</strong> cho Nông trường Bắc Sơn, kèm bản đồ 1/10.000'],
    ['2006', 'Chuyển thành Công ty CP chè Bắc Sơn, nay là Công ty TNHH May Bắc Sơn; giao khoán đất cho công nhân, hộ dân'],
    ['06/9/2013', 'Kết luận thanh tra 44/KL-STNMT: hồ sơ giao khoán chưa đầy đủ, nhiều hộ xây nhà, chuyển nhượng đất khoán'],
    ['12/01/2022', 'QĐ 43/QĐ-UBND — thu hồi <strong>31,57 ha / 193 thửa</strong>, giao địa phương quản lý', 'hl'],
    ['01/7/2025', 'NQ 1683/NQ-UBTVQH15 — phường Châu Sơn nhập vào <strong>phường Bá Xuyên</strong>; UBND phường tiếp nhận quản lý', 'hl'],
  ])}</div></div>`));
  S.push(slide(1, 'Quá trình lập phương án năm 2026', `<div class="sl-2col"><div>${tl([
    ['02/6/2026', 'Kết luận 383-KL/TU: hoàn thành giao đất, giao rừng gắn với cấp GCN trong năm 2028; Thông báo 6162/SNNMT-QLĐĐ'],
    ['24/6/2026', 'Công văn 7638/UBND-CNN&XD: UBND cấp xã lập, gửi phương án về Sở NN&MT'],
    ['7 – 8/2026', 'Công văn 9078/SNNMT-KHTC (27/7) hướng dẫn lập phương án; Công văn 10646/UBND-CNN&XD (21/8)'],
    ['Tháng 10 – 11/2026', `Điều tra, xác minh hiện trạng <strong>từng thửa (${fs.length} thửa)</strong>; thu thập hồ sơ GCN, hợp đồng giao khoán, biên bản ngăn chặn vi phạm`, 'done'],
    ['Tháng 11/2026', 'Đối soát QĐ thu hồi – BĐĐC – GCN – thực địa; dự thảo phương án, biểu tổng hợp (27/11/2026)', 'done'],
    ['Tiếp theo', 'Công khai, lấy ý kiến tại các tổ dân phố; hoàn thiện hồ sơ; trình Sở NN&MT thẩm định, UBND tỉnh phê duyệt', 'next'],
  ])}</div><div class="sl-card">
    <div class="sl-card-t">Sản phẩm</div>
    <ul class="sl-ul">
      <li>Báo cáo thuyết minh Phương án sử dụng đất</li>
      <li>Biểu tổng hợp ${fs.length} thửa; Biểu 01–03 và biểu chi tiết theo tờ bản đồ</li>
      <li>Bản đồ phương án trên nền BĐĐC xã Vinh Sơn cũ</li>
      <li>Cơ sở dữ liệu và WebGIS tra cứu, công khai, lấy ý kiến (trang này)</li>
    </ul></div></div>`));

  /* ---------- 2. Pháp lý ---------- */
  const lawCol = (t, items) => `<div class="sl-card"><div class="sl-card-t">${t}</div><ul class="sl-ul sm">${items.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  S.push(slide(2, 'Căn cứ pháp lý', `<div class="sl-3col">
    ${lawCol('Luật', ['<strong>Luật Đất đai 2024</strong> (sửa đổi bởi Luật 43/2024/QH15) — Điều 137, 138, 139, 176, 181', 'Luật Lâm nghiệp 2017', 'Luật Tổ chức chính quyền địa phương 2025', 'NQ 1683/NQ-UBTVQH15 ngày 16/6/2025'])}
    ${lawCol('Nghị định', ['<strong>NĐ 101/2024/NĐ-CP</strong> (sửa đổi bởi NĐ 226/2025) — Điều 26', '<strong>NĐ 102/2024/NĐ-CP</strong> — Điều 67, 68, 69', 'NĐ 103/2024/NĐ-CP (sửa đổi bởi NĐ 291/2025)', '<strong>NĐ 123/2024/NĐ-CP</strong> — xử phạt VPHC lĩnh vực đất đai', 'NĐ 151/2025/NĐ-CP', 'NĐ 118/2014/NĐ-CP, NĐ 04/2024/NĐ-CP'])}
    ${lawCol('Văn bản của tỉnh, hồ sơ', ['QĐ 292/QĐ-UBND ngày 09/2/2026 (Điều chỉnh Quy hoạch tỉnh)', 'QHSDĐ 2021–2030 TP Sông Công (QĐ 2751/2021; ĐC QĐ 1997/2023)', '<strong>QĐ 55/2026/QĐ-UBND</strong> — hạn mức giao, công nhận đất', 'KL 383-KL/TU; TB 6162/SNNMT-QLĐĐ; CV 7638, 10646/UBND-CNN&XD; CV 9078/SNNMT-KHTC', 'QĐ 671/QĐ-UBND, QĐ 43/QĐ-UBND và phụ lục; Biên bản 25/12/2020; KL thanh tra 44/KL-STNMT'])}
  </div>`));
  S.push(slide(2, 'Quy định xử lý đất nông, lâm trường bàn giao về địa phương', `
    <div class="sl-law">
      <div class="sl-law-main"><div class="sl-card-t">Khoản 2 Điều 181 Luật Đất đai 2024 — các trường hợp áp dụng</div>
        <table class="sl-tbl">
          <tr><td class="k">Điểm a</td><td>Công nhận QSDĐ cho người đang sử dụng — giao không thu tiền trong hạn mức, vượt hạn mức chuyển sang thuê</td></tr>
          <tr><td class="k">Điểm b</td><td>Có giấy tờ của nông, lâm trường giao đất làm nhà ở trước 01/7/2004 — <em>chưa phát sinh</em></td></tr>
          <tr><td class="k">Điểm c</td><td>Đồng bào DTTS, người có công, hộ nghèo thiếu đất sản xuất — <em>chưa phát sinh</em></td></tr>
          <tr><td class="k">Điểm d</td><td>Giao đất, cho thuê đất cho cá nhân không có đất hoặc thiếu đất</td></tr>
          <tr><td class="k">Điểm đ</td><td>Sử dụng vào mục đích công cộng và các mục đích khác</td></tr>
          <tr><td class="k">Điểm e</td><td>Giao UBND cấp xã quản lý</td></tr>
        </table></div>
      <div class="sl-law-side">
        <div class="sl-card"><div class="sl-card-t">Khoản 2 Điều 26 NĐ 101/2024</div>Người nhận khoán <strong>đã tự ý làm nhà ở</strong> trên đất nhận khoán — xác định diện tích, mục đích khi cấp GCN; đất ở trong hạn mức công nhận, nộp tiền SDĐ.</div>
        <div class="sl-card c-ask"><div class="sl-card-t">Khoản 4 Điều 26 NĐ 101/2024 (sửa đổi bởi NĐ 226/2025)</div>Hộ gia đình, cá nhân <strong>đã sử dụng đất trước ngày giao đất cho nông, lâm trường</strong> — người đang sử dụng được cấp GCN theo Điều 138 LĐĐ.</div>
        <div class="sl-card"><div class="sl-card-t">Vi phạm từ 01/7/2014</div>Không thuộc trường hợp xem xét theo Điều 139 LĐĐ — xử phạt VPHC theo NĐ 123/2024, buộc khắc phục hậu quả trước khi xem xét công nhận.</div>
      </div>
    </div>`));

  /* ---------- 3. Thông tin thửa đất ---------- */
  const clA = k => fs.filter(p => clOf(p) === k);
  const sBd = a => a.reduce((t, p) => t + (+p.dt_bd || 0), 0);
  const g = (key, order) => {
    const m = {};
    fs.forEach(p => { const k = key(p); m[k] = m[k] || { n: 0, t: 0, d: 0 }; m[k].n++; m[k][p.xa_cu === K1 ? 't' : 'd'] += p.dt; });
    return (order || Object.keys(m)).filter(k => m[k]).map(k => [k, m[k]]).sort((a, b) => (b[1].t + b[1].d) - (a[1].t + a[1].d));
  };
  const tdpRows = g(p => `${p.xa_cu === K1 ? 'KV1' : 'KV2'} – ${p.thon || 'Chưa xác định'}`);
  S.push(slide(3, 'Phạm vi lập phương án và phân bố theo tổ dân phố', `<div class="sl-2col">
    <div><table class="sl-tbl num full">
      <thead><tr><th>Quyết định thu hồi / khu vực</th><th class="r">Thửa</th><th class="r">ha</th></tr></thead>
      <tbody><tr><td>QĐ 671/QĐ-UBND ngày 02/4/2024 — Công ty Lâm nghiệp Thái Nguyên (KV1)<div class="sl-sub">BĐĐC Vinh Sơn 2018, tờ 1–3, 5–13, 15–24</div></td><td class="r">${byXa(K1).length}</td><td class="r"><strong>${slHa(sumDt(byXa(K1)))}</strong></td></tr>
      <tr><td>QĐ 43/QĐ-UBND ngày 12/01/2022 — Công ty TNHH May Bắc Sơn (KV2)<div class="sl-sub">BĐĐC Vinh Sơn 2018, tờ 29, 30, 34, 35, 36</div></td><td class="r">${byXa(K2).length}</td><td class="r"><strong>${slHa(sumDt(byXa(K2)))}</strong></td></tr>
      <tr class="b"><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(tot)}</td></tr></tbody></table>
      <p class="sl-note">Không thuộc phạm vi: diện tích Công ty LN Thái Nguyên giữ lại theo Biên bản 25/12/2020; 19 thửa của Biểu năm 2020 không đưa vào QĐ 671 (trong đó tờ 2 thửa 213 là đất quốc phòng).</p></div>
    <div><table class="sl-tbl num full">
      <thead><tr><th>Khu vực – tổ dân phố</th><th class="r">Thửa</th><th class="r">ha</th></tr></thead>
      <tbody>${tdpRows.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${v.n}</td><td class="r">${slHa(v.t + v.d)}</td></tr>`).join('')}</tbody></table>
      <p class="sl-note">KV1 theo TDP thường trú của người sử dụng; KV2 theo địa chỉ thửa đất.</p></div>
  </div>`));

  S.push(slide(3, 'Đối chiếu quyết định thu hồi với bản đồ địa chính', `
    <div class="sl-seg">${Object.keys(CL).map(k => `<span style="flex:${clA(k).length};background:${CL[k].stroke}" title="${CL[k].label}: ${clA(k).length} thửa"></span>`).join('')}</div>
    <div class="sl-seg-lg">${Object.keys(CL).map(k => `<span><i style="background:${CL[k].stroke}"></i><strong>${clA(k).length}</strong> ${CL[k].label.toLowerCase().replace('bđđc', 'BĐĐC').replace('qđ', 'QĐ')}</span>`).join('')}</div>
    <div class="sl-2col w55r">
      <div class="sl-card"><div class="sl-card-t">Nguyên tắc</div><ul class="sl-ul sm">
        <li>Diện tích, loại đất, tờ/thửa <strong>theo phụ lục QĐ thu hồi</strong> — làm cơ sở lập phương án</li>
        <li>Đối chiếu BĐĐC xã Vinh Sơn cũ (chỉnh lý 2018, duyệt 2019): người sử dụng, ranh thửa, loại đất</li>
        <li>QĐ 671 thu hồi theo diện tích nguyên thửa, gồm cả phần đã cấp GCN cho hộ: <strong>${gcnCu.length} thửa</strong> có diện tích đã cấp GCN phải đối soát</li></ul></div>
      <div class="sl-card"><div class="sl-card-t">Thửa chênh lệch</div>
        <table class="sl-tbl num"><tr><th>Kết quả</th><th class="r">Thửa</th><th class="r">QĐ (ha)</th><th class="r">BĐĐC (ha)</th></tr>
        ${['T', 'V+', 'V-', 'N'].map(k => `<tr><td><i class="sw" style="background:${CL[k].fill};border-color:${CL[k].stroke}"></i>${CL[k].label}</td><td class="r">${clA(k).length}</td><td class="r">${slHa(sumDt(clA(k)))}</td><td class="r">${k === 'N' ? '-' : slHa(sBd(clA(k)))}</td></tr>`).join('')}</table>
        <ul class="sl-ul sm" style="margin-top:6px"><li><strong>Hướng xử lý:</strong> lập phương án theo diện tích QĐ; trích đo khi lập hồ sơ cấp GCN; đề nghị điều chỉnh phụ lục QĐ nếu do sai số số liệu</li></ul></div>
    </div>
    <div class="sl-actions">${slGo('Xem chênh lệch trên bản đồ', { view: 'ht', mode: 'cl' })}${slGo(`Xem ${fs.filter(p => p.b12).length} thửa lệch vượt ngưỡng`, { view: 'ht', mode: 'cl', onlyB12: true })}</div>`));

  const loaiRows = g(p => p.loai);
  const maxL = Math.max(...loaiRows.map(([, v]) => v.t + v.d));
  S.push(slide(3, 'Hiện trạng sử dụng đất theo loại đất (TT 08/2024)', `
    <table class="sl-tbl num full">
      <thead><tr><th>Loại đất hiện trạng</th><th>Mã</th><th class="r">Số thửa</th><th class="r">KV1</th><th class="r">KV2</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${loaiRows.map(([k, v]) => { const c = LOAI[k] || LOAI_OTHER; return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${esc(c.label || k)}</td><td>${k}</td><td class="r">${v.n}</td><td class="r">${v.t ? slHa(v.t) : '-'}</td><td class="r">${v.d ? slHa(v.d) : '-'}</td><td class="r"><strong>${slHa(v.t + v.d)}</strong></td><td class="r">${pct((v.t + v.d) / tot)}</td><td>${slBar(v.t + v.d, maxL, c.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td>Tổng cộng</td><td></td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa(K1)))}</td><td class="r">${slHa(sumDt(byXa(K2)))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Không có rừng phòng hộ, rừng đặc dụng. Thửa đất ở có vườn, ao ghi theo mã ghép (ODT+CLN, ODT+CLN+NTS).</p>
    <div class="sl-actions">${slGo('Xem loại đất trên bản đồ', { view: 'ht', mode: 'loai' })}</div>`));

  const hsBy = {}; fs.forEach(p => { (hsBy[htsdOf(p)] = hsBy[htsdOf(p)] || []).push(p); });
  const hsMax = Math.max(...Object.values(hsBy).map(sumDt));
  S.push(slide(3, 'Chủ thể và hình thức quản lý, sử dụng đất', `
    <table class="sl-tbl num full">
      <thead><tr><th>Hình thức quản lý, sử dụng hiện nay</th><th class="r">Thửa</th><th class="r">KV1</th><th class="r">KV2</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${Object.keys(HTSD).filter(k => hsBy[k]).map(k => { const a = hsBy[k], c = HTSD[k]; const t = sumDt(a.filter(p => p.xa_cu === K1)), d = sumDt(a.filter(p => p.xa_cu === K2)); return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${c.label}</td><td class="r">${a.length}</td><td class="r">${t ? slHa(t) : '-'}</td><td class="r">${d ? slHa(d) : '-'}</td><td class="r"><strong>${slHa(sumDt(a))}</strong></td><td class="r">${pct(sumDt(a) / tot)}</td><td>${slBar(sumDt(a), hsMax, c.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa(K1)))}</td><td class="r">${slHa(sumDt(byXa(K2)))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <div class="sl-2col tight">
      <div class="sl-card c-no"><div class="sl-card-t">KV1 — Công ty không trực tiếp quản lý, không giao khoán</div>Người dân tự trồng rừng sản xuất, chè, cây lâu năm, làm nhà ở; nhiều hộ đã được cấp GCN.</div>
      <div class="sl-card c-yes"><div class="sl-card-t">KV2 — Công ty giao khoán nhưng buông lỏng quản lý</div>${fs.filter(p => p.xa_cu === K2 && coKhoan(p)).length} thửa có HĐ giao khoán; có xây nhà, chuyển nhượng đất khoán bằng giấy viết tay.</div>
    </div>
    <div class="sl-actions">${slGo('Xem hình thức sử dụng', { view: 'ht', mode: 'hinhthuc' })}${slGo('Xem chủ thể', { view: 'ht', mode: 'chu' })}${slGo('Xem HĐ giao khoán', { view: 'ht', mode: 'khoan' })}</div>`));

  S.push(slide(3, 'Diện tích đã cấp GCN và vi phạm pháp luật đất đai', `<div class="sl-3col tight">
    <div class="sl-kpi"><strong>${gcnCu.filter(p => p.xa_cu === K1).length} thửa</strong><span>KV1 có toàn bộ hoặc một phần đã cấp GCN cho hộ nằm trong ranh thu hồi — đối soát hồ sơ GCN</span></div>
    <div class="sl-kpi"><strong>${fs.filter(p => p.xa_cu === K2 && coKhoan(p)).length} thửa – ${slHa(sumDt(fs.filter(p => p.xa_cu === K2 && coKhoan(p))))} ha</strong><span>KV2 có hợp đồng giao khoán đất</span></div>
    <div class="sl-kpi"><strong>${vp.length} thửa – ${slHa(sumDt(vp))} ha</strong><span>KV2 tự ý xây dựng trên đất nông nghiệp nhận khoán từ 01/7/2014</span></div>
  </div>
  <table class="sl-tbl num full" style="margin-top:10px"><thead><tr><th>Tờ/thửa</th><th>Người sử dụng</th><th class="r">DT (m²)</th><th>Nội dung vi phạm</th></tr></thead>
    <tbody>${vp.slice(0, 8).map(p => `<tr><td>${p.tbd}/${p.thua}</td><td>${esc(p.ten || '')}</td><td class="r">${fmt(p.dt_qd)}</td><td style="font-size:12px">${esc((p.tranh_chap || '').replace('Xây dựng nhà ở/công trình trên đất nông nghiệp nhận khoán', 'Xây dựng'))}</td></tr>`).join('')}
    ${vp.length > 8 ? `<tr><td colspan="4"><em>… và ${vp.length - 8} thửa khác — xem tab Thống kê. Không có thửa đang tranh chấp.</em></td></tr>` : ''}</tbody></table>`));

  /* ---------- 4. Quy hoạch ---------- */
  const qhRows = g(p => p.nhom_qh || '—');
  const QH_NAME = { DTHH: 'Đất ở đô thị, đất đô thị hỗn hợp (ODT+DHT+TMD)', GHT: 'Giữ mục đích theo hiện trạng', KSNT: 'Đất khoáng sản (mỏ đất Hương Sơn), nghĩa trang', QPAN: 'Đất quốc phòng, an ninh' };
  S.push(slide(4, 'Kết quả chồng xếp quy hoạch sử dụng đất đến từng thửa', `<div class="sl-2col w38">
    <div class="sl-card"><div class="sl-card-t">Quy hoạch đối chiếu</div><ul class="sl-ul sm">
      <li>Điều chỉnh Quy hoạch tỉnh (QĐ 292/QĐ-UBND ngày 09/2/2026)</li>
      <li>QHSDĐ thời kỳ 2021–2030 TP Sông Công (QĐ 2751/QĐ-UBND ngày 24/8/2021; điều chỉnh QĐ 1997/QĐ-UBND ngày 23/8/2023)</li>
      <li>Không có diện tích nằm trong quy hoạch rừng phòng hộ, rừng đặc dụng</li></ul></div>
    <div class="sl-qh">${qhRows.map(([k, v]) => `<div class="sl-qh-item"><div class="v">${slHa(v.t + v.d)}<small> ha</small></div><div><div class="t">${esc(QH_NAME[k] || k)}</div><div class="d">${v.n} thửa — KV1 ${slHa(v.t)} ha; KV2 ${slHa(v.d)} ha</div></div></div>`).join('')}
      <div class="sl-rule">Diện tích có quy hoạch khác hiện trạng <strong>chỉ chuyển mục đích khi Nhà nước thu hồi đất thực hiện dự án</strong>; phương án giữ ổn định theo hiện trạng.</div></div>
  </div>`));

  /* ---------- 5. Cơ sở lập phương án ---------- */
  const rule = [
    ['KV1: phần đã cấp GCN cho hộ nằm trong ranh thu hồi và diện tích hộ sử dụng ổn định; KV2: nhận khoán trước 01/02/2015, sử dụng ổn định, đúng mục đích', 'cn', 'Điểm a khoản 2 Điều 181'],
    ['KV2: người nhận khoán đã tự ý làm nhà ở trước 01/7/2014; KV1: hộ sử dụng đất trước khi giao đất cho Lâm trường, không có HĐ giao khoán', 'gcn', 'Khoản 2, 4 Điều 26 NĐ 101/2024; Điều 138 LĐĐ'],
    ['Hộ đang sử dụng, chưa cấp GCN, không có HĐ giao khoán', 'thieu', 'Điểm d khoản 2 Điều 181'],
    ['Đã thu hồi thực hiện dự án Mỏ đất, Nghĩa trang Hương Sơn; đất sinh hoạt cộng đồng', 'mo', 'Điểm đ khoản 2 Điều 181'],
    ['Đất tổ chức không thuộc đối tượng giao đất sản xuất, đất UBND đang quản lý; thửa dự án có một phần đã cấp GCN', 'xa', 'Điểm e khoản 2 Điều 181'],
    ['Tự ý xây dựng trên đất nông nghiệp nhận khoán từ 01/7/2014', 'vp', 'NĐ 123/2024/NĐ-CP'],
  ];
  S.push(slide(5, 'Quan điểm, nguyên tắc lập phương án', `
    <div class="sl-chips"><span>Phạm vi: <strong>${slHa(tot)} ha / ${fs.length} thửa</strong></span><span>Giữ ổn định theo hiện trạng đã xác minh</span><span>Không chuyển mục đích mới, không hợp thức hóa vi phạm</span><span>Đã cấp GCN: công nhận, chỉnh lý, không cấp trùng</span><span>${nhieu} thửa bóc tách nhiều nội dung</span></div>
    <table class="sl-tbl full rule">
      <thead><tr><th>Trường hợp</th><th>Hướng xử lý</th><th>Căn cứ</th></tr></thead>
      <tbody>${rule.map(([c, k, cc]) => `<tr><td>${c}</td><td><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><strong>${PA[k].muc}. ${k === 'mo' ? 'Sử dụng vào mục đích công cộng, mục đích khác' : PA[k].label}</strong></td><td class="cc">${cc}</td></tr>`).join('')}</tbody>
    </table>`));

  /* ---------- 6. Kết quả ---------- */
  const used = Object.keys(PA).filter(k => paSum(fs, k) > 0);
  const maxP = Math.max(...used.map(k => paSum(fs, k)));
  const part = (k, x) => { const v = paSum(byXa(x), k); return v ? slHa(v) : '-'; };
  S.push(slide(6, 'Tổng hợp phương án sử dụng đất', `
    <div class="sl-seg tall">${used.map(k => `<span style="flex:${paSum(fs, k)};background:${PA[k].fill}" title="${PA[k].label}: ${slHa(paSum(fs, k))} ha"></span>`).join('')}</div>
    <table class="sl-tbl num full">
      <thead><tr><th>Mục</th><th>Nội dung</th><th class="r">Số thửa</th><th class="r">KV1</th><th class="r">KV2</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${used.map(k => { const v = PA[k], a = paSum(fs, k); return `<tr><td>${v.muc}</td><td><i class="sw" style="background:${v.fill};border-color:${v.stroke}"></i>${v.label}${k === 'gcn' ? `<div class="sl-sub">K2 Đ26: ${slHa(ctSum(fs, 'k2'))} ha • K4 Đ26: ${slHa(ctSum(fs, 'k4'))} ha</div>` : ''}</td><td class="r">${nPa(k) || '-'}</td><td class="r">${part(k, K1)}</td><td class="r">${part(k, K2)}</td><td class="r"><strong>${slHa(a)}</strong></td><td class="r">${pct(a / tot)}</td><td>${slBar(a, maxP, v.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td></td><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa(K1)))}</td><td class="r">${slHa(sumDt(byXa(K2)))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Một thửa có thể bóc tách cho nhiều nội dung nên số thửa giữa các dòng không cộng dồn. Mục 3.1 (đồng bào DTTS, người có công) chưa phát sinh.</p>
    <div class="sl-actions">${slGo('Xem phương án trên bản đồ', { view: 'pa', mode: 'pa' })}${slGo(`Xem ${nhieu} thửa tách nhiều nội dung`, { view: 'pa', mode: 'pa', onlyNhieu: true })}</div>`));

  const big = k => `<div class="sl-big" style="color:${PA[k].stroke}">${slHa(paSum(fs, k))} ha <small>${nPa(k)} thửa</small></div>`;
  S.push(slide(6, 'Công nhận QSDĐ và xem xét cấp GCN', `<div class="sl-2col">
    <div class="sl-card" style="border-top:4px solid ${PA.cn.fill}"><div class="sl-card-t">1. Công nhận quyền sử dụng đất (điểm a)</div>${big('cn')}<ul class="sl-ul sm">
      <li><strong>KV1 ${slHa(paSum(byXa(K1), 'cn'))} ha:</strong> phần đã cấp GCN nằm trong ranh thu hồi và diện tích hộ sử dụng ổn định — công nhận theo GCN, chỉnh lý biến động, không cấp trùng (gồm tờ 10 thửa 107 Cty CP công nghiệp Hải Âu, nguồn gốc trúng đấu giá)</li>
      <li><strong>KV2 ${slHa(paSum(byXa(K2), 'cn'))} ha:</strong> nhận khoán trước 01/02/2015 — giao đất NN trong hạn mức không thu tiền (QĐ 55/2026), vượt hạn mức chuyển thuê; sử dụng theo hiện trạng đến khi thu hồi thực hiện quy hoạch đô thị</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['cn'] })}</div>
    <div class="sl-card" style="border-top:4px solid ${PA.gcn.fill}"><div class="sl-card-t">2. Xem xét cấp GCN (Điều 26 NĐ 101/2024)</div>${big('gcn')}<ul class="sl-ul sm">
      <li><strong>KV2 ${slHa(ctSum(fs, 'k2'))} ha (K2 Đ26):</strong> người nhận khoán đã tự ý làm nhà ở trước 01/7/2014; đất ở trong hạn mức công nhận, nộp tiền SDĐ theo NĐ 103/2024</li>
      <li><strong>KV1 ${slHa(ctSum(fs, 'k4'))} ha (K4 Đ26):</strong> hộ sử dụng đất trước khi Nhà nước giao đất cho Lâm trường Phúc Tân, không có HĐ giao khoán — xác minh nguồn gốc, thời điểm sử dụng, cấp GCN theo Điều 138 LĐĐ</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['gcn'] })}</div>
  </div>`));

  S.push(slide(6, 'Giao đất, mục đích công cộng, giao UBND phường quản lý', `<div class="sl-card">
    <div class="sl-card-t">3. Giao đất, cho thuê đất — ${slHa(['dbdt', 'thieu', 'mo', 'nt', 'cd'].reduce((s, k) => s + paSum(fs, k), 0))} ha</div>
    <div class="sl-pa-grid">${['thieu', 'mo', 'nt', 'cd'].map(k => `<div class="sl-pa-row"><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><div><strong>${PA[k].muc}. ${PA[k].label}</strong> — ${slHa(paSum(fs, k))} ha / ${nPa(k)} thửa<div class="d">${{
        thieu: 'Hộ đang sử dụng, chưa cấp GCN, không có HĐ giao khoán — giao trong hạn mức không thu tiền, vượt hạn mức cho thuê',
        mo: 'Đã thu hồi thực hiện dự án — chỉnh lý biến động theo quyết định thu hồi',
        nt: 'Tờ 1 thửa 11 — đã thu hồi thực hiện dự án',
        cd: 'Tờ 15 thửa 50 — giao cộng đồng dân cư tiếp tục quản lý, sử dụng' }[k]}</div></div></div>`).join('')}</div></div>
    <div class="sl-2col">
      <div class="sl-card" style="border-top:4px solid ${PA.xa.fill}"><div class="sl-card-t">4. Giao UBND phường Bá Xuyên quản lý — ${slHa(paSum(fs, 'xa'))} ha / ${nPa('xa')} thửa</div>Tờ 3 thửa 29 ghi tên "Đoàn Thanh niên xã"; tờ 24 thửa 1 UBND đang quản lý; 04 thửa trong phạm vi Mỏ đất, Nghĩa trang Hương Sơn có một phần đã cấp GCN — tạm quản lý, đối soát GCN trước khi xử lý.</div>
      <div class="sl-card" style="border-top:4px solid ${PA.vp.fill}"><div class="sl-card-t">5. Xử lý vi phạm pháp luật đất đai — ${slHa(paSum(fs, 'vp'))} ha / ${nPa('vp')} thửa</div>Xử phạt VPHC, buộc khắc phục hậu quả (NĐ 123/2024); sau khi chấp hành xong, phần đất NN nhận khoán trước 01/02/2015 xem xét công nhận; chuyển mục đích sang đất ở nếu phù hợp quy hoạch và nộp tiền SDĐ. Trong thời gian chưa xử lý: giữ nguyên hiện trạng, không tiếp tục xây dựng, chuyển nhượng.</div>
    </div>
    <div class="sl-actions">${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['thieu', 'mo', 'nt', 'cd', 'xa', 'vp'] })}</div>`));

  /* ---------- 7. Tổ chức thực hiện ---------- */
  const resp = [
    ['UBND phường Bá Xuyên', `Trình thẩm định, tổ chức thực hiện; công nhận, giao đất, cấp GCN theo thẩm quyền; xử lý VPHC ${vp.length} trường hợp; đối soát thửa đã cấp GCN; quản lý ${slHa(paSum(fs, 'xa'))} ha giao phường`],
    ['Sở NN&MT', 'Thẩm định, trình UBND tỉnh phê duyệt; hướng dẫn xử lý phần diện tích đã cấp GCN nằm trong ranh thu hồi của QĐ 671'],
    ['Cty LN Thái Nguyên, Cty TNHH May Bắc Sơn', 'Cung cấp hồ sơ, thanh lý hợp đồng giao khoán; phối hợp xác định ranh giới phần giữ lại'],
    ['Bộ CHQS tỉnh, Công an tỉnh', 'Cho ý kiến đối với diện tích quy hoạch quốc phòng, an ninh'],
    ['CN Văn phòng đăng ký đất đai', 'Đối soát GCN, chỉnh lý biến động; trích đo, chỉnh lý BĐĐC phần đã thu hồi dự án'],
    ['Các TDP, MTTQ, đoàn thể', 'Tuyên truyền, họp dân, xác nhận nguồn gốc, thời điểm sử dụng đất; giám sát thực hiện'],
    ['Lộ trình', 'Năm 2027: xử lý vi phạm, đối soát GCN, đo đạc, lập hồ sơ; 2027–2028: hoàn thành công nhận, giao đất, cấp GCN (KL 383-KL/TU)'],
  ];
  S.push(slide(7, 'Giải pháp tổ chức thực hiện', `<div class="sl-resp">${resp.map(([a, b]) => `<div class="sl-resp-item"><div class="a">${a}</div><div class="b">${b}</div></div>`).join('')}</div>`));

  S.push(slide(7, 'Kết luận và kiến nghị', `<div class="sl-2col">
    <div class="sl-card"><div class="sl-card-t">Kết luận</div><ul class="sl-ul sm">
      <li>Phương án lập cho ${slHa(tot)} ha / ${fs.length} thửa, rà soát đến từng thửa theo khoản 2 Điều 181 LĐĐ 2024 và Điều 26 NĐ 101/2024</li>
      <li>Công nhận QSDĐ ${slHa(paSum(fs, 'cn'))} ha; xem xét cấp GCN ${slHa(paSum(fs, 'gcn'))} ha; giao đất, cho thuê ${slHa(['thieu', 'mo', 'nt', 'cd'].reduce((s, k) => s + paSum(fs, k), 0))} ha; giao UBND phường ${slHa(paSum(fs, 'xa'))} ha; xử lý vi phạm ${slHa(paSum(fs, 'vp'))} ha</li>
      <li>Xác lập QSDĐ hợp pháp cho người sử dụng ổn định trên ${slHa(paSum(fs, 'cn') + paSum(fs, 'gcn'))} ha; xử lý dứt điểm chồng lấn QĐ 671 – GCN đã cấp</li></ul></div>
    <div class="sl-card c-ask"><div class="sl-card-t">Kiến nghị</div><ol class="sl-ol">
      <li>Sở NN&MT thẩm định, trình UBND tỉnh phê duyệt phương án</li>
      <li>Hướng dẫn xử lý phần diện tích đã cấp GCN cho hộ nằm trong ranh thu hồi của QĐ 671/QĐ-UBND</li>
      <li>Công ty LN Thái Nguyên, Công ty TNHH May Bắc Sơn, CN VPĐKĐĐ phối hợp cung cấp hồ sơ, đối soát GCN, chỉnh lý biến động</li>
      <li>Sở Tài chính tham mưu bố trí kinh phí đo đạc, cấp GCN</li></ol></div>
  </div>`));

  S.push({ sec: 0, title: 'Cảm ơn', cover: true, html: `<div class="sl-cover end">
    <h1>Trân trọng cảm ơn!</h1>
    <p>Tra cứu thông tin từng thửa, hiện trạng và phương án trên bản đồ trực tuyến</p>
    <div class="sl-actions center">${slGo('Mở bản đồ Phương án', { view: 'pa', mode: 'pa' })}${slGo('Mở bản đồ Hiện trạng', { view: 'ht', mode: 'loai' })}</div>
    <div class="sl-cover-foot"><div>Đơn vị tư vấn: <strong>Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội</strong> • ĐT 035.293 7823</div></div>
  </div>` });

  return S;
}

/* ---------- Khung trình chiếu ---------- */
function initSlides() {
  if (!SL.built) {
    SL.list = buildSlides();
    SL.built = true;
    const deck = document.getElementById('sl-deck');
    deck.innerHTML = SL.list.map((s, i) => `<section class="sl-slide${s.cover ? ' cover' : ''}" data-i="${i}">${s.html}
      ${s.cover ? '' : `<div class="sl-foot"><span>UBND phường Bá Xuyên • Phương án sử dụng đất có nguồn gốc nông, lâm trường bàn giao về địa phương</span><span>${i + 1} / ${SL.list.length}</span></div>`}</section>`).join('');
    const sel = document.getElementById('sl-jump');
    sel.innerHTML = SL.list.map((s, i) => `<option value="${i}">${i + 1}. ${s.title}</option>`).join('');
    sel.addEventListener('change', e => slShow(+e.target.value));
    document.getElementById('sl-prev').addEventListener('click', () => slShow(SL.i - 1));
    document.getElementById('sl-next').addEventListener('click', () => slShow(SL.i + 1));
    document.getElementById('sl-full').addEventListener('click', slFullscreen);
    document.getElementById('sl-print').addEventListener('click', slPrint);
    deck.addEventListener('click', e => {
      const go = e.target.closest('[data-go]');
      if (go) return slGoMap(JSON.parse(go.dataset.go));
      const j = e.target.closest('[data-jump-sec]');
      if (j) return slShow(SL.list.findIndex(s => s.sec === +j.dataset.jumpSec));
    });
    let x0 = null;
    deck.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) slShow(SL.i + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', slKey);
    window.addEventListener('resize', slFit);
    document.addEventListener('fullscreenchange', () => { document.getElementById('view-slides').classList.toggle('fs', !!document.fullscreenElement); setTimeout(slFit, 50); });
  }
  slShow(SL.i);
  setTimeout(slFit, 30);
}
function slShow(i) {
  SL.i = Math.max(0, Math.min(SL.list.length - 1, i));
  document.querySelectorAll('.sl-slide').forEach(s => s.classList.toggle('on', +s.dataset.i === SL.i));
  document.getElementById('sl-jump').value = SL.i;
  document.getElementById('sl-count').textContent = `${SL.i + 1} / ${SL.list.length}`;
  document.getElementById('sl-prev').disabled = SL.i === 0;
  document.getElementById('sl-next').disabled = SL.i === SL.list.length - 1;
}
function slFit() {
  const stage = document.getElementById('sl-stage'), deck = document.getElementById('sl-deck');
  if (!stage || !stage.offsetWidth) return;
  const k = Math.min(stage.clientWidth / 1280, stage.clientHeight / 720);
  deck.style.transform = `scale(${k})`;
  deck.style.left = `${(stage.clientWidth - 1280 * k) / 2}px`;
  deck.style.top = `${(stage.clientHeight - 720 * k) / 2}px`;
}
function slKey(e) {
  if (document.getElementById('view-slides').classList.contains('hidden')) return;
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key;
  if (['ArrowRight', 'PageDown', ' ', 'ArrowDown'].includes(k)) { e.preventDefault(); slShow(SL.i + 1); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); slShow(SL.i - 1); }
  else if (k === 'Home') slShow(0);
  else if (k === 'End') slShow(SL.list.length - 1);
  else if (k === 'f' || k === 'F') slFullscreen();
}
function slFullscreen() {
  const el = document.getElementById('view-slides');
  if (document.fullscreenElement) document.exitFullscreen();
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
}
function slPrint() {
  document.body.classList.add('sl-printing');
  setTimeout(() => { window.print(); document.body.classList.remove('sl-printing'); slFit(); }, 100);
}
/* Mở bản đồ với chế độ xem / bộ lọc tương ứng nội dung slide */
function slGoMap(o) {
  if (document.fullscreenElement) document.exitFullscreen();
  resetFilters();
  const fl = state.filters;
  if (o.pa) fl.pa = new Set(o.pa);
  ['onlyB12', 'onlyQhc', 'onlyDc', 'onlyNhieu'].forEach(k => { if (o[k]) fl[k] = true; });
  if (o.onlyLn) fl.showDc = false;
  document.querySelectorAll('[data-filter="pa"]').forEach(b => b.checked = fl.pa.has(b.value));
  [['only-b12', 'onlyB12'], ['only-qhc', 'onlyQhc'], ['only-dc', 'onlyDc'], ['only-nhieu', 'onlyNhieu']].forEach(([id, k]) => document.getElementById(id).checked = !!fl[k]);
  document.getElementById('layer-dc').checked = fl.showDc;
  showView('map');
  if (state.view !== o.view) setView(o.view);
  state.colorMode = o.mode || state.colorMode;
  renderModeButtons(); restyleAll(); renderLegend();
  applyFilter();
  setTimeout(() => {
    state.map.invalidateSize();
    const b = L.latLngBounds([]);
    Object.values(state.layerById).forEach(l => { if (state.map.hasLayer(l) && passesFilter(l.feature)) b.extend(l.getBounds()); });
    if (b.isValid()) state.map.fitBounds(b, { padding: [40, 40], maxZoom: 17 });
  }, 150);
}
