/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import MobileBottomNav from "./mobile-bottom-nav";
import "./site-footer.css";

type NavItem = { label: string; href: string };
type Logo = { src: string; alt: string };

function ClockIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
function PinIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12Z" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="10" r="2.6" fill="currentColor" /></svg>;
}
function FacebookIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V7c0-.9.6-1 1-1h1.5V3H14c-2.2 0-3.5 1.4-3.5 3.6V8.5H8.5v3h2V21h3.5v-9.5H17l.5-3H14Z" fill="currentColor" /></svg>;
}
function InstagramIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17" cy="7" r="1.2" fill="currentColor" /></svg>;
}

export default function SiteFooter({ nav, logo, brand, tagline, copyright }: { nav: NavItem[]; logo: Logo; brand: string; tagline: string; copyright: string }) {
  return (
    <>
    <footer className="siteFooter">
      <div className="siteFooterGrid">
        <div className="footerCol footerColBrand">
          <Link href="/#top" className="footerBadge" aria-label={brand}>
            <img src={logo.src} alt={logo.alt || brand} />
          </Link>
          <span className="footerBrandDivide" aria-hidden="true" />
        </div>

        <div className="footerCol footerColInfo">
          <p className="footerTagline">{tagline} Mọi miền tổ quốc nằm dưới một bầu trời nhưng ở những vùng đất khác ta lại có những văn hóa khác để khám phá</p>

          <div className="footerBlock">
            <p className="footerLabel"><ClockIcon /> Thứ 3 – Thứ 6</p>
            <p className="footerValue">9:30 – 13:00 | 14:30 – 19:30</p>
          </div>
          <div className="footerBlock">
            <p className="footerLabel">Thứ 7</p>
            <p className="footerValue">9:30 – 13:00 | 14:30 – 18:00</p>
          </div>
          <div className="footerBlock">
            <p className="footerLabel"><PinIcon /> Tìm chúng tôi</p>
            <p className="footerValue">A35 Bạch Đằng<br />Tân Sơn Hòa, TP Hồ Chí Minh<br />0945671008</p>
          </div>
        </div>

        <div className="footerCol footerColNav">
          <nav aria-label="Liên kết chân trang">
            {nav.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
          </nav>
          <div className="footerMeta">
            <Link href="/premium" className="footerMentions">Điều khoản &amp; Quyền riêng tư</Link>
            <div className="footerSocial">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookIcon /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>
              <span className="footerCopy">{copyright}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
    <MobileBottomNav />
    </>
  );
}
