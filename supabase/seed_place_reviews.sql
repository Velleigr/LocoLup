-- ============================================================================
-- SEED: place_reviews — dữ liệu đánh giá mẫu để hiển thị trên web
-- Chạy trong Supabase > SQL Editor (chạy cả file một lần). Idempotent: chạy lại
-- không tạo trùng (nhờ ON CONFLICT + UUID cố định cho user mẫu).
--
-- Vì bảng place_reviews có trigger prepare_place_review() yêu cầu auth.uid(),
-- (không có khi chạy trong SQL Editor) nên ta tạm TẮT trigger trong lúc seed.
-- Mỗi review cần 1 user thật trong auth.users -> tạo sẵn vài user mẫu.
-- unique(user_id, place_slug): mỗi user chỉ đánh giá mỗi nơi 1 lần.
-- ============================================================================
begin;

-- 1) Tạo các user mẫu (dùng UUID cố định để idempotent) ----------------------
insert into auth.users (instance_id, id, aud, role, email, encrypted_password,
                        email_confirmed_at, created_at, updated_at,
                        raw_app_meta_data, raw_user_meta_data)
values
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a1','authenticated','authenticated','seed.yen@locolup.test',   crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}'),
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a2','authenticated','authenticated','seed.tri@locolup.test',   crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}'),
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a3','authenticated','authenticated','seed.lan@locolup.test',   crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}'),
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a4','authenticated','authenticated','seed.khoa@locolup.test',  crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}'),
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a5','authenticated','authenticated','seed.mai@locolup.test',   crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}'),
 ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000000a6','authenticated','authenticated','seed.duc@locolup.test',   crypt('seed-password',gen_salt('bf')), now(), now()-interval '40 days', now(), '{"provider":"email","providers":["email"]}','{}')
on conflict (id) do nothing;

-- 2) Tạm tắt trigger để insert được từ SQL Editor ----------------------------
alter table public.place_reviews disable trigger prepare_place_review;

