import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CircleAlert, CircleCheck, Flag, Search, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/application/auth';
import { PROFICIENCY_LEVELS, ROADMAP_WEEKS, useJobFamilies, useSkillSearch } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { CardsSkeleton, ErrorState } from '@/presentation/components/PageState';
import { loginUrl, registerUrl } from '@/presentation/auth-links';
import { LEVEL_DESCRIPTION, LEVEL_LABEL } from '@/presentation/labels';
import { reducedMotion } from '@/presentation/motion/goat-motion';
import { ParticleBackdrop } from '@/presentation/motion/ParticleBackdrop';
import './home.css';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = ['Lĩnh vực', 'Nghề nghiệp', 'Kỹ năng', 'Chứng chỉ', `Lộ trình ${ROADMAP_WEEKS} tuần`, 'Giấy phép hành nghề'];

interface Stat {
  key: string;
  value: number | null;
  label: string;
}

/**
 * Trang chủ: landing kể câu chuyện GoatCompass bằng chuyển động (theo landing khách của GoatSports).
 * Số liệu lấy từ API công khai, không bịa; tính năng chưa có được ghi rõ "Sắp ra mắt".
 */
export function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  const me = useCurrentUser();
  const families = useJobFamilies();
  const skills = useSkillSearch('');
  const signedIn = !!me.data;

  const stats = useMemo<Stat[]>(() => {
    const failed = families.isError;
    return [
      { key: 'families', value: failed ? 0 : families.data?.length ?? null, label: 'lĩnh vực đang mở' },
      {
        key: 'occupations',
        value: failed ? 0 : families.data ? families.data.reduce((sum, f) => sum + f.occupationCount, 0) : null,
        label: 'nghề có hồ sơ kỹ năng',
      },
      { key: 'skills', value: skills.isError ? 0 : skills.data?.length ?? null, label: 'kỹ năng trong từ điển' },
      { key: 'weeks', value: ROADMAP_WEEKS, label: 'tuần cho mỗi lộ trình học' },
    ].filter((stat) => stat.value === null || stat.value > 0); // lỗi hoặc 0 thì ẩn, không bịa
  }, [families.data, families.isError, skills.data, skills.isError]);

  const marqueeSkills = useMemo(() => (skills.data ?? []).filter((s) => !s.deprecated).slice(0, 10).map((s) => s.nameVi), [skills.data]);

  useLandingMotion(root);

  return (
    <div ref={root} className="landing" data-no-reveal>
      {/* 1 · Hero: tiêu đề trồi từng dòng, hoa la bàn tự vẽ, thẻ minh hoạ nổi và nghiêng theo con trỏ. */}
      <section className="landing-hero" aria-labelledby="landing-title">
        <svg className="landing-hero__rose" viewBox="-100 -100 200 200" aria-hidden="true">
          <circle r="96" pathLength={1} />
          <circle r="66" pathLength={1} />
          <circle r="36" pathLength={1} />
          <path pathLength={1} d="M0-98V98M-98 0H98M-69-69 69 69M-69 69 69-69" />
          <path pathLength={1} d="M0-96 12-12 96 0 12 12 0 96-12 12-96 0-12-12Z" />
        </svg>
        <ParticleBackdrop variant="sphere" tone="dark" className="landing-hero__sphere" />

        <div className="landing-hero__inner">
          <div className="landing-hero__copy">
            <h1 id="landing-title" className="landing-hero__title">
              <span className="landing-hero__line"><span>Biết mình</span></span>
              <span className="landing-hero__line"><span>thiếu gì.</span></span>
              <span className="landing-hero__line landing-hero__line--accent">
                <span>Học đúng chỗ.</span>
                <svg className="landing-hero__underline" viewBox="0 0 420 26" aria-hidden="true"><path d="M6 18C120 4 280 2 414 14" /></svg>
              </span>
            </h1>
            <p className="landing-hero__lead">
              Tra cứu nghề, kỹ năng và chứng chỉ thị trường đang cần cho mọi ngành: kỹ năng nào học nhanh trong {ROADMAP_WEEKS}&nbsp;tuần,
              kỹ năng nào cần thời gian dài, và nghề nào phải có giấy phép hành nghề.
            </p>
            <div className="landing-hero__actions">
              {signedIn ? (
                <Link className="cta cta--primary" to="/job-families">
                  Khám phá lĩnh vực<ArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <a className="cta cta--primary" href={registerUrl()}>
                  Tạo tài khoản miễn phí<ArrowRight aria-hidden="true" />
                </a>
              )}
              <Link className="cta cta--ghost" to="/skills">
                <Search aria-hidden="true" />Tra cứu kỹ năng
              </Link>
            </div>
            {!signedIn && (
              <p className="landing-hero__login">
                Đã có tài khoản? <a href={loginUrl()}>Đăng nhập</a>
              </p>
            )}
          </div>

          <div className="landing-hero__stage" aria-hidden="true">
            <div className="float-card float-card--skill">
              <span className="float-card__kicker"><i />Kỹ năng · Công cụ</span>
              <p className="float-card__title">Quảng cáo Meta</p>
              <span className="flex flex-wrap gap-2">
                <Badge tone="primary">Học nhanh</Badge>
                <Badge>Marketing</Badge>
              </span>
              <span className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
                <small>Mức nghề cần</small>
                <span className="float-card__meter"><span className="on" /><span className="on" /><span /><span /></span>
              </span>
            </div>

            <div className="float-card float-card--job">
              <span className="float-card__kicker">Nghề · Marketing</span>
              <p className="float-card__title">Chuyên viên Digital Marketing</p>
              <ul className="float-card__checks">
                <li style={{ '--i': 0 } as CSSProperties}><CircleCheck />SEO</li>
                <li style={{ '--i': 1 } as CSSProperties}><CircleCheck />Quảng cáo Google</li>
                <li style={{ '--i': 2 } as CSSProperties} className="is-gap"><CircleAlert />Phân tích dữ liệu</li>
              </ul>
            </div>

            <div className="float-card float-card--plan">
              <span className="float-card__kicker">Lộ trình {ROADMAP_WEEKS} tuần</span>
              <div className="float-card__weeks">
                {[38, 56, 74, 100].map((h, i) => (
                  <span key={h} style={{ height: `${h}%`, '--i': i } as CSSProperties} />
                ))}
              </div>
              <small>Tuần 1 → Tuần {ROADMAP_WEEKS}</small>
            </div>
          </div>
        </div>

        <span className="landing-hero__scroll" aria-hidden="true"><i />Cuộn để khám phá</span>
      </section>

      {/* 2 · Dải chữ chạy hai chiều: tăng tốc theo tốc độ cuộn. Dòng trên là kỹ năng thật trong từ điển. */}
      <section className="marquee" aria-label="Kỹ năng và tính năng của GoatCompass">
        {marqueeSkills.length > 0 && (
          <div className="marquee__row">
            <div className="marquee__track">
              {[0, 1, 2, 3].map((copy) =>
                marqueeSkills.map((word, i) => (
                  <span key={`${copy}-${word}`} className="contents">
                    <span className={`marquee__word ${i % 2 ? 'marquee__word--outline' : ''}`}>{word}</span>
                    <i className="marquee__dot" />
                  </span>
                )),
              )}
            </div>
          </div>
        )}
        <div className="marquee__row marquee__row--alt" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1, 2, 3].map((copy) =>
              FEATURES.map((word, i) => (
                <span key={`${copy}-${word}`} className="contents">
                  <span className={`marquee__word ${i % 2 ? '' : 'marquee__word--outline'}`}>{word}</span>
                  <i className="marquee__dot" />
                </span>
              )),
            )}
          </div>
        </div>
      </section>

      {/* 3 · Số liệu thật từ API công khai; ô nào lỗi hoặc bằng 0 thì ẩn. */}
      <section className="stats" aria-label="GoatCompass hôm nay">
        {stats.map((stat) => (
          <div key={stat.key} className="stat reveal">
            {stat.value === null ? (
              <b className="stat__value stat__value--loading skeleton" aria-label="Đang tải">&nbsp;</b>
            ) : (
              <b className="stat__value">
                <CountUp value={stat.value} />
              </b>
            )}
            <span className="stat__label">{stat.label}</span>
          </div>
        ))}
      </section>

      {/* 4 · Hành trình 4 bước: màn rộng ghim lại và trượt ngang theo cuộn; màn hẹp xếp dọc. */}
      <section className="journey" aria-labelledby="journey-title">
        <header className="journey__head">
          <div>
            <h2 id="journey-title">Một la bàn, cả hành trình nghề nghiệp</h2>
            <p>Từ lúc chọn hướng đi đến khi có kế hoạch học, mỗi bước đều dựa trên cùng một từ điển kỹ năng.</p>
          </div>
          <span className="journey__progress" aria-hidden="true"><i /></span>
        </header>

        <div className="journey__track">
          <article className="step reveal">
            <div className="step__copy">
              <span className="step__num">01</span>
              <h3>Chọn lĩnh vực và nghề</h3>
              <p>Xem mỗi lĩnh vực có những nghề nào, nghề nào cần giấy phép hành nghề, mô tả công việc thật sự là gì.</p>
              <Link to="/job-families" className="btn btn-ghost">Xem lĩnh vực<ArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="step__visual" aria-hidden="true">
              <div className="visual-map">
                {['Marketing', 'Kế toán', 'IT', 'SEO', 'Content', 'Ads', 'Thuế', 'Data', 'Thiết kế'].map((cell, i) => (
                  <span key={cell} className={i === 5 ? 'is-pick' : ''} style={{ '--i': i } as CSSProperties}>{cell}</span>
                ))}
              </div>
            </div>
          </article>

          <article className="step reveal">
            <div className="step__copy">
              <span className="step__num">02</span>
              <h3>Xem kỹ năng nghề cần</h3>
              <p>Kỹ năng thiết yếu và kỹ năng cộng điểm, mức cần trên thang 1–4, học nhanh được hay cần thời gian dài.</p>
              <Link to="/skills" className="btn btn-ghost">Tra cứu kỹ năng<ArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="step__visual" aria-hidden="true">
              <ul className="visual-skills">
                {[['SEO', 3], ['Quảng cáo Google', 2], ['Viết nội dung', 2], ['Phân tích dữ liệu', 3]].map(([name, level], i) => (
                  <li key={name} style={{ '--i': i } as CSSProperties}>
                    {name}
                    <b>{[1, 2, 3, 4].map((l) => <i key={l} className={l <= (level as number) ? 'on' : ''} />)}</b>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="step reveal">
            <div className="step__copy">
              <span className="step__num">03</span>
              <h3>Biết mình thiếu gì</h3>
              <p>Dán mô tả công việc, so với kỹ năng của bạn để thấy rõ phần còn thiếu và mức chênh lệch.</p>
              <span className="step__soon"><Badge tone="warning">Sắp ra mắt</Badge></span>
            </div>
            <div className="step__visual" aria-hidden="true">
              <div className="radar">
                <i className="radar__sweep" />
                <i className="radar__blip" style={{ '--x': '30%', '--y': '34%' } as CSSProperties} />
                <i className="radar__blip" style={{ '--x': '66%', '--y': '58%', '--d': '.8s' } as CSSProperties} />
                <i className="radar__blip radar__blip--gap" style={{ '--x': '56%', '--y': '24%', '--d': '1.6s' } as CSSProperties} />
              </div>
              <span className="visual-chip"><TriangleAlert />Thiếu 2 kỹ năng thiết yếu</span>
            </div>
          </article>

          <article className="step reveal">
            <div className="step__copy">
              <span className="step__num">04</span>
              <h3>Lộ trình {ROADMAP_WEEKS} tuần</h3>
              <p>Kế hoạch học từng tuần cho kỹ năng học nhanh, lấy từ thư viện tài liệu đã kiểm duyệt.</p>
              <span className="step__soon"><Badge tone="warning">Sắp ra mắt</Badge></span>
            </div>
            <div className="step__visual" aria-hidden="true">
              <div className="visual-plan">
                <svg viewBox="0 0 320 200">
                  {[0, 1, 2, 3].map((w) => (
                    <g key={w}>
                      <rect className="plan-week" x={10 + w * 78} y={130 - w * 30} width="66" height="44" rx="10" />
                      <text className="plan-label" x={43 + w * 78} y={157 - w * 30} textAnchor="middle">Tuần {w + 1}</text>
                    </g>
                  ))}
                  <path className="plan-path" pathLength={1} d="M43 120C70 96 100 104 121 90S170 70 199 60S250 36 277 30" />
                </svg>
                <span className="visual-plan__flag"><Flag /></span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 5 · Lĩnh vực đang mở (dữ liệu thật). */}
      <section className="page-container landing-families" aria-labelledby="families-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="families-title" className="t-heading-xl m-0 text-ink">Lĩnh vực đang mở</h2>
            <p className="mt-2 mb-0 text-body">Mỗi lĩnh vực gồm các nghề, mỗi nghề có hồ sơ kỹ năng và chứng chỉ riêng.</p>
          </div>
          <Link to="/job-families" className="btn btn-ghost">Xem tất cả<ArrowRight aria-hidden="true" /></Link>
        </div>
        {families.isPending ? (
          <CardsSkeleton count={3} label="Đang tải lĩnh vực" />
        ) : families.isError ? (
          <ErrorState error={families.error} onRetry={() => families.refetch()} compact />
        ) : (
          <ul className="goat-stagger m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 p-0">
            {families.data.map((f) => (
              <li key={f.code}>
                <Link to={`/job-families/${f.code}`} className="card card-pad card-interactive family-card">
                  <span className="t-kicker">{f.nameEn}</span>
                  <h3 className="t-heading-md">{f.nameVi}</h3>
                  {f.descriptionVi && <p className="m-0 line-clamp-3 text-[14px] text-body">{f.descriptionVi}</p>}
                  <span className="family-card__foot">
                    <span className="t-numeric">{f.occupationCount} nghề</span>
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 6 · Thang mức độ dùng chung (con số thật của hệ thống, thanh chạy khi khối hiện ra). */}
      <section className="level-board" aria-labelledby="levels-title">
        <div className="level-board__inner">
          <div className="level-board__copy reveal">
            <h2 id="levels-title">Không đoán.<br /><span>Đo bằng thang chung.</span></h2>
            <p>
              Mọi kỹ năng, nghề và chứng chỉ dùng cùng một thang 4 mức. Nghề ghi rõ cần mức nào, chứng chỉ ghi rõ chứng minh mức nào,
              nên khoảng cách giữa bạn và công việc đo được, không phải cảm giác.
            </p>
            <Link className="cta cta--primary" to="/skills">
              Tra cứu kỹ năng<ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ul className="levels reveal" aria-label="Thang mức độ kỹ năng">
            {PROFICIENCY_LEVELS.map((level) => (
              <li key={level} className="level">
                <span>{LEVEL_LABEL[level]}</span>
                <i className="level__bar" aria-hidden="true"><b style={{ width: `${level * 25}%` }} /></i>
                <em>{level}</em>
                <small>{LEVEL_DESCRIPTION[level]}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7 · Lời mời cuối: tiêu đề phóng to theo cuộn. */}
      <section className="final-cta" aria-labelledby="final-title">
        <ParticleBackdrop variant="wave" tone="dark" className="final-cta__fx" />
        <div className="final-cta__inner">
          <h2 id="final-title" className="final-cta__title"><span>Sẵn sàng</span><span>tìm hướng đi?</span></h2>
          <p>Bắt đầu từ nghề bạn muốn làm: xem kỹ năng cần có, mức cần đạt và chứng chỉ nên lấy.</p>
          <div className="final-cta__actions">
            {signedIn ? (
              <Link className="cta cta--primary" to="/job-families">Khám phá lĩnh vực<ArrowRight aria-hidden="true" /></Link>
            ) : (
              <>
                <a className="cta cta--primary" href={registerUrl()}>Tạo tài khoản miễn phí<ArrowRight aria-hidden="true" /></a>
                <a className="cta cta--ghost" href={loginUrl()}>Đăng nhập</a>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Biên đạo chuyển động của landing (GSAP + ScrollTrigger), chạy một lần khi trang mở. */
function useLandingMotion(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const host = root.current;
    if (!host || reducedMotion()) return;
    const ctx = gsap.context(() => {
      // Hero: từng dòng chữ trồi lên (không mặt nạ để giữ dấu tiếng Việt), hoa la bàn tự vẽ, thẻ nổi bật lên.
      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .from('.landing-hero__rose path, .landing-hero__rose circle', { strokeDashoffset: 1, duration: 2.4, stagger: 0.12, ease: 'power2.inOut' }, 0)
        .from('.landing-hero__line > span', { yPercent: 55, skewY: 7, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.1)
        .from('.landing-hero__underline path', { strokeDashoffset: 420, duration: 0.9, ease: 'power2.inOut' }, 0.65)
        .from('.landing-hero__lead, .landing-hero__actions, .landing-hero__login', { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, 0.55)
        .from('.float-card', { autoAlpha: 0, y: 40, scale: 0.94, duration: 0.9, stagger: 0.14, ease: 'back.out(1.4)' }, 0.7);

      // Hoa la bàn xoay chậm theo cuộn.
      gsap.to('.landing-hero__rose', {
        rotate: 40,
        ease: 'none',
        scrollTrigger: { trigger: '.landing-hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      });

      // Thẻ nổi nghiêng nhẹ theo con trỏ (chỉ máy có chuột).
      if (window.matchMedia('(pointer: fine)').matches) {
        const hero = host.querySelector<HTMLElement>('.landing-hero');
        const layers = gsap.utils.toArray<HTMLElement>('.float-card').map((card, index) => ({
          x: gsap.quickTo(card, 'x', { duration: 0.8, ease: 'power3.out' }),
          y: gsap.quickTo(card, 'y', { duration: 0.8, ease: 'power3.out' }),
          depth: 14 + index * 10,
        }));
        hero?.addEventListener('pointermove', (event) => {
          const box = hero.getBoundingClientRect();
          const dx = (event.clientX - box.left) / box.width - 0.5;
          const dy = (event.clientY - box.top) / box.height - 0.5;
          layers.forEach((layer) => {
            layer.x(dx * layer.depth);
            layer.y(dy * layer.depth);
          });
        });
      }

      // Dải chữ chạy liên tục; cuộn nhanh thì chạy nhanh hơn (tối đa 6 lần). Mỗi dải lặp 4 lần nên trượt nửa là liền mạch.
      const rows = gsap.utils.toArray<HTMLElement>('.marquee__track').map((track, index) =>
        index % 2
          ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 32, ease: 'none', repeat: -1 })
          : gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 }),
      );
      ScrollTrigger.create({
        trigger: '.marquee',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 400);
          rows.forEach((row) => gsap.to(row, { timeScale: boost, duration: 0.2, overwrite: true }));
        },
      });

      // Số liệu và các khối: hiện dần khi cuộn tới.
      ScrollTrigger.batch('.reveal', {
        start: 'top 88%',
        once: true,
        onEnter: (items) =>
          gsap.from(items, { autoAlpha: 0, y: 28, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }),
      });

      // Hành trình 4 bước: ghim section, trượt ngang theo cuộn dọc (màn rộng).
      gsap.matchMedia().add('(min-width: 1024px)', () => {
        const track = host.querySelector<HTMLElement>('.journey__track');
        if (!track) return;
        host.classList.add('motion');
        track.scrollLeft = 0;
        const distance = () => track.scrollWidth - track.clientWidth;
        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.journey',
            pin: true,
            scrub: 0.8,
            start: 'top 64px',
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => host.style.setProperty('--journey-progress', self.progress.toFixed(3)),
          },
        });
        return () => host.classList.remove('motion');
      });

      // Thang mức độ: các thanh chạy tới giá trị thật khi khối hiện ra.
      gsap.from('.level__bar b', {
        scaleX: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.level-board', start: 'top 80%', once: true },
      });

      // Lời mời cuối: tiêu đề phóng to dần theo cuộn.
      gsap.from('.final-cta__title', {
        scale: 0.72,
        autoAlpha: 0.3,
        ease: 'none',
        scrollTrigger: { trigger: '.final-cta', start: 'top bottom', end: 'center center', scrub: 0.6 },
      });
    }, host);
    return () => ctx.revert();
  }, [root]);
}

/** Số đếm từ 0 lên giá trị thật khi cuộn tới (IntersectionObserver + rAF, an toàn với StrictMode). */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) {
      setShown(value);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const startedAt = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - startedAt) / 1400);
          setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{shown.toLocaleString('vi-VN')}</span>;
}
