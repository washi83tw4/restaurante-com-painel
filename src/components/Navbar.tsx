import React, { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag, Calendar, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  cartCount: number;
  onCartClick: () => void;
  onReserveClick: () => void;
}

export default function Navbar({ cartCount, onCartClick, onReserveClick }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Pratos Populares', href: '#populares' },
    { name: 'Cardápio', href: '#cardapio' },
    { name: 'Sobre Nós', href: '#sobre' },
    { name: 'Dúvidas', href: '#faq' },
    { name: 'Localização', href: '#localizacao' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-cream-bg/95 backdrop-blur-md border-b border-brand-outline/45 shadow-sm py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#"
            onClick={(e) => handleLinkClick(e, '#')}
            className="flex items-center gap-2 group cursor-pointer focus:outline-none"
          >
            <div className="bg-primary-brand text-cream-bg p-1.5 rounded-lg group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-accent-yellow-light" />
            </div>
            <span className="font-serif text-xl sm:text-2xl font-bold text-primary-brand tracking-tight transition-colors group-hover:text-primary-light">
              Restaurante da Fátima
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="text-brand-muted hover:text-primary-brand font-medium text-sm transition-colors relative group py-1"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-brand transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* CTA Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Cart Button */}
            <button
              onClick={onCartClick}
              className="relative p-2 text-brand-muted hover:text-primary-brand hover:bg-cream-low rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-brand"
              aria-label="Ver sacola"
            >
              <ShoppingBag className="w-6 h-6" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 bg-primary-brand text-cream-bg font-sans font-bold text-xs w-5.5 h-5.5 rounded-full flex items-center justify-center border-2 border-cream-bg shadow-sm"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Reservation Button - Desktop */}
            <button
              onClick={onReserveClick}
              className="hidden md:flex items-center gap-2 bg-primary-brand text-cream-bg hover:bg-primary-light font-medium text-sm px-5 py-2.5 rounded-xl transition-all duration-200 organic-shadow active:scale-[0.98] cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-accent-yellow-light" />
              <span>Reservar Mesa</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-brand-muted hover:text-primary-brand hover:bg-cream-low rounded-xl transition-all focus:outline-none"
              aria-label="Abrir menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-brand-brown z-40 md:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-cream-bg z-50 p-6 flex flex-col justify-between shadow-2xl md:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="font-serif text-lg font-bold text-primary-brand">
                    Menu Fátima
                  </span>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-brand-muted hover:text-primary-brand rounded-lg hover:bg-cream-low transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-4">
                  {navLinks.map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className="text-brand-brown hover:text-primary-brand font-medium text-lg py-2 border-b border-brand-outline/30 transition-colors"
                    >
                      {link.name}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="space-y-4 mt-auto">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onReserveClick();
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-primary-brand text-cream-bg hover:bg-primary-light font-medium py-3.5 px-4 rounded-xl transition-colors organic-shadow"
                >
                  <Calendar className="w-5 h-5 text-accent-yellow-light" />
                  <span>Reservar uma Mesa</span>
                </button>
                <div className="text-center">
                  <p className="text-xs text-brand-muted font-sans">
                    Fale Conosco: (11) 3214-5678
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
