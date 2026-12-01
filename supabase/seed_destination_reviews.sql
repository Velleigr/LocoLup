-- ============================================================================
-- SEED: đánh giá cho các ĐIỂM KHÁM PHÁ (destination) ở Phú Yên
-- Chạy trong Supabase > SQL Editor (chạy cả file một lần). Idempotent.
--
-- 5 điểm mới (Mũi Điện, Gành Đá Đĩa, Nhà thờ Mằng Lăng, Bãi Xép, Hòn Yến)
-- CHƯA có trong bảng journey_places -> phải thêm trước khi chèn review
-- (place_reviews.place_slug tham chiếu journey_places.slug).
--
-- Tạm TẮT trigger prepare_place_review() vì SQL Editor không có auth.uid().
-- Dùng lại 6 user mẫu (tạo nếu chưa có). unique(user_id, place_slug) đảm bảo
-- mỗi user chỉ đánh giá mỗi nơi 1 lần.
-- ============================================================================
begin;

-- 1) Bổ sung các điểm đến mới vào danh mục -----------------------------------
insert into public.journey_places(slug, kind) values
 ('mui-dien','destination'),
 ('ganh-da-dia','destination'),
 ('nha-tho-mang-lang','destination'),
 ('bai-xep','destination'),
 ('hon-yen','destination')
on conflict (slug) do nothing;

-- 2) Tạo user mẫu (nếu chưa tồn tại) -----------------------------------------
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

-- 3) Tạm tắt trigger ---------------------------------------------------------
alter table public.place_reviews disable trigger prepare_place_review;

-- 4) Chèn đánh giá cho 7 điểm khám phá ---------------------------------------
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
  ('thap-nghinh-phong',1,5,5,'Kiến trúc ấn tượng, chiều gió mát, hoàng hôn ở đây đẹp mê. Rất nên ghé.'),
  ('thap-nghinh-phong',2,4,12,'Khu vực sạch, thoáng, ban đêm lên đèn lung linh nhưng khá đông.'),
  ('thap-nghinh-phong',3,5,20,'Điểm check-in biểu tượng của Phú Yên, đi dạo ven biển rất dễ chịu.'),
  ('thap-nghinh-phong',4,4,33,'Đẹp, miễn phí, gửi xe tiện, gần nhiều quán ăn ngon.'),
  -- Tháp Nhạn
  ('thap-nhan',2,5,6,'Lên tháp ngắm toàn cảnh Tuy Hòa và sông Đà Rằng rất đáng. Đi sớm cho mát.'),
  ('thap-nhan',3,4,15,'Di tích Chăm cổ kính, yên tĩnh, tối lên ngắm thành phố rất tình.'),
  ('thap-nhan',5,5,24,'Không gian linh thiêng, nhiều cây xanh, bậc thang hơi dốc nhưng xứng.'),
  ('thap-nhan',6,4,38,'Tháp giữ gìn tốt, có bảng thông tin lịch sử rõ ràng.'),
  -- Mũi Điện
  ('mui-dien',1,5,4,'Đón bình minh ở cực đông, mặt trời lên giữa biển đẹp không tả nổi. Đáng công dậy sớm.'),
  ('mui-dien',3,5,13,'Đường lên hải đăng hơi xa nhưng cảnh quá đẹp, biển xanh ngắt.'),
  ('mui-dien',4,4,22,'Nên đi giày thể thao, mang nước. Lên tới nơi là mọi mệt mỏi tan biến.'),
  ('mui-dien',6,5,31,'Hải đăng cổ, view 360 độ ra biển. Một trong những nơi đẹp nhất Phú Yên.'),
  -- Gành Đá Đĩa
  ('ganh-da-dia',2,5,7,'Kỳ quan đá bazan độc nhất, các khối đá lục giác xếp quá ấn tượng. Phải tới tận nơi mới thấy hết.'),
  ('ganh-da-dia',3,5,16,'Đi sáng sớm vắng người, chụp ảnh tuyệt. Sóng vỗ vào gành rất đẹp.'),
  ('ganh-da-dia',5,4,25,'Cảnh thiên nhiên hiếm có, nên cẩn thận khi leo trèo trên đá trơn.'),
  ('ganh-da-dia',1,4,34,'Điểm đến must-see của Phú Yên, kết hợp ghé Nhà thờ Mằng Lăng gần đó.'),
  -- Nhà thờ Mằng Lăng
  ('nha-tho-mang-lang',4,5,8,'Nhà thờ Gothic cổ hơn 130 năm, kiến trúc đẹp và trầm mặc. Hầm đá lưu sách Quốc ngữ đầu tiên rất ý nghĩa.'),
  ('nha-tho-mang-lang',2,5,17,'Không gian yên bình giữa làng quê, hai tháp chuông nổi bật. Chụp ảnh rất nghệ.'),
  ('nha-tho-mang-lang',5,4,26,'Di tích lịch sử và tôn giáo giá trị, nên giữ yên lặng khi tham quan.'),
  ('nha-tho-mang-lang',6,5,35,'Rất đáng ghé để hiểu thêm lịch sử chữ Quốc ngữ. Kiến trúc độc đáo.'),
  -- Bãi Xép
  ('bai-xep',1,5,6,'Biển xanh, đồi cỏ, cát vàng — đúng khung cảnh Hoa vàng cỏ xanh. Hoang sơ và đẹp.'),
  ('bai-xep',3,4,15,'Lên đồi nhìn xuống vịnh trong vắt, sống chậm cực đã. Ít dịch vụ nên tự chuẩn bị đồ.'),
  ('bai-xep',4,5,24,'Nơi lý tưởng để chụp ảnh và ngắm biển, không khí trong lành.'),
  ('bai-xep',6,4,33,'Bãi nhỏ nhưng xinh, phù hợp đi nhóm bạn hoặc gia đình.'),
  -- Hòn Yến
  ('hon-yen',2,5,9,'Khi thủy triều rút đi bộ ra gần đảo, san hô nhiều màu đẹp hiếm thấy. Nhớ xem lịch con nước.'),
  ('hon-yen',5,5,18,'Cảnh đảo đá giữa biển rất hùng vĩ, người dân chài thân thiện.'),
  ('hon-yen',1,4,27,'Thiên nhiên nguyên sơ, nên đi sáng sớm lúc nước cạn. Giữ gìn san hô nhé mọi người.'),
  ('hon-yen',4,5,36,'Một viên ngọc còn ít người biết của Phú Yên, rất đáng trải nghiệm.')
)
insert into public.place_reviews (id, place_slug, user_id, display_name, rating, body, created_at, updated_at)
select gen_random_uuid(), s.place_slug, r.uid, r.name, s.rating, s.body,
       now() - (s.days || ' days')::interval, now()
from seed s join reviewers r on r.n = s.n
on conflict (user_id, place_slug) do nothing;

-- 5) Bật lại trigger ---------------------------------------------------------
alter table public.place_reviews enable trigger prepare_place_review;

commit;

-- Kiểm tra: select place_slug, count(*), round(avg(rating),1)
--           from public.place_reviews group by place_slug order by place_slug;
