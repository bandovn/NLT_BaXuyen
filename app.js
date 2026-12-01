/* =============================================================================
 * WebGIS Phương án sử dụng đất đối với diện tích đất có nguồn gốc nông, lâm trường
 * bàn giao về địa phương quản lý — phường Bá Xuyên, tỉnh Thái Nguyên
 *   Khu vực 1 (KV1): QĐ 671/QĐ-UBND ngày 02/4/2024 — Công ty Lâm nghiệp Thái Nguyên (đất Lâm trường Phúc Tân) — 496 thửa
 *   Khu vực 2 (KV2): QĐ 43/QĐ-UBND ngày 12/01/2022 — Công ty TNHH May Bắc Sơn (đất Nông trường Bắc Sơn) — 193 thửa
 * Đơn vị xây dựng: Công ty CP Công nghệ Tài nguyên - Môi trường Hà Nội
 * Dữ liệu:
 *   data/diachinh.geojson    — thửa trên BĐĐC xã Vinh Sơn cũ (thửa chưa có ranh: geometry null)
 *   data/thua_bosung.geojson — thửa có trong phụ lục QĐ nhưng không có trên BĐĐC
 * Thuộc tính theo bộ biểu phương án 27/11/2026 (tools/build_data.py)
 * Hai chế độ xem: Hiện trạng / Phương án. Ý kiến công khai lưu localStorage
 * ============================================================================= */

const STORAGE_KEY = 'baxuyen_pasdd_ykien_v1';
const PROJECT_NAME = 'Phương án sử dụng đất có nguồn gốc nông, lâm trường bàn giao về địa phương — phường Bá Xuyên';
const ORG_NAME = 'UBND phường Bá Xuyên — Phòng Kinh tế, Hạ tầng và Đô thị';

/* Hiệu chỉnh tọa độ (độ) nếu đối chiếu điểm khống chế thấy lệch nền ảnh. Mặc định 0. */
const OFFSET = { dLat: 0, dLon: 0 };
const VN2000_TN = '+proj=tmerc +lat_0=0 +lon_0=106.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 ' +
  '+towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs';

/* Các hướng xử lý của phương án — theo mẫu biểu điều chỉnh (khoản 2 Điều 181 LĐĐ 2024, Điều 26 NĐ 101/2024).
 * Một thửa có thể tách thành nhiều hướng; thửa được tô màu theo hướng có diện tích lớn nhất. */
const PA = {
  cn:    { muc: '1', ab: 'CN', short: 'Công nhận QSDĐ', label: 'Công nhận quyền sử dụng đất', fill: '#FFB74D', stroke: '#E65100',
           full: 'KV1: phần đã cấp GCN cho hộ nằm trong ranh thu hồi và diện tích hộ đang sử dụng ổn định — công nhận theo GCN đã cấp, chỉnh lý biến động, không cấp trùng. KV2: hộ nhận khoán của Nông trường, Công ty CP chè Bắc Sơn trước ngày 01/02/2015, sử dụng ổn định, đúng mục đích — giao đất nông nghiệp trong hạn mức không thu tiền (QĐ 55/2026/QĐ-UBND), vượt hạn mức chuyển sang thuê đất', cc: 'Điểm a khoản 2 Điều 181 LĐĐ 2024' },
  gcn:   { muc: '2', ab: 'GCN', short: 'Xem xét cấp GCN', label: 'Xem xét cấp giấy chứng nhận (Điều 26 NĐ 101/2024)', fill: '#FF8A65', stroke: '#BF360C',
           full: 'KV2 — người nhận khoán đã tự ý làm nhà ở trước ngày 01/7/2014: xác định diện tích, mục đích khi cấp GCN theo khoản 2 Điều 26, đất ở trong hạn mức công nhận, nộp tiền SDĐ theo NĐ 103/2024. KV1 — hộ đã sử dụng đất trước khi Nhà nước giao đất cho Lâm trường Phúc Tân, không có HĐ giao khoán: xem xét cấp GCN theo khoản 4 Điều 26 và Điều 138 LĐĐ', cc: 'Khoản 2, khoản 4 Điều 26 NĐ 101/2024/NĐ-CP (sửa đổi bởi NĐ 226/2025/NĐ-CP); Điều 138 LĐĐ 2024' },
  dbdt:  { muc: '3.1', ab: 'ĐB', short: 'Giao đất ĐBDTTS, người có công', label: 'Giao đất cho đồng bào DTTS, người có công, hộ nghèo', fill: '#F06292', stroke: '#880E4F',
           full: 'Giao đất, cho thuê đất cho đồng bào dân tộc thiểu số, người có công, hộ nghèo', cc: 'Điểm c khoản 2 Điều 181 LĐĐ 2024' },
  thieu: { muc: '3.2', ab: 'GĐ', short: 'Giao đất cá nhân thiếu đất', label: 'Giao đất, cho thuê đất cho cá nhân không có đất hoặc thiếu đất', fill: '#FFD54F', stroke: '#F57F17',
           full: 'Hộ gia đình, cá nhân đang sử dụng, chưa được cấp GCN, không có HĐ giao khoán — giao trong hạn mức không thu tiền sử dụng đất, vượt hạn mức cho thuê đất', cc: 'Điểm d khoản 2 Điều 181 LĐĐ 2024' },
  mo:    { muc: '3.3', ab: 'MĐ', short: 'Đã thu hồi – Mỏ đất Hương Sơn', label: 'Đã thu hồi thực hiện dự án Mỏ đất Hương Sơn', fill: '#BA68C8', stroke: '#4A148C',
           full: 'Diện tích đã thu hồi thực hiện dự án Mỏ đất Hương Sơn — sử dụng theo dự án, chỉnh lý biến động theo quyết định thu hồi đã ban hành', cc: 'Điểm đ khoản 2 Điều 181 LĐĐ 2024' },
  nt:    { muc: '3.3', ab: 'NT', short: 'Đã thu hồi – Nghĩa trang Hương Sơn', label: 'Đã thu hồi thực hiện dự án Nghĩa trang Hương Sơn', fill: '#90A4AE', stroke: '#263238',
           full: 'Diện tích đã thu hồi thực hiện dự án Nghĩa trang Hương Sơn — sử dụng theo dự án, chỉnh lý biến động', cc: 'Điểm đ khoản 2 Điều 181 LĐĐ 2024' },
  cd:    { muc: '3.3', ab: 'SHCĐ', short: 'Đất sinh hoạt cộng đồng', label: 'Đất sinh hoạt cộng đồng xóm Bờ Lở', fill: '#4FC3F7', stroke: '#01579B',
           full: 'Đất sinh hoạt cộng đồng — giao cộng đồng dân cư tiếp tục quản lý, sử dụng', cc: 'Điểm đ khoản 2 Điều 181 LĐĐ 2024' },
  xa:    { muc: '4', ab: 'UBP', short: 'Giao UBND phường quản lý', label: 'Giao UBND phường Bá Xuyên quản lý', fill: '#B0BEC5', stroke: '#37474F',
           full: 'Giao UBND phường quản lý: đất ghi tên tổ chức không thuộc đối tượng giao đất sản xuất, đất UBND đang quản lý; thửa trong phạm vi dự án Mỏ đất, Nghĩa trang Hương Sơn có một phần đã cấp GCN — tạm quản lý, đối soát GCN trước khi xử lý', cc: 'Điểm e khoản 2 Điều 181 LĐĐ 2024' },
  vp:    { muc: '5', ab: 'VP', short: 'Xử lý vi phạm', label: 'Xử lý vi phạm pháp luật về đất đai', fill: '#E53935', stroke: '#7F0000',
           full: 'Tự ý xây dựng nhà ở, công trình trên đất nông nghiệp nhận khoán từ ngày 01/7/2014 trở về sau — xử phạt VPHC, buộc khắc phục hậu quả theo NĐ 123/2024; sau khi chấp hành xong, phần đất nông nghiệp nhận khoán trước 01/02/2015 xem xét công nhận theo điểm a khoản 2 Điều 181; không hợp thức hóa vi phạm', cc: 'NĐ 123/2024/NĐ-CP; Điều 139 LĐĐ 2024' },
};
const PA_CT = { k2: 'K2 Đ26 NĐ 101 — tự làm nhà ở trên đất nhận khoán trước 01/7/2014', k4: 'K4 Đ26 NĐ 101 — sử dụng trước khi giao đất cho Lâm trường' };
const PA_ALIAS = {};
const paOf = k => PA[k] || PA[PA_ALIAS[k]];
const PA_NONE = { short: 'Chưa có phương án', label: 'Chưa có phương án', fill: '#E0E0E0', stroke: '#616161' };
/* Loại đất hiện trạng (TT 08/2024) — gồm thửa ghép đất ở + vườn */
const LOAI = {
  RSX: { label: 'Đất rừng sản xuất', fill: '#D4E157', stroke: '#827717' },
  CLN: { label: 'Đất trồng cây lâu năm', fill: '#FFB74D', stroke: '#E65100' },
  'ODT+CLN': { label: 'Đất ở đô thị + cây lâu năm', fill: '#F06292', stroke: '#880E4F' },
  'ODT+CLN+NTS': { label: 'Đất ở đô thị + CLN + ao', fill: '#CE93D8', stroke: '#6A1B9A' },
  ODT: { label: 'Đất ở tại đô thị', fill: '#EC407A', stroke: '#880E4F' },
  'ONT+CLN': { label: 'Đất ở + cây lâu năm (mã nông thôn)', fill: '#F8BBD0', stroke: '#AD1457' },
  'ONT+CLN+NTS': { label: 'Đất ở + CLN + ao (mã nông thôn)', fill: '#E1BEE7', stroke: '#6A1B9A' },
  HNK: { label: 'Đất trồng cây hằng năm khác', fill: '#FFF176', stroke: '#F9A825' },
  LUK: { label: 'Đất trồng lúa còn lại', fill: '#FFE082', stroke: '#FF8F00' },
  LUC: { label: 'Đất chuyên trồng lúa', fill: '#FFCA28', stroke: '#FF6F00' },
  NTS: { label: 'Đất nuôi trồng thủy sản', fill: '#81D4FA', stroke: '#0277BD' },
  NTD: { label: 'Đất nghĩa trang, nhà tang lễ', fill: '#90A4AE', stroke: '#263238' },
  SKC: { label: 'Đất cơ sở sản xuất phi nông nghiệp', fill: '#B39DDB', stroke: '#4527A0' },
  TMD: { label: 'Đất thương mại, dịch vụ', fill: '#FF8A80', stroke: '#B71C1C' },
  DKV: { label: 'Đất sinh hoạt cộng đồng', fill: '#4FC3F7', stroke: '#01579B' },
  DRA: { label: 'Đất công trình xử lý chất thải', fill: '#A1887F', stroke: '#3E2723' },
  BCS: { label: 'Đất bằng chưa sử dụng', fill: '#BDBDBD', stroke: '#424242' },
};
const QLSD = {
  1: { label: 'Công ty đã quản lý (giao khoán đất)', fill: '#FFD54F', stroke: '#FF6F00' },
  0: { label: 'Công ty không quản lý, sử dụng', fill: '#90A4AE', stroke: '#263238' },
};
const KHOAN = {
  co: { label: 'Có HĐ giao khoán đất (Cty CP chè Bắc Sơn)', fill: '#26A69A', stroke: '#004D40' },
  khong: { label: 'Không có HĐ giao khoán', fill: '#EEEEEE', stroke: '#757575' },
};
const DIEU_CHINH = {
  co: { label: 'Điều chỉnh theo ý kiến phường', fill: '#FF7043', stroke: '#BF360C' },
  khong: { label: 'Giữ phương án gốc', fill: '#E0E0E0', stroke: '#757575' },
};
/* Mã loại đất ghi trong phụ lục QĐ thu hồi và trên BĐĐC (gồm cả mã cũ trước TT 08/2024) */
const MA_DAT = {
  RSX: { label: 'Đất rừng sản xuất', fill: '#D4E157', stroke: '#827717' },
  CLN: { label: 'Đất trồng cây lâu năm', fill: '#FFB74D', stroke: '#E65100' },
  'ONT+CLN': { label: 'Đất ở + đất trồng cây lâu năm', fill: '#F06292', stroke: '#880E4F' },
  'ONT+CLN+NTS': { label: 'Đất ở + cây lâu năm + ao', fill: '#CE93D8', stroke: '#6A1B9A' },
  ONT: { label: 'Đất ở tại nông thôn', fill: '#EC407A', stroke: '#880E4F' },
  HNK: { label: 'Đất trồng cây hằng năm khác', fill: '#FFF176', stroke: '#F9A825' },
  BHK: { label: 'Đất bằng trồng cây hằng năm khác (mã cũ)', fill: '#FFF59D', stroke: '#F9A825' },
  LUK: { label: 'Đất trồng lúa nước còn lại', fill: '#FFE082', stroke: '#FF8F00' },
  LUC: { label: 'Đất chuyên trồng lúa nước', fill: '#FFCA28', stroke: '#FF6F00' },
  NTS: { label: 'Đất nuôi trồng thủy sản', fill: '#81D4FA', stroke: '#0277BD' },
  NTD: { label: 'Đất nghĩa trang, nghĩa địa', fill: '#90A4AE', stroke: '#263238' },
  SKC: { label: 'Đất cơ sở sản xuất phi nông nghiệp', fill: '#B39DDB', stroke: '#4527A0' },
  DSH: { label: 'Đất sinh hoạt cộng đồng (mã cũ)', fill: '#4FC3F7', stroke: '#01579B' },
  BCS: { label: 'Đất bằng chưa sử dụng', fill: '#BDBDBD', stroke: '#424242' },
};
const MA_NONE = { label: 'Không có trên BĐĐC', fill: '#FFFFFF', stroke: '#D50000' };
const maDat = c => c ? (MA_DAT[c] || { label: c, fill: '#E0E0E0', stroke: '#616161' }) : MA_NONE;

