# WebGIS Phương án sử dụng đất — phường Bá Xuyên

Phương án sử dụng đất đối với diện tích đất có nguồn gốc nông, lâm trường bàn giao về địa phương quản lý trên địa bàn phường Bá Xuyên, tỉnh Thái Nguyên (689 thửa – 181,36 ha):

- **Khu vực Lâm trường Phúc Tân** — QĐ 671/QĐ-UBND ngày 02/4/2024: Công ty Lâm nghiệp Thái Nguyên (đất Lâm trường Phúc Tân) — 496 thửa, 149,80 ha
- **Khu vực Nông trường Bắc Sơn** — QĐ 43/QĐ-UBND ngày 12/01/2022: Công ty TNHH May Bắc Sơn (đất Nông trường Bắc Sơn) — 193 thửa, 31,57 ha

Cơ quan tổ chức lập: UBND phường Bá Xuyên. Đơn vị xây dựng: Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội — ĐT 035.293 7823.

## Cấu trúc
```
index.html, app.js, style.css   Giao diện và chức năng
slides.js                       Tab Trình bày: slide báo cáo UBND phường (số liệu tính từ data/)
data/diachinh.geojson           689 thửa (ranh từ 261203.geojson; diện tích, thông tin, phương án từ TONG_HOP)
data/thua_bosung.geojson        rỗng (giữ để tương thích)
tools/build_data.py             Dựng dữ liệu từ geojson BĐĐC (VN-2000) + biểu TONG_HOP
```

## Cập nhật dữ liệu
```
pip install openpyxl shapely pyproj
python tools/build_data.py 261203.geojson "261208_Bieu PASDD Ba Xuyen.xlsx" data
```
- Geojson BĐĐC: hệ VN-2000 KTT 106°30' múi 3°, trường `SHBANDO`, `SHTHUA`, `DIENTICH`.
- Biểu: sheet `TONG_HOP` (mẫu 73 cột). Hướng xử lý lấy từ cột AJ–AP; mục 3.3 tách theo cột BG (Mỏ đất Hương Sơn), BH (Nghĩa trang Hương Sơn), BI (sinh hoạt cộng đồng); mục 2 tách K2/K4 Điều 26 NĐ 101 theo cột AY, AZ.
- Geojson chỉ dùng số tờ (`SHBANDO`), số thửa (`SHTHUA`) và hình thửa; diện tích, loại đất, người sử dụng, phương án lấy theo sheet `TONG_HOP`.

## Đưa lên GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
Nếu lớp thửa lệch nền ảnh, chỉnh hằng `OFFSET` ở đầu `app.js`.
