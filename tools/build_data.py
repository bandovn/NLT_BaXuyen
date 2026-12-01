"""Dựng dữ liệu WebGIS phường Bá Xuyên từ:
  - baxuyen.geojson : bản đồ địa chính xã Vinh Sơn cũ (VN-2000, KTT 106°30', múi 3°) — thửa có trong phương án
  - Biểu PASDĐ Bá Xuyên (sheet TONG_HOP, 73 cột, bản 27/11/2026) — danh sách gốc 689 thửa (KV1 496 + KV2 193)
Ra: data/diachinh.geojson (thửa có ranh và thửa có trên BĐĐC nhưng chưa có ranh — geometry null),
    data/thua_bosung.geojson (thửa không có trên BĐĐC — geometry null). Tọa độ WGS-84.

Chạy:
  pip install openpyxl shapely pyproj
  python tools/build_data.py baxuyen.geojson "261127_Bieu PASDD Ba Xuyen (theo mau Dai Phuc).xlsx" data
Khi có thêm ranh thửa (VD Khu vực 2 – tờ 29, 30, 34, 35, 36), gộp vào file geojson BĐĐC rồi chạy lại.
"""
import json, os, re, sys
import openpyxl
from shapely.geometry import shape, mapping
from shapely.ops import transform
from pyproj import Transformer

geo_path, xlsx_path, out_dir = sys.argv[1:4]
VN2000 = ("+proj=tmerc +lat_0=0 +lon_0=106.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 "
          "+towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs")
tr = Transformer.from_crs(VN2000, "EPSG:4326", always_xy=True)

# cột TONG_HOP (1-based) -> khóa thuộc tính
FIELDS = {
    2: 'ma', 3: 'phuong_cu', 4: 'qd', 5: 'stt_qd', 6: 'to_qd', 7: 'thua_qd', 8: 'dt_qd', 9: 'loai_qd',
    10: 'nam_bd', 11: 'tbd', 12: 'thua_bd', 13: 'dt_bd', 14: 'loai_bd', 15: 'ten', 16: 'dia_chi',
    17: 'so_gcn', 18: 'ngay_gcn', 19: 'tg_sd', 20: 'loai', 21: 'thuong_tru', 22: 'cong_trinh',
    23: 'giay_to', 24: 'dt_gcn', 25: 'dt_vp', 26: 'tranh_chap', 27: 'qh', 28: 'md_qh', 29: 'dt_rph',
    30: 'ht_rung', 31: 'cay', 32: 'von', 33: 'hd_khoan', 34: 'tt_khoan', 35: 'ranh_3lr',
    43: 'dt_tc', 44: 'doi_tuong', 45: 'ghi_chu', 47: 'ma_pa', 56: 'loai_n7', 57: 'dc_xa', 58: 'y_kien_xa',
    64: 'nhom_ht', 66: 'ma_qh2030', 67: 'nhom_qh', 69: 'dt_gcn_tt', 70: 'chu_the', 71: 'qlsd'}
# diện tích theo từng hướng xử lý (mẫu biểu điều chỉnh); mục 3.3 tách theo cột phụ BG, BH, BI
PA_COLS = {'cn': [36], 'gcn': [37], 'dbdt': [38], 'thieu': [39], 'mo': [59], 'nt': [60], 'cd': [61], 'xa': [41], 'vp': [42]}
CT_COLS = {'k2': 51, 'k4': 52}   # mục 2 tách: K2 Đ26 (N4), K4 Đ26 (N5)
COL_33 = 40                      # tổng mục 3.3 — kiểm tra bằng BG+BH+BI
DT_SD = {'Hộ gia đình, cá nhân': 'CNV', 'UBND xã Vinh Sơn (cũ) đứng tên': 'UBS', 'Tổ chức kinh tế': 'TKT',
         'Cộng đồng dân cư': 'CDS', 'Đoàn Thanh niên': 'TCC'}


def clean(v):
    if v is None or v == '': return None
    if isinstance(v, float): return int(v) if v.is_integer() else round(v, 2)
    if isinstance(v, str): return v.strip()
    return v


def thon_of(s):
    s = (s or '').strip()
    if not s or re.match(r'(?i)^(phường|tp\.|thành phố|phú bình|tổ \d)', s): return ''
    s = re.sub(r'(?i)^(xóm|tdp|tổ dân phố)\s+', '', s.split(',')[0]).strip()
    return s