/* Chế độ xem: Hiện trạng / Phương án, mỗi chế độ có các kiểu tô màu */
const MODES = {
  ht: { qd: 'Theo QĐ thu hồi', cl: 'Chênh lệch QĐ – BĐĐC', bd: 'Theo BĐĐC', hinhthuc: 'Hình thức sử dụng', chu: 'Chủ thể', loai: 'Loại đất thực tế', khoan: 'HĐ giao khoán' },
  pa: { pa: 'Hướng xử lý', dc: 'Điều chỉnh của phường' },
};
/* Đối chiếu diện tích theo QĐ thu hồi với BĐĐC */
const CL = {
  K:  { label: 'Khớp diện tích', fill: '#C8E6C9', stroke: '#2E7D32' },
  T:  { label: 'Lệch trong ngưỡng sai số', fill: '#FFF59D', stroke: '#F9A825' },
  'V+': { label: 'BĐĐC lớn hơn QĐ (vượt ngưỡng)', fill: '#FF8A65', stroke: '#BF360C' },
  'V-': { label: 'BĐĐC nhỏ hơn QĐ (vượt ngưỡng)', fill: '#64B5F6', stroke: '#0D47A1' },
  N:  { label: 'Không có trên BĐĐC', fill: '#FFFFFF', stroke: '#D50000' },
};
const clOf = p => {
  if (p.lop === 'ln') return 'N';
  const d = p.danh_gia || '';
  if (d.startsWith('Khớp')) return 'K';
  if (d.includes('trong ngưỡng')) return 'T';
  return (+p.dt_bd || 0) > p.dt_qd ? 'V+' : 'V-';
};
const dtLech = p => p.lop === 'ln' ? null : (+p.dt_bd || 0) - (+p.dt_qd || 0);
const BD_NGUON = { 'Khu vực 1': 'BĐĐC xã Vinh Sơn cũ chỉnh lý năm 2018, duyệt 2019', 'Khu vực 2': 'BĐĐC xã Vinh Sơn cũ chỉnh lý năm 2018, duyệt 2019' };
function clGiaiThich(p) {
  const c = clOf(p), khacLoai = (p.danh_gia || '').includes('khác loại');
  const nn = {
    K: 'Diện tích theo QĐ thu hồi trùng với BĐĐC.',
    T: 'Sai số đo đạc, tính toán diện tích giữa số liệu lập phụ lục QĐ thu hồi và BĐĐC, nằm trong hạn sai cho phép.',
    'V+': 'Số liệu lập phụ lục QĐ thu hồi và BĐĐC không cùng thời điểm; ranh thửa trên BĐĐC rộng hơn — phần diện tích Công ty bàn giao (theo QĐ) chỉ là một phần thửa BĐĐC.',
    'V-': 'Số liệu lập phụ lục QĐ thu hồi và BĐĐC không cùng thời điểm; thửa trên BĐĐC đã được chỉnh lý, tách thửa (chủ yếu do cấp GCN, thu hồi dự án) nên nhỏ hơn diện tích ghi trong QĐ.',
    N: 'Thửa có trong phụ lục QĐ thu hồi nhưng không có số liệu trên BĐĐC.',
  }[c];
  const hx = {
    K: 'Lập phương án theo diện tích QĐ; cấp GCN theo số liệu BĐĐC.',
    T: 'Lập phương án theo diện tích QĐ; khi cấp GCN sử dụng số liệu BĐĐC.',
    'V+': 'Lập phương án theo diện tích QĐ; khi lập hồ sơ cấp GCN trích đo xác định phần thửa thuộc diện tích bàn giao. Trường hợp do sai số số liệu lập QĐ: UBND phường đề nghị điều chỉnh phụ lục QĐ thu hồi theo BĐĐC.',
    'V-': 'Lập phương án theo diện tích QĐ; đối soát hồ sơ GCN, biến động thửa; UBND phường đề nghị điều chỉnh phụ lục QĐ thu hồi theo số liệu BĐĐC.',
    N: 'Trích đo địa chính bổ sung, chỉnh lý BĐĐC sau công khai lấy ý kiến; cập nhật diện tích, ranh giới vào phương án.',
  }[c];
  return { c, nn: nn + (khacLoai ? ' Loại đất trên BĐĐC khác phụ lục QĐ.' : ''), hx };
}

/* Hình thức quản lý, sử dụng đất hiện nay */
const HTSD = {
  ho_gcn:   { label: 'Hộ đang sử dụng, đã được cấp GCN (toàn bộ hoặc một phần)', fill: '#FFB74D', stroke: '#E65100' },
  ho:       { label: 'Hộ tự sử dụng, không có HĐ giao khoán, chưa cấp GCN', fill: '#FFE0B2', stroke: '#EF6C00' },
  ho_khoan: { label: 'Hộ nhận khoán đất của Nông trường / Cty CP chè Bắc Sơn', fill: '#80CBC4', stroke: '#00695C' },
  ho_vp:    { label: 'Hộ tự ý xây dựng trên đất nhận khoán từ 01/7/2014', fill: '#EF9A9A', stroke: '#B71C1C' },
  ubnd:     { label: 'UBND xã Vinh Sơn (cũ), tổ chức chính trị – xã hội đứng tên', fill: '#B0BEC5', stroke: '#37474F' },
  tc:       { label: 'Tổ chức kinh tế sử dụng', fill: '#B39DDB', stroke: '#4527A0' },
  cd:       { label: 'Cộng đồng dân cư sử dụng', fill: '#4FC3F7', stroke: '#01579B' },
  cxd:      { label: 'Chưa xác định người sử dụng', fill: '#E0E0E0', stroke: '#616161' },
};
function htsdOf(p) {
  const c = p.chu_the || '';
  if (c.startsWith('Hộ')) {
    if (p.vi_pham) return 'ho_vp';
    if (coKhoan(p)) return 'ho_khoan';
    return p.da_gcn ? 'ho_gcn' : 'ho';
  }
  if (c.startsWith('UBND') || c.startsWith('Đoàn')) return 'ubnd';
  if (c.startsWith('Tổ chức')) return 'tc';
  if (c.startsWith('Cộng đồng')) return 'cd';
  return 'cxd';
}

const LOAI_OTHER = { label: 'Loại khác', fill: '#E0E0E0', stroke: '#616161' };
const LD_NAMES = Object.fromEntries(Object.entries({ ...MA_DAT, ...LOAI }).map(([k, v]) => [k, v.label]));
const CHU = {
  'Hộ gia đình, cá nhân': { fill: '#FFCC80', stroke: '#E65100' },
  'UBND xã Vinh Sơn (cũ) đứng tên': { fill: '#B0BEC5', stroke: '#37474F' },
  'Đoàn Thanh niên xã (theo BB 2020)': { fill: '#CFD8DC', stroke: '#455A64' },
  'Tổ chức kinh tế (Công ty CP công nghiệp Hải Âu)': { fill: '#B39DDB', stroke: '#4527A0' },
  'Cộng đồng dân cư xóm Bờ Lở': { fill: '#4FC3F7', stroke: '#01579B' },
  'Chưa xác định người sử dụng': { fill: '#E0E0E0', stroke: '#616161' },
};
const XA_ORDER = ['Khu vực 1', 'Khu vực 2'];
const XA_LABEL = { 'Khu vực 1': 'KV1 – Cty Lâm nghiệp TN (QĐ 671)', 'Khu vực 2': 'KV2 – Cty TNHH May Bắc Sơn (QĐ 43)' };
const VIEWS = ['view-map', 'view-table', 'view-dashboard', 'view-report', 'view-help', 'view-slides'];
const LN_STROKE = '#FF1744';

/* ============================================================================
 * STATE
 * ============================================================================ */
const state = {
  features: [], byId: {}, edits: {},
  map: null, layers: { dc: null, ln: null }, layerById: {}, selectedId: null,
  view: 'pa', colorMode: 'pa', lastMode: { ht: 'qd', pa: 'pa' },
  filters: { pa: new Set(Object.keys(PA)), xa: new Set(XA_ORDER), chu: new Set(Object.keys(CHU)),
             qlsd: new Set(['1', '0']), loai: new Set(Object.keys(LOAI)), thon: '',
             showDc: true, showLn: true, onlyB12: false, onlyQhc: false, onlyDc: false, onlyNhieu: false, onlyYk: false, search: '' },
  table: { sortKey: 'tt', sortDir: 'asc', page: 1, pageSize: 50, searchText: '', filterXa: '', filterNhom: '', filterLop: '' },
};

const fmt = (n, d = 1) => (+n || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
const ha = (m2, d = 2) => ((+m2 || 0) / 10000).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nhomOf = p => PA[p.pa_chinh] || PA_NONE;
const PA_USED = () => Object.keys(PA).filter(k => state.features.some(f => (f.properties.pa || {})[k]));
const paKeys = p => Object.keys(p.pa || {}).sort((a, b) => p.pa[b] - p.pa[a]);
const paText = p => paKeys(p).map(k => `${PA[k].short}: ${fmt(p.pa[k])}`).join('; ');
const coKhoan = p => /^Có/.test(p.tt_khoan || '');
const pct = x => (x * 100).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const isNum = v => typeof v === 'number' && isFinite(v);

function props(f) {
  const p = f.properties, ed = state.edits[p.id];
  return ed ? { ...p, yk: ed } : p;
}

/* ============================================================================
 * INIT
 * ============================================================================ */
async function init() {
  loadEdits();
  await loadData();
  if (!state.features.length) return;
  buildFilters();
  initMap();
  initNav();
  initTableControls();
  initMobileBehavior();
  fillHelp();
  updateCounts();
}

function loadEdits() {
  try { state.edits = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch (e) { state.edits = {}; }
}
function saveEdits() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.edits)); }

async function fetchJson(name) {
  for (const u of ['data/' + name, name]) {
    try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) { /* thử tiếp */ }
  }
  return null;
}

async function loadData() {
  const loadingEl = document.getElementById('map-loading');
  const [dc, ln] = await Promise.all([fetchJson('diachinh.geojson'), fetchJson('thua_bosung.geojson')]);
  if (!dc) {
    loadingEl.innerHTML = '<div style="color:var(--danger);text-align:center">⚠️ Không tải được data/diachinh.geojson<br><small style="color:var(--text-secondary);font-weight:normal">Kiểm tra thư mục data đã upload đủ 2 file chưa</small></div>';
    return;
  }
  const all = [...dc.features, ...(ln ? ln.features : [])];
  if (OFFSET.dLat || OFFSET.dLon) {
    const shift = c => typeof c[0] === 'number' ? [c[0] + OFFSET.dLon, c[1] + OFFSET.dLat] : c.map(shift);
    all.forEach(f => { if (f.geometry) f.geometry.coordinates = shift(f.geometry.coordinates); });
  }
  state.features = all.sort((a, b) => a.properties.tt - b.properties.tt);
  state.features.forEach(f => state.byId[f.properties.id] = f);
  document.getElementById('total-count').textContent = fmt(state.features.length, 0);
}

/* ============================================================================
 * FILTER UI
 * ============================================================================ */
function filterRow(key, value, label, fill, stroke) {
  return `<label class="filter-row">
    <input type="checkbox" data-filter="${key}" value="${esc(value)}" checked>
    <span class="swatch" style="background:${fill};border:0.5px solid ${stroke}"></span>
    <span>${label}</span>
    <span class="count" data-count="${key}-${esc(value)}">—</span>
  </label>`;
}