-- 3) Chèn đánh giá cho TẤT CẢ các địa điểm -----------------------------------
with reviewers(n, uid, name) as (values
  (1,'00000000-0000-0000-0000-0000000000a1'::uuid,'Hồng Yến Phạm'),
  (2,'00000000-0000-0000-0000-0000000000a2'::uuid,'Minh Trí'),
  (3,'00000000-0000-0000-0000-0000000000a3'::uuid,'Thanh Lan'),
  (4,'00000000-0000-0000-0000-0000000000a4'::uuid,'Đăng Khoa'),
  (5,'00000000-0000-0000-0000-0000000000a5'::uuid,'Ngọc Mai'),
  (6,'00000000-0000-0000-0000-0000000000a6'::uuid,'Hữu Đức')
),
seed(place_slug, n, rating, days, body) as (values
  -- Tháp Nghinh Phong
  ('thap-nghinh-phong',1,5,5,'Kiến trúc rất ấn tượng, buổi chiều gió mát, chụp ảnh cực đẹp. Nên đi lúc hoàng hôn.'),
  ('thap-nghinh-phong',2,4,12,'Khu vực sạch sẽ, thoáng. Buổi tối có ánh sáng đẹp nhưng hơi đông người.'),
  ('thap-nghinh-phong',3,5,20,'Điểm check-in biểu tượng của Phú Yên, đi bộ ven biển rất dễ chịu.'),
  ('thap-nghinh-phong',4,4,33,'Đẹp và miễn phí. Gửi xe thuận tiện, gần nhiều quán ăn.'),
  -- Tháp Nhạn
  ('thap-nhan',2,5,6,'Lên tháp ngắm toàn cảnh thành phố và sông Đà Rằng rất đáng. Nên đi sớm cho mát.'),
  ('thap-nhan',3,4,15,'Di tích Chăm cổ kính, yên tĩnh. Buổi tối lên đây ngắm thành phố lên đèn rất tình.'),
  ('thap-nhan',5,5,24,'Không gian linh thiêng, nhiều cây xanh. Bậc thang hơi dốc nhưng xứng công.'),
  ('thap-nhan',6,4,38,'Tháp được giữ gìn tốt, có bảng thông tin lịch sử rõ ràng.'),
  -- Đan thúng chai
  ('dan-thung',1,5,7,'Được tận tay thử đan thúng, các cô chú rất nhiệt tình chỉ dạy. Trải nghiệm đáng nhớ.'),
  ('dan-thung',3,5,14,'Nghề truyền thống độc đáo, hiểu thêm về đời sống ngư dân. Rất nên ghé.'),
  ('dan-thung',4,4,21,'Thú vị, phù hợp đi cùng gia đình và trẻ nhỏ để tìm hiểu văn hoá.'),
  ('dan-thung',6,5,30,'Người làng thân thiện, kể chuyện nghề rất hay. Mua được thúng nhỏ làm kỷ niệm.'),
  -- Chiếu cói Phú Tân
  ('chieu-coi',2,5,9,'Xem dệt chiếu thủ công rất công phu, màu sắc tự nhiên đẹp mắt.'),
  ('chieu-coi',3,4,18,'Không khí làng nghề bình yên, các nghệ nhân vui vẻ giải thích từng công đoạn.'),
  ('chieu-coi',5,5,26,'Mua được chiếu bền đẹp, giá hợp lý. Ủng hộ làng nghề địa phương.'),
  ('chieu-coi',1,4,35,'Trải nghiệm mộc mạc, hiểu thêm giá trị của nghề dệt truyền thống.'),
  -- Bánh tráng Hòa Đa
  ('banh-trang',4,5,4,'Bánh tráng thơm, dẻo, tráng tay rất khéo. Ăn thử nóng tại lò ngon tuyệt.'),
  ('banh-trang',2,5,13,'Xem cả quy trình từ xay bột đến phơi bánh, rất đáng để ghé một lần.'),
  ('banh-trang',5,4,22,'Người dân mến khách, mua về làm quà ai cũng thích.'),
  ('banh-trang',6,5,31,'Đặc sản trứ danh, bánh ngon hơn hẳn mua ngoài chợ.'),
  -- Nước mắm Gành Đỏ
  ('nuoc-mam',1,5,8,'Mùi mắm đặc trưng, được nghe kể cách ủ chượp truyền thống rất thú vị.'),
  ('nuoc-mam',3,4,17,'Nước mắm nguyên chất, đậm vị. Mua vài chai về dùng dần.'),
  ('nuoc-mam',4,5,25,'Cơ sở sạch sẽ, chủ nhà nhiệt tình cho nếm thử nhiều loại.'),
  ('nuoc-mam',5,4,34,'Hiểu thêm nghề làm mắm ven biển, rất đáng trải nghiệm.'),
  -- Làng chài Sông Cầu
  ('lang-chai',2,5,6,'Bình minh trên bến cá rất đẹp, hải sản tươi và rẻ. Nên dậy sớm đi chợ cá.'),
  ('lang-chai',5,5,16,'Người dân chân chất, cảnh làng chài yên bình. Ăn hải sản ngay bến quá đã.'),
  ('lang-chai',6,4,27,'Không khí trong lành, nhiều góc chụp ảnh đẹp. Đi thuyền thúng vui.'),
  ('lang-chai',1,4,36,'Trải nghiệm đời sống ngư dân chân thực, đáng để ghé.'),
  -- Rượu Quán Đế
  ('ruou-quan-de',3,5,10,'Rượu truyền thống thơm nồng, được xem cách nấu bên bếp lửa rất mộc mạc.'),
  ('ruou-quan-de',4,4,19,'Chủ lò hiếu khách, giải thích tận tình. Mua về làm quà rất hợp.'),
  ('ruou-quan-de',6,5,28,'Hương vị đặc trưng khó quên, đúng chất rượu quê Phú Yên.'),
  ('ruou-quan-de',2,4,37,'Trải nghiệm nghề nấu rượu thủ công thú vị, nên đi theo nhóm.'),
  -- Chổi Mỹ Thành
  ('choi',5,5,11,'Chổi làm chắc tay, bền. Thích cách người làng tận dụng nguyên liệu tự nhiên.'),
  ('choi',1,4,23,'Làng nghề giản dị, các cô bó chổi nhanh và khéo vô cùng.'),
  ('choi',3,5,29,'Ủng hộ sản phẩm thủ công địa phương, giá tốt mà chất lượng.'),
  ('choi',4,4,39,'Ghé cho biết một nghề quê đang được giữ gìn, khá ý nghĩa.')
)
insert into public.place_reviews (id, place_slug, user_id, display_name, rating, body, created_at, updated_at)
select gen_random_uuid(), s.place_slug, r.uid, r.name, s.rating, s.body,
       now() - (s.days || ' days')::interval, now()
from seed s join reviewers r on r.n = s.n
on conflict (user_id, place_slug) do nothing;

-- 4) Bật lại trigger ---------------------------------------------------------
alter table public.place_reviews enable trigger prepare_place_review;

commit;

-- Kiểm tra nhanh: select place_slug, count(*), round(avg(rating),1) avg
--                 from public.place_reviews group by place_slug order by place_slug;
