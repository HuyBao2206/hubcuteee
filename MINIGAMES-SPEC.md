# Tiêu Dao Các · Ngọc bài trực tuyến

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
| `identity.js`, `config.js` | Form khai mở, tái nhập, giải nghĩa quan hệ và danh sách quan hệ |
| `player.js` | Chuẩn hóa danh xưng, định dạng linh thạch |
| `storage.js` | Adapter bất đồng bộ gọi Worker và lưu tên đang dùng và nhận thay đổi từ tab khác |
| `hub.css`, `art/*.svg` | Style có tiền tố tdc, tranh tiên sơn, ngọc bài và sáu biểu vật SVG tự vẽ |

## Ngọc bài và bổng lộc

“Khai mở” tạo hồ sơ. “Khắc danh” xác nhận tên và quan hệ với HUB. “Tái nhập” mở lại hồ sơ bằng tên trên thiết bị bất kỳ. “Rời ngọc bài” kết thúc phiên hiện tại, cho phép chọn ngọc bài khác. Danh xưng bỏ khoảng trắng hai đầu, chỉ chấp nhận A–Z, a–z và 0–9, lưu và tra cứu bằng chữ thường. Tên trùng trả lỗi. Mười quan hệ, chữ Hán và giải nghĩa trong config được đối chiếu từ progressUI.js của HUBupgrade tại commit c815451. Cơ chế tái nhập tham khảo storageService.js của cùng phiên bản.

Ví mới có 0 linh thạch. “Lĩnh linh thạch” ghi nhận điểm danh cho từng danh xưng một lần mỗi ngày theo Asia/Ho_Chi_Minh. Từ thứ Hai đến thứ Sáu nhận 20.000.000, cuối tuần nhận 50.000.000. Nút điểm danh cập nhật khi sang ngày mới hoặc quay lại tab. Linh thạch chỉ là điểm giải trí ảo. Hệ thống không có nạp, rút, chuyển nhượng, mua bán hay quy đổi.

Worker riêng trong `cloudflare/minigames/` giữ quyền ghi D1 qua binding DB. Tên chính tắc tối đa 64 ký tự là khóa chính. Worker tạo hồ sơ, đọc hồ sơ và điểm danh qua ba thao tác POST. D1 tính ngày và mức thưởng theo đồng hồ máy chủ UTC+7, rồi cập nhật số dư cùng ngày lĩnh trong một câu UPDATE có điều kiện. Frontend chỉ gửi tên và quan hệ khi khai mở. Hai khóa hub.tdc.online.active và hub.tdc.online.refresh lưu tên đang dùng và tín hiệu cập nhật giữa các tab. Các khóa thử nghiệm hub.tdc.v1 không được đọc hoặc chuyển đổi.

Ai biết hoặc đoán ra danh xưng cũng có thể xem ví và lĩnh thay chủ nhân. Đây là lựa chọn truy cập bằng tên dành cho điểm giải trí. Hướng dẫn vận hành và kiểm thử nằm trong SETUP-MINIGAMES.md.

## Mỹ thuật và thao tác

Bầu trời và nền động của Moonlit Journey vẫn xuyên suốt trang. Riêng cổng vào dùng tranh núi nhiều lớp, trăng nhạt và bảng màu xanh ngọc, huyền thiết, vàng cổ. Mỗi phòng có dấu ấn riêng trong cùng một hệ nét. Thẻ đổi màu viền khi rê, ấn hoặc focus. Chuyển động của thẻ tuân theo prefers-reduced-motion. Hộp thoại HTML gốc giữ focus trong phòng, đóng qua nút hoặc Escape. Phòng mở ngay trên trang để giữ vị trí cuộn và phiên nhạc.

## Bước phát triển sau

Triển khai từng game trong module của phòng tương ứng. Gắn trình dựng game vào khung chung khi phòng đủ điều kiện. Giữ thông báo thử nghiệm cho tới khi vòng chơi thực sự hoạt động.