function buildFilters() {
  const used = k => state.features.some(f => (f.properties.pa || {})[k]);
  document.getElementById('filter-pa').innerHTML =
    Object.entries(PA).filter(([k]) => used(k)).map(([k, v]) => filterRow('pa', k, v.short, v.fill, v.stroke)).join('');
  document.getElementById('filter-xa').innerHTML = XA_ORDER.map(x => filterRow('xa', x, XA_LABEL[x], '#fff', '#999')).join('');
  document.getElementById('filter-qlsd').innerHTML = Object.entries(QLSD).map(([k, v]) => filterRow('qlsd', k, v.label, v.fill, v.stroke)).join('');
  document.getElementById('filter-chu').innerHTML = Object.entries(CHU).map(([k, v]) => filterRow('chu', k, k, v.fill, v.stroke)).join('');
  document.getElementById('filter-loai').innerHTML = Object.entries(LOAI).filter(([k]) => state.features.some(f => f.properties.loai === k))
    .map(([k, v]) => filterRow('loai', k, `${k} – ${v.label}`, v.fill, v.stroke)).join('');
  const thons = [...new Set(state.features.map(f => f.properties.thon).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  const selThon = document.getElementById('filter-thon');
  selThon.innerHTML = '<option value="">Tất cả thôn, xóm</option>' + thons.map(t => `<option>${esc(t)}</option>`).join('') + '<option value="-">(Chưa ghi thôn, xóm)</option>';
  selThon.addEventListener('change', e => { state.filters.thon = e.target.value; applyFilter(); });

  document.querySelectorAll('[data-filter]').forEach(cb => cb.addEventListener('change', e => {
    const { filter } = e.target.dataset;
    e.target.checked ? state.filters[filter].add(e.target.value) : state.filters[filter].delete(e.target.value);
    applyFilter();
  }));
  document.querySelectorAll('[data-all]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const key = a.dataset.all, boxes = document.querySelectorAll(`[data-filter="${key}"]`);
    const on = [...boxes].some(b => !b.checked);
    boxes.forEach(b => { b.checked = on; on ? state.filters[key].add(b.value) : state.filters[key].delete(b.value); });
    applyFilter();
  }));
  [['layer-dc', 'showDc'], ['layer-ln', 'showLn'], ['only-b12', 'onlyB12'], ['only-qhc', 'onlyQhc'], ['only-dc', 'onlyDc'], ['only-nhieu', 'onlyNhieu'], ['only-yk', 'onlyYk']].forEach(([id, k]) =>
    document.getElementById(id).addEventListener('change', e => { state.filters[k] = e.target.checked; applyFilter(); }));
  document.getElementById('btn-reset').addEventListener('click', resetFilters);

  const si = document.getElementById('search-input');
  si.addEventListener('input', e => { state.filters.search = e.target.value.trim(); applyFilter(); });
  si.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const hit = state.features.find(passesFilter);
    if (hit) selectThua(hit.properties.id);
  });

  document.querySelectorAll('.view-switch button').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  renderModeButtons();

  document.getElementById('table-xa').innerHTML += XA_ORDER.map(x => `<option value="${x}">${XA_LABEL[x]}</option>`).join('');
  document.getElementById('table-nhom').innerHTML += Object.entries(PA).filter(([k]) => used(k)).map(([k, v]) => `<option value="${k}">${v.short}</option>`).join('');
}

/* Chuyển Hiện trạng ↔ Phương án */
function setView(view) {
  state.lastMode[state.view] = state.colorMode;
  state.view = view;
  state.colorMode = state.lastMode[view];
  document.querySelectorAll('.view-switch button').forEach(x => x.classList.toggle('active', x.dataset.view === view));
  document.getElementById('app-root').dataset.view = view;
  renderModeButtons();
  restyleAll(); renderLegend(); renderStats();
  if (state.selectedId) renderThuaDetail(state.byId[state.selectedId]);
}
function renderModeButtons() {
  const html = Object.entries(MODES[state.view]).map(([k, lb]) =>
    `<button class="${k === state.colorMode ? 'active' : ''}" data-mode="${k}">${lb}</button>`).join('');
  document.querySelectorAll('.color-mode').forEach(el => {
    el.innerHTML = html;
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      state.colorMode = b.dataset.mode;
      renderModeButtons(); restyleAll(); renderLegend(); renderStats();
    }));
  });
}

function resetFilters() {
  const fl = state.filters;
  fl.pa = new Set(Object.keys(PA)); fl.xa = new Set(XA_ORDER); fl.chu = new Set(Object.keys(CHU));
  fl.qlsd = new Set(['1', '0']); fl.loai = new Set(Object.keys(LOAI)); fl.thon = ''; fl.search = '';
  Object.assign(fl, { showDc: true, showLn: true, onlyB12: false, onlyQhc: false, onlyDc: false, onlyNhieu: false, onlyYk: false });
  document.querySelectorAll('[data-filter]').forEach(b => b.checked = true);
  ['layer-dc', 'layer-ln'].forEach(id => document.getElementById(id).checked = true);
  ['only-b12', 'only-qhc', 'only-dc', 'only-nhieu', 'only-yk'].forEach(id => document.getElementById(id).checked = false);
  document.getElementById('filter-thon').value = '';
  document.getElementById('search-input').value = '';
  applyFilter();
}

function matchSearch(p, s) {
  if (!s) return true;
  const m = s.match(/^(\d+)\s*[\/\-\s]\s*(\d+)$/);
  if (m) return (p.tbd === +m[1] && p.thua === +m[2]) || (p.to_qd === +m[1] && p.thua_qd === +m[2]);
  const hay = `${p.ten || ''} ${p.ten_bd || ''} ${p.thon || ''} ${p.ma} ${p.loai} ${p.tbd}/${p.thua}`.toLowerCase();
  return hay.includes(s.toLowerCase());
}

function passesFilter(f) {
  const p = f.properties, fl = state.filters;
  if (p.lop === 'ln' ? !fl.showLn : !fl.showDc) return false;
  if (!paKeys(p).some(k => fl.pa.has(k))) return false;
  if (!fl.xa.has(p.xa_cu)) return false;
  if (!fl.qlsd.has(String(p.qlsd ? 1 : 0))) return false;
  if (CHU[p.chu_the] && !fl.chu.has(p.chu_the)) return false;
  if (LOAI[p.loai] && !fl.loai.has(p.loai)) return false;
  if (fl.thon && (fl.thon === '-' ? p.thon : p.thon !== fl.thon)) return false;
  if (fl.onlyB12 && !p.b12) return false;
  if (fl.onlyQhc && !p.da_gcn) return false;
  if (fl.onlyDc && !p.dc_xa) return false;
  if (fl.onlyNhieu && paKeys(p).length < 2) return false;
  if (fl.onlyYk && !state.edits[p.id]) return false;
  return matchSearch(p, fl.search);
}

function updateCounts() {
  const c = {};
  let b12 = 0, qhc = 0, dc = 0, ln = 0, dcx = 0, nhieu = 0;
  state.features.forEach(f => {
    const p = f.properties;
    const pairs = [['xa', p.xa_cu], ['chu', p.chu_the], ['qlsd', p.qlsd ? 1 : 0], ['loai', p.loai]];
    paKeys(p).forEach(k => pairs.push(['pa', k]));
    pairs.forEach(([k, v]) => c[`${k}-${v}`] = (c[`${k}-${v}`] || 0) + 1);
    if (p.b12) b12++;
    if (p.da_gcn) qhc++;
    if (p.dc_xa) dcx++;
    if (paKeys(p).length > 1) nhieu++;
    p.lop === 'ln' ? ln++ : dc++;
  });
  document.querySelectorAll('[data-count]').forEach(el => el.textContent = fmt(c[el.dataset.count] || 0, 0));
  document.getElementById('count-b12').textContent = b12;
  document.getElementById('count-qhc').textContent = qhc;
  document.getElementById('count-dc-xa').textContent = dcx;
  document.getElementById('count-nhieu').textContent = nhieu;
  document.getElementById('count-dc').textContent = dc;
  document.getElementById('count-ln').textContent = ln;
  document.getElementById('count-yk').textContent = Object.keys(state.edits).filter(id => state.byId[id]).length;
}

/* ============================================================================
 * MAP
 * ============================================================================ */
function initMap() {
  if (typeof L === 'undefined') {
    document.getElementById('map-loading').innerHTML = '⚠️ Không tải được Leaflet. Kiểm tra Internet.';
    return;
  }
  state.map = L.map('map', { zoomControl: true, preferCanvas: true, fadeAnimation: false }).setView([21.55, 105.74], 13);

  const google = L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', { subdomains: '0123', maxZoom: 21, attribution: '© Google' });
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 21, maxNativeZoom: 19, attribution: '© Esri' });
  const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 21, maxNativeZoom: 19, attribution: '© OpenStreetMap' });
  google.addTo(state.map);
  L.control.layers({ 'Ảnh vệ tinh + nhãn (Google)': google, 'Ảnh vệ tinh (Esri)': satellite, 'OpenStreetMap': osm }, {}, { position: 'topleft' }).addTo(state.map);
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(state.map);

  /* Nút phóng bản đồ toàn màn hình */
  const FsCtl = L.Control.extend({
    options: { position: 'topleft' },
    onAdd() {
      const d = L.DomUtil.create('div', 'leaflet-bar fs-ctl');
      d.innerHTML = '<a href="#" title="Phóng bản đồ toàn màn hình" role="button">⛶</a>';
      L.DomEvent.disableClickPropagation(d);
      d.firstChild.addEventListener('click', e => { e.preventDefault(); toggleMapFull(); });
      return d;
    },
  });
  state.map.addControl(new FsCtl());
  document.getElementById('btn-exit-full').addEventListener('click', () => toggleMapFull(false));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setMapFull(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('view-map').classList.contains('map-full')) toggleMapFull(false); });

  // Lớp 8 thửa nằm trên pane riêng, cao hơn lớp BĐĐC → luôn nổi bên trên, click được
  state.map.createPane('lnPane');
  state.map.getPane('lnPane').style.zIndex = 450;
  const lnRenderer = L.canvas({ pane: 'lnPane', tolerance: 3 });

  const onEach = (f, layer) => {
    state.layerById[f.properties.id] = layer;
    layer.on('click', e => { L.DomEvent.stopPropagation(e); selectThua(f.properties.id); });
    const p = f.properties;
    layer.bindTooltip(labelOf(p), {
      permanent: true, direction: 'center', className: 'thua-label' + (p.lop === 'ln' ? ' thua-label-ln' : ''), interactive: false,
    });
  };
  const dcFeats = state.features.filter(f => f.geometry && f.properties.lop !== 'ln');
  const lnFeats = state.features.filter(f => f.geometry && f.properties.lop === 'ln');
  state.layers.dc = L.geoJSON(dcFeats, { style: styleFor, onEachFeature: onEach }).addTo(state.map);
  state.layers.ln = L.geoJSON(lnFeats, { style: styleFor, onEachFeature: onEach, pane: 'lnPane', renderer: lnRenderer }).addTo(state.map);

  state.map.fitBounds(state.layers.dc.getBounds(), { padding: [20, 20] });
  const updLabels = () => state.map.getContainer().classList.toggle('show-labels', state.map.getZoom() >= 17);
  state.map.on('zoomend', updLabels); updLabels();

  const box = document.getElementById('coord-box');
  const hasProj = typeof proj4 !== 'undefined';
  state.map.on('mousemove', e => {
    const { lat, lng } = e.latlng;
    let s = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    if (hasProj) {
      const [x, y] = proj4('EPSG:4326', VN2000_TN, [lng - OFFSET.dLon, lat - OFFSET.dLat]);
      s += ` • VN-2000: X=${y.toFixed(2)} Y=${x.toFixed(2)}`;
    }
    box.textContent = s;
  });

  document.getElementById('map-loading').classList.add('hidden');
  renderLegend();
  applyFilter();
}

function colorOf(p) {
  switch (state.colorMode) {
    case 'loai': return LOAI[p.loai] || LOAI_OTHER;
    case 'cl': return CL[clOf(p)];
    case 'hinhthuc': return HTSD[htsdOf(p)];
    case 'qd': return maDat(p.loai_qd);
    case 'bd': return maDat(p.lop === 'ln' ? null : p.loai_bd);
    case 'chu': return CHU[p.chu_the] || LOAI_OTHER;
    case 'qlsd': return QLSD[p.qlsd ? 1 : 0];
    case 'khoan': return coKhoan(p) ? KHOAN.co : KHOAN.khong;
    case 'dc': return p.dc_xa ? DIEU_CHINH.co : DIEU_CHINH.khong;
    default: return nhomOf(p);
  }
}
/* Nhãn thửa: dòng 1 theo chế độ xem, dòng 2 (tên chủ sử dụng) */
function tenNgan(p) {
  let t = (p.ten || p.ten_bd || '').trim();
  if (!t) return '';
  t = t.replace(/^Ban Quản lý rừng và BTTN.*/i, 'Ban QLR&BTTN').replace(/^Trung tâm Cai nghiện.*/i, 'Trung tâm Cai nghiện');
  return t.length > 32 ? t.slice(0, 30).trim() + '…' : t;
}
function labelOf(p) {
  const t = tenNgan(p);
  return esc(labelBase(p)) + (t ? `<br><span class="lb-ten">(${esc(t)})</span>` : '');
}
function labelBase(p) {
  const so = `${p.tbd}/${p.thua}`, w = p.lop === 'ln' ? '⚠ ' : '';
  if (state.view === 'ht') {
    if (state.colorMode === 'qd') return `${w}${p.loai_qd || '?'} - ${p.to_qd}/${p.thua_qd}`;
    if (state.colorMode === 'bd') return p.lop === 'ln' ? `⚠ ${so}` : `${p.loai_bd || '?'} - ${so}`;
    if (state.colorMode === 'cl') { const d = dtLech(p); return d === null ? `⚠ ${so}` : `${so} ${d > 0 ? '+' : ''}${fmt(d, 0)} m²`; }
    return `${w}${p.loai} - ${so}`;
  }
  const ks = paKeys(p);
  return `${w}${so}${ks.length ? ' • ' + ks.map(k => PA[k].ab).join('+') : ''}`;
}

