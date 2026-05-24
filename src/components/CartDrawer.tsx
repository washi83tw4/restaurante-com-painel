import React, { useState } from 'react';
import { X, Plus, Minus, MessageSquare, Truck, Store, ShoppingBag, Check, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem } from '../types';
import { LOCATION_DATA } from '../data';
import { supabase } from '../supabaseClient';

interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart?: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [notes, setNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState('');

  const subtotal = cart.reduce((acc, current) => acc + current.item.price * current.quantity, 0);
  const deliveryFee = orderType === 'delivery' ? 7.00 : 0.00;
  const total = subtotal + deliveryFee;

  // Checkout saving ONLY to Supabase (does not open WhatsApp)
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    if (!customerName.trim()) {
      alert('Por favor, informe seu nome para o pedido.');
      return;
    }
    if (!customerPhone.trim()) {
      alert('Por favor, informe seu telefone / WhatsApp de contato.');
      return;
    }

    setIsSubmitting(true);
    const itemsJson = cart.map(cartItem => ({
      id: cartItem.item.id,
      name: cartItem.item.name,
      price: cartItem.item.price,
      quantity: cartItem.quantity
    }));

    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          items: itemsJson,
          total: total,
          status: 'pendente',
          order_type: 'delivery',
          notes: notes.trim() || null,
          created_at: new Date().toISOString()
        })
        .select('id')
        .single();

      if (error) {
        throw error;
      }

      const orderId = data?.id || 'Confirmado';
      setSuccessOrderId(orderId);
      setIsSuccess(true);
      
      // Clear cart
      if (onClearCart) {
        onClearCart();
      }
      
      // Clean inputs
      setNotes('');
      setCustomerName('');
      setCustomerPhone('');
    } catch (err: any) {
      console.error('Erro ao salvar pedido no Supabase:', err);
      alert(`Ocorreu um erro ao enviar seu pedido para o Supabase:\n${err.message || 'Verifique se a tabela "orders" foi criada no seu banco de dados ou se a internet está oscilando.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Gray Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-brown z-50 cursor-pointer"
          />

          {/* Cart Panel Side view */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-cream-bg z-50 shadow-2xl flex flex-col justify-between"
          >
            {isSuccess ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6">
                <div className="bg-emerald-50 text-emerald-600 p-5 rounded-full border border-emerald-100 flex items-center justify-center animate-bounce">
                  <Check className="w-12 h-12 stroke-[2.5]" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-xl font-bold text-brand-brown">Pedido enviado com sucesso!</h3>
                  <p className="text-xs text-brand-muted max-w-[280px] mx-auto leading-relaxed">
                    Seu pedido <span className="font-mono font-bold text-primary-brand">{successOrderId}</span> já foi recebido em nosso banco de dados.
                  </p>
                  <p className="text-[11px] text-brand-muted/80 max-w-[280px] mx-auto leading-relaxed italic">
                    Não é necessário enviar mensagem no WhatsApp, pois os detalhes já constam no painel da nossa cozinha!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    onClose();
                  }}
                  className="bg-primary-brand hover:bg-primary-light text-cream-bg text-xs font-bold px-6 py-3 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Continuar Navegando
                </button>
              </div>
            ) : (
              <>
                {/* Header section */}
                <div className="p-5 border-b border-brand-outline/25 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-primary-brand" />
                    <h2 className="font-serif text-lg font-bold text-brand-brown">
                      Minha Sacola ({cart.flatMap(i => i.quantity).reduce((a, b) => a + b, 0)})
                    </h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1 rounded-lg text-brand-muted hover:text-primary-brand hover:bg-cream-low transition-colors"
                    aria-label="Fechar sacola"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Shopping Cart List holds scrollable selection */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                      <div className="bg-cream-low p-4 rounded-full text-brand-outline-dark">
                        <ShoppingBag className="w-12 h-12" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-brand-brown">Sua sacola está vazia</h3>
                        <p className="text-xs text-brand-muted mt-1 max-w-[240px] mx-auto">
                          Dê uma olhada em nosso cardápio e adicione pratos caseiros deliciosos!
                        </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="bg-primary-brand hover:bg-primary-light text-cream-bg text-xs font-semibold px-5 py-2.5 rounded-xl transition-all"
                      >
                        Navegar no Cardápio
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Delivery / Pickup tab slider */}
                      <div className="grid grid-cols-2 gap-2 bg-cream-low p-1 rounded-xl border border-brand-outline/25">
                        <button
                          type="button"
                          onClick={() => setOrderType('delivery')}
                          className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
                            orderType === 'delivery'
                              ? 'bg-cream-card text-primary-brand shadow-xs border border-brand-outline/30'
                              : 'text-brand-muted hover:text-brand-brown'
                          }`}
                        >
                          <Truck className="w-4 h-4" />
                          <span>Entrega (R$ 7,00)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderType('pickup')}
                          className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
                            orderType === 'pickup'
                              ? 'bg-cream-card text-primary-brand shadow-xs border border-brand-outline/30'
                              : 'text-brand-muted hover:text-brand-brown'
                          }`}
                        >
                          <Store className="w-4 h-4" />
                          <span>Retirar Grátis</span>
                        </button>
                      </div>

                      {/* Individual items listed */}
                      <div className="space-y-3.5 pr-1">
                        {cart.map(({ item, quantity }) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex gap-3 bg-cream-card p-3 rounded-xl border border-brand-outline/20 shadow-xs group"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 object-cover rounded-lg border border-brand-outline/15 shrink-0"
                            />
                            <div className="flex-1 flex flex-col justify-between">
                              <div className="flex justify-between items-start gap-1">
                                <h4 className="font-sans font-bold text-sm text-brand-brown line-clamp-1 group-hover:text-primary-brand transition-colors">
                                  {item.name}
                                </h4>
                                <button
                                  onClick={() => onRemoveItem(item.id)}
                                  className="text-xs text-brand-muted hover:text-red-500 font-sans cursor-pointer"
                                  title="Remover item"
                                >
                                  Excluir
                                </button>
                              </div>
                              
                              <div className="flex justify-between items-center mt-2">
                                <div className="flex items-center border border-brand-outline/30 rounded-lg bg-cream-low">
                                  <button
                                    onClick={() => onUpdateQuantity(item.id, -1)}
                                    className="px-2 py-0.5 text-brand-muted hover:text-brand-brown focus:outline-none"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="px-2 text-xs font-bold text-brand-brown">
                                    {quantity}
                                  </span>
                                  <button
                                    onClick={() => onUpdateQuantity(item.id, 1)}
                                    className="px-2 py-0.5 text-brand-muted hover:text-brand-brown focus:outline-none"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <span className="font-serif text-sm font-bold text-primary-brand">
                                  R$ {(item.price * quantity).toFixed(2).replace('.', ',')}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Notes textbox */}
                      <div className="pt-1 text-left">
                        <label htmlFor="cart-notes" className="text-[11px] font-bold text-brand-brown block mb-1">
                          Observação do Chef (ex: sem cebola, ponto da carne...)
                        </label>
                        <textarea
                          id="cart-notes"
                          rows={2}
                          className="w-full text-xs bg-cream-card border border-brand-outline/40 rounded-lg p-2.5 text-brand-brown placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-primary-brand focus:border-transparent resize-none"
                          placeholder="Adicione observações para este pedido..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      {/* Customer Info Form */}
                      <div className="pt-3 border-t border-brand-outline/20 space-y-2.5 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-brand-brown uppercase tracking-wider font-serif">Identificação para Entrega</span>
                          <span className="bg-primary-brand/10 text-primary-brand text-[8px] font-bold px-1.5 py-0.5 rounded">Obrigatório</span>
                        </div>

                        <div>
                          <label htmlFor="customer-name" className="text-[10px] uppercase tracking-wider font-extrabold text-brand-muted block mb-1">
                            Seu Nome Completo
                          </label>
                          <input
                            id="customer-name"
                            type="text"
                            placeholder="Ex: Maria de Fátima Souza"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full text-xs bg-cream-card border border-brand-outline/40 rounded-lg p-2.5 text-brand-brown placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-primary-brand"
                          />
                        </div>

                        <div>
                          <label htmlFor="customer-phone" className="text-[10px] uppercase tracking-wider font-extrabold text-brand-muted block mb-1">
                            Telefone / WhatsApp de Contato
                          </label>
                          <input
                            id="customer-phone"
                            type="tel"
                            placeholder="Ex: (11) 99999-0000"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full text-xs bg-cream-card border border-brand-outline/40 rounded-lg p-2.5 text-brand-brown placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-primary-brand"
                          />
                        </div>
                      </div>

                      {/* Subtotal & Totals resumo inside scrollable container for maximum layout comfort */}
                      <div className="pt-4 border-t border-brand-outline/20 space-y-3.5 text-left">
                        <span className="text-xs font-bold text-brand-brown uppercase tracking-wider font-serif block">Resumo do Pedido</span>
                        <div className="bg-cream-low/60 rounded-xl p-3.5 border border-brand-outline/15 space-y-2 font-sans text-xs">
                          <div className="flex justify-between text-brand-muted">
                            <span>Subtotal</span>
                            <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                          </div>
                          {orderType === 'delivery' && (
                            <div className="flex justify-between text-brand-muted">
                              <span>Taxa de Entrega</span>
                              <span>R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
                            </div>
                          )}
                          <div className="flex justify-between font-serif text-sm font-bold text-brand-brown pt-2 border-t border-brand-outline/10">
                            <span>Total Estimado</span>
                            <span>R$ {total.toFixed(2).replace('.', ',')}</span>
                          </div>
                        </div>

                        <div className="bg-emerald-50/70 border border-emerald-100/60 p-3 rounded-lg flex items-start gap-2">
                          <span className="text-xs">🔒</span>
                          <p className="text-[10px] text-emerald-800 font-medium leading-relaxed">
                            Seu pedido será enviado de forma segura diretamente para o nosso sistema de preparação. Não usaremos o WhatsApp!
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Slim Sticky Checkout Footer Action Bar */}
                {cart.length > 0 && (
                  <div className="p-4 border-t border-brand-outline/25 bg-cream-bg shadow-[0_-4px_12px_rgba(0,0,0,0.03)] shrink-0">
                    <button
                      onClick={handleCheckout}
                      disabled={isSubmitting}
                      className={`w-full text-cream-bg py-3 px-5 rounded-xl text-sm font-semibold flex items-center justify-between shadow-md hover:shadow-lg transition-all active:scale-[0.99] cursor-pointer ${
                        isSubmitting ? 'bg-primary-brand/75 cursor-not-allowed' : 'bg-primary-brand hover:bg-primary-light'
                      }`}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2 mx-auto">
                          <RefreshCw className="w-4 h-4 text-white animate-spin" />
                          <span>Enviando Pedido...</span>
                        </div>
                      ) : (
                        <>
                          <span className="flex items-center gap-1.5">
                            <Check className="w-4.5 h-4.5 text-accent-yellow-light stroke-[2.5]" />
                            <span>Confirmar e Enviar Pedido</span>
                          </span>
                          <span className="font-serif font-extrabold text-sm border-l border-cream-bg/25 pl-3">
                            R$ {total.toFixed(2).replace('.', ',')}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
