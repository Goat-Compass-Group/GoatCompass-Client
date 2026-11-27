import { ArrowRight, Briefcase, Compass, Hourglass, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PROFICIENCY_LEVELS, ROADMAP_WEEKS, useJobFamilies } from '@/application/taxonomy';
import { ErrorState, Loading, Section } from '@/presentation/components/PageState';
import { SearchBox } from '@/presentation/components/SearchBox';
import { LevelMeter } from '@/presentation/components/LevelMeter';
import { LEVEL_DESCRIPTION } from '@/presentation/labels';

export function HomePage() {
  const navigate = useNavigate();
  const families = useJobFamilies();

  return (
    <>
      <section className="bg-gradient-to-br from-primary-strong via-primary-strong to-primary text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-primary-light">
            <Compass className="h-4 w-4" aria-hidden="true" /> Bản đồ nghề nghiệp cho mọi ngành
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
            Biết mình thiếu gì, <span className="text-gold">học gì trong {ROADMAP_WEEKS}&nbsp;tuần</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Tra cứu nghề, kỹ năng và chứng chỉ thị trường đang cần. Mỗi kỹ năng cho biết học nhanh được hay cần thời gian
            dài, và nghề nào cần giấy phép hành nghề.
          </p>
          <div className="mt-8 max-w-2xl">
            <SearchBox
              size="lg"
              placeholder="Tìm kỹ năng: chạy ads fb, SEO, Excel, kế toán thuế…"
              onSubmit={(q) => navigate(q ? `/skills?q=${encodeURIComponent(q)}` : '/skills')}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        <Section title="Lĩnh vực" icon={<Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />}>
          {families.isPending && <Loading />}
          {families.isError && <ErrorState error={families.error} onRetry={() => families.refetch()} />}
          {families.data && (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {families.data.map((f) => (
                <li key={f.code}>
                  <Link
                    to={`/job-families/${f.code}`}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-primary">{f.nameVi}</h3>
                    {f.nameEn !== f.nameVi && <p className="text-sm text-slate-500">{f.nameEn}</p>}
                    {f.descriptionVi && <p className="mt-3 flex-1 text-sm text-slate-600">{f.descriptionVi}</p>}
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      {f.occupationCount} nghề <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
              <li className="flex flex-col justify-center rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                Thêm lĩnh vực mới chỉ là thêm dữ liệu: IT, Kế toán – Tài chính… đang được xây dựng.
              </li>
            </ul>
          )}
        </Section>

        <Section title="Đọc dữ liệu thế nào">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-semibold text-slate-900">Thang mức độ dùng chung</h3>
              <ul className="mt-4 space-y-3">
                {PROFICIENCY_LEVELS.map((level) => (
                  <li key={level} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                    <span className="w-48 shrink-0">
                      <LevelMeter level={level} />
                    </span>
                    <span className="text-sm text-slate-600">{LEVEL_DESCRIPTION[level]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-semibold text-slate-900">Học bao lâu thì bù được?</h3>
              <ul className="mt-4 space-y-4 text-sm text-slate-600">
                <li className="flex gap-3">
                  <Zap className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    <strong className="text-slate-800">Học nhanh:</strong> đạt mức “làm được việc” trong tối đa {ROADMAP_WEEKS} tuần
                    học bán thời gian, đưa trọn vào lộ trình.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Hourglass className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    <strong className="text-slate-800">Cần thời gian dài:</strong> cần vài tháng luyện tập; lộ trình {ROADMAP_WEEKS} tuần
                    chỉ gồm bước khởi đầu.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-rose-100 text-center text-xs font-bold leading-5 text-rose-700">!</span>
                  <span>
                    <strong className="text-slate-800">Giấy phép hành nghề:</strong> bắt buộc theo luật, không có đường tắt.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </Section>
      </div>
    </>
  );
}