function styleFor(f) {
  const p = f.properties, c = colorOf(p), sel = p.id === state.selectedId;
  if (p.lop === 'ln') {
    return { fillColor: c.fill, fillOpacity: 0.35, color: sel ? '#FFEB3B' : LN_STROKE, weight: sel ? 5 : 4, opacity: 1, dashArray: null };
  }
  return {
    fillColor: c.fill, fillOpacity: 0.55,
    color: sel ? '#FFEB3B' : (p.b12 ? '#FF6D00' : c.stroke),
    weight: sel ? 3 : (p.b12 ? 1.8 : 0.8),
    dashArray: p.b12 && !sel ? '5,4' : null, opacity: 1,
  };
}

/* Toàn màn hình: dùng Fullscreen API; điện thoại không hỗ trợ (iPhone) thì phủ kín cửa sổ */
function setMapFull(on) {
  document.getElementById('view-map').classList.toggle('map-full', on);
  document.body.classList.toggle('map-full-on', on);
  setTimeout(() => state.map.invalidateSize(), 120);
}
function toggleMapFull(force) {
  const el = document.getElementById('view-map');
  const on = force === undefined ? !el.classList.contains('map-full') : force;
  if (on) {
    setMapFull(true);
    if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
  } else {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setMapFull(false);
  }
}

function restyleAll() {
  Object.values(state.layerById).forEach(l => {
    l.setStyle(styleFor(l.feature));
    if (l.getTooltip()) l.setTooltipContent(labelOf(l.feature.properties));
  });
}

function groupOf(f) { return f.properties.lop === 'ln' ? state.layers.ln : state.layers.dc; }

function applyFilter() {
  let n = 0, a = 0;
  state.features.forEach(f => {
    const l = state.layerById[f.properties.id], g = groupOf(f);
    if (passesFilter(f)) {
      n++; a += f.properties.dt;
      if (l && !g.hasLayer(l)) { g.addLayer(l); l.setStyle(styleFor(f)); }
    } else if (l && g.hasLayer(l)) g.removeLayer(l);
  });
  document.getElementById('visible-count').textContent = fmt(n, 0);
  document.getElementById('visible-ha').textContent = ha(a);
  renderStats();
}

/* Thống kê nhanh theo bộ lọc đang chọn — diện tích tách theo từng hướng (không theo hướng chính) */
function renderStats() {
  const el = document.getElementById('quick-stats');
  if (!el) return;
  const fs = state.features.filter(passesFilter).map(f => f.properties);
  const total = fs.reduce((s, p) => s + (+p.dt || 0), 0);
  let rows, title;
  if (state.view === 'pa') {
    title = 'Diện tích theo hướng xử lý';
    const agg = {}, cnt = {};
    fs.forEach(p => Object.entries(p.pa || {}).forEach(([k, v]) => { agg[k] = (agg[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; }));
    rows = Object.keys(PA).filter(k => agg[k]).map(k => [PA[k], `${PA[k].muc}. ${PA[k].short}`, cnt[k], agg[k]]);
  } else {
    const m = state.colorMode;
    const key = { qd: p => p.loai_qd || '', bd: p => p.lop === 'ln' ? '' : (p.loai_bd || ''), cl: clOf, hinhthuc: htsdOf, chu: p => p.chu_the || '', qlsd: p => p.qlsd ? 1 : 0, khoan: p => coKhoan(p) ? 'co' : 'khong' }[m] || (p => p.loai);
    const col = { qd: maDat, bd: maDat, cl: k => CL[k], hinhthuc: k => HTSD[k], chu: k => CHU[k] || LOAI_OTHER, qlsd: k => QLSD[k], khoan: k => KHOAN[k] }[m] || (k => LOAI[k] || LOAI_OTHER);
    const named = ['cl', 'hinhthuc', 'chu', 'qlsd', 'khoan'].includes(m);
    title = { qd: 'Diện tích theo loại đất ghi trong QĐ thu hồi', bd: 'Diện tích (theo QĐ) của thửa, theo loại đất trên BĐĐC', cl: 'Đối chiếu diện tích QĐ – BĐĐC (diện tích theo QĐ)', hinhthuc: 'Diện tích theo hình thức quản lý, sử dụng', chu: 'Diện tích theo chủ thể đang sử dụng', qlsd: 'Diện tích theo tình trạng QLSD của Công ty', khoan: 'Diện tích theo hợp đồng giao khoán' }[m] || 'Diện tích theo loại đất thực tế';
    const g = {};
    fs.forEach(p => { const k = key(p); (g[k] = g[k] || [0, 0]); g[k][0]++; g[k][1] += +p.dt || 0; });
    rows = Object.entries(g).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, a]]) => [col(k), named ? (col(k).label || k) : (k ? `${k} – ${col(k).label}` : col(k).label), n, a]);
  }
  el.innerHTML = `<div class="qs-title">${title}</div>` + (rows.length ? rows.map(([c, lb, n, a]) => `
    <div class="qs-row" title="${esc(lb)}: ${fmt(a)} m²">
      <div class="qs-label"><span class="swatch" style="background:${c.fill};border:0.5px solid ${c.stroke}"></span><span>${esc(lb)}</span></div>
      <div class="qs-val"><strong>${ha(a)}</strong> ha <small>• ${n} thửa</small></div>
      <div class="qs-bar"><span style="width:${total ? (a / total * 100).toFixed(1) : 0}%;background:${c.stroke}"></span></div>
    </div>`).join('') : '<div class="qs-empty">Không có thửa nào thỏa bộ lọc</div>') +
    `<div class="qs-total">Cộng: <strong>${fs.length}</strong> thửa • <strong>${ha(total)}</strong> ha</div>`;
}

function renderLegend() {
  const el = document.getElementById('map-legend');
  let title, items;
  const has = fn => k => state.features.some(f => fn(f.properties, k));
  switch (state.colorMode) {
    case 'loai': title = 'Hiện trạng — loại đất (TT 08/2024)'; items = Object.entries(LOAI).filter(([k]) => has((p, x) => p.loai === x)(k)).map(([k, v]) => [`${k} – ${v.label}`, v]); break;
    case 'qd': title = 'Loại đất theo phụ lục QĐ thu hồi'; items = Object.entries(MA_DAT).filter(([k]) => has((p, x) => p.loai_qd === x)(k)).map(([k, v]) => [`${k} – ${v.label}`, v]); break;
    case 'bd': title = 'Loại đất theo bản đồ địa chính'; items = Object.entries(MA_DAT).filter(([k]) => has((p, x) => p.lop !== 'ln' && p.loai_bd === x)(k)).map(([k, v]) => [`${k} – ${v.label}`, v]); break;
    case 'cl': title = 'Chênh lệch diện tích QĐ thu hồi – BĐĐC'; items = Object.entries(CL).filter(([k]) => k !== 'N').map(([k, v]) => [`${v.label} (${state.features.filter(f => clOf(f.properties) === k).length})`, v]); break;
    case 'hinhthuc': title = 'Hình thức quản lý, sử dụng đất hiện nay'; items = Object.entries(HTSD).filter(([k]) => has((p, x) => htsdOf(p) === x)(k)).map(([, v]) => [v.label, v]); break;
    case 'chu': title = 'Hiện trạng — chủ thể quản lý, sử dụng'; items = Object.entries(CHU).map(([k, v]) => [k, v]); break;
    case 'qlsd': title = 'Hiện trạng — tình trạng quản lý, sử dụng'; items = Object.values(QLSD).map(v => [v.label, v]); break;
    case 'khoan': title = 'Hiện trạng — hợp đồng khoán'; items = Object.values(KHOAN).map(v => [v.label, v]); break;
    case 'dc': title = 'Phương án — điều chỉnh theo ý kiến phường'; items = Object.values(DIEU_CHINH).map(v => [v.label, v]); break;
    default: title = 'Phương án — hướng xử lý chính'; items = Object.entries(PA).filter(([k]) => has((p, x) => p.pa_chinh === x)(k)).map(([, v]) => [`${v.muc}. ${v.short}`, v]);
  }
  el.innerHTML = `<div style="font-weight:500;margin-bottom:4px">${title}</div>` +
    items.map(([lb, c]) => `<div class="legend-row"><span class="swatch" style="background:${c.fill};border:0.5px solid ${c.stroke}"></span>${lb}</div>`).join('') +
    `<div class="legend-row" style="margin-top:4px"><span class="swatch" style="background:rgba(255,23,68,.15);border:2.5px solid ${LN_STROKE}"></span><strong>Thửa không có trên BĐĐC</strong></div>` +
    `<div class="legend-row"><span class="swatch" style="background:transparent;border:1.5px dashed #FF6D00"></span>Sai khác lớn QĐ – BĐĐC</div>` +
    `<div class="legend-row" style="color:var(--text-secondary)">${state.features.filter(f => !f.geometry).length} thửa chưa có ranh trên bản đồ (KV2) — xem ở Tra cứu, Thống kê</div>`;
}

function selectThua(id) {
  const f = state.byId[id];
  if (!f) return;
  const prev = state.selectedId;
  state.selectedId = id;
  if (prev && state.layerById[prev]) state.layerById[prev].setStyle(styleFor(state.byId[prev]));
  const layer = state.layerById[id];
  if (layer) {
    layer.setStyle(styleFor(f));
    if (groupOf(f).hasLayer(layer)) layer.bringToFront();
    state.map.fitBounds(layer.getBounds(), { padding: [60, 60], maxZoom: 18 });
  } else if (typeof toast === 'function') toast('Thửa chưa có ranh trên bản đồ — xem thông tin ở khung bên phải', 'err');
  renderThuaDetail(f);
  if (isMobile()) openMobileRightbar();
}

/* ============================================================================
 * CHI TIẾT THỬA
 * ============================================================================ */
