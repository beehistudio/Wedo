import { createFileRoute, Link } from "@tanstack/react-router";
import { Mark } from "@/components/family/bits";

export const Route = createFileRoute("/privacy")({ component: Privacy });

function Privacy() {
  return (
    <main className="min-h-dvh bg-paper px-4 py-10 text-ink">
      <article className="mx-auto max-w-2xl space-y-4">
        <Mark className="size-16" />
        <h1 className="text-2xl font-semibold">Chính sách quyền riêng tư</h1>
        <p className="text-sm text-muted">Cập nhật: 9 tháng 12, 2026</p>
        <p>
          Wedo là sổ việc chung cho gia đình, bạn bè, hội nhóm và lớp học. Trang này nói rõ app lưu gì và dùng để làm gì.
        </p>
        <h2 className="text-lg font-semibold">Dữ liệu app lưu</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Tên đăng nhập, tên hiển thị, mật khẩu (đã mã hóa) và từ khôi phục (đã mã hóa).</li>
          <li>Ảnh đại diện, nếu bạn tự chọn.</li>
          <li>Nhóm bạn tạo hoặc tham gia, vai trò, và việc trong nhóm (tiêu đề, nội dung, hạn, ảnh, bình luận).</li>
          <li>Thông báo trong app.</li>
        </ul>
        <h2 className="text-lg font-semibold">App dùng dữ liệu để</h2>
        <p className="text-sm">Cho bạn đăng nhập, xem và làm việc trong nhóm, nhận thông báo, và quản lý thành viên. Wedo không bán dữ liệu.</p>
        <h2 className="text-lg font-semibold">Ai được xem</h2>
        <p className="text-sm">
          Việc công khai trong nhóm hiện với thành viên nhóm. Việc riêng tư chỉ hiện với người được phép. Nhóm trưởng và nhóm phó được cấp quyền có thể duyệt người vào nhóm.
        </p>
        <h2 className="text-lg font-semibold">Xóa dữ liệu</h2>
        <p className="text-sm">Bạn có thể xóa tài khoản trong mục Tài khoản. Xóa tài khoản sẽ xóa việc do bạn tạo và tư cách thành viên của bạn.</p>
        <h2 className="text-lg font-semibold">Liên hệ</h2>
        <p className="text-sm">Nếu cần hỏi về dữ liệu, hãy liên hệ người quản trị nhóm của bạn.</p>
        <Link to="/login" className="inline-block text-sm text-sage">
          Về trang đăng nhập
        </Link>
      </article>
    </main>
  );
}
