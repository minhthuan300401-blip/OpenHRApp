# Khởi tạo doanh nghiệp trên Docker

Dành cho lần cài mới trên máy chủ riêng. Không chạy lại nếu đã có tổ chức. Không đưa tệp .env, OTP hoặc ảnh màn hình chứa mật khẩu lên GitHub.

1. Tạo khóa riêng bằng scripts/generate-secrets.sh theo hướng dẫn dự án. Kiểm tra ANON_KEY trong .env. Chỉ cho phép truy cập máy chủ từ môi trường quản trị trong lúc khởi tạo.
2. Trong .env đặt OPENHR_BOOTSTRAP_EMAIL là email quản trị viên đầu tiên, RESEND_API_KEY là khóa gửi thư và OPENHR_FROM_EMAIL là địa chỉ gửi thuộc miền đã xác minh trên Resend. Công cụ dòng lệnh chỉ hỗ trợ môi trường riêng không yêu cầu thử thách Turnstile. Nếu hệ thống đã bật Turnstile, giữ nguyên bảo vệ và không dùng công cụ này.
3. Chạy docker compose up -d --build và kiểm tra docker compose logs openhr-init. Chờ migration và Edge Functions sẵn sàng. Nếu đã đổi .env sau khi khởi động, chạy docker compose up -d --force-recreate supabase-edge-functions.
4. Tại thư mục dự án trên máy chủ có Node 22, chạy npm ci rồi node --env-file=.env scripts/internal-bootstrap.mjs. Công cụ kết nối 127.0.0.1 cổng 8000. Nhập tên doanh nghiệp, tên quản trị viên và OTP trong terminal riêng không ghi log. Mật khẩu tạm xuất hiện một lần. Lưu vào trình quản lý mật khẩu, đăng nhập và đổi ngay.
5. Dù thành công hay thất bại, xóa OPENHR_BOOTSTRAP_EMAIL khỏi .env rồi chạy docker compose up -d --force-recreate supabase-edge-functions. Xác minh POST /functions/v1/register với khóa anon hợp lệ trả về 403 và đăng ký Auth công khai bị từ chối. Không bật lại đăng ký công khai.
6. Kiểm tra Admin/HR tạo được nhân viên qua create-employee, xác minh email và đặt lại mật khẩu. Kiểm tra trạng thái gói của tổ chức trước khi đưa vào sử dụng vì logic thuê bao gốc vẫn còn.

Nếu gặp lỗi sau bước OTP, kiểm tra Auth, profiles và organizations trước khi thử lại để tránh khởi tạo trùng. Không tự xóa dữ liệu.
