# Mầm Nhỏ

Web app nhật ký chăm sóc em bé, tối ưu cho điện thoại và không cần cài đặt thư viện.

## Cách mở

- Cách nhanh nhất: mở file `index.html` bằng Chrome, Safari hoặc Edge.
- Hoặc tại thư mục này chạy `python3 -m http.server 4173`, rồi mở `http://localhost:4173`.

## Chức năng hiện có

- Ghi cữ bú, giấc ngủ, thay tã và ghi chú.
- Tổng hợp hoạt động trong ngày và xem lịch sử theo loại.
- Lưu cân nặng, chiều cao và vòng đầu.
- Biểu đồ phát triển cân nặng và chiều cao; cân nặng có vùng tham chiếu WHO theo tuổi và giới tính trong 12 tháng đầu.
- Cảnh báo tã ướt ít, khoảng cách cữ bú dài hoặc số cữ bú thấp hơn nhịp 7 ngày gần nhất.
- Lưu lịch tiêm chủng, tái khám hoặc việc cần nhớ.
- Chỉnh tên và ngày sinh để tự tính tuổi của bé.
- Dữ liệu lưu bằng `localStorage` ngay trên trình duyệt đang sử dụng.
- Có thể cài lên màn hình chính iPhone và dùng khi mất mạng.

## Cài trên iPhone

1. Đưa thư mục lên một website có HTTPS (GitHub Pages, Netlify hoặc Vercel đều phù hợp).
2. Mở địa chỉ website bằng **Safari** trên iPhone.
3. Chạm nút **Chia sẻ** ở thanh công cụ.
4. Chọn **Thêm vào Màn hình chính**, rồi chọn **Thêm**.

PWA không thể cài đầy đủ khi chỉ mở file `index.html` trực tiếp. Service worker cần website chạy qua HTTPS hoặc localhost.

> Đây là công cụ ghi chép, không thay thế tư vấn hoặc chẩn đoán của nhân viên y tế.

Các ngưỡng cảnh báo chỉ có ý nghĩa khi gia đình ghi dữ liệu tương đối đầy đủ. Nếu bé lừ đừ, khó đánh thức, bỏ bú, không tiểu trên 8 giờ hoặc bạn cảm thấy có điều bất thường, hãy liên hệ nhân viên y tế thay vì chờ cảnh báo từ ứng dụng.

Nguồn tham khảo y khoa: [WHO Child Growth Standards](https://www.who.int/tools/child-growth-standards/standards), [AAP/HealthyChildren về dấu hiệu bé nhận đủ sữa](https://www.healthychildren.org/English/ages-stages/baby/breastfeeding/Pages/How-to-Tell-if-Baby-is-Getting-Enough-Milk.aspx), và [CDC về tần suất bú sữa công thức](https://www.cdc.gov/infant-toddler-nutrition/formula-feeding/how-much-and-how-often.html).