function renderThuaDetail(f) {
  const p = f.properties, ed = state.edits[p.id] || {}, nh = nhomOf(p);
  const v = x => (x === undefined || x === null || x === '') ? '<span style="color:var(--text-tertiary)">—</span>' : esc(x);
  const m2 = x => isNum(x) ? fmt(x) + ' m²' : v(x);
  const row = (label, value, full) => `<div${full ? ' class="full"' : ''}><div class="label">${label}</div><div class="value">${value}</div></div>`;
  const sec = (title, body, open) => `<details class="detail-section"${open ? ' open' : ''}><summary><h4>${title}</h4></summary><div class="detail-grid">${body}</div></details>`;

  const ks = paKeys(p), tot = +p.dt || 0;
  const qs = QLSD[p.qlsd ? 1 : 0], lc = LOAI[p.loai] || LOAI_OTHER;
  let html = `
    <div class="thua-header">
      <div class="thua-id">Tờ ${p.tbd} — Thửa ${p.thua}</div>
      <div class="thua-loc">${esc(p.thon || '')}${p.thon ? ' • ' : ''}${esc(XA_LABEL[p.xa_cu] || p.xa_cu)} • P. Bá Xuyên • <strong>${fmt(p.dt_qd)} m²</strong></div>
      <span class="badge" style="background:${nh.fill}55;color:${nh.stroke};border:0.5px solid ${nh.stroke}">${esc(nh.short)}</span>
      ${ks.length > 1 ? `<span class="badge badge-pa">Tách ${ks.length} hướng</span>` : ''}
      ${p.dc_xa ? '<span class="badge badge-dc">Điều chỉnh theo ý kiến phường</span>' : ''}
      ${p.chua_ranh && p.lop !== 'ln' ? '<span class="badge badge-ln">Chưa có ranh trên bản đồ</span>' : ''}
      ${p.vi_pham ? '<span class="badge badge-warn">Vi phạm PL đất đai</span>' : ''}
      ${p.lop === 'ln' ? '<span class="badge badge-ln">Không có trên BĐĐC</span>' : ''}
      ${p.b12 ? '<span class="badge badge-warn">Sai khác QĐ – BĐĐC</span>' : ''}
      ${state.edits[p.id] ? '<span class="badge badge-pa">Đã ghi ý kiến</span>' : ''}
    </div>`;

  /* So sánh Hiện trạng ↔ Phương án */
  const li = (lb, val, wide) => val ? `<div class="cmp-item${wide ? ' wide' : ''}"><div class="label">${lb}</div><div class="value">${val}</div></div>` : '';
  const paBar = ks.length ? `<div class="pa-bar">${ks.map(k => `<span style="width:${(p.pa[k] / tot * 100).toFixed(2)}%;background:${PA[k].fill};border-right:1px solid #fff" title="${esc(PA[k].label)}: ${fmt(p.pa[k])} m²"></span>`).join('')}</div>` : '';
  html += `<div class="compare${state.view === 'pa' ? ' focus-pa' : ' focus-ht'}">
    <div class="cmp-col cmp-ht">
      <div class="cmp-head">🌿 Hiện trạng</div>
      ${(() => { const g = clGiaiThich(p), d = dtLech(p), c = CL[g.c]; return `
      <div class="cmp-sub">Theo quyết định thu hồi</div>
      ${li('Tờ / thửa QĐ', `${esc(p.to_qd)} / ${esc(p.thua_qd)}`)}
      ${li('Loại đất', `<span class="swatch" style="background:${maDat(p.loai_qd).fill};border:0.5px solid ${maDat(p.loai_qd).stroke}"></span><strong>${esc(p.loai_qd || '—')}</strong>`)}
      ${li('Diện tích', `<strong>${fmt(p.dt_qd)} m²</strong>`)}
      ${li('Quyết định', esc((p.qd || '').split(' ngày')[0]))}
      <div class="cmp-sub">Đối chiếu bản đồ địa chính</div>
      ${p.lop === 'ln' ? li('BĐĐC', '<em>Không có trên BĐĐC</em>', true) : `
      ${li('Tờ / thửa BĐĐC', `${esc(p.tbd)} / ${esc(p.thua_bd ?? p.thua)}`)}
      ${li('Loại đất', `<span class="swatch" style="background:${maDat(p.loai_bd).fill};border:0.5px solid ${maDat(p.loai_bd).stroke}"></span><strong>${esc(p.loai_bd || '—')}</strong>`)}
      ${li('Diện tích', `${fmt(p.dt_bd)} m²`)}
      ${li('Chênh lệch BĐĐC – QĐ', `<strong style="color:${c.stroke}">${d > 0 ? '+' : ''}${fmt(d)} m²</strong>${p.dt_qd ? ` <small>(${d > 0 ? '+' : ''}${(d / p.dt_qd * 100).toFixed(1).replace('.', ',')}%)</small>` : ''}`)}
      ${li('Tên trên BĐĐC', esc(p.ten || '—'), true)}`}
      <div class="cl-box" style="border-left-color:${c.stroke}"><div><span class="swatch" style="background:${c.fill};border:0.5px solid ${c.stroke}"></span><strong>${c.label}</strong> <small>• ${esc(BD_NGUON[p.xa_cu] || '')}</small></div>
        <div><span class="lb">Nguyên nhân:</span> ${esc(g.nn)}</div><div><span class="lb">Hướng xử lý:</span> ${esc(g.hx)}</div></div>
      <div class="cmp-sub">Hiện trạng sử dụng</div>
      ${li('Hình thức sử dụng', `<span class="swatch" style="background:${HTSD[htsdOf(p)].fill};border:0.5px solid ${HTSD[htsdOf(p)].stroke}"></span>${esc(HTSD[htsdOf(p)].label)}`, true)}
      ${li('Người, đơn vị đang SD', `${esc(p.ten || p.ten_bd || '—')}<br><small>${esc(p.chu_the || '')}${p.dt_sd ? ' (' + esc(p.dt_sd) + ')' : ''}</small>`, true)}
      ${li('Loại đất thực tế', `<span class="swatch" style="background:${lc.fill};border:0.5px solid ${lc.stroke}"></span><strong>${esc(p.loai)}</strong> ${LD_NAMES[p.loai] ? '– ' + LD_NAMES[p.loai] : (LOAI[p.loai] || {}).label || ''}`)}
      ${li('Thực tế', esc(p.ht_rung || ''))}
      ${li('Tình trạng quản lý, sử dụng', `<span class="swatch" style="background:${qs.fill};border:0.5px solid ${qs.stroke}"></span>${esc(p.tt_qlsd || qs.label)}`, true)}
      ${li('Hợp đồng khoán', esc(p.hd_khoan || ''), true)}`; })()}
      ${li('Nhà, công trình', esc(p.cong_trinh || ''))}
    </div>
    <div class="cmp-arrow">➜</div>
    <div class="cmp-col cmp-pa">
      <div class="cmp-head">📐 Phương án</div>
      ${paBar}
      ${ks.map(k => `<div class="pa-line"><span class="swatch" style="background:${PA[k].fill};border:0.5px solid ${PA[k].stroke}"></span><div><div><strong>${PA[k].muc}. ${esc(PA[k].label)}</strong></div><div class="pa-dt">${fmt(p.pa[k])} m² <small>(${pct(p.pa[k] / tot)})</small></div>${k === 'gcn' && p.pa_ct ? Object.entries(p.pa_ct).map(([x, v]) => `<div class="pa-dt"><small>– ${esc(PA_CT[x])}: ${fmt(v)} m²</small></div>`).join('') : ''}</div></div>`).join('') || '<em>Chưa có phương án</em>'}
      ${li('Đối tượng giao, cho thuê, quản lý', esc((p.doi_tuong || '').replace(/;\s*$/, '')), true)}
      ${p.dc_xa ? li('Ý kiến điều chỉnh của phường', `<span class="dc-note">${esc(p.y_kien_xa || p.dc_xa)}</span>`, true) : ''}
    </div>
  </div>`;

  if (p.lop === 'ln') {
    const ov = (p.chong || []).map(o => `<li>Tờ ${o.to}, thửa ${o.thua} (${esc(o.loai)}${o.ten ? ', ' + esc(o.ten) : ''}): <strong>${fmt(o.dt)} m²</strong></li>`).join('');
    html += `<div class="ln-box">
      <div class="ln-title">⚠️ Thửa không có trên bản đồ địa chính chính quy</div>
      <div>Thửa có trong phụ lục quyết định thu hồi nhưng không có số liệu trên BĐĐC xã Vinh Sơn cũ; chưa có ranh thửa để thể hiện trên bản đồ.</div>
      ${ov ? `<div style="margin-top:6px">Chồng lấn lên thửa BĐĐC (tổng ${fmt(p.dt_chong)} m²):</div><ul>${ov}</ul>` : ''}
      <div style="margin-top:6px"><strong>Cần lấy ý kiến khi công khai</strong> để xác định ranh giới, người sử dụng; cập nhật sau khi đo đạc xác minh.</div>
    </div>`;
  }
  if (p.bi_chong) {
    html += `<div class="warn-box">⚠️ Thửa này bị thửa không có trên BĐĐC chồng lên: <strong>${p.bi_chong.join(', ')}</strong> (ranh bản đồ lâm nghiệp). Cần đối chiếu khi công khai.</div>`;
  }

  const paSec = sec('Chi tiết phương án', `
      ${ks.map(k => row(`${PA[k].muc}. ${PA[k].short} — ${fmt(p.pa[k])} m²`, `${esc(PA[k].full)}<br><small><em>Căn cứ: ${esc(PA[k].cc)}</em></small>`, true)).join('')}
      ${p.can_cu ? row('Căn cứ đề xuất', esc(p.can_cu), true) : ''}
      ${row('DT lập phương án', m2(p.dt_qd))}
      ${p.dt_qhc > 0 ? row('DT trong ranh QH chung', m2(+(+p.dt_qhc).toFixed(1))) : ''}
      ${p.loai_qhc ? row('Loại quy hoạch', v(p.loai_qhc)) : ''}
      ${p.ma_qh2030 ? row('Mã loại đất QH 2030', v(p.ma_qh2030)) : ''}
      ${p.nhom_qh ? row('Nhóm quy hoạch', v(p.nhom_qh)) : ''}
    `, state.view === 'pa');
  const htSec = sec('Chi tiết hiện trạng sử dụng', `
      ${row('Chủ thể', `${v(p.chu_the)} ${p.dt_sd ? `(${esc(p.dt_sd)})` : ''}`, true)}
      ${row('Mã loại đất hiện trạng (TT 08/2024)', `${v(p.loai)}${LD_NAMES[p.loai] ? ' — ' + LD_NAMES[p.loai] : ''}`, true)}
      ${p.dt_o ? row('Trong đó DT đất ở', m2(p.dt_o)) : ''}
      ${row('Địa chỉ thửa đất', v(p.dia_chi), true)}
      ${row('Thời điểm bắt đầu sử dụng', v(p.tg_sd), true)}
      ${row('Nhà, công trình', v(p.cong_trinh), true)}
      ${row('Giấy tờ', v(p.giay_to), true)}
      ${p.so_gcn ? row('GCN đã cấp', `${v(p.so_gcn)}${p.ngay_gcn ? ' ngày ' + esc(p.ngay_gcn) : ''}`, true) : ''}
      ${p.dt_gcn ? row('DT đã cấp GCN', m2(p.dt_gcn)) : ''}
      ${row('Thường trú người SD', v(p.thuong_tru))}
      ${row('Hồ sơ pháp lý', v(p.hs_phap_ly), true)}
      ${row('Hồ sơ Công ty LN cung cấp', v(p.hs_cty), true)}
      ${row('Tình trạng quản lý, sử dụng', v(p.tt_qlsd), true)}
      ${row('DT sai mục đích, lấn chiếm', m2(p.dt_vp))}
      ${row('DT đang tranh chấp', m2(p.dt_tc))}
      ${row('Tranh chấp, vi phạm', v(p.tranh_chap), true)}
    `, state.view === 'ht');
  html += state.view === 'pa' ? paSec + htSec : htSec + paSec;

  html += sec('Theo quyết định thu hồi', `
      ${row('Quyết định', v(p.qd), true)}
      ${row('STT phụ lục', v(p.stt_qd))}
      ${row('Tờ / thửa', `${v(p.to_qd)} / ${v(p.thua_qd)}`)}
      ${row('Diện tích', m2(p.dt_qd))}
      ${row('Loại đất', v(p.loai_qd))}
    `);

  html += sec('Theo bản đồ địa chính', p.lop === 'ln' ? row('', '<em>Không có trên BĐĐC</em>', true) : `
      ${row('Năm thành lập BĐĐC', v(p.nam_bd))}
      ${row('Tờ / thửa', `${v(p.tbd)} / ${v(p.thua_bd)}`)}
      ${row('Diện tích', m2(p.dt_bd))}
      ${row('Loại đất', v(p.loai_bd))}
      ${row('Tên chủ sử dụng', v(p.ten), true)}
      ${row('Bản đồ đối chiếu', v(p.bd_doi_chieu), true)}
      ${row('Đối chiếu QĐ – BĐĐC', v(p.danh_gia), true)}
    `);

  html += sec('Quy hoạch – rừng', `
      ${row('Quy hoạch áp dụng', v(p.qh), true)}
      ${row('Mục đích theo quy hoạch', v(p.md_qh), true)}
      ${row('DT trong ranh RPH', m2(p.dt_rph))}
      ${row('Ranh 3 loại rừng', v(p.ranh_3lr), true)}
      ${row('Hiện trạng rừng/cây trồng', v(p.ht_rung), true)}
      ${row('Loài cây, năm trồng', v(p.cay), true)}
      ${row('Nguồn vốn trồng rừng', v(p.von), true)}
      ${row('HĐ giao khoán đất', v(p.hd_khoan), true)}
      ${row('Tình trạng HĐ khoán', v(p.tt_khoan), true)}
    `);
  if (p.ghi_chu) html += sec('Ghi chú', row('', esc(p.ghi_chu).replace(/; /g, '<br>• ').replace(/^/, '• '), true), true);

  if (Object.keys(ed).length) {
    let b = '';
    if (ed.y_kien) b += row('Ý kiến', esc(ed.y_kien), true);
    if (ed.noi_dung) b += row('Nội dung', esc(ed.noi_dung), true);
    if (ed.de_xuat) b += row('Đề xuất phương án', esc((paOf(ed.de_xuat) || {}).short || ed.de_xuat), true);
    if (ed.ranh) b += row('Ranh thửa', esc(ed.ranh), true);
    if (ed.sdt) b += row('SĐT', esc(ed.sdt));
    if (ed.nguoi) b += row('Người ghi', esc(ed.nguoi) + (ed.ngay ? ` (${esc(ed.ngay)})` : ''));
    if (ed.anh && ed.anh.length) {
      b += `<div class="full"><div class="label">Ảnh, giấy tờ (${ed.anh.length})</div><div class="img-preview-grid">` +
        ed.anh.map((x, i) => `<div class="img-item" onclick="viewImage('${p.id}',${i})">${x.type === 'application/pdf' ? `<div class="pdf-icon" title="${esc(x.name)}">📄</div>` : `<img src="${x.data}" alt="${esc(x.name)}">`}</div>`).join('') + `</div></div>`;
    }
    html += sec('Ý kiến khi công khai', b, true);
  }

  html += `<div class="detail-actions">
      <button class="btn btn-primary" onclick="openEditPanel('${p.id}')">💬 Ghi ý kiến</button>
      <button class="btn" onclick="window.print()">🖨️ In phiếu</button>
    </div>`;
  document.getElementById('thua-detail').innerHTML = html;
}

/* ============================================================================
 * NAV
 * ============================================================================ */
