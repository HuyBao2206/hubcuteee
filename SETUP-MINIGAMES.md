# Kết nối Tiêu Dao Các với Cloudflare

Một Worker riêng tên `hub-tieu-dao-cac` phục vụ website trên GitHub Pages. Một D1 riêng tên `hub-tieu-dao-cac-db` lưu ngọc bài. Binding trong Worker phải tên `DB`. Chọn cùng một tài khoản Cloudflare cho cả hai tài nguyên. Nếu các tên này đã thuộc dự án khác, dừng trước khi triển khai.

## Để Codex tự triển khai

Nếu môi trường Codex cho phép cấp secret, trong Cloudflare mở **My Profile → API Tokens → Create Token → Create Custom Token**. Chọn quyền tài khoản **Workers Scripts → Edit**, **D1 → Edit** và **Account Settings → Read**, giới hạn vào tài khoản đích. Lưu token trong môi trường dưới tên `CLOUDFLARE_API_TOKEN` và thêm `CLOUDFLARE_ACCOUNT_ID` từ trang Overview của tài khoản. Báo Codex khi quyền đã khả dụng. Codex có thể chạy thiết lập, kiểm tra và nối website bằng các quyền đó. Không dán token vào hội thoại hoặc commit vào Git. Cách đăng nhập bằng trình duyệt bên dưới phù hợp nếu bạn chạy trên máy riêng.

## Cách nhanh bằng một lần đăng nhập

Trên máy có Git, Node.js 24 và trình duyệt, mở terminal rồi chạy các lệnh sau. Nếu đã có checkout, chỉ cần chuyển sang nhánh và vào thư mục Worker.

```sh
git clone --branch feature/tieu-dao-online https://github.com/HuyBao2206/hubcuteee.git
cd hubcuteee/cloudflare/minigames
npm ci
npx wrangler login
npm run setup
```

Trong trang Cloudflare vừa mở, chọn tài khoản và chấp thuận quyền Workers và D1 mà Wrangler yêu cầu. Nếu tài khoản chưa có subdomain Workers, vào **Workers & Pages → Overview** và đăng ký tên miền con workers.dev khi được nhắc. Với nhiều tài khoản, đặt biến môi trường CLOUDFLARE_ACCOUNT_ID bằng ID của tài khoản đích trước khi chạy setup.

Lệnh setup tìm hoặc tạo đúng D1 theo tên, ghi ID vào cấu hình production riêng trên máy, áp migration, triển khai Worker, kiểm tra /health rồi điền URL vào assets/minigames/endpoint.js. Có thể chạy lại sau gián đoạn. wrangler.jsonc khai báo D1 đã cấp cho Tiêu Dao Các. Lệnh kiểm thử và chế độ --local dùng cơ sở dữ liệu mô phỏng. Repo không chứa token. Sau khi có URL, thực hiện phần “Xuất bản website” bên dưới.

## Thao tác tương đương trên Dashboard

1. Đăng nhập dash.cloudflare.com, chọn tài khoản. Mở **Storage & databases → D1 SQL database** (có thể tìm “D1” trong thanh tìm kiếm).
2. Chọn **Create database**, điền **hub-tieu-dao-cac-db**, chọn khu vực gần Việt Nam nếu có, rồi chọn **Create**.
3. Mở database đó → **Console**. Sao chép toàn bộ câu SQL trong **cloudflare/minigames/migrations/0001_profiles.sql**, dán và chọn **Execute**. Chạy `PRAGMA table_info(profiles);` để kiểm tra bốn cột name, relation, balance và last_claim_day.
4. Mở **Workers & Pages → Create application → Worker → Start with Hello World**. Đặt tên **hub-tieu-dao-cac**, chọn **Deploy**. Nếu được hỏi, đăng ký subdomain workers.dev cho tài khoản.
5. Vào Worker vừa tạo → **Bindings → Add binding → D1 database**. Điền **DB** vào Variable name và chọn **hub-tieu-dao-cac-db** từ danh sách. Lưu binding rồi xác nhận triển khai nếu Dashboard yêu cầu.
6. Chọn **Edit code**, mở tệp Worker mặc định, thay nội dung bằng toàn bộ **cloudflare/minigames/worker.js**. Nhấn **Deploy** và xác nhận. Đây là module độc lập nên có thể dán nguyên tệp.
7. Mở **Settings → Domains & Routes**, sao chép URL workers.dev của Worker. Mở URL đó kèm **/health**. Kết quả mong đợi là `{"ok":true}`. Nếu nhận 503, kiểm tra lại tên binding, database đã chọn và bảng profiles. Nếu đường dẫn đòi đăng nhập Cloudflare Access, bật truy cập công khai cho endpoint dùng bởi GitHub Pages.
8. Gửi URL Worker công khai cho Codex để nối và kiểm tra website, hoặc tự đặt URL vào **assets/minigames/endpoint.js** như ví dụ dưới. Bỏ dấu / cuối URL.

```js
export const apiOrigin = 'https://hub-tieu-dao-cac.TEN-SUBDOMAIN.workers.dev';
```

## Xuất bản website

Codex có thể hoàn tất phần GitHub khi nhận URL Worker. Nếu tự làm, commit endpoint.js trên nhánh feature/tieu-dao-online, push và gộp nhánh vào main sau khi /health thành công. GitHub Pages tiếp tục triển khai theo cấu hình của repo. Không đưa token hoặc cấu hình Wrangler cục bộ vào frontend.

Mở website ở #tieu-dao-cac và khai mở một danh xưng thử. Dùng cửa sổ riêng tư để tái nhập cùng tên. Điểm danh ở cửa sổ đầu rồi thử ở cửa sổ còn lại. Số dư hai nơi phải giống nhau sau khi quay lại tab hoặc tải lại. Tắt mạng để kiểm tra thông báo và nút kết nối lại. Nếu trình duyệt báo lỗi CORS, kiểm tra origin website là https://huybao2206.github.io và binding/health hoạt động. API chỉ mở CORS cho origin này trong production.

## Kiểm thử cục bộ

Từ cloudflare/minigames chạy `npm ci` rồi `npm test` trên Node 24. Test dùng D1 mô phỏng của Wrangler, bao gồm cấp thưởng sát nửa đêm, tạo trùng và điểm danh đồng thời.

Để thử cả giao diện, chạy `npx wrangler d1 migrations apply DB --local`, rồi `npx wrangler dev --local --port 8787 --var DEV_ORIGIN:http://127.0.0.1:3285`. Chạy `python3 -m http.server 3285 --bind 127.0.0.1` từ gốc repo ở terminal khác. Đặt apiOrigin tạm thời là http://127.0.0.1:8787 và mở http://127.0.0.1:3285/#tieu-dao-cac. Khi bàn giao dùng URL HTTPS production.

## Quyền truy cập và dữ liệu

Worker lấy giờ từ D1, tính ngày UTC+7 và chỉ cho cập nhật một lần mỗi ngày trên cùng hồ sơ. Hai thao tác thay đổi dữ liệu là tạo ví số dư 0 và lĩnh mức thưởng cố định. API không nhận số dư, thời điểm hoặc phần thưởng từ trình duyệt. Không có thao tác nhập dữ liệu v1.

Tên là cách truy cập duy nhất. Ai biết hoặc đoán tên đều có thể tái nhập, xem quan hệ, số dư và lĩnh thay. CORS kiểm soát trình duyệt, không xác minh chủ sở hữu danh xưng. Tránh dùng tên có thông tin riêng tư và chỉ sử dụng linh thạch làm điểm giải trí.
