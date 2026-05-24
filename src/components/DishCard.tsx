import React, { useState } from 'react';
import { Plus, Heart, Sparkles, Check, Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem } from '../types';

interface DishCardProps {
  key?: React.Key;
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export default function DishCard({ item, onAddToCart }: DishCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isAddedAnimation, setIsAddedAnimation] = useState(false);

  const isUnavailable = item.isAvailable === false;

  const handleAddWithFeedback = () => {
    if (isUnavailable) return;
    onAddToCart(item);
    setIsAddedAnimation(true);
    setTimeout(() => {
      setIsAddedAnimation(false);
    }, 1200);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
      className={`group bg-cream-card rounded-2xl border border-brand-outline/25 overflow-hidden organic-shadow hover:hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
        isUnavailable ? 'opacity-85' : ''
      }`}
    >
      {/* Food Media Context */}
      <div className="relative overflow-hidden aspect-[4/3] bg-brand-brown/5">
        <img
          src={item.image}
          alt={item.name}
          className={`w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out ${
            isUnavailable ? 'opacity-40 grayscale pointer-events-none' : ''
          }`}
          referrerPolicy="no-referrer"
        />

        {/* Dietary / Feature Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {isUnavailable ? (
            <span className="bg-rose-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-rose-400/20">
              <span>🚫 Esgotado Hoje</span>
            </span>
          ) : (
            <>
              {(item.badgeText || item.isPopular) && (
                <span className="bg-primary-brand text-cream-bg text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-primary-light/20 shadow-sm">
                  <Flame className="w-3 h-3 fill-current text-accent-yellow-light" />
                  <span>{item.badgeText || 'Mais Pedido'}</span>
                </span>
              )}
              {item.isGlutenFree && (
                <span className="bg-cream-accent/90 backdrop-blur-sm text-brand-brown text-[11px] font-semibold px-2.5 py-1 rounded-full border border-brand-outline/40 shadow-xs">
                  Sem Glúten
                </span>
              )}
              {item.isVegan && (
                <span className="bg-emerald-100/90 backdrop-blur-sm text-emerald-800 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-emerald-200 shadow-xs">
                  Vegano
                </span>
              )}
              {item.isVegetarian && !item.isVegan && (
                <span className="bg-green-100/90 backdrop-blur-sm text-green-800 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-green-200 shadow-xs">
                  Vegetariano
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist Heart Overlay */}
        <button
          onClick={() => setIsFavorited(!isFavorited)}
          className="absolute top-3 right-3 bg-cream-bg/85 hover:bg-cream-bg backdrop-blur-xs p-2 rounded-full border border-brand-outline/30 text-brand-muted hover:text-red-500 transition-all z-10 focus:outline-none"
          aria-label="Favoritar prato"
        >
          <Heart
            className={`w-4 h-4 transition-transform active:scale-125 ${
              isFavorited ? 'fill-red-500 text-red-500 scale-110' : ''
            }`}
          />
        </button>
      </div>

      {/* Info Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif text-lg font-bold text-brand-brown group-hover:text-primary-brand transition-colors line-clamp-1">
            {item.name}
          </h3>
          <p className="text-xs text-brand-muted mt-2 line-clamp-3 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Pricing tag & Order CTA */}
        <div className="mt-5 pt-3.5 border-t border-dashed border-brand-outline/40 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-brand-muted uppercase font-sans tracking-wider">
              {item.extraText || 'Preço'}
            </span>
            <span className="font-serif text-lg font-bold text-brand-brown">
              R$ {item.price.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <button
            onClick={handleAddWithFeedback}
            disabled={isUnavailable}
            className={`relative rounded-xl p-2.5 sm:px-4 sm:py-2.5 font-bold text-xs flex items-center gap-1.5 transition-all duration-200 focus:outline-none ${
              isUnavailable
                ? 'bg-brand-brown-dark/20 text-brand-muted/75 border border-brand-outline/10 cursor-not-allowed'
                : isAddedAnimation
                ? 'bg-emerald-500 text-white shadow-sm cursor-pointer'
                : 'bg-cream-accent/80 hover:bg-primary-brand text-primary-brand hover:text-cream-bg border border-brand-outline/40 cursor-pointer'
            }`}
          >
            {isUnavailable ? (
              <span>Esgotado</span>
            ) : isAddedAnimation ? (
              <>
                <Check className="w-4 h-4 animate-bounce" />
                <span className="hidden sm:inline">Adicionado!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Adicionar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