function showView(view) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  VIEWS.forEach(id => document.getElementById(id).classList.toggle('hidden', id !== 'view-' + view));
  if (view === 'dashboard') renderDashboard();
  if (view === 'table') renderTable();
  if (view === 'report') renderReport();
  document.getElementById('app-root').classList.toggle('presenting', view === 'slides');
  if (view === 'slides') initSlides();
  if (view === 'map' && state.map) setTimeout(() => state.map.invalidateSize(), 50);
}
function initNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.view === 'contact') {
      showView('map');
      showContactInRightbar();
      if (isMobile()) openMobileRightbar();
      return;
    }
    showView(btn.dataset.view);
  }));
}
function goToThua(id) { showView('map'); setTimeout(() => { state.map && state.map.invalidateSize(); selectThua(id); }, 120); }
function goToContact() { document.querySelector('.nav-btn[data-view="contact"]').click(); }

function showContactInRightbar() {
  document.getElementById('thua-detail').innerHTML = `
    <div class="contact-card">
      <div class="contact-header">
        <div class="contact-header-text">
          <div class="contact-tag">Đơn vị xây dựng</div>
          <h3 class="contact-name">CÔNG TY CỔ PHẦN CÔNG NGHỆ TÀI NGUYÊN - MÔI TRƯỜNG HÀ NỘI</h3>
        </div>
      </div>
      <div class="contact-info">
        <div class="contact-info-row"><span class="contact-icon">🏛️</span><div><div class="contact-label">Cơ quan tổ chức lập phương án</div><div class="contact-value">UBND phường Bá Xuyên, tỉnh Thái Nguyên — Phòng Kinh tế, Hạ tầng và Đô thị</div></div></div>
        <div class="contact-info-row"><span class="contact-icon">📞</span><div><div class="contact-label">Điện thoại đơn vị xây dựng</div><div class="contact-value"><a href="tel:0352937823"><strong>035.293 7823</strong></a></div></div></div>
      </div>
      <div class="contact-actions">
        <a href="tel:0352937823" class="btn btn-primary contact-btn-call">📞 Gọi 035.293 7823</a>
      </div>
      <p class="contact-note">Mọi ý kiến góp ý về số liệu, ranh giới thửa đất trong phương án xin liên hệ cơ quan tổ chức lập hoặc đơn vị xây dựng theo thông tin trên.</p>
    </div>`;
}

/* ============================================================================
 * TRA CỨU
 * ============================================================================ */
function initTableControls() {
  const t = state.table;
  document.getElementById('table-search').addEventListener('input', e => { t.searchText = e.target.value.trim(); t.page = 1; renderTable(); });
  [['table-xa', 'filterXa'], ['table-nhom', 'filterNhom'], ['table-lop', 'filterLop']].forEach(([id, k]) =>
    document.getElementById(id).addEventListener('change', e => { t[k] = e.target.value; t.page = 1; renderTable(); }));
  document.querySelectorAll('[data-sort]').forEach(th => th.addEventListener('click', () => {
    const k = th.dataset.sort;
    if (t.sortKey === k) t.sortDir = t.sortDir === 'asc' ? 'desc' : 'asc';
    else { t.sortKey = k; t.sortDir = 'asc'; }
    renderTable();
  }));
}

function getTableData() {
  const t = state.table;
  return state.features.map(f => f.properties).filter(p => {
    if (t.filterXa && p.xa_cu !== t.filterXa) return false;
    if (t.filterNhom && !(p.pa || {})[t.filterNhom]) return false;
    if (t.filterLop === 'ln' && p.lop !== 'ln') return false;
    if (t.filterLop === 'b12' && !p.b12) return false;
    if (t.filterLop === 'yk' && !state.edits[p.id]) return false;
    return matchSearch(p, t.searchText);
  }).sort((a, b) => {
    const k = t.sortKey, dir = t.sortDir === 'asc' ? 1 : -1;
    const va = a[k] ?? '', vb = b[k] ?? '';
    const r = (isNum(va) && isNum(vb)) ? va - vb : String(va).localeCompare(String(vb), 'vi');
    return dir * (r || (a.tt - b.tt));
  });
}

function renderTable() {
  const data = getTableData(), t = state.table;
  const slice = data.slice((t.page - 1) * t.pageSize, t.page * t.pageSize);
  const tbody = document.getElementById('table-body');
  tbody.innerHTML = slice.map(p => {
    const nh = nhomOf(p);
    return `<tr data-id="${p.id}"${p.lop === 'ln' ? ' class="row-ln"' : ''}>
      <td style="white-space:nowrap">${esc(p.xa_cu)}</td><td>${p.tbd}</td><td>${p.thua}${p.lop === 'ln' ? ' ⚠' : ''}</td>
      <td>${esc(p.ten || '')}</td><td>${esc(p.thon || '')}</td><td>${esc(p.loai)}</td>
      <td class="num">${fmt(p.dt_qd)}</td><td class="num">${isNum(p.dt_bd) ? fmt(p.dt_bd) : '<small>Không có</small>'}</td>
      <td>${paKeys(p).map(k => `<span class="badge" style="background:${PA[k].fill}55;color:${PA[k].stroke}" title="${fmt(p.pa[k])} m²">${esc(PA[k].short)}</span>`).join(' ')}</td>
      <td style="font-size:11.5px">${p.lop === 'ln' ? '<span class="badge badge-ln">Không có trên BĐĐC</span>' : (p.b12 ? `<span class="badge badge-warn">${esc(p.danh_gia || 'Sai khác')}</span>` : esc(p.danh_gia || ''))}</td>
    </tr>`;
  }).join('');
  tbody.querySelectorAll('tr[data-id]').forEach(tr => tr.addEventListener('click', () => goToThua(tr.dataset.id)));
  renderPagination(data.length);
}

function renderPagination(total) {
  const t = state.table, pages = Math.ceil(total / t.pageSize) || 1;
  if (t.page > pages) t.page = pages;
  const b = [`<button ${t.page <= 1 ? 'disabled' : ''} onclick="goPage(${t.page - 1})">‹</button>`];
  let start = Math.max(1, t.page - 3), end = Math.min(pages, start + 6);
  start = Math.max(1, end - 6);
  if (start > 1) b.push(`<button onclick="goPage(1)">1</button>${start > 2 ? '<span class="info">…</span>' : ''}`);
  for (let i = start; i <= end; i++) b.push(`<button class="${i === t.page ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`);
  if (end < pages) b.push(`${end < pages - 1 ? '<span class="info">…</span>' : ''}<button onclick="goPage(${pages})">${pages}</button>`);
  b.push(`<button ${t.page >= pages ? 'disabled' : ''} onclick="goPage(${t.page + 1})">›</button>`);
  b.push(`<span class="info">Tổng: ${fmt(total, 0)} thửa</span>`);
  document.getElementById('pagination').innerHTML = b.join('');
}
function goPage(p) { state.table.page = p; renderTable(); document.getElementById('thua-table-wrap').scrollTop = 0; }

