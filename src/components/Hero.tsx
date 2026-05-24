import React, { useState, useEffect } from 'react';
import { MessageSquare, ArrowRight, Clock, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { OPENING_HOURS, LOCATION_DATA } from '../data';
import { MenuItem } from '../types';

interface HeroProps {
  onExploreClick: () => void;
  dailySpecial?: MenuItem;
}

export default function Hero({ onExploreClick, dailySpecial }: HeroProps) {
  const [isOpenNow, setIsOpenNow] = useState(true);
  const [currentTimeStr, setCurrentTimeStr] = useState('');

  // Determine if open/closed dynamically based on time & day
  useEffect(() => {
    const checkOpenStatus = () => {
      // Use the provided local time anchor or current time
      const now = new Date();
      const day = now.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const timeDecimal = hours + minutes / 60;

      // Monday: Closed (1)
      if (day === 1) {
        return false;
      }
      // Sun (0): 11:30 to 17:00
      if (day === 0) {
        return timeDecimal >= 11.5 && timeDecimal <= 17.0;
      }
      // Friday (5) & Saturday (6): 11:30 to 16:00, 18:30 to 22:30
      if (day === 5 || day === 6) {
        return (timeDecimal >= 11.5 && timeDecimal <= 16.0) || (timeDecimal >= 18.5 && timeDecimal <= 22.5);
      }
      // Tue-Thu (2,3,4): 11:30 to 15:00
      return timeDecimal >= 11.5 && timeDecimal <= 15.0;
    };

    setIsOpenNow(checkOpenStatus());

    // Formatting nice string for system display
    const formatter = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo'
    });
    try {
      setCurrentTimeStr(formatter.format(new Date()));
    } catch (e) {
      setCurrentTimeStr('');
    }
  }, []);

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 overflow-hidden bg-brand-brown">
      {/* Background Image with warm overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6O7oLBnizko1Y8EiMmICvzQjCnd5O8dade1Jtjczv5vlgNa5tzj6HkIEtbWDZ6VAmpagmfVR5OvK2JShTprg4m36AGWtB2BbTn7WjkmgQJd4pzp-iMsxXewVrIu668D0k28OncUZbuQf5ZilHkKZGr6EkGwXtz9wu7rchXfm33Z1_tGrkbdZ7wZ6dSH1-H4g96lEsuSeOfZqbl4esR05h5Rq6VFKtDuKOIjYWU2FiWfU5nOcjyGYhtbw86BeETtZAm1fC3swJosWR"
          alt="Mesa farta de comida caseira acolhedora"
          className="w-full h-full object-cover object-center opacity-40 scale-105 motion-safe:animate-[pulse_10s_infinite_alternate]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-brown via-brand-brown/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-brown via-transparent to-transparent hidden lg:block" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Hero Card Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Real-time Status Badge */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-bg/10 backdrop-blur-md border border-brand-outline/20 text-xs sm:text-sm"
            >
              <span className={`relative flex h-2.5 w-2.5`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isOpenNow ? 'bg-green-400' : 'bg-amber-400'} opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOpenNow ? 'bg-green-500' : 'bg-amber-500'}`}></span>
              </span>
              <span className="font-medium text-cream-bg">
                {isOpenNow ? 'Aberto Agora' : 'Fechada no Momento'}
              </span>
              <span className="text-brand-outline/60">|</span>
              <span className="text-brand-outline font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Almoço de domingo & jantares acolhedores
              </span>
            </motion.div>

            {/* Captivating Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-cream-bg leading-tight tracking-tight text-balance"
            >
              Comida deliciosa feita com <span className="text-accent-yellow-light italic">amor</span> e tempero de casa.
            </motion.h1>

            {/* Friendly Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-brand-outline text-lg sm:text-xl font-normal max-w-xl mx-auto lg:mx-0 text-pretty"
            >
              No Restaurante da Fátima, cada prato conta uma história de afeto. Resgatamos as receitas de família em um ambiente acolhedor e com ingredientes fresquinhos.
            </motion.p>

            {/* Action CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2"
            >
              <a
                href={`https://wa.me/${LOCATION_DATA.whatsappNumber}?text=Ol%C3%A1%2C+gostaria+de+fazer+um+pedido%21`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2.5 bg-primary-brand hover:bg-primary-light text-cream-bg text-base font-semibold px-8 py-4 rounded-xl transition-all duration-200 organic-shadow group shadow-[0_8px_30px_rgb(97,0,0,0.3)] active:scale-[0.99] cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 text-accent-yellow-light" />
                <span>Pedir no WhatsApp</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>

              <button
                onClick={onExploreClick}
                className="flex items-center justify-center gap-2 bg-cream-bg/10 hover:bg-cream-bg/15 text-cream-bg text-base font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-brand-outline/30 backdrop-blur-sm active:scale-[0.99]"
              >
                <span>Ver Cardápio Pratos</span>
              </button>
            </motion.div>

            {/* Highlights Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-3 gap-4 pt-6 border-t border-brand-outline/10 text-cream-bg/95 max-w-md mx-auto lg:mx-0"
            >
              <div>
                <p className="font-serif text-2xl font-bold text-accent-yellow-light">4.9 ★</p>
                <p className="text-xs text-brand-outline">No Google Reviews</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-accent-yellow-light">100%</p>
                <p className="text-xs text-brand-outline">Ingredientes Frescos</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-accent-yellow-light">20 anos</p>
                <p className="text-xs text-brand-outline">História & Afeto</p>
              </div>
            </motion.div>
          </div>

          {/* Floating Feature Bento Card (Alternative visual perspective matching image 1) */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className={`bg-cream-bg/95 hover:bg-cream-bg backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-brand-outline/40 shadow-2xl relative max-w-sm ${
                dailySpecial?.isAvailable === false ? 'opacity-90' : ''
              }`}
            >
              {/* Corner badge */}
              <div className="absolute -top-3.5 -right-3.5 bg-accent-yellow text-on-accent-yellow border border-accent-yellow-light font-bold text-xs px-3.5 py-1.5 rounded-full rotate-6 shadow-md flex items-center gap-1 z-10 selection:bg-transparent">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Especial d'Hoje</span>
              </div>

              {/* Special content */}
              <div className="relative">
                <img
                  src={dailySpecial?.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuBMXZNfg-PiFSbWe7Y2HM3Beq6eE4gCKKfEPp7DALf5DvNrSvRE2gKphow_-fBQCvhDz3ZzqQt-MnzT7vgKR3Wcy4FoMc7znO1w-P5oBWyNKcvQXm69q3TBEUioJGeh5HkZoJ1Gh24kSo9W0NPpeLYfCS7tBvIt_Gx0MQLuaQR_vLjrCrZpUAkF4oBN5_h3cfo1gMyMPURbnYj1xs3--EBZ9VfAnwtNMuYHHiJkQ-wJghdNdQ2LDD50HmVePku5scqZVGWwqjOXcBwU"}
                  alt={dailySpecial?.name || "Feijoada Completa"}
                  className={`w-full h-44 object-cover rounded-xl border border-brand-outline/20 mb-4 transition-all duration-300 ${
                    dailySpecial?.isAvailable === false ? 'opacity-40 grayscale' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />
                {dailySpecial?.isAvailable === false && (
                  <div className="absolute inset-0 flex items-center justify-center pb-4">
                    <span className="bg-rose-600 border border-rose-400 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-lg uppercase tracking-wider">
                      Hoje Esgotado
                    </span>
                  </div>
                )}
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-primary-brand tracking-tight">
                {dailySpecial?.name || "Feijoada Completa"}
              </h3>
              <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                {dailySpecial?.description || "Nossa tradicional receita paulista servida com couve fresca refogada na hora, arroz soltinho, farofa rica de alho e fatias de laranja."}
              </p>

              <div className="flex items-center justify-between mt-5 pt-3 border-t border-brand-outline/20">
                <div>
                  <span className="text-xs text-brand-muted block">
                    {dailySpecial
                      ? (dailySpecial.extraText || (dailySpecial.category.charAt(0).toUpperCase() + dailySpecial.category.slice(1)))
                      : "Porção Individual"}
                  </span>
                  <span className="font-serif text-xl font-bold text-brand-brown">
                    R$ {dailySpecial ? dailySpecial.price.toFixed(2).replace('.', ',') : "55,00"}
                  </span>
                </div>
                <button
                  onClick={onExploreClick}
                  className={`text-xs font-bold px-4 py-2.5 rounded-lg transition-all ${
                    dailySpecial?.isAvailable === false
                      ? 'bg-brand-brown-dark/20 text-brand-muted/70 cursor-not-allowed border border-brand-outline/10'
                      : 'bg-primary-brand hover:bg-primary-light text-cream-bg cursor-pointer'
                  }`}
                  disabled={dailySpecial?.isAvailable === false}
                >
                  {dailySpecial?.isAvailable === false ? 'Esgotado' : 'Ver no Menu'}
                </button>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
      
      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] transform rotate-180">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="relative block w-full h-[30px] fill-cream-bg">
          <path d="M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V30.28C1122.4,51.3,1064.64,113.67,985.66,92.83Z"></path>
        </svg>
      </div>
    </section>
  );
}
