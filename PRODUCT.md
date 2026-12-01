# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Người Việt và du khách độc lập muốn khám phá một vùng đất qua con người, nghề thủ công, ký ức và đời sống bản địa thay vì chỉ xem danh sách địa điểm nổi tiếng.

## Product Purpose

LÔ CỒ LÚP là nền tảng khám phá du lịch và văn hoá địa phương Việt Nam. Sản phẩm kết nối cảnh quan với câu chuyện vùng miền, nội dung cộng đồng và bản đồ để một chuyến đi có chiều sâu văn hoá hơn.

## Positioning

Sản phẩm kể một địa phương như một “atlas sống”: địa lý hiện tại, ký ức văn hoá, nghề thủ công và trải nghiệm của con người được đặt cạnh nhau trong cùng một hành trình khám phá.

## Operating Context

Người dùng xem các câu chuyện và hình ảnh theo vùng, mở bản đồ để khám phá sâu hơn, đăng ký bằng Google hoặc email, sau đó bổ sung hồ sơ cá nhân và sở thích. Nội dung cộng đồng chưa được xác minh phải được ghi rõ là nội dung mẫu.

## Capabilities and Constraints

- Next.js App Router là nền tảng hiện tại; nội dung trang được tải từ JSON qua repository có type.
- Supabase cung cấp đăng nhập Google/email và dữ liệu hồ sơ. Cấu hình production và migration chỉ được chạy sau khi chủ dự án điền biến môi trường và phê duyệt.
- Hồ sơ lưu tên hiển thị, ngày sinh, sở thích và ảnh đại diện. Quyền thành viên gồm `normal` và `premium`; quyền này không được phép do người dùng tự sửa.
- Hai tài khoản thử nghiệm dự kiến là Khanh (`normal`) và Sang (`premium`).
- Mỗi trang có stylesheet riêng; header điều hướng dùng chung giữa các trang.

## Brand Commitments

- Tên thương hiệu: LÔ CỒ LÚP.
- Giọng kể gần gũi, tò mò, có chất biên tập và tôn trọng tính chính xác văn hoá.
- Bốn màu thương hiệu đỏ di sản, xanh atlas, xanh trời và vàng câu chuyện là các màu chủ đạo duy nhất; giấy, ivory và charcoal chỉ đóng vai trò trung tính.
- Giữ nguyên logo, font local qua các CSS variable, ảnh tư liệu và ngôn ngữ minh hoạ thủ công/crayon hiện có.

## Evidence on Hand

Ảnh Phú Yên, bản đồ, logo và các chi tiết minh hoạ thủ công nằm trong `public/media/`. Chưa có testimonial hoặc bài cộng đồng production đã xác minh.

## Product Principles

1. Kể đúng tên và đúng bối cảnh của một vùng đất.
2. Đặt trải nghiệm con người ngang hàng với cảnh quan.
3. Khám phá phải giàu cảm giác nhưng vẫn dễ điều hướng.
4. Nội dung mẫu và nội dung đã xác minh phải được phân biệt rõ.
5. Hồ sơ và quyền thành viên phải an toàn theo mặc định.

## Accessibility & Inclusion

Giao diện hướng tới WCAG 2.2 AA, hỗ trợ bàn phím, reduced motion, nội dung tiếng Việt có dấu và bố cục mobile hoàn chỉnh.