function csvEsc(s) { s = s == null ? '' : String(s); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const today = () => new Date().toISOString().slice(0, 10);

function exportFilteredCsv() {
  const data = getTableData();
  if (!data.length) return toast('Không có dữ liệu để xuất', 'err');
  const head = ['Mã thửa', 'Khu vực', 'Tờ', 'Thửa', 'Người/đơn vị đang SD', 'Thôn, xóm', 'Loại đất HT', 'DT theo QĐ (m²)', 'DT BĐĐC (m²)', 'Phương án (m²)', 'Đối chiếu', 'Lớp'];
  const rows = data.map(p => [p.ma, p.xa_cu, p.tbd, p.thua, p.ten, p.thon, p.loai, p.dt_qd, isNum(p.dt_bd) ? p.dt_bd : '', paText(p), p.danh_gia, p.lop === 'ln' ? 'Không có trên BĐĐC' : 'BĐĐC'].map(csvEsc));
  download(new Blob(['﻿' + head.map(csvEsc).join(',') + '\n' + rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }), `tracuu_baxuyen_${today()}.csv`);
  toast('Đã xuất CSV', 'ok');
}

/* ============================================================================
 * THỐNG KÊ
 * ============================================================================ */
function renderDashboard() {
  const fs = state.features.map(f => f.properties);
  const sum = arr => arr.reduce((s, p) => s + (+p.dt || 0), 0);
  const group = keyFn => fs.reduce((g, p) => { const k = keyFn(p); (g[k] = g[k] || []).push(p); return g; }, {});
  const total = sum(fs);
  const paSum = (arr, k) => arr.reduce((t, p) => t + ((p.pa || {})[k] || 0), 0);
  const paUsed = Object.keys(PA).filter(k => paSum(fs, k) > 0);
  const ln = fs.filter(p => p.lop === 'ln'), b12 = fs.filter(p => p.b12), dcx = fs.filter(p => p.dc_xa);
  const nyk = Object.keys(state.edits).filter(id => state.byId[id]).length;

  const card = (label, value, sub, color) => `<div class="dashboard-card"><div class="label">${label}</div><div class="value"${color ? ` style="color:${color}"` : ''}>${value}</div><div class="delta">${sub}</div></div>`;
  document.getElementById('dash-cards').innerHTML =
    card('Tổng số thửa', fmt(fs.length, 0), `KV1 ${fs.filter(p => p.xa_cu === 'Khu vực 1').length} • KV2 ${fs.filter(p => p.xa_cu === 'Khu vực 2').length}`) +
    card('Tổng diện tích (theo QĐ)', ha(total) + ' ha', fmt(total) + ' m²') +
    paUsed.map(k => card(`${PA[k].muc}. ${PA[k].short}`, ha(paSum(fs, k)) + ' ha', `${fs.filter(p => (p.pa || {})[k]).length} thửa • ${pct(paSum(fs, k) / total)}`, PA[k].stroke)).join('') +
    card('Công ty không QLSD', fs.filter(p => !p.qlsd).length + ' thửa', ha(sum(fs.filter(p => !p.qlsd))) + ' ha', '#455A64') +
    card('Điều chỉnh theo ý kiến phường', dcx.length + ' thửa', ha(sum(dcx)) + ' ha', '#BF360C') +
    card('Chưa có ranh trên bản đồ', fs.filter(p => p.chua_ranh).length + ' thửa', ha(sum(fs.filter(p => p.chua_ranh))) + ` ha — trong đó ${ln.length} thửa không có trên BĐĐC`, '#D50000') +
    card('Có diện tích đã cấp GCN', fs.filter(p => p.da_gcn).length + ' thửa', 'Đối soát GCN, chỉnh lý biến động', '#6D4C41') +
    card('Sai khác lớn QĐ – BĐĐC', b12.length + ' thửa', 'Lệch vượt ngưỡng', '#E65100') +
    card('Đã ghi ý kiến', `${nyk} thửa`, `${pct(nyk / fs.length)} số thửa`);

  const xaArr = x => fs.filter(p => p.xa_cu === x);
  document.querySelector('#table-by-nhom tbody').innerHTML = Object.keys(PA).filter(k => paSum(fs, k) > 0).map(k => {
    const v = PA[k], a = paSum(fs, k);
    return `<tr${a ? '' : ' style="color:var(--text-tertiary)"'}><td>${v.muc}</td><td><span class="swatch-inline" style="background:${v.fill};border-color:${v.stroke}"></span>${esc(v.label)}</td><td class="num">${fs.filter(p => (p.pa || {})[k]).length}</td><td class="num">${ha(a)}</td><td class="num">${ha(paSum(xaArr('Khu vực 1'), k))}</td><td class="num">${ha(paSum(xaArr('Khu vực 2'), k))}</td><td class="num">${pct(a / total)}</td></tr>`;
  }).join('') + `<tr style="font-weight:600"><td></td><td>Tổng cộng</td><td class="num">${fs.length}</td><td class="num">${ha(total)}</td><td class="num">${ha(sum(xaArr('Khu vực 1')))}</td><td class="num">${ha(sum(xaArr('Khu vực 2')))}</td><td class="num">100%</td></tr>`;
  document.querySelector('#table-by-to thead tr').innerHTML = '<th>Khu vực</th><th>Tờ</th><th class="num">Số thửa</th><th class="num">DT</th>' +
    paUsed.map(k => `<th class="num" title="${esc(PA[k].label)}">${PA[k].muc} ${esc(PA[k].short)}</th>`).join('');

  /* Theo quyết định thu hồi — mã loại đất gốc trong phụ lục */
  const qdTan = fs.filter(p => p.xa_cu === 'Khu vực 1'), qdTriu = fs.filter(p => p.xa_cu === 'Khu vực 2');
  const sw = c => `<span class="swatch-inline" style="background:${c.fill};border-color:${c.stroke}"></span>`;
  const cell = (arr, k, f) => { const a = arr.filter(p => f(p) === k); return a.length ? `<td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td>` : '<td class="num">-</td><td class="num">-</td>'; };
  const byQd = group(p => p.loai_qd || '');
  document.querySelector('#table-by-qd tbody').innerHTML = Object.entries(byQd).sort((a, b) => sum(b[1]) - sum(a[1])).map(([k, a]) => {
    const c = maDat(k);
    return `<tr><td>${sw(c)}<strong>${esc(k || '—')}</strong></td><td>${esc(c.label)}</td>${cell(qdTan, k, p => p.loai_qd || '')}${cell(qdTriu, k, p => p.loai_qd || '')}<td class="num">${a.length}</td><td class="num"><strong>${ha(sum(a))}</strong></td><td class="num">${pct(sum(a) / total)}</td></tr>`;
  }).join('') + `<tr style="font-weight:600"><td></td><td>Tổng cộng</td><td class="num">${qdTan.length}</td><td class="num">${ha(sum(qdTan))}</td><td class="num">${qdTriu.length}</td><td class="num">${ha(sum(qdTriu))}</td><td class="num">${fs.length}</td><td class="num">${ha(total)}</td><td class="num">100%</td></tr>`;

  /* Hiện trạng theo BĐĐC — diện tích cả thửa theo BĐĐC và diện tích theo QĐ */
  const bdKey = p => p.lop === 'ln' ? '' : (p.loai_bd || '');
  const sBd = a => a.reduce((t, p) => t + (+p.dt_bd || 0), 0);
  const byBd = group(bdKey);
  const bdRow = (code, a) => {
    const c = maDat(code), t = a.filter(p => p.xa_cu === 'Khu vực 1'), d = a.filter(p => p.xa_cu === 'Khu vực 2'), noBd = !code;
    const diff = sBd(a) - sum(a);
    return `<tr><td>${sw(c)}<strong>${esc(code || '—')}</strong></td><td>${esc(c.label)}${noBd ? ' <small>(không có số liệu BĐĐC)</small>' : ''}</td><td class="num">${a.length}</td>` +
      (noBd ? '<td class="num">-</td><td class="num">-</td><td class="num">-</td>' : `<td class="num">${sBd(t) ? ha(sBd(t)) : '-'}</td><td class="num">${sBd(d) ? ha(sBd(d)) : '-'}</td><td class="num"><strong>${ha(sBd(a))}</strong></td>`) +
      `<td class="num">${ha(sum(a))}</td><td class="num"${!noBd && Math.abs(diff) >= 100 ? ` style="color:${diff > 0 ? '#BF360C' : '#1565C0'}"` : ''}>${noBd ? '-' : (Math.abs(diff) < 50 ? '0,00' : (diff > 0 ? '+' : '') + ha(diff))}</td></tr>`;
  };
  const onBd = fs.filter(p => p.lop !== 'ln');
  document.querySelector('#table-by-bd tbody').innerHTML = Object.entries(byBd).filter(([k]) => k).sort((a, b) => sBd(b[1]) - sBd(a[1])).map(([k, a]) => bdRow(k, a)).join('') +
    (byBd[''] ? bdRow('', byBd['']) : '') +
    `<tr style="font-weight:600"><td></td><td>Tổng cộng</td><td class="num">${fs.length}</td><td class="num">${ha(sBd(qdTan))}</td><td class="num">${ha(sBd(qdTriu))}</td><td class="num">${ha(sBd(onBd))}</td><td class="num">${ha(total)}</td><td class="num">+${ha(sBd(onBd) - sum(onBd))}</td></tr>`;

  const byLoai = group(p => p.loai);
  document.querySelector('#table-by-loai tbody').innerHTML = Object.entries(byLoai).sort((a, b) => sum(b[1]) - sum(a[1]))
    .map(([k, a]) => { const c = LOAI[k] || LOAI_OTHER; return `<tr><td><span class="swatch-inline" style="background:${c.fill};border-color:${c.stroke}"></span><strong>${esc(k)}</strong></td><td>${LD_NAMES[k] || (LOAI[k] || {}).label || ''}</td><td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td><td class="num">${pct(sum(a) / total)}</td></tr>`; }).join('');

  const byChu = group(p => p.chu_the);
  document.querySelector('#table-by-chu tbody').innerHTML = Object.entries(byChu).sort((a, b) => sum(b[1]) - sum(a[1]))
    .map(([k, a]) => `<tr><td>${esc(k)}</td><td>${esc(a[0].dt_sd || '')}</td><td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td></tr>`).join('');

  const byTo = group(p => `${p.xa_cu}|${p.tbd}`);
  document.querySelector('#table-by-to tbody').innerHTML = Object.values(byTo)
    .sort((a, b) => (XA_ORDER.indexOf(a[0].xa_cu) - XA_ORDER.indexOf(b[0].xa_cu)) || (a[0].tbd - b[0].tbd))
    .map(a => `<tr><td>${esc(a[0].xa_cu)}</td><td>${a[0].tbd}</td><td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td>${paUsed.map(k => `<td class="num">${(() => { const s = paSum(a, k); return s ? ha(s) : ''; })()}</td>`).join('')}</tr>`).join('');

  const byThon = group(p => `${p.xa_cu}|${p.thon || '(chưa ghi thôn)'}`);
  document.querySelector('#table-by-thon tbody').innerHTML = Object.entries(byThon)
    .sort((a, b) => (XA_ORDER.indexOf(a[1][0].xa_cu) - XA_ORDER.indexOf(b[1][0].xa_cu)) || sum(b[1]) - sum(a[1]))
    .map(([k, a]) => `<tr><td>${esc(k.split('|')[1])}</td><td>${esc(a[0].xa_cu)}</td><td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td></tr>`).join('');

  const lnBody = document.querySelector('#table-ln tbody');
  lnBody.innerHTML = fs.filter(p => p.vi_pham).map((p, i) => `<tr class="click" data-id="${p.id}"><td>${i + 1}</td><td><strong>${p.tbd}/${p.thua}</strong></td><td>${esc(p.ten || '')}</td><td class="num">${fmt(p.dt_qd)}</td><td>${esc(p.loai)}</td><td style="white-space:normal;font-size:12px">${esc((p.hd_khoan || '').replace(' – Công ty CP chè Bắc Sơn', ''))}</td><td style="white-space:normal;font-size:12px">${esc(p.tranh_chap || '')}</td></tr>`).join('');

  /* Đối chiếu QĐ – BĐĐC */
  const clKeys = Object.keys(CL);
  const sBdA = a => a.reduce((t, p) => t + (+p.dt_bd || 0), 0);
  document.querySelector('#table-cl-sum tbody').innerHTML = clKeys.map(k => {
    const a = fs.filter(p => clOf(p) === k); if (!a.length) return '';
    const g = clGiaiThich(a[0]), c = CL[k];
    return `<tr><td>${sw(c)}<strong>${c.label}</strong></td><td class="num">${a.filter(p => p.xa_cu === 'Khu vực 1').length}</td><td class="num">${a.filter(p => p.xa_cu === 'Khu vực 2').length}</td><td class="num">${a.length}</td><td class="num">${ha(sum(a))}</td><td class="num">${k === 'N' ? '-' : ha(sBdA(a))}</td><td class="num">${k === 'N' ? '-' : Math.abs(sBdA(a) - sum(a)) < 50 ? '0,00' : ((sBdA(a) - sum(a)) > 0 ? '+' : '') + ha(sBdA(a) - sum(a))}</td>` +
      `<td class="wrap">${esc(g.nn.replace(/ Loại đất trên BĐĐC.*$/, ''))}</td><td class="wrap">${esc(g.hx)}</td></tr>`;
  }).join('') + `<tr style="font-weight:600"><td>Tổng cộng</td><td class="num">${qdTan.length}</td><td class="num">${qdTriu.length}</td><td class="num">${fs.length}</td><td class="num">${ha(total)}</td><td class="num">${ha(sBdA(fs))}</td><td class="num">-</td><td></td><td></td></tr>`;
  const clRows = fs.filter(p => clOf(p) !== 'K').sort((a, b) => clKeys.indexOf(clOf(a)) - clKeys.indexOf(clOf(b)) || Math.abs(dtLech(b) || 0) - Math.abs(dtLech(a) || 0));
  const bBody = document.querySelector('#table-cl tbody');
  bBody.innerHTML = clRows.map(p => {
    const k = clOf(p), d = dtLech(p), c = CL[k];
    return `<tr class="click" data-id="${p.id}"><td><strong>${p.to_qd}/${p.thua_qd}</strong>${p.lop === 'ln' ? ' ⚠' : ''}</td><td>${esc(p.xa_cu)}</td><td>${p.nam_bd || '—'}</td><td class="num">${fmt(p.dt_qd)}</td><td class="num">${d === null ? '-' : fmt(p.dt_bd)}</td>` +
      `<td class="num" style="color:${c.stroke}">${d === null ? '-' : (d > 0 ? '+' : '') + fmt(d)}</td><td class="num">${d === null || !p.dt_qd ? '-' : (d > 0 ? '+' : '') + (d / p.dt_qd * 100).toFixed(1).replace('.', ',')}</td>` +
      `<td>${esc(p.loai_qd)} / ${esc(p.lop === 'ln' ? '—' : (p.loai_bd || '—'))}</td><td>${sw(c)}${c.label}</td><td class="wrap">${esc(p.ten || '')}</td></tr>`;
  }).join('');

  /* Hình thức quản lý, sử dụng */
  const htBy = group(htsdOf);
  document.querySelector('#table-htsd tbody').innerHTML = Object.keys(HTSD).filter(k => htBy[k]).map(k => {
    const a = htBy[k], c = HTSD[k];
    const pas = {}; a.forEach(p => Object.entries(p.pa || {}).forEach(([x, v]) => pas[x] = (pas[x] || 0) + v));
    const paTxt = Object.entries(pas).sort((x, y) => y[1] - x[1]).map(([x, v]) => `${PA[x].short} ${ha(v)}`).join('; ');
    return `<tr><td>${sw(c)}${c.label}</td><td class="num">${ha(sum(a.filter(p => p.xa_cu === 'Khu vực 1'))) || '-'}</td><td class="num">${ha(sum(a.filter(p => p.xa_cu === 'Khu vực 2')))}</td><td class="num">${a.length}</td><td class="num"><strong>${ha(sum(a))}</strong></td><td class="num">${pct(sum(a) / total)}</td><td class="wrap">${esc(paTxt)}</td></tr>`;
  }).join('') + `<tr style="font-weight:600"><td>Tổng cộng</td><td class="num">${ha(sum(qdTan))}</td><td class="num">${ha(sum(qdTriu))}</td><td class="num">${fs.length}</td><td class="num">${ha(total)}</td><td class="num">100%</td><td></td></tr>`;
  [lnBody, bBody].forEach(b => b.querySelectorAll('tr[data-id]').forEach(tr => tr.addEventListener('click', () => goToThua(tr.dataset.id))));
}

/* ============================================================================
 * GHI Ý KIẾN
 * ============================================================================ */
const MAX_IMG_DIM = 1280, MAX_IMG_BYTES = 800000;
let pending = [], editingId = null;

function openEditPanel(id) {
  editingId = id;
  if (isMobile()) closeMobilePanels();
  const p = state.byId[id].properties, ed = state.edits[id] || {};
  document.getElementById('edit-thua-id').textContent = `(Tờ ${p.tbd} — Thửa ${p.thua}, ${p.xa_cu})`;
  document.getElementById('edit-de-xuat').innerHTML = '<option value="">— Giữ nhóm hiện tại —</option>' +
    Object.entries(PA).filter(([k]) => k !== p.pa_chinh).map(([k, v]) => `<option value="${k}">${v.muc}. ${v.short}</option>`).join('');
  const set = (elId, val) => document.getElementById(elId).value = val || '';
  set('edit-y-kien', ed.y_kien); set('edit-de-xuat', ed.de_xuat); set('edit-ranh', ed.ranh);
  set('edit-noi-dung', ed.noi_dung); set('edit-sdt', ed.sdt);
  let nguoi = ed.nguoi;
  try { nguoi = nguoi || localStorage.getItem('daiphuc_nguoi_ghi'); } catch (e) { /* bỏ qua */ }
  set('edit-nguoi', nguoi); set('edit-ngay', ed.ngay || today());
  pending = (ed.anh || []).slice();
  renderImagePreview();
  document.getElementById('edit-panel').classList.add('open');
}
function closeEditPanel() { document.getElementById('edit-panel').classList.remove('open'); pending = []; }

function saveEdit() {
  if (!editingId) return;
  const get = id => document.getElementById(id).value.trim();
  const ed = { y_kien: get('edit-y-kien'), de_xuat: get('edit-de-xuat'), ranh: get('edit-ranh'), noi_dung: get('edit-noi-dung'),
               sdt: get('edit-sdt'), nguoi: get('edit-nguoi'), ngay: get('edit-ngay'), anh: pending.slice() };
  Object.keys(ed).forEach(k => { if (ed[k] === '' || (Array.isArray(ed[k]) && !ed[k].length)) delete ed[k]; });
  const meaningful = Object.keys(ed).some(k => !['nguoi', 'ngay'].includes(k));
  const backup = state.edits[editingId];
  if (meaningful) state.edits[editingId] = ed; else delete state.edits[editingId];
  try {
    saveEdits();
    if (ed.nguoi) localStorage.setItem('daiphuc_nguoi_ghi', ed.nguoi);
  } catch (e) {
    if (backup) state.edits[editingId] = backup; else delete state.edits[editingId];
    return toast('Bộ nhớ trình duyệt đầy — bỏ bớt ảnh hoặc xuất JSON rồi xóa bớt.', 'err');
  }
  const id = editingId;
  closeEditPanel();
  toast('Đã lưu vào trình duyệt', 'ok');
  updateCounts();
  renderThuaDetail(state.byId[id]);
}

async function onPickImages(input) {
  for (const file of Array.from(input.files || [])) {
    try {
      let data;
      if (file.type === 'application/pdf') {
        if (file.size > 3 * 1024 * 1024) { toast(`${file.name} > 3MB — bỏ qua`, 'err'); continue; }
        data = await fileToBase64(file);
      } else data = await resizeImage(file, MAX_IMG_DIM);
      pending.push({ name: file.name, type: file.type, data });
    } catch (e) { toast('Lỗi xử lý file: ' + e.message, 'err'); }
  }
  input.value = '';
  renderImagePreview();
}
function fileToBase64(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
}
function resizeImage(file, maxDim) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      let { width: w, height: h } = img;
      if (w > maxDim || h > maxDim) { const r = Math.min(maxDim / w, maxDim / h); w = Math.round(w * r); h = Math.round(h * r); }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      let q = 0.85, out = cv.toDataURL('image/jpeg', q);
      while (out.length > MAX_IMG_BYTES && q > 0.4) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
      res(out);
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
function renderImagePreview() {
  document.getElementById('preview-anh').innerHTML = pending.map((f, i) => `<div class="img-item">${f.type === 'application/pdf' ? `<div class="pdf-icon" title="${esc(f.name)}">📄</div>` : `<img src="${f.data}" alt="${esc(f.name)}">`}<button class="del-btn" onclick="removeImage(${i})" title="Xóa">×</button></div>`).join('');
}
function removeImage(i) { pending.splice(i, 1); renderImagePreview(); }
function viewImage(id, i) {
  const f = state.edits[id]?.anh?.[i];
  if (!f) return;
  if (f.type === 'application/pdf') { const w = window.open(); if (w) w.location = f.data; return; }
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:20px';
  ov.innerHTML = `<img src="${f.data}" style="max-width:95%;max-height:95%;object-fit:contain;border-radius:6px">`;
  ov.onclick = () => ov.remove();
  document.body.appendChild(ov);
}

/* ============================================================================
 * TỔNG HỢP Ý KIẾN + EXCEL
 * ============================================================================ */
function getReportData() {
  return Object.entries(state.edits).map(([id, ed]) => {
    const f = state.byId[id];
    return f ? { ...f.properties, ...ed } : null;
  }).filter(Boolean).sort((a, b) => a.tt - b.tt);
}

function renderReport() {
  const data = getReportData();
  const sumEl = document.getElementById('report-summary'), tbody = document.getElementById('report-table-body');
  if (!data.length) {
    sumEl.innerHTML = '<div style="text-align:center;color:var(--text-secondary);padding:20px">Chưa có ý kiến nào. Click vào thửa trên bản đồ → <em>Ghi ý kiến</em>. Có thể <em>Nhập JSON</em> do cán bộ khác xuất để gộp dữ liệu.</div>';
    tbody.innerHTML = '';
    return;
  }
  const count = k => data.reduce((o, d) => (d[k] ? (o[d[k]] = (o[d[k]] || 0) + 1, o) : o), {});
  const list = o => Object.entries(o).map(([k, v]) => `${esc(k)} (${v})`).join(' • ');
  sumEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:10px">
      <div><strong>Số thửa đã ghi ý kiến:</strong> ${data.length} / ${state.features.length}</div>
      <div><strong>Đề xuất điều chỉnh PA:</strong> ${data.filter(d => d.de_xuat).length} thửa</div>
      <div><strong>Trong thửa vi phạm pháp luật đất đai:</strong> ${data.filter(d => d.vi_pham).length} / ${state.features.filter(f => f.properties.vi_pham).length}</div>
    </div>
    ${Object.keys(count('y_kien')).length ? `<div style="font-size:12px;color:var(--text-secondary)"><strong>Ý kiến:</strong> ${list(count('y_kien'))}</div>` : ''}
    ${Object.keys(count('ranh')).length ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:4px"><strong>Ranh thửa:</strong> ${list(count('ranh'))}</div>` : ''}`;
  tbody.innerHTML = data.map(d => `<tr${d.lop === 'ln' ? ' class="row-ln"' : ''}>
      <td>${esc(d.xa_cu)}</td><td>${d.tbd}</td><td>${d.thua}${d.lop === 'ln' ? ' ⚠' : ''}</td><td>${esc(d.ten || '')}</td><td>${esc(nhomOf(d).short)}</td>
      <td>${esc(d.y_kien || '')}</td><td style="max-width:240px;white-space:normal">${esc(d.noi_dung || '')}</td>
      <td>${d.de_xuat ? esc((paOf(d.de_xuat) || {}).short || d.de_xuat) : ''}</td><td>${esc(d.ranh || '')}</td>
      <td>${esc(d.nguoi || '')}</td><td>${esc(d.ngay || '')}</td>
      <td><button class="btn" style="padding:3px 8px;font-size:11px" onclick="goToThua('${d.id}')">📍 Xem</button> <button class="btn" style="padding:3px 8px;font-size:11px;color:var(--danger)" onclick="deleteEdit('${d.id}')">🗑</button></td>
    </tr>`).join('');
}

function deleteEdit(id) {
  if (!confirm(`Xóa ý kiến của thửa ${id}?`)) return;
  delete state.edits[id];
  saveEdits(); updateCounts(); renderReport();
  toast('Đã xóa', 'ok');
}

function exportReportJson() {
  if (!Object.keys(state.edits).length) return toast('Chưa có dữ liệu', 'err');
  const out = { du_an: PROJECT_NAME, don_vi: ORG_NAME, ngay_xuat: new Date().toISOString(), so_thua: Object.keys(state.edits).length, edits: state.edits };
  download(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }), `ykien_baxuyen_${today()}.json`);
  toast('Đã xuất JSON', 'ok');
}

