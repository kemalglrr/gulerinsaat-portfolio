'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Mail, Phone, MapPin, Send } from 'lucide-react'

const contactSchema = z.object({
  name: z.string().min(2, 'İsim en az 2 karakter olmalıdır'),
  email: z.string().email('Geçerli bir email adresi giriniz'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Mesaj en az 10 karakter olmalıdır')
})

type ContactFormData = z.infer<typeof contactSchema>

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema)
  })

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)
    
    try {
      // Send to API endpoint
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Bir hata oluştu')
      }

      toast.success('Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.')
      reset()
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="iletisim" className="relative pt-24 md:pt-28 pb-32 px-4 bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="container mx-auto relative z-10">
        {/* Başlık */}
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-navy mb-6 tracking-tight">
            Teklif Alın
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Projeleriniz için bizimle iletişime geçin
          </p>
          <div aria-hidden className="mx-auto mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-orange-500 to-orange-400" />
        </div>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Sol Taraf - Taşeron ve İletişim Bilgileri */}
          <div className="flex flex-col gap-6">
              {/* Taşeron - Üstte */}
              <div className="relative overflow-hidden bg-gradient-to-br from-navy to-anthracite rounded-2xl p-8 shadow-xl shadow-navy/20">
                <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-20 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl" />
                <h4 className="relative text-sm font-semibold tracking-[0.2em] uppercase mb-3 text-orange-300">
                  Taşeron
                </h4>
                <p className="relative text-2xl text-white font-bold">Cevdet Güler</p>
              </div>
              
              {/* İletişim Bilgileri - Altta */}
              <div className="bg-white border border-slate-200 rounded-2xl p-8 flex-1 shadow-sm">
                <h3 className="text-3xl font-bold text-navy mb-8">
                  İletişim Bilgileri
                </h3>
                
                <div className="space-y-8">
                  <div className="flex items-center gap-5">
                    <div className="flex-shrink-0 p-3.5 bg-white border-2 border-orange-500 rounded-xl shadow-sm">
                      <Phone className="w-7 h-7 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Telefon</p>
                      <a href="tel:+905324372264" className="text-gray-900 text-lg font-semibold">
                        +90 532 437 22 64
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-5">
                    <div className="flex-shrink-0 p-3.5 bg-white border-2 border-orange-500 rounded-xl shadow-sm">
                      <Mail className="w-7 h-7 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Email</p>
                      <a href="mailto:guleryapiproje@gmail.com" className="text-gray-900 text-lg font-semibold">
                        guleryapiproje@gmail.com
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-5">
                    <div className="flex-shrink-0 p-3.5 bg-white border-2 border-orange-500 rounded-xl shadow-sm">
                      <MapPin className="w-7 h-7 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Adres</p>
                      <p className="text-gray-900 text-lg font-semibold">
                        Havaalanı, Gülyüzü Sk. 36 A, 34230 Esenler / İstanbul
                      </p>
                    </div>
                  </div>
                </div>
              </div>
          </div>
          
          {/* İletişim Formu */}
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-navy/10 flex flex-col">
              <h3 className="text-3xl font-bold text-navy mb-8">
                Bize Ulaşın
              </h3>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 flex-1 flex flex-col">
                <div>
                  <label className="block text-gray-700 mb-2 font-semibold">
                    Adınız Soyadınız *
                  </label>
                  <input
                    {...register('name')}
                    type="text"
                    className="w-full px-4 py-3 bg-gray-50 border border-slate-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Adınız Soyadınız"
                  />
                  {errors.name && (
                    <p className="mt-1 text-red-600 text-sm">{errors.name.message}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 mb-2 font-semibold">
                    Email *
                  </label>
                  <input
                    {...register('email')}
                    type="email"
                    className="w-full px-4 py-3 bg-gray-50 border border-slate-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="ornek@email.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-red-600 text-sm">{errors.email.message}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 mb-2 font-semibold">
                    Telefon
                  </label>
                  <input
                    {...register('phone')}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="w-full px-4 py-3 bg-gray-50 border border-slate-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
                
                <div className="flex-1 flex flex-col">
                  <label className="block text-gray-700 mb-2 font-semibold">
                    Mesajınız *
                  </label>
                  <textarea
                    {...register('message')}
                    className="w-full flex-1 px-4 py-3 bg-gray-50 border border-slate-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                    placeholder="Mesajınızı buraya yazın..."
                  />
                  {errors.message && (
                    <p className="mt-1 text-red-600 text-sm">{errors.message.message}</p>
                  )}
                </div>
                
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-lg text-lg shadow-lg shadow-orange-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Mesajı Gönder
                    </>
                  )}
                </button>
              </form>
          </div>
        </div>
      </div>
    </section>
  )
}