wb = openpyxl.load_workbook(xlsx_path, data_only=True)
ws = wb['TONG_HOP']
rows = []
for r in range(8, ws.max_row + 1):
    if not isinstance(ws.cell(r, 1).value, (int, float)) or not str(ws.cell(r, 2).value or '').startswith('KV'): continue
    p = {'tt': len(rows) + 1}
    for c, k in FIELDS.items():
        v = clean(ws.cell(r, c).value)
        if v is not None: p[k] = v
    num = lambda c: (ws.cell(r, c).value if isinstance(ws.cell(r, c).value, (int, float)) else 0)
    pa = {}
    for k, cols in PA_COLS.items():
        v = sum(num(c) for c in cols)
        if v > 0.05: pa[k] = round(v, 1)
    lech33 = num(COL_33) - sum(num(c) for c in (59, 60, 61))
    if abs(lech33) > 0.05: print('  Cảnh báo: mục 3.3 ≠ BG+BH+BI', p['ma'], round(lech33, 1))
    p['pa'] = pa
    ct = {k: round(num(c), 1) for k, c in CT_COLS.items() if num(c) > 0.05}
    if ct: p['pa_ct'] = ct
    p['pa_chinh'] = max(pa, key=pa.get) if pa else ''
    kv = p['ma'][:3]
    p['xa_cu'] = 'Khu vực 1' if kv == 'KV1' else 'Khu vực 2'
    p['qlsd'] = int(p.get('qlsd') or 0)
    # thôn: KV1 theo TDP thường trú của người sử dụng, KV2 theo địa chỉ thửa đất (như báo cáo thuyết minh)
    p['thon'] = thon_of(p.get('thuong_tru') if kv == 'KV1' else p.get('dia_chi'))
    for pre, code in DT_SD.items():
        if str(p.get('chu_the') or '').startswith(pre): p['dt_sd'] = code
    p['da_gcn'] = 1 if (p.get('dt_gcn_tt') or 0) > 0 or 'cấp GCN' in str(p.get('giay_to') or '') else 0
    p['vi_pham'] = 1 if str(p.get('tranh_chap') or '').startswith('Xây dựng') else 0
    # đối chiếu diện tích QĐ – BĐĐC
    if isinstance(p.get('dt_bd'), (int, float)):
        d = p['dt_bd'] - p['dt_qd']
        if abs(d) <= 1: p['danh_gia'] = 'Khớp'
        elif abs(d) <= max(10, 0.02 * p['dt_qd']): p['danh_gia'] = 'Lệch trong ngưỡng sai số'
        else: p['danh_gia'] = 'Lệch vượt ngưỡng'
        if p.get('loai_bd') and p.get('loai_qd') and p['loai_bd'] != p['loai_qd']: p['danh_gia'] += ' / khác loại đất'
    p['b12'] = 1 if 'vượt ngưỡng' in (p.get('danh_gia') or '') else 0
    p['dt'] = p.get('dt_qd') or 0
    p['id'] = p['ma']
    rows.append(p)
print('Biểu:', len(rows), 'thửa', round(sum(p['dt'] for p in rows), 1), 'm²')


def rnd(c):
    return [round(c[0], 7), round(c[1], 7)] if isinstance(c[0], (int, float)) else [rnd(x) for x in c]


def to_wgs(g):
    m = mapping(transform(tr.transform, g))
    return {'type': m['type'], 'coordinates': rnd(m['coordinates'])}


geo = json.load(open(geo_path, encoding='utf-8'))['features']
by_key = {}
for f in geo:
    q = f['properties']
    by_key.setdefault((int(float(q['SHBANDO'])), int(float(q['SHTHUA']))), []).append(f)

feat_dc, feat_ln, no_geo = [], [], []
for p in rows:
    if isinstance(p.get('thua_bd'), (int, float)) and isinstance(p.get('dt_bd'), (int, float)):
        p['tbd'] = int(p['tbd']); p['thua'] = int(p['thua_bd']); p['lop'] = 'dc'
        hit = by_key.get((p['tbd'], p['thua']))
        geom = None
        if hit:
            f = sorted(hit, key=lambda f: abs((f['properties']['DIENTICH'] or 0) - (p.get('dt_bd') or 0)))[0]
            g = shape(f['geometry']).buffer(0)
            p['dt_hh'] = round(g.area, 1)
            geom = to_wgs(g)
        else:
            p['chua_ranh'] = 1; no_geo.append(p['ma'])
        feat_dc.append({'type': 'Feature', 'properties': p, 'geometry': geom})
    else:
        p['tbd'] = int(p['to_qd']); p['thua'] = int(p['thua_qd']); p['lop'] = 'ln'; p['chua_ranh'] = 1
        feat_ln.append({'type': 'Feature', 'properties': p, 'geometry': None})

os.makedirs(out_dir, exist_ok=True)
for name, fs in (('diachinh.geojson', feat_dc), ('thua_bosung.geojson', feat_ln)):
    json.dump({'type': 'FeatureCollection', 'features': fs}, open(os.path.join(out_dir, name), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
print('BĐĐC:', len(feat_dc), '(chưa có ranh:', len(no_geo), ') | không có trên BĐĐC:', len(feat_ln), [f['properties']['ma'] for f in feat_ln])
for k in ('cn', 'gcn', 'dbdt', 'thieu', 'mo', 'nt', 'cd', 'xa', 'vp'):
    a = [p for p in rows if k in p['pa']]
    print(f'  {k:6s} {len(a):4d} thửa {sum(p["pa"][k] for p in a) / 1e4:9.4f} ha')
print('  b12:', [(p['ma'], p['dt_qd'], p.get('dt_bd')) for p in rows if p['b12']])