function importReportJson(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const edits = JSON.parse(r.result).edits || {};
      let added = 0, replaced = 0, skipped = 0;
      Object.entries(edits).forEach(([id, ed]) => {
        if (!state.byId[id]) { skipped++; return; }
        const cur = state.edits[id];
        if (cur && (cur.ngay || '') > (ed.ngay || '')) { skipped++; return; }
        cur ? replaced++ : added++;
        state.edits[id] = ed;
      });
      saveEdits(); updateCounts(); renderReport();
      toast(`Đã gộp: ${added} mới, ${replaced} cập nhật, ${skipped} bỏ qua`, 'ok');
    } catch (e) { toast('File JSON không hợp lệ', 'err'); }
  };
  r.readAsText(file);
}

function makeSheet(title, headers, rows, widths) {
  const ws = XLSX.utils.aoa_to_sheet([[title], [ORG_NAME], [`Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`], [], headers, ...rows]);
  ws['!merges'] = [0, 1, 2].map(r => ({ s: { r, c: 0 }, e: { r, c: headers.length - 1 } }));
  ws['!cols'] = widths.map(w => ({ wch: w }));
  return ws;
}

function exportReportExcel() {
  const data = getReportData();
  if (!data.length) return toast('Chưa có dữ liệu', 'err');
  if (typeof XLSX === 'undefined') return toast('Thư viện Excel chưa tải', 'err');
  const headers = ['STT', 'Mã thửa', 'Khu vực', 'Tờ', 'Thửa', 'Người SD', 'Thôn, xóm', 'DT theo QĐ (m²)', 'Phương án', 'Ý kiến', 'Nội dung ý kiến', 'Đề xuất PA', 'Ranh thửa', 'SĐT', 'Số ảnh', 'Người ghi', 'Ngày', 'Ghi chú'];
  const rows = data.map((d, i) => [i + 1, d.ma, d.xa_cu, d.tbd, d.thua, d.ten || '', d.thon || '', d.dt_qd, paText(d), d.y_kien || '', d.noi_dung || '', d.de_xuat ? ((paOf(d.de_xuat) || {}).short || d.de_xuat) : '', d.ranh || '', d.sdt || '', (d.anh || []).length, d.nguoi || '', d.ngay || '', d.lop === 'ln' ? 'Không có trên BĐĐC' : '']);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, makeSheet('BIỂU TỔNG HỢP Ý KIẾN KHI CÔNG KHAI PHƯƠNG ÁN SỬ DỤNG ĐẤT', headers, rows, [5, 14, 10, 5, 6, 24, 14, 12, 30, 18, 40, 20, 22, 13, 6, 18, 11, 18]), 'Ý kiến');
  XLSX.writeFile(wb, `YKien_PASDD_BaXuyen_${today().replace(/-/g, '')}.xlsx`);
  toast('Đã xuất Excel', 'ok');
}

function exportAllExcel() {
  if (typeof XLSX === 'undefined') return toast('Thư viện Excel chưa tải', 'err');
  const fs = state.features.map(f => f.properties);
  const headers = ['TT', 'Mã thửa', 'Khu vực', 'Số QĐ thu hồi', 'Tờ QĐ', 'Thửa QĐ', 'DT QĐ (m²)', 'Loại QĐ', 'Tờ BĐĐC', 'Thửa BĐĐC', 'DT BĐĐC (m²)', 'Loại BĐĐC', 'Người/đơn vị SD', 'Thôn, xóm', 'Loại HT (TT08)', 'Chủ thể', 'Tình trạng QLSD', ...PA_USED().map(k => `${PA[k].muc}. ${PA[k].short} (m²)`), 'Chênh lệch BĐĐC – QĐ (m²)', 'Kết quả đối chiếu', 'Hình thức sử dụng', 'Đối tượng giao, cho thuê, QL', 'Đối chiếu QĐ–BĐĐC', 'Ghi chú', 'Ý kiến', 'Nội dung ý kiến'];
  const rows = fs.map(p => {
    const ed = state.edits[p.id] || {};
    return [p.tt, p.ma, p.xa_cu, p.qd, p.to_qd, p.thua_qd, p.dt_qd, p.loai_qd, p.lop === 'ln' ? '' : p.tbd, p.lop === 'ln' ? 'Không có' : p.thua_bd, isNum(p.dt_bd) ? p.dt_bd : '', p.loai_bd || '', p.ten || '', p.thon || '', p.loai, p.chu_the || '', p.tt_qlsd || '', ...PA_USED().map(k => (p.pa || {})[k] || ''), dtLech(p) ?? '', CL[clOf(p)].label, HTSD[htsdOf(p)].label, (p.doi_tuong || '').replace(/;\s*$/, ''), p.danh_gia || '', p.ghi_chu || '', ed.y_kien || '', ed.noi_dung || ''];
  });
  rows.push(['', 'TỔNG CỘNG', '', '', '', `${fs.length} thửa`, +fs.reduce((s, p) => s + p.dt_qd, 0).toFixed(1)]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, makeSheet('DANH SÁCH THỬA ĐẤT CÓ NGUỒN GỐC NÔNG, LÂM TRƯỜNG BÀN GIAO VỀ ĐỊA PHƯƠNG – PHƯỜNG BÁ XUYÊN', headers, rows, [5, 14, 10, 26, 6, 6, 11, 9, 6, 8, 11, 9, 24, 14, 8, 22, 30, ...PA_USED().map(() => 11), 11, 22, 30, 40, 22, 40, 16, 30]), 'Danh sách thửa');
  XLSX.writeFile(wb, `DanhSachThua_PASDD_BaXuyen_${today().replace(/-/g, '')}.xlsx`);
  toast('Đã xuất Excel', 'ok');
}

/* ============================================================================
 * HƯỚNG DẪN
 * ============================================================================ */
function fillHelp() {
  document.getElementById('help-nhom').innerHTML = Object.keys(PA).filter(k => state.features.some(f => (f.properties.pa || {})[k])).map(k => PA[k]).map(v =>
    `<li><span class="swatch-inline" style="background:${v.fill};border-color:${v.stroke}"></span><strong>${v.muc}. ${v.label}:</strong> ${v.full} <em>(${v.cc})</em>.</li>`).join('');
}

/* ============================================================================
 * TOAST + MOBILE
 * ============================================================================ */
let toastTimer;
function toast(msg, type = '') {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function isMobile() { return window.matchMedia('(max-width: 768px)').matches; }
function openMobileSidebar() { document.getElementById('sidebar').classList.add('mobile-open'); document.getElementById('mobile-backdrop').classList.add('show'); }
function openMobileRightbar() { document.getElementById('rightbar').classList.add('mobile-open'); document.getElementById('mobile-backdrop').classList.add('show'); }
function closeRightbarMobile() { document.getElementById('rightbar').classList.remove('mobile-open'); document.getElementById('mobile-backdrop').classList.remove('show'); }
function closeMobilePanels() { document.getElementById('sidebar').classList.remove('mobile-open'); closeRightbarMobile(); }
function initMobileBehavior() {
  document.querySelectorAll('.nav-btn').forEach(btn => btn.addEventListener('click', () => {
    if (!isMobile()) return;
    if (btn.dataset.view === 'contact') document.getElementById('sidebar').classList.remove('mobile-open');
    else closeMobilePanels();
  }));
}

init();
