import React, { useState, useEffect } from 'react';
import {
  Heart,
  Clock,
  MapPin,
  Phone,
  Mail,
  Copy,
  ChevronDown,
  ChevronUp,
  Search,
  MessageSquare,
  Sparkles,
  Award,
  ChevronRight,
  ThumbsUp,
  Map,
  Share2,
  CalendarDays,
  CheckCircle2,
  Database,
  RefreshCw,
  Terminal,
  AlertCircle,
  HardDriveDownload,
  Flame,
  Check,
  Server,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types & Data
import { MenuItem } from './types';
import { MENU_ITEMS, OPENING_HOURS, FAQ_ITEMS, TESTIMONIALS, LOCATION_DATA } from './data';

// Custom Components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DishCard from './components/DishCard';
import CartDrawer from './components/CartDrawer';
import ReservationModal from './components/ReservationModal';

// Supabase Client
import { supabase } from './supabaseClient';

export default function App() {
  // Shopping Cart state with localStorage persistence
  const [cart, setCart] = useState<Array<{ item: MenuItem; quantity: number }>>(() => {
    try {
      const saved = localStorage.getItem('fatima_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<'almoço' | 'entradas' | 'bebidas' | 'sobremesas' | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFaq, setActiveFaq] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);
  const [todayIndex, setTodayIndex] = useState(-1);

  // Supabase states for dynamic data-binding
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'connected' | 'empty' | 'error'>('checking');
  const [supabaseErrorState, setSupabaseErrorState] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [liveReservationsCount, setLiveReservationsCount] = useState<number | null>(null);
  
  // Real-time Orders state
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [liveOrdersCount, setLiveOrdersCount] = useState<number | null>(null);

  // Fetch orders from Supabase
  const fetchOrdersFromSupabase = async () => {
    setLoadingOrders(true);
    try {
      const { data, error, count } = await supabase
        .from('orders')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      if (data) {
        setOrders(data);
        setLiveOrdersCount(count);
      }
    } catch (err: any) {
      console.warn('Orders table not active or error in fetch:', err.message);
      setLiveOrdersCount(null);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err: any) {
      alert(`Erro ao atualizar status do pedido: ${err.message}`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Excluir este pedido permanentemente do banco de dados?')) return;
    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (error) throw error;

      setOrders(prev => prev.filter(o => o.id !== orderId));
      setLiveOrdersCount(prev => prev !== null ? prev - 1 : null);
    } catch (err: any) {
      alert(`Erro ao remover pedido: ${err.message}`);
    }
  };

  // Fetch menu dynamically from your Supabase table
  const fetchMenuFromSupabase = async () => {
    setLoadingMenu(true);
    setSupabaseStatus('checking');
    try {
      const { data: menuData, error: menuErr } = await supabase
        .from('menu_items')
        .select('*')
        .order('id', { ascending: true });

      if (menuErr) {
        throw menuErr;
      }

      if (menuData && menuData.length > 0) {
        const mapped: MenuItem[] = menuData.map((item: any) => ({
          id: String(item.id),
          name: String(item.name),
          description: String(item.description),
          category: String(item.category) as any,
          price: Number(item.price),
          isPopular: !!item.is_popular,
          isGlutenFree: !!item.is_gluten_free,
          isVegan: !!item.is_vegan,
          isVegetarian: !!item.is_vegetarian,
          image: String(item.image),
          badgeText: item.badge_text !== undefined && item.badge_text !== null ? String(item.badge_text) : undefined,
          extraText: item.extra_text !== undefined && item.extra_text !== null ? String(item.extra_text) : undefined,
          isFeatured: item.is_featured !== undefined && item.is_featured !== null ? !!item.is_featured : undefined,
          isAvailable: item.is_available !== undefined && item.is_available !== null ? !!item.is_available : true,
          isDailySpecial: item.is_daily_special !== undefined && item.is_daily_special !== null ? !!item.is_daily_special : undefined
        }));
        setMenuItems(mapped);
        setSupabaseStatus('connected');
        setSupabaseErrorState(null);
      } else {
        // Table exists but has no data
        setMenuItems(MENU_ITEMS);
        setSupabaseStatus('empty');
      }

      // Query reservations count to display on developer panel
      const { count, error: resErr } = await supabase
        .from('reservations')
        .select('*', { count: 'exact', head: true });
      if (!resErr && count !== null) {
        setLiveReservationsCount(count);
      }
      
      // Also fetch list of orders
      fetchOrdersFromSupabase();
    } catch (err: any) {
      console.warn('Using standard static menus since Supabase tables are yet to be created:', err.message);
      setSupabaseErrorState(err.message || 'Erro de conexão ou tabelas ausentes.');
      setSupabaseStatus('error');
      setMenuItems(MENU_ITEMS);
    } finally {
      setLoadingMenu(false);
    }
  };

  useEffect(() => {
    fetchMenuFromSupabase();
    fetchOrdersFromSupabase();
  }, []);

  // Quick Seed tool to migrate local data to user Supabase with 1 click
  const seedDatabase = async () => {
    setIsSeeding(true);
    try {
      const payload = MENU_ITEMS.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        category: item.category,
        price: item.price,
        is_popular: item.isPopular,
        is_gluten_free: item.isGlutenFree,
        is_vegan: item.isVegan,
        is_vegetarian: item.isVegetarian,
        image: item.image,
        badge_text: item.badgeText || null,
        extra_text: item.extraText || null,
        is_featured: item.isFeatured || false,
        is_available: item.isAvailable !== undefined ? item.isAvailable : true,
        is_daily_special: item.isDailySpecial || false
      }));

      const { error } = await supabase
        .from('menu_items')
        .insert(payload);

      if (error) {
        throw error;
      }

      alert('Parabéns! Todos os pratos foram importados com sucesso para o Supabase!');
      fetchMenuFromSupabase();
    } catch (err: any) {
      alert(`Não foi possível salvar os pratos: ${err.message}\n\nImportante: Certifique-se de que você executou o código SQL fornecido na parte inferior do site para criar as tabelas 'menu_items' e 'reservations' no console do Supabase.`);
    } finally {
      setIsSeeding(false);
    }
  };

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('fatima_cart', JSON.stringify(cart));
  }, [cart]);

  // Determine current day of week to highlight in Hours component
  useEffect(() => {
    // 0 is Sunday, 1 is Monday ... 6 is Saturday
    const day = new Date().getDay();
    // Convert to matches in OPENING_HOURS array:
    // Index 0: Segunda (closed)
    // Index 1: Terça a Quinta
    // Index 2: Sexta e Sábado
    // Index 3: Domingo
    if (day === 1) setTodayIndex(0); // Segunda-feira
    else if (day >= 2 && day <= 4) setTodayIndex(1); // Terça a Quinta
    else if (day === 5 || day === 6) setTodayIndex(2); // Sexta e Sábado
    else if (day === 0) setTodayIndex(3); // Domingo
  }, []);

  // Cart Handlers
  const handleAddToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existing = prevCart.find(cartItem => cartItem.item.id === item.id);
      if (existing) {
        return prevCart.map(cartItem =>
          cartItem.item.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { item, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart
        .map(cartItem => {
          if (cartItem.item.id === itemId) {
            const nextQty = cartItem.quantity + delta;
            return { ...cartItem, quantity: nextQty };
          }
          return cartItem;
        })
        .filter(cartItem => cartItem.quantity > 0);
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCart(prevCart => prevCart.filter(cartItem => cartItem.item.id !== itemId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Safely extract featured items, fallback to popular ones if none are set
  const featuredList = menuItems.filter(item => !!item.isFeatured);
  const displayFeatured = featuredList.length > 0 
    ? featuredList 
    : menuItems.filter(item => !!item.isPopular).slice(0, 2);

  const primaryFeatured = displayFeatured[0];
  const secondaryFeatured = displayFeatured.slice(1);

  // Dynamic daily special: search for isDailySpecial, fallback to first isFeatured, then to menuItems[0]
  const dailySpecialItem = menuItems.find(item => !!item.isDailySpecial) 
    || menuItems.find(item => !!item.isFeatured) 
    || menuItems[0];

  // Filter Menu Items based on category and query searching
  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'todos' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyAddress = () => {
    const fullAddress = `${LOCATION_DATA.address}, ${LOCATION_DATA.neighborhood}, ${LOCATION_DATA.cityState}`;
    navigator.clipboard.writeText(fullAddress);
    setAddressCopied(true);
    setTimeout(() => setAddressCopied(false), 2000);
  };

  // Safe scroll to section anchor
  const handleScrollToSection = (selector: string) => {
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-cream-bg text-brand-brown selection:bg-primary-brand selection:text-cream-bg">
      
      {/* Scroll-smooth Header */}
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onReserveClick={() => setIsReservationOpen(true)}
      />

      {/* Main Hero Banner with open state indicator */}
      <Hero 
        onExploreClick={() => handleScrollToSection('#populares')} 
        dailySpecial={dailySpecialItem}
      />

      {/* PRATOS POPULARES (Featured bento grid matching Image 1 & 2 styles) */}
      <section id="populares" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-xs uppercase tracking-widest text-primary-brand font-bold bg-primary-container px-3.5 py-1 rounded-full">
            Nossos Queridinhos
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-brand-brown">
            Pratos Populares da Fátima
          </h2>
          <p className="text-sm text-brand-muted leading-relaxed">
            As receitas prediletas da nossa clientela. Preparadas pacientemente, com ingredientes selecionados e muito afeto.
          </p>
        </div>

        {/* Popular items columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Main Popular Feature (Double wide card) */}
          {primaryFeatured ? (
            <div className="lg:col-span-7 bg-cream-card rounded-2xl border border-brand-outline/35 overflow-hidden organic-shadow flex flex-col justify-between group relative min-h-[380px]">
              <div className="absolute inset-0 z-0">
                <img
                  src={primaryFeatured.image}
                  alt={primaryFeatured.name}
                  className={`w-full h-full object-cover group-hover:scale-104 transition-transform duration-500 ${
                    primaryFeatured.isAvailable === false ? 'opacity-40 grayscale' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-brown via-brand-brown/40 to-transparent" />
              </div>

              {/* Top tags */}
              <div className="p-6 relative z-10 self-start flex gap-2 flex-wrap">
                {primaryFeatured.badgeText && (
                  <span className="bg-accent-yellow text-on-accent-yellow border border-accent-yellow-light text-xs font-bold px-3.5 py-1 rounded-full shadow-sm">
                    {primaryFeatured.badgeText}
                  </span>
                )}
                {primaryFeatured.isAvailable === false && (
                  <span className="bg-rose-600 text-white border border-rose-400 text-xs font-bold px-3.5 py-1 rounded-full shadow-sm">
                    🚫 Esgotado Hoje
                  </span>
                )}
              </div>

              {/* Bottom info banner */}
              <div className="p-6 sm:p-8 relative z-10 mt-auto text-cream-bg space-y-4">
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                    {primaryFeatured.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-outline mt-2 max-w-xl leading-relaxed text-pretty">
                    {primaryFeatured.description}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3.5 border-t border-brand-outline/20">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-2xl font-bold text-accent-yellow-light">
                      R$ {primaryFeatured.price.toFixed(2).replace('.', ',')}
                    </span>
                    {primaryFeatured.isAvailable === false ? (
                      <span className="text-xs bg-rose-500/25 text-rose-300 border border-rose-400/20 px-2.5 py-0.5 rounded-md backdrop-blur-sm">
                        Indisponível no momento
                      </span>
                    ) : (
                      primaryFeatured.extraText && (
                        <span className="text-xs text-brand-outline bg-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-sm">
                          {primaryFeatured.extraText}
                        </span>
                      )
                    )}
                  </div>
                  <button
                    onClick={() => primaryFeatured.isAvailable !== false && handleAddToCart(primaryFeatured)}
                    disabled={primaryFeatured.isAvailable === false}
                    className={`text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-md active:scale-95 text-center cursor-pointer ${
                      primaryFeatured.isAvailable === false
                        ? 'bg-brand-brown-dark/80 text-brand-outline/60 cursor-not-allowed border border-brand-outline/20'
                        : 'bg-primary-brand hover:bg-primary-light text-cream-bg'
                    }`}
                  >
                    {primaryFeatured.isAvailable === false ? 'Esgotado' : 'Adicionar à Sacola'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-7 bg-cream-card rounded-2xl border border-brand-outline/35 overflow-hidden flex items-center justify-center p-8 text-center text-xs text-brand-muted">
              Carregando prato em destaque principal...
            </div>
          )}

          {/* Secondary Popular Feature (Single Card right) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {secondaryFeatured.length > 0 ? (
              secondaryFeatured.map((item) => (
                <div key={item.id} className="bg-cream-card rounded-2xl border border-brand-outline/35 overflow-hidden organic-shadow flex flex-col justify-between group flex-grow">
                  <div className="relative overflow-hidden aspect-[16/10] bg-brand-brown/5 flex-grow min-h-[160px]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full object-cover group-hover:scale-104 transition-transform duration-500 ${
                        item.isAvailable === false ? 'opacity-40 grayscale' : ''
                      }`}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                      {item.badgeText && (
                        <span className="bg-primary-brand text-cream-bg text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                          {item.badgeText}
                        </span>
                      )}
                      {item.isAvailable === false && (
                        <span className="bg-rose-600 text-white border border-rose-400 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                          🚫 Esgotado
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-brand-brown group-hover:text-primary-brand transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-brand-muted mt-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-dashed border-brand-outline/40 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-brand-muted uppercase block font-sans tracking-wide">
                          {item.extraText || "Preço"}
                        </span>
                        <strong className="font-serif text-lg font-bold text-brand-brown">
                          R$ {item.price.toFixed(2).replace('.', ',')}
                        </strong>
                      </div>
                      <button
                        onClick={() => item.isAvailable !== false && handleAddToCart(item)}
                        disabled={item.isAvailable === false}
                        className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all border cursor-pointer ${
                          item.isAvailable === false
                            ? 'bg-brand-brown-dark/25 text-brand-muted border-brand-outline/20 cursor-not-allowed'
                            : 'bg-cream-accent/80 hover:bg-primary-brand text-primary-brand hover:text-cream-bg border-brand-outline/30'
                        }`}
                      >
                        {item.isAvailable === false ? 'Esgotado' : 'Adicionar Prato'}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-cream-card rounded-2xl border border-brand-outline/35 p-8 text-center text-xs text-brand-muted flex items-center justify-center flex-grow">
                Carregando pratos adicionais em destaque...
              </div>
            )}
          </div>

        </div>

        {/* Browse entire menu button */}
        <div className="text-center mt-12">
          <button
            onClick={() => handleScrollToSection('#cardapio')}
            className="inline-flex items-center gap-2 text-primary-brand hover:text-primary-light font-bold text-sm border-b-2 border-primary-brand pb-1 transition-colors"
          >
            <span>Quero ver o cardápio completo e as sobremesas</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* NOSSO CARDÁPIO SECTION with Filter Tabs & Search bar */}
      <section id="cardapio" className="py-20 bg-cream-low border-y border-brand-outline/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header titles */}
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-brand-brown">
              Nosso Cardápio Completo
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              Explore nossa variedade de iguarias caseiras elaboradas com ovos caipiras, vegetais selecionados e carnes nobres.
            </p>
          </div>

          {/* Filtering controllers (Search + Buttons) */}
          <div className="space-y-6 max-w-4xl mx-auto mb-12">
            
            {/* Search Input field */}
            <div className="relative max-w-md mx-auto">
              <input
                type="text"
                className="w-full bg-cream-card border border-brand-outline/50 rounded-xl py-3 pl-11 pr-4 text-sm text-brand-brown placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-primary-brand focus:border-transparent transition-all shadow-sm"
                placeholder="Busque por feijoada, pudim, vegetariano, etc..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="w-5 h-5 text-brand-muted absolute left-4.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-brand-muted hover:text-primary-brand absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Direct Category tab selectors */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { id: 'todos', label: '🍽️ Menu Completo' },
                { id: 'entradas', label: '🥟 Entradas' },
                { id: 'almoço', label: '🍲 Pratos de Almoço' },
                { id: 'sobremesas', label: '🍮 Sobremesas' },
                { id: 'bebidas', label: '🍹 Bebidas Frescas' },
              ].map(cat => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id as any)}
                    className={`px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all focus:outline-none cursor-pointer ${
                      isActive
                        ? 'bg-primary-brand text-cream-bg shadow-md scale-102 font-semibold border border-primary-dark/25'
                        : 'bg-cream-card/85 text-brand-muted hover:text-brand-brown hover:bg-cream-card border border-brand-outline/25'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Recipes Grid display */}
          {filteredMenuItems.length === 0 ? (
            <div className="text-center py-16 bg-cream-card rounded-2xl border border-brand-outline/20 max-w-xl mx-auto space-y-4">
              <span className="text-4xl">🥘</span>
              <div>
                <h3 className="font-serif text-lg font-bold text-brand-brown">Nenhum prato encontrado</h3>
                <p className="text-xs text-brand-muted mt-1 max-w-[320px] mx-auto">
                  Não encontramos nenhum prato com "{searchQuery}". Experimente buscar por outros termos!
                </p>
              </div>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('todos');
                }}
                className="bg-primary-brand hover:bg-primary-light text-cream-bg text-xs font-semibold px-4 py-2 rounded-xl transition-all"
              >
                Limpar Filtros com 1 clique
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
            >
              {filteredMenuItems.map(item => (
                <DishCard
                  key={item.id}
                  item={item}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </motion.div>
          )}

          {/* Dashed Check/Menu List - Fast Price recap for traditional layout look */}
          <div className="max-w-xl mx-auto mt-16 bg-cream-card p-6 sm:p-8 rounded-2xl border border-brand-outline/35 organic-shadow">
            <h3 className="font-serif text-xl font-bold text-center text-primary-brand mb-1">
              Guia Rápido de Preços
            </h3>
            <p className="text-[10px] text-center text-brand-muted uppercase tracking-wider mb-6">
              Nossas Especialidades Direto no Prato
            </p>
            <ul className="space-y-4">
              {menuItems.slice(0, 7).map(item => (
                <li key={item.id} className="dashed-separator pb-1.5 flex items-baseline justify-between gap-2 group cursor-pointer hover:text-primary-brand transition-colors" onClick={() => handleAddToCart(item)}>
                  <div className="flex items-center gap-1.5">
                    <span className="font-sans font-bold text-sm text-brand-brown group-hover:text-primary-brand transition-colors">
                      {item.name}
                    </span>
                    {item.isPopular && <span className="text-xs text-amber-500" title="Muito pedido">★</span>}
                  </div>
                  <strong className="font-serif text-sm text-brand-brown font-semibold bg-cream-card pl-2">
                    R$ {item.price.toFixed(2).replace('.', ',')}
                  </strong>
                </li>
              ))}
            </ul>
            <p className="text-[10px] text-center text-brand-muted mt-6 italic">
              * Clique em qualquer item listado acima para adicioná-lo diretamente à sacola.
            </p>
          </div>

        </div>
      </section>

      {/* A HISTÓRIA DA DONA FÁTIMA STORYTELLING (About section) */}
      <section id="sobre" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Story Narrative left column */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-widest text-primary-brand font-bold bg-primary-container px-3.5 py-1 rounded-full">
              Nossa Essência
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-brand-brown">
              Comida de Família que Abraça & Acolhe
            </h2>
            
            <div className="space-y-4 text-sm text-brand-muted leading-relaxed">
              <p>
                Tudo começou há mais de 20 anos na cozinha apertada dos fundos de casa, onde a Dona Fátima preparava marmitas para os trabalhadores do bairro. O segredo era simples, mas inconfundível: o incomparável cheiro do refogado de alho e cebola que atravessava a calçada e atraía vizinhos famintos em busca de uma refeição reconfortante.
              </p>
              <p>
                A paixão em alimentar as pessoas sempre foi o tempero principal de cada porção de feijoada ou pudim dourado. Hoje, embora tenhamos um salão charmoso, a filosofia continua intacta: servir comida caseira de verdade feita com o maior carinho do mundo.
              </p>
              <p>
                Trabalhamos com pequenos agricultores da região, garantindo ovos caipiras douradinhos, verduras colhidas no dia e carnes frescas cozidas na panela de barro para saborear no almoço de domingo com a família reunida.
              </p>
            </div>

            {/* Custom Values indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary-container text-primary-brand p-2 rounded-xl mt-1">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-sm text-brand-brown">Tempero Caseiro Autêntico</h4>
                  <p className="text-xs text-brand-muted mt-0.5">Receitas centenárias transmitidas por gerações de cozinheiras.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary-container text-primary-brand p-2 rounded-xl mt-1">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-sm text-brand-brown">Feito com Afeto</h4>
                  <p className="text-xs text-brand-muted mt-0.5">Carinho em todo o processo, da colheita ao seu prato.</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => setIsReservationOpen(true)}
                className="bg-primary-brand hover:bg-primary-light text-cream-bg font-semibold px-6 py-3.5 rounded-xl text-sm transition-transform active:scale-95 shadow-md flex items-center gap-2 cursor-pointer"
              >
                <CalendarDays className="w-4 h-4 text-accent-yellow-light" />
                <span>Venha nos Visitar - Verifique Disponibilidade</span>
              </button>
            </div>
          </div>

          {/* Picture Gallery right column (Stylized with rotation transforms as in mockup) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative max-w-md w-full">
              
              {/* Back background design element */}
              <div className="absolute -inset-2 bg-accent-yellow-light/40 rounded-3xl -rotate-2 z-0" />

              {/* Main portrait photo frame */}
              <div className="relative bg-cream-card p-3.5 sm:p-5 rounded-2xl border border-brand-outline/40 shadow-xl rotate-1 z-10 hover:rotate-0 transition-transform duration-300">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDEy2DI8maWFWzX37_H54c7uIAIhQqU7YpEMMhGMTgZcBtRxVbEG_lf8CL67dbnDvLvnSfMr2Vt_e-skFrfGOoS0xSm6EOnq11L9KWGkKT4dsILRS4j3T1F0oalLUwyGOLgZOTr7H_xxwpAJLlXDkGN9TTPObG7SsNyLNlQ5bseIPbjSaUYMN6QINF1BSbH3vLpFDIjfp6UXmzMQ2Ki3qLQIlO88DzHjfQK_QMVtugkouJTYQsncRtv2sS3PLIl3Rj48Z0PBd0zc4WH"
                  alt="Dona Fátima preparando seu feijão"
                  className="w-full h-80 object-cover rounded-xl border border-brand-outline/25"
                  referrerPolicy="no-referrer"
                />
                
                {/* Embedded Polaroid-style subtitle */}
                <div className="pt-4 text-center">
                  <span className="font-serif text-lg font-bold text-primary-brand">
                    Dona Fátima em sua Cozinha
                  </span>
                  <p className="text-[10px] text-brand-muted uppercase tracking-wider mt-1 font-sans">
                    Amor, cebola refogada e tempero de verdade.
                  </p>
                </div>
              </div>

              {/* Little second overlay card for stats */}
              <div className="absolute -bottom-6 -left-6 bg-primary-brand text-cream-bg p-4 rounded-xl border border-primary-light/20 shadow-xl max-w-[200px] z-20 hidden sm:block rotate-[-4deg]">
                <div className="flex gap-1 mb-1 text-accent-yellow-light text-sm">
                  ★ ★ ★ ★ ★
                </div>
                <p className="text-xs font-serif font-semibold">
                  "Melhor Feijoada e acolhimento familiar que já experimentei na vida"
                </p>
                <span className="text-[9px] text-brand-outline block mt-2">— G1 Gastronomia 2025</span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* HORÁRIOS & TESTEMUNHOS RECAP Opening times */}
      <section className="py-20 bg-cream-low border-y border-brand-outline/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Opening Hours list left column */}
            <div className="lg:col-span-5 bg-cream-card p-6 sm:p-8 rounded-2xl border border-brand-outline/35 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-primary-brand" />
                  <h3 className="font-serif text-xl font-bold text-brand-brown">
                    Horários de Funcionamento
                  </h3>
                </div>
                <p className="text-xs text-brand-muted mb-6 leading-relaxed">
                  Confira nossos horários de funcionamento para planejar sua vinda ou fazer seus pedidos de delivery com tranquilidade.
                </p>

                <div className="space-y-3.5">
                  {OPENING_HOURS.map((oh, index) => {
                    const isToday = index === todayIndex;
                    return (
                      <div
                        key={oh.day}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                          isToday
                            ? 'bg-primary-container/40 border-primary-brand/30 shadow-xs'
                            : 'bg-cream-low/40 border-brand-outline/15'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-brand-brown flex items-center gap-1.5">
                            <span>{oh.day}</span>
                            {isToday && (
                              <span className="bg-primary-brand text-cream-bg font-sans font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full inline-block">
                                Hoje
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-brand-muted mt-0.5">{oh.notes || 'Disponível no WhatsApp'}</p>
                        </div>
                        <span className={`text-xs font-mono font-bold ${oh.closed ? 'text-red-500' : 'text-primary-brand'}`}>
                          {oh.hours}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-brand-outline/20 text-center">
                <p className="text-xs text-brand-muted leading-relaxed">
                  🛵 delivery encerra 30 minutos antes do fechamento do restaurante.
                </p>
                <div className="mt-3.5 flex justify-center gap-4">
                  <a href="tel:(11)32145678" className="text-xs font-bold text-primary-brand hover:underline">
                    Ligar para reservas: (11) 3214-5678
                  </a>
                </div>
              </div>
            </div>

            {/* Testimonials Right column Carousel-list */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-primary-brand font-bold bg-primary-container px-3 py-0.5 rounded-full inline-block mb-2">
                  Depoimentos de Amigos
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-brand-brown">
                  Clientes Satisfeitos
                </h3>
                <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                  Para nós, cada cliente vira amigo da casa. Fátima faz questão de acolher a todos com sorrisos sinceros e café cortesia ao final.
                </p>
              </div>

              {/* Testimonials list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TESTIMONIALS.map(t => (
                  <div
                    key={t.id}
                    className="bg-cream-card p-5 rounded-2xl border border-brand-outline/25 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-2">
                      <div className="flex gap-0.5 text-accent-yellow text-sm">
                        {'★'.repeat(t.rating)}
                      </div>
                      <p className="text-xs text-brand-muted leading-relaxed italic">
                        "{t.comment}"
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t border-brand-outline/10">
                      <img
                        src={t.image}
                        alt={t.name}
                        className="w-10 h-10 rounded-full object-cover border border-brand-outline/30 shadow-xs"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-brand-brown">{t.name}</h4>
                        <span className="text-[10px] text-brand-muted block">{t.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Prompt feedback rating snippet box */}
              <div className="bg-primary-brand text-cream-bg p-5 rounded-2xl border border-primary-light/20 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="font-serif text-base font-bold flex items-center justify-center sm:justify-start gap-2">
                    <ThumbsUp className="w-4 h-4 text-accent-yellow-light fill-current" />
                    <span>Nos avalie no Google Reviews!</span>
                  </p>
                  <p className="text-[11px] text-brand-outline max-w-sm">
                    Sua opinião nos incentiva a continuar melhorando e preparando cada prato com o mesmo afeto e cuidado.
                  </p>
                </div>
                <a
                  href="https://g.page/review"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-accent-yellow hover:bg-accent-yellow-light text-on-accent-yellow text-xs font-bold px-4.5 py-2.5 rounded-xl transition-colors shrink-0"
                >
                  Dar Estrelas no Google
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ ACCORDION (Frequently Asked Questions) */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs uppercase tracking-widest text-primary-brand font-bold bg-primary-container px-3.5 py-1 rounded-full">
            Dúvidas Frequentes
          </span>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-brand-brown">
            Perguntas dos Nossos Clientes
          </h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            Tem alguma pergunta sobre o restaurante, as entregas ou reservas de mesa? Respondemos rapidinho abaixo!
          </p>
        </div>

        {/* FAQs List Accordion */}
        <div className="space-y-3.5">
          {FAQ_ITEMS.map(faq => {
            const isOpen = activeFaq === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-cream-card rounded-xl border border-brand-outline/30 overflow-hidden shadow-xs transition-colors hover:border-brand-outline-dark/45"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                  className="w-full text-left p-5 flex justify-between items-center gap-4 focus:outline-none cursor-pointer"
                >
                  <span className="font-serif text-sm sm:text-base font-bold text-brand-brown">
                    {faq.question}
                  </span>
                  <div className={`p-1 bg-cream-low text-brand-muted rounded-md transition-transform ${isOpen ? 'rotate-180 text-primary-brand' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="p-5 pt-0 text-xs sm:text-sm text-brand-muted border-t border-brand-outline/10 leading-relaxed bg-cream-low/30">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* LOCALIZAÇÃO (Embedded Google Maps block) */}
      <section id="localizacao" className="py-20 bg-cream-low border-t border-brand-outline/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Descriptive card left column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-widest text-primary-brand font-bold bg-primary-container px-3.5 py-1 rounded-full inline-block">
                  Venha Saborear
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-brand-brown">
                  Onde nos Encontrar
                </h2>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Estamos localizados em uma charmosa rua repleta de verde e pássaros canto, com fácil acesso e facilidade de estacionamento ao entorno. Venha se sentir em casa!
                </p>

                {/* Practical info list with photocopy action */}
                <div className="space-y-4 pt-4 border-t border-dashed border-brand-outline/40 text-xs text-brand-brown font-medium">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4.5 h-4.5 text-primary-brand shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Nosso Endereço</p>
                      <p className="text-brand-muted mt-0.5">
                        {LOCATION_DATA.address}, {LOCATION_DATA.neighborhood}
                      </p>
                      <p className="text-brand-muted mt-0.5">
                        {LOCATION_DATA.cityState}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4.5 h-4.5 text-primary-brand shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Contatos Fones</p>
                      <p className="text-brand-muted mt-0.5">Fixo: {LOCATION_DATA.phone}</p>
                      <p className="text-brand-muted mt-0.5">WhatsApp Chef: (11) 99999-0000</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4.5 h-4.5 text-primary-brand shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">E-mail Comercial</p>
                      <p className="text-brand-muted mt-0.5">{LOCATION_DATA.email}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Photocopy details + Driving Directions buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-brand-outline/25">
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="flex items-center justify-center gap-2 border border-brand-outline hover:bg-cream-card bg-cream-card/50 text-brand-brown font-semibold py-3 px-5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {addressCopied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-current" />
                      <span>Endereço Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-brand-muted" />
                      <span>Copiar Endereço Completo</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${LOCATION_DATA.address}, São Paulo`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 bg-primary-brand hover:bg-primary-light text-cream-bg font-semibold py-3 px-5 rounded-xl text-xs transition-colors shadow-xs hover:shadow-md cursor-pointer"
                >
                  <Map className="w-4 h-4 text-accent-yellow-light" />
                  <span>Traçar Rota GPS</span>
                </a>
              </div>
            </div>

            {/* Embedded Google Maps right column */}
            <div className="lg:col-span-7 bg-cream-card rounded-2xl border border-brand-outline/35 overflow-hidden shadow-md min-h-[350px] relative">
              <iframe
                title="Mapa de Localização do Restaurante da Fátima"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.051327170135!2d-46.6358!3d-23.5958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce5a2123!2sVila%20Mariana%2C%20S%C3%A3o%20Paulo%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1621234567890!5m2!1spt-BR!2sbr"
                className="absolute inset-0 w-full h-full border-none"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PAINEL DE CONTROLE SUPABASE (Dashboard / Integration Hub) */}
      <section id="supabase-dashboard" className="py-20 bg-[#f9f5f0] border-t-2 border-dashed border-brand-outline/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-xs uppercase tracking-widest text-[#00c58e] font-sans font-bold bg-[#e6faf4] px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 shadow-xs">
              <Database className="w-3.5 h-3.5" />
              <span>Estágio de Conexão Supabase</span>
            </span>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-brand-brown">
              Visualizador de Banco de Dados
            </h2>
            <p className="text-xs text-brand-muted leading-relaxed">
              Integramos seu banco de dados Supabase em tempo real! Abaixo, você confere o status atual e o código SQL simples necessário para estruturar as tabelas na sua console do Supabase.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Status & Sincronização Panel */}
            <div className="lg:col-span-5 bg-cream-card rounded-2xl border border-brand-outline/35 overflow-hidden shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6">
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-serif font-bold text-brand-brown flex items-center gap-2">
                    <Server className="w-5 h-5 text-primary-brand" />
                    <span>Status em Tempo Real</span>
                  </h3>
                  <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                    Exibindo os dados diretamente da sua URL de API e chaves anon configuradas.
                  </p>
                </div>

                {/* Connection state banners */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-brand-outline/20">
                    <span className="text-xs font-bold text-brand-brown">Supabase Status</span>
                    {supabaseStatus === 'checking' && (
                      <span className="text-xs bg-amber-50 text-amber-600 border border-amber-200 px-3 py-1 rounded-full font-medium flex items-center gap-1.5 animate-pulse">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Verificando...
                      </span>
                    )}
                    {supabaseStatus === 'connected' && (
                      <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        Conectado e Ativo
                      </span>
                    )}
                    {supabaseStatus === 'empty' && (
                      <span className="text-xs bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Tabelas Vazias
                      </span>
                    )}
                    {supabaseStatus === 'error' && (
                      <span className="text-xs bg-rose-50 text-rose-500 border border-rose-200 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Sem Tabelas Criadas
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-brand-outline/20">
                    <span className="text-xs font-bold text-brand-brown">Reservas Salvas</span>
                    <span className="text-xs font-semibold text-primary-brand font-mono bg-primary-container px-3 py-1 rounded-lg">
                      {liveReservationsCount !== null ? `${liveReservationsCount} Reservas` : 'Ativando tabelas...'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-brand-outline/20">
                    <span className="text-xs font-bold text-brand-brown">Pedidos Salvos</span>
                    <span className="text-xs font-semibold text-emerald-600 font-mono bg-emerald-50 px-3 py-1 rounded-lg">
                      {liveOrdersCount !== null ? `${liveOrdersCount} Pedidos` : 'Sincronizando...'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-brand-outline/20">
                    <span className="text-xs font-bold text-brand-brown">Pratos Sincronizados</span>
                    <span className="text-xs font-semibold text-brand-brown font-mono bg-cream-low px-3 py-1 rounded-lg">
                      {menuItems.length} Pratos
                    </span>
                  </div>
                </div>

                {supabaseErrorState && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-rose-800">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Aviso de Conexão:
                    </p>
                    <p className="leading-relaxed font-mono text-[10px] bg-white/40 p-2 rounded border border-rose-100 mt-1 max-h-24 overflow-y-auto">
                      {supabaseErrorState}
                    </p>
                    <p className="text-[10px] mt-2 italic text-rose-600">
                      * O site está usando o cardápio local de fallback para garantir funcionamento ininterrupto até você rodar os scripts SQL ao lado!
                    </p>
                  </div>
                )}

                {supabaseStatus === 'empty' && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      Banco de Dados Vazio!
                    </p>
                    <p className="leading-relaxed mt-1">
                      Sua conexão com o Supabase está ativa, mas a tabela <code className="bg-amber-100 font-mono text-[11px] px-1 rounded">menu_items</code> está vazia. Você pode importar todos os pratos de fábrica clicando no botão abaixo!
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-6 border-t border-brand-outline/20">
                <button
                  onClick={seedDatabase}
                  disabled={isSeeding}
                  className="w-full bg-primary-brand hover:bg-primary-light text-cream-bg py-3 px-4 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-80"
                >
                  {isSeeding ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Semeando dados...</span>
                    </>
                  ) : (
                    <>
                      <HardDriveDownload className="w-4 h-4 text-accent-yellow-light" />
                      <span>Sincronizar Pratos Fixos para o Supabase</span>
                    </>
                  )}
                </button>

                <button
                  onClick={fetchMenuFromSupabase}
                  disabled={loadingMenu}
                  className="w-full bg-white border border-brand-outline/40 hover:bg-cream-low text-brand-brown py-2.5 px-4 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-brand-muted ${loadingMenu ? 'animate-spin' : ''}`} />
                  <span>Sincronizar Manualmente</span>
                </button>
              </div>

            </div>

            {/* SQL Script View & Instructions panel */}
            <div className="lg:col-span-7 bg-[#1c1815] text-[#ccc2b3] rounded-2xl border border-brand-brown-dark shadow-2xl overflow-hidden flex flex-col">
              
              <div className="bg-[#14110f] border-b border-brand-brown-dark px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="text-[#00c58e] w-4 h-4" />
                  <span className="font-mono text-xs font-bold text-[#e1dbd0]">
                    Supabase SQL Editor - Criar Tabelas
                  </span>
                </div>
                <span className="text-[10px] uppercase font-mono tracking-wider bg-brand-brown-dark/55 px-2.5 py-1 rounded text-accent-yellow-light font-bold">
                  PostgreSQL
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                <p className="text-xs leading-relaxed text-[#a89d8c]">
                  Para ativar o cardápio, as reservas e a gestão de pedidos no seu banco de dados, copie e execute o código SQL a seguir no painel <strong className="text-white font-medium">"SQL Editor" &gt; "New query"</strong> da sua console do Supabase:
                </p>

                {/* Styled copyable Code snippet block */}
                <div className="bg-[#0e0c0b] p-4 rounded-xl border border-brand-brown-dark/30 font-mono text-[10.5px] text-white leading-relaxed overflow-x-auto max-h-[300px] shadow-inner select-all relative group">
                  <button
                    onClick={() => {
                      const sql = `-- 1. Tabela de Cardápio\nCREATE TABLE IF NOT EXISTS menu_items (\n  id TEXT PRIMARY KEY,\n  name TEXT NOT NULL,\n  description TEXT,\n  category TEXT NOT NULL,\n  price NUMERIC NOT NULL,\n  is_popular BOOLEAN DEFAULT false,\n  is_gluten_free BOOLEAN DEFAULT false,\n  is_vegan BOOLEAN DEFAULT false,\n  is_vegetarian BOOLEAN DEFAULT false,\n  image TEXT,\n  badge_text TEXT,\n  extra_text TEXT,\n  is_featured BOOLEAN DEFAULT false,\n  is_available BOOLEAN DEFAULT true,\n  is_daily_special BOOLEAN DEFAULT false\n);\nALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "Leitura pública" ON menu_items FOR SELECT USING (true);\n\n-- Se já possui a tabela run apenas isto:\n-- ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS badge_text TEXT;\n-- ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS extra_text TEXT;\n-- ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;\n-- ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;\n-- ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_daily_special BOOLEAN DEFAULT false;\n\n-- 2. Tabela de Reservas\nCREATE TABLE IF NOT EXISTS reservations (\n  id TEXT PRIMARY KEY,\n  created_at TIMESTAMPTZ DEFAULT now(),\n  name TEXT NOT NULL,\n  phone TEXT NOT NULL,\n  date TEXT NOT NULL,\n  time TEXT NOT NULL,\n  guests INTEGER NOT NULL DEFAULT 2,\n  notes TEXT\n);\nALTER TABLE reservations ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "Inserção pública" ON reservations FOR INSERT WITH CHECK (true);\nCREATE POLICY "Leitura pública" ON reservations FOR SELECT USING (true);\n\n-- 3. Tabela de Pedidos\nCREATE TABLE IF NOT EXISTS orders (\n  id TEXT PRIMARY KEY,\n  customer_name TEXT NOT NULL,\n  customer_phone TEXT NOT NULL,\n  items JSONB NOT NULL,\n  total NUMERIC NOT NULL,\n  status TEXT DEFAULT 'pendente',\n  order_type TEXT DEFAULT 'delivery',\n  notes TEXT,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\nALTER TABLE orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "Inserção pública" ON orders FOR INSERT WITH CHECK (true);\nCREATE POLICY "Leitura pública" ON orders FOR SELECT USING (true);\nCREATE POLICY "Atualização pública" ON orders FOR UPDATE USING (true);\nCREATE POLICY "Deleção pública" ON orders FOR DELETE USING (true);`;
                      navigator.clipboard.writeText(sql);
                      alert('Código SQL copiado para sua área de transferência!');
                    }}
                    className="absolute top-2 right-2 text-[9px] bg-brand-brown-dark hover:bg-brand-brown text-accent-yellow-light px-2.5 py-1 rounded transition-all shadow-xs border border-brand-brown cursor-pointer"
                  >
                     Copiar SQL
                  </button>
                  <pre className="text-[#a4cc66]">{`-- 1. Tabela de Cardápio`}</pre>
                  <pre className="text-white">{`CREATE TABLE `}<span className="text-[#f08d49]">menu_items</span>{` (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL,
  is_popular BOOLEAN DEFAULT false,
  is_gluten_free BOOLEAN DEFAULT false,
  is_vegan BOOLEAN DEFAULT false,
  is_vegetarian BOOLEAN DEFAULT false,
  image TEXT,
  badge_text TEXT,
  extra_text TEXT,
  is_featured BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  is_daily_special BOOLEAN DEFAULT false
);`}</pre>
                  <pre className="text-[#a89d8c]">{`ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leitura pública" ON menu_items FOR SELECT USING (true);`}</pre>
 
                  <pre className="text-[#a4cc66] mt-4">{`-- Se você já tem a tabela, execute isto:`}</pre>
                  <pre className="text-[#f08d49]">{`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS badge_text TEXT;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS extra_text TEXT;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_daily_special BOOLEAN DEFAULT false;`}</pre>
 
                  <pre className="text-[#a4cc66] mt-4">{`-- 2. Tabela de Reservas`}</pre>
                  <pre className="text-white">{`CREATE TABLE `}<span className="text-[#f08d49]">reservations</span>{` (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 2,
  notes TEXT
);`}</pre>
                  <pre className="text-[#a89d8c]">{`ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Inserção pública" ON reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Leitura pública" ON reservations FOR SELECT USING (true);`}</pre>

                  <pre className="text-[#a4cc66] mt-4">{`-- 3. Tabela de Pedidos (Orders)`}</pre>
                  <pre className="text-white">{`CREATE TABLE `}<span className="text-[#f08d49]">orders</span>{` (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  items JSONB NOT NULL,
  total NUMERIC NOT NULL,
  status TEXT DEFAULT 'pendente',
  order_type TEXT DEFAULT 'delivery',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);`}</pre>
                  <pre className="text-[#a89d8c]">{`ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Inserção pública" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Leitura pública" ON orders FOR SELECT USING (true);
CREATE POLICY "Atualização pública" ON orders FOR UPDATE USING (true);
CREATE POLICY "Deleção pública" ON orders FOR DELETE USING (true);`}</pre>
                </div>

                <div className="text-[11px] text-brand-muted flex items-start gap-2 bg-brand-brown-dark/25 p-3 rounded-lg border border-brand-brown-dark/20 text-[#a39785]">
                  <span className="text-accent-yellow-light font-bold">💡 Dica:</span>
                  <p className="leading-relaxed">
                    Depois de rodar as instruções SQL e criar as tabelas, utilize o botão <strong className="text-white">"Sincronizar Pratos Fixos para o Supabase"</strong> à esquerda para preencher imediatamente seu banco de dados com todo o cardápio!
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* Real-time Orders dashboard panel for internal admin check */}
          <div className="mt-12 pt-12 border-t border-brand-outline/30 space-y-6 text-left">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-bold text-brand-brown flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-primary-brand" />
                  <span>Painel do Administrador - Cozinha & Entregas</span>
                </h3>
                <p className="text-xs text-brand-muted">
                  Pedidos coletados diretamente da tabela <code className="bg-cream-low px-1 rounded font-mono text-[10px]">orders</code> do seu Supabase.
                </p>
              </div>
              <button
                onClick={fetchOrdersFromSupabase}
                className="bg-white border border-brand-outline hover:bg-cream-low text-brand-brown py-1.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-brand-muted ${loadingOrders ? 'animate-spin' : ''}`} />
                <span>Atualizar Pedidos</span>
              </button>
            </div>

            {loadingOrders ? (
              <div className="bg-cream-card rounded-2xl border border-brand-outline/30 p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-brand border-t-transparent mb-3" />
                <p className="text-xs text-brand-muted">Carregando painel de pedidos...</p>
              </div>
            ) : liveOrdersCount === null ? (
              <div className="bg-cream-low/55 rounded-2xl border border-brand-outline/25 p-8 text-center space-y-3">
                <span className="text-2xl block">⚙️</span>
                <h4 className="font-serif text-base font-bold text-brand-brown">Tabela de Pedidos Indisponível</h4>
                <p className="text-xs text-brand-muted max-w-md mx-auto leading-relaxed">
                  A tabela <code className="bg-cream-card px-1 py-0.5 rounded font-mono text-[11px]">orders</code> não foi detectada ou necessita de criação. 
                  Utilize o script SQL acima no console do seu Supabase para criar a estrutura e começar a escutar novos pedidos instantaneamente!
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-brand-outline/25 p-12 text-center space-y-3 max-w-lg mx-auto">
                <span className="text-3xl">📭</span>
                <p className="font-serif text-sm font-bold text-brand-brown">Nenhum pedido efetuado ainda!</p>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Assim que novos clientes finalizarem suas compras, os dados serão injetados de forma segura e instantânea no banco de dados e mostrados aqui.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orders.map((order: any) => {
                  // Try parsing items if stored as string, otherwise use array
                  let parsedItems: any[] = [];
                  try {
                    parsedItems = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
                  } catch (e) {
                    parsedItems = Array.isArray(order.items) ? order.items : [];
                  }

                  const isPendente = order.status === 'pendente';
                  const isPreparando = order.status === 'preparando';
                  const isEntregue = order.status === 'entregue';
                  const isCancelado = order.status === 'cancelado';

                  return (
                    <div
                      key={order.id}
                      className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between space-y-4 transition-all hover:shadow-md ${
                        isCancelado ? 'border-brand-outline/15 opacity-70' : 'border-brand-outline/40'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Top row */}
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-mono text-[10px] font-bold text-primary-brand bg-primary-brand/5 px-2 py-1 rounded">
                            #{order.id.slice(0, 8)}
                          </span>
                          
                          {/* Badges */}
                          <div className="flex gap-1 shrink-0">
                            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                              order.order_type === 'pickup' 
                                ? 'bg-amber-100 text-amber-800' 
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {order.order_type === 'pickup' ? 'Retirada' : 'Entrega'}
                            </span>

                            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                              isPendente ? 'bg-amber-100 text-amber-700' :
                              isPreparando ? 'bg-indigo-100 text-indigo-700' :
                              isEntregue ? 'bg-emerald-100 text-emerald-700' :
                              'bg-rose-100 text-rose-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {/* Client details */}
                        <div className="space-y-1 col-span-1">
                          <h4 className="font-sans font-bold text-sm text-brand-brown line-clamp-1">{order.customer_name}</h4>
                          <p className="text-xs text-brand-muted font-mono">{order.customer_phone}</p>
                          <p className="text-[10px] text-brand-muted/80">{new Date(order.created_at).toLocaleString('pt-BR')}</p>
                        </div>

                        {/* Items summary */}
                        <div className="bg-cream-low/40 rounded-xl p-3 border border-brand-outline/10 space-y-1.5">
                          {parsedItems.map((itemObj: any, index: number) => (
                              <div key={index} className="flex justify-between text-xs text-brand-brown">
                                <span className="line-clamp-1">
                                  <span className="font-bold text-primary-brand">{itemObj.quantity}x</span> {itemObj.item?.name || itemObj.name}
                                </span>
                                <span className="font-mono text-[11px] text-brand-muted shrink-0">
                                  R$ {((itemObj.item?.price || itemObj.price || 0) * itemObj.quantity).toFixed(2).replace('.', ',')}
                                </span>
                              </div>
                            ))}
                        </div>

                        {/* Notes */}
                        {order.notes && (
                          <div className="text-[11px] leading-relaxed text-brand-muted italic bg-[#f9f5f0] px-2.5 py-1.5 rounded-lg border border-dashed border-brand-outline/25">
                            💬 Obs: {order.notes}
                          </div>
                        )}
                      </div>

                      {/* Status update actions */}
                      <div className="pt-3 border-t border-brand-outline/15 space-y-2">
                        <div className="flex justify-between items-center text-xs text-brand-brown pb-2">
                          <span>Valor Total:</span>
                          <span className="font-serif text-sm font-extrabold text-primary-brand">
                            R$ {Number(order.total).toFixed(2).replace('.', ',')}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-1">
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, 'preparando')}
                            disabled={isPreparando || isEntregue}
                            className={`text-[9px] font-bold py-1.5 px-1 rounded transition-colors cursor-pointer ${
                              isPreparando 
                                ? 'bg-indigo-600 text-white' 
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed'
                            }`}
                            title="Marcar como em Preparo"
                          >
                            Preparo
                          </button>
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, 'entregue')}
                            disabled={isEntregue}
                            className={`text-[9px] font-bold py-1.5 px-1 rounded transition-colors cursor-pointer ${
                              isEntregue 
                                ? 'bg-emerald-600 text-white' 
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed'
                            }`}
                            title="Marcar como Entregue"
                          >
                            Finalizar
                          </button>
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, 'cancelado')}
                            disabled={isCancelado || isEntregue}
                            className={`text-[9px] font-bold py-1.5 px-1 rounded transition-colors cursor-pointer ${
                              isCancelado 
                                ? 'bg-rose-600 text-white' 
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed'
                            }`}
                            title="Cancelar Pedido"
                          >
                            Cancelar
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="w-full text-center text-red-500 hover:text-red-700 font-sans text-[10px] font-semibold pt-1 block cursor-pointer transition-colors"
                        >
                          Excluir Registro
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </section>

      {/* FOOTER element */}
      <footer className="bg-brand-brown text-cream-bg py-16 border-t border-brand-outline/10 text-center font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left items-start mb-12">
          
          <div className="space-y-4">
            <h4 className="font-serif text-xl font-bold tracking-tight text-white">
              Restaurante da Fátima
            </h4>
            <p className="text-xs text-brand-outline max-w-sm leading-relaxed mx-auto md:mx-0">
              O autêntico sabor da culinária caseira brasileira servida com amor, afeto e tempero fresco direto da horta comunitária.
            </p>
            <div className="flex justify-center md:justify-start gap-4 text-xs font-semibold text-accent-yellow-light pt-1">
              <span>★ Comida d'Vó</span>
              <span>•</span>
              <span>★ Entrega Rápida</span>
              <span>•</span>
              <span>★ Reservas Clássicas</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif text-base font-bold text-white">Acesso Rápido</h4>
            <div className="flex flex-col gap-2.5 text-xs text-brand-outline">
              <button onClick={() => handleScrollToSection('#populares')} className="hover:text-accent-yellow transition-colors block text-left mx-auto md:mx-0 cursor-pointer">
                Pratos Populares
              </button>
              <button onClick={() => handleScrollToSection('#cardapio')} className="hover:text-accent-yellow transition-colors block text-left mx-auto md:mx-0 cursor-pointer">
                Cardápio Interativo
              </button>
              <button onClick={() => handleScrollToSection('#sobre')} className="hover:text-accent-yellow transition-colors block text-left mx-auto md:mx-0 cursor-pointer">
                Nossa História
              </button>
              <button onClick={() => handleScrollToSection('#faq')} className="hover:text-accent-yellow transition-colors block text-left mx-auto md:mx-0 cursor-pointer">
                Perguntas Frequentes
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif text-base font-bold text-white">Contato & Reservas</h4>
            <p className="text-xs text-brand-outline">
              Rua das Flores do Campo, 412, Vila da Harmonia, São Paulo - SP
            </p>
            <p className="text-xs text-brand-outline pt-1">
              Atendimento Fixo: (11) 3214-5678
            </p>
            <p className="text-xs text-accent-yellow-light font-bold">
              WhatsApp Comercial: (11) 99999-0000
            </p>
          </div>

        </div>

        {/* Closing copyright rules */}
        <div className="border-t border-brand-outline/10 text-[11px] text-brand-outline/65 pt-6 text-center max-w-7xl mx-auto px-4">
          <p>© 2026 Restaurante da Fátima - Todos os direitos reservados. Comida com Afeto.</p>
          <div className="mt-2.5 flex justify-center gap-4 text-brand-outline/45">
            <a href="#termos" className="hover:underline">Termos de Uso</a>
            <span>•</span>
            <a href="#privacidade" className="hover:underline">Políticas de Privacidade</a>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href={`https://wa.me/${LOCATION_DATA.whatsappNumber}?text=Ol%C3%A1%2C+estou+no+site+e+gostaria+de+encomendar+uma+refei%C3%A7%C3%A3o%21`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 bg-[#25D366] text-white p-4.5 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 z-30 focus:outline-none flex items-center justify-center border-4 border-cream-bg hover:bg-[#128C7E] duration-200 group animate-bounce cursor-pointer"
        aria-label="Falar conosco no WhatsApp"
        title="Fale Conosco!"
      >
        <MessageSquare className="w-6 h-6 fill-current animate-pulse group-hover:rotate-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out text-xs font-bold pl-0 group-hover:pl-2 whitespace-nowrap hidden sm:inline">
          Pedir no WhatsApp!
        </span>
      </a>

      {/* Shopping Cart Drawer sidebar slider */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      {/* Interactive Reservation Modal window popup */}
      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
      />

    </div>
  );
}
