// Run locally on the Docker host with Node 20.6+ and --env-file=.env.
import { createInterface } from 'node:readline/promises';
import { randomUUID } from 'node:crypto';
import { stdin, stdout } from 'node:process';
import { createClient } from '@supabase/supabase-js';

const email = process.env.OPENHR_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const key = process.env.ANON_KEY;
if (!email || !key || !stdin.isTTY) throw Error('Expected interactive terminal, OPENHR_BOOTSTRAP_EMAIL and ANON_KEY.');
const client = createClient('http://127.0.0.1:8000', key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const rl = createInterface({ input: stdin, output: stdout });
try {
  const orgName = (await rl.question('Tên doanh nghiệp: ')).trim();
  const adminName = (await rl.question('Họ tên quản trị viên: ')).trim();
  if (!orgName || !adminName) throw Error('Thiếu thông tin.');
  const body = new FormData();
  body.set('step', 'start');
  body.set('email', email);
  const start = await client.functions.invoke('register', { body });
  if (start.error) throw Error('Không gửi được OTP. Kiểm tra email, Resend và cấu hình Edge Functions.');
  const token = (await rl.question('OTP email: ')).trim();
  const { data, error } = await client.auth.verifyOtp({ email, token, type: 'email' });
  if (error || !data.session) throw Error('Xác thực OTP thất bại.');
  const password = randomUUID() + randomUUID();
  const form = new FormData();
  for (const [name, value] of Object.entries({ orgName, adminName, password, country: 'VN' })) form.set(name, value);
  const result = await client.functions.invoke('register', {
    body: form, headers: { Authorization: 'Bearer ' + data.session.access_token },
  });
  if (result.error || !result.data?.success) throw Error('Không tạo được tổ chức. Kiểm tra trạng thái trước khi thử lại.');
  console.log('Lưu mật khẩu tạm vào trình quản lý mật khẩu và đổi ngay sau khi đăng nhập.');
  console.log(password);
  console.log('Xóa OPENHR_BOOTSTRAP_EMAIL khỏi .env và tạo lại container Edge Functions.');
} finally {
  rl.close();
}
