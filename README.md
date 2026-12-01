# WebGIS Phương án sử dụng đất — phường Bá Xuyên

Phương án sử dụng đất đối với diện tích đất có nguồn gốc nông, lâm trường bàn giao về địa phương quản lý trên địa bàn phường Bá Xuyên, tỉnh Thái Nguyên (689 thửa – 181,36 ha):

- **Khu vực 1** — QĐ 671/QĐ-UBND ngày 02/4/2024: Công ty Lâm nghiệp Thái Nguyên (đất Lâm trường Phúc Tân) — 496 thửa, 149,80 ha
- **Khu vực 2** — QĐ 43/QĐ-UBND ngày 12/01/2022: Công ty TNHH May Bắc Sơn (đất Nông trường Bắc Sơn) — 193 thửa, 31,57 ha

Cơ quan tổ chức lập: UBND phường Bá Xuyên. Đơn vị xây dựng: Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội — ĐT 035.293 7823.

## Cấu trúc
```
index.html, app.js, style.css   Giao diện và chức năng
slides.js                       Tab Trình bày: slide báo cáo UBND phường (số liệu tính từ data/)
data/diachinh.geojson           687 thửa trên BĐĐC xã Vinh Sơn cũ (thửa chưa có ranh: geometry null)
data/thua_bosung.geojson        2 thửa có trong phụ lục QĐ nhưng không có số liệu trên BĐĐC
tools/build_data.py             Dựng dữ liệu từ geojson BĐĐC (VN-2000) + biểu TONG_HOP
```

## Cập nhật dữ liệu
```
pip install openpyxl shapely pyproj
python tools/build_data.py baxuyen.geojson "261127_Bieu PASDD Ba Xuyen (theo mau Dai Phuc).xlsx" data
```
- Geojson BĐĐC: hệ VN-2000 KTT 106°30' múi 3°, trường `SHBANDO`, `SHTHUA`, `DIENTICH`.
- Biểu: sheet `TONG_HOP` (mẫu 73 cột). Hướng xử lý lấy từ cột AJ–AP; mục 3.3 tách theo cột BG (Mỏ đất Hương Sơn), BH (Nghĩa trang Hương Sơn), BI (sinh hoạt cộng đồng); mục 2 tách K2/K4 Điều 26 NĐ 101 theo cột AY, AZ.
- **Khu vực 2 (tờ 29, 30, 34, 35, 36) chưa có ranh thửa** — gộp ranh vào file geojson BĐĐC rồi chạy lại script là bản đồ tự hiện.

## Đưa lên GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
Nếu lớp thửa lệch nền ảnh, chỉnh hằng `OFFSET` ở đầu `app.js`.
