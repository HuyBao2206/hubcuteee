# Tiêu Dao Các · Giai đoạn 1

Tiêu Dao Các là khu trò chơi giải trí cho bạn bè của HUB, đặt giữa Tín hiệu vũ trụ và HUB Knowledge Library. Liên kết trực tiếp là `#tieu-dao-cac`. Sáu phòng hiện cho phép xem khung giới thiệu. Game, cược, lượt chơi và phần thưởng trong game chưa được triển khai.

## Các phòng

| Phòng | Game | Điều kiện tương lai | Biểu vật |
| --- | --- | --- | --- |
| Thiên Cơ Trận | Tài xỉu | Danh xưng | Ba viên linh xúc ngọc trên tinh bàn |
| Lưỡng Nghi Trận | Xóc đĩa | Danh xưng | Bát đồng và linh bàn âm dương |
| Vạn Bảo Đỉnh | Nổ hũ | Danh xưng | Lò đan, linh thảo, phi kiếm và yêu đan |
| Ngũ Hành Trận | Block Blast | Tự do | Năm khối ngọc ngũ hành |
| Đột Phá Cảnh Giới | 2048 | Tự do | Những bậc tu vi và phi kiếm |
| Linh Thú Bí Cảnh | Nối thú | Tự do | Linh hồ trên vòng ấn |

Thẻ ghi “Cần danh xưng” vẫn cho mở phần giới thiệu và khai mở ngọc bài ngay tại đó. Sau khi khắc danh, khách trở lại chính phòng đang xem. “Sẵn sàng tham quan” cho phép vào xem phòng. Cả sáu phòng đều ghi rõ tình trạng xây dựng.

## Tổ chức mã

Mã nguồn dùng ES modules tĩnh trong `assets/minigames/`, sử dụng đường dẫn tương đối để chạy dưới đường dẫn con của GitHub Pages. Trang chính chỉ chứa khung HTML, liên kết điều hướng và hai tham chiếu CSS/JS. Điểm khởi động riêng giữ trình phát nhạc và các module bio độc lập.

| Tệp | Trách nhiệm |
| --- | --- |
| `hub.js` | Gắn sáu thẻ, cập nhật ngọc bài, ví, điểm danh, điều phối hộp thoại và trả focus |
| `games/*.js`, `games/index.js` | Mỗi phòng khai báo ID, tên, loại game, giới thiệu, màu nhấn và yêu cầu danh xưng. Registry định thứ tự hiển thị |
| `room.js` | Khung phòng chung, chọn biểu vật theo ID |
| `identity.js`, `config.js` | Form khai mở, tái nhập, giải nghĩa quan hệ và cấu hình bổng lộc |
| `player.js` | Chuẩn hóa danh xưng, tính ngày Việt Nam và định dạng linh thạch |
| `storage.js` | Adapter bất đồng bộ đọc, ghi dữ liệu thử nghiệm và nhận thay đổi từ tab khác |
| `hub.css`, `art/*.svg` | Style có tiền tố tdc, tranh tiên sơn, ngọc bài và sáu biểu vật SVG tự vẽ |

## Ngọc bài và bổng lộc

“Khai mở” tạo hồ sơ. “Khắc danh” xác nhận tên và quan hệ với HUB. “Tái nhập” mở lại hồ sơ bằng tên trên cùng trình duyệt. “Rời ngọc bài” kết thúc phiên hiện tại, cho phép chọn ngọc bài khác. Danh xưng bỏ khoảng trắng hai đầu, chỉ chấp nhận A–Z, a–z và 0–9, lưu và tra cứu bằng chữ thường. Tên trùng trả lỗi. Mười quan hệ, chữ Hán và giải nghĩa trong config được đối chiếu từ progressUI.js của HUBupgrade tại commit c815451. Cơ chế tái nhập tham khảo storageService.js của cùng phiên bản.

Ví mới có 0 linh thạch. “Lĩnh linh thạch” ghi nhận điểm danh cho từng danh xưng một lần mỗi ngày theo Asia/Ho_Chi_Minh. Từ thứ Hai đến thứ Sáu nhận 20.000.000, cuối tuần nhận 50.000.000. Nút điểm danh cập nhật khi sang ngày mới hoặc quay lại tab. Linh thạch chỉ là điểm giải trí ảo. Hệ thống không có nạp, rút, chuyển nhượng, mua bán hay quy đổi.

Tất cả khóa nằm dưới `hub.tdc.v1.`. Khóa active ghi danh xưng đang dùng; jade.<tên> lưu ngọc bài; claim.<tên>.<YYYY-MM-DD> lưu bổng lộc ngày đó. Số dư bằng tổng các lần nhận. Hai tab ghi cùng ngày dùng chung một khóa nên số dư không tăng hai lần. Dữ liệu thuộc về trình duyệt đang dùng và có thể mất khi xóa dữ liệu trang. Danh xưng cục bộ chưa phải phương thức xác thực.

## Mỹ thuật và thao tác

Bầu trời và nền động của Moonlit Journey vẫn xuyên suốt trang. Riêng cổng vào dùng tranh núi nhiều lớp, trăng nhạt và bảng màu xanh ngọc, huyền thiết, vàng cổ. Mỗi phòng có dấu ấn riêng trong cùng một hệ nét. Thẻ đổi màu viền khi rê, ấn hoặc focus. Chuyển động của thẻ tuân theo prefers-reduced-motion. Hộp thoại HTML gốc giữ focus trong phòng, đóng qua nút hoặc Escape. Phòng mở ngay trên trang để giữ vị trí cuộn và phiên nhạc.

## Bước phát triển sau

Triển khai từng game trong module của phòng tương ứng. Gắn trình dựng game vào khung chung khi phòng đủ điều kiện. Giữ thông báo thử nghiệm cho tới khi vòng chơi thực sự hoạt động. Nếu chuyển sang Worker/D1, thay adapter có các thao tác current, open, leave, claim và subscribe. Phía máy chủ cần xác thực phiên, tính ngày và mức thưởng, bảo đảm giao dịch điểm danh duy nhất theo cặp danh xưng/ngày. Dữ liệu thử nghiệm có thể sửa ở máy khách nên không dùng làm số dư tin cậy khi chuyển sang máy chủ.
