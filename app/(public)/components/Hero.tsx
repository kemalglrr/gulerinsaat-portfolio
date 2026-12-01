'use client'

import Image from 'next/image'
import { Users2, Zap } from 'lucide-react'

const FEATURES = [
  {
    icon: Users2,
    title: 'Profesyonel Ekip',
    items: ['Deneyimli uzman kadro', 'Sürekli eğitim ve gelişim', 'Modern ekipman'],
  },
  {
    icon: Zap,
    title: 'Hızlı & Kaliteli',
    items: ['Zamanında teslimat garantisi', 'Kaliteli malzeme kullanımı', 'Titiz kalite kontrol'],
  },
]

const STATS = [
  { value: '150+', label: 'Tamamlanan Proje' },
  { value: '30+', label: 'Yıllık Deneyim' },
  { value: '500+', label: 'Mutlu Müşteri' },
]

export default function Hero() {
  return (
    <section id="hakkimizda" className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white">
      {/* Arka plan: üstten aşağı sönen ince proje kâğıdı ızgarası + yumuşak renk halesi */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(20_37_74/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(20_37_74/0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black_40%,transparent_100%)]"
      />
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[36rem] w-[36rem] rounded-full bg-orange-300/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-40 -left-48 h-[32rem] w-[32rem] rounded-full bg-navy/10 blur-3xl" />

      <div className="relative container mx-auto px-4 pt-40 md:pt-48 pb-24">
        <div className="max-w-7xl mx-auto">
          {/* Hero Header */}
          <div className="text-center mb-20">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 tracking-tight text-navy">
              Profesyonel İnşaat,<br />
              <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">Güvenilir</span>{' '}
              <span className="text-gray-900">Çözümler</span>
            </h1>
          </div>

          {/* About Section */}
          <div className="max-w-6xl mx-auto mb-20">
            {/* Main Description */}
            <div className="relative overflow-hidden bg-gradient-to-br from-navy via-navy-dark to-anthracite rounded-3xl p-8 md:p-12 mb-8 shadow-2xl shadow-navy/30 ring-1 ring-white/10">
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
              <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

              <div className="relative flex items-start gap-6 mb-6">
                <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center shadow-lg flex-shrink-0 p-3">
                  <Image
                    src="/logo.png"
                    alt="Güler Yapı Proje Logo"
                    width={64}
                    height={64}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Güler Yapı Proje</h2>
                  <p className="text-orange-300/90 text-lg font-medium">Güvenilir Taşeronluk Hizmetleri</p>
                </div>
              </div>
              <p className="relative text-lg md:text-xl text-slate-200 leading-relaxed">
                30+ yıllık sektör deneyimimizle, tüm yapı projelerinde kalite ve güvenliği ön planda tutuyoruz. Modern inşaat teknolojileri ve uzman kadromuzla, her projede işi ilk seferde doğru yapmayı ve kaliteden ödün vermeden zamanında teslim etmeyi hedefliyoruz.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {FEATURES.map(({ icon: Icon, title, items }) => (
                <div
                  key={title}
                  className="group bg-white border border-slate-200 rounded-2xl p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10 hover:border-orange-200"
                >
                  <div className="w-14 h-14 rounded-xl bg-white border-2 border-orange-500 flex items-center justify-center mb-6 transition-colors duration-300 group-hover:bg-orange-50">
                    <Icon className="w-8 h-8 text-orange-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-navy mb-4">{title}</h3>
                  <ul className="space-y-3 text-slate-600">
                    {items.map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-gray-900" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {STATS.map(({ value, label }) => (
              <div
                key={label}
                className="relative overflow-hidden bg-gradient-to-b from-white to-slate-50 border border-slate-200 rounded-2xl p-8 text-center shadow-sm"
              >
                <div aria-hidden className="absolute inset-x-8 top-0 h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent" />
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-b from-orange-500 to-orange-600 bg-clip-text text-transparent mb-2">
                  {value}
                </div>
                <div className="text-slate-600 text-lg font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
