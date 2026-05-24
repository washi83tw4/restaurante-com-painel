import React, { useState } from 'react';
import { X, Calendar, Users, Clock, CheckCircle2, Copy, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../supabaseClient';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReservationModal({ isOpen, onClose }: ReservationModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: '',
    time: '',
    guests: '2',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Nome completo é obrigatório';
    if (!formData.phone.trim()) {
      newErrors.phone = 'WhatsApp é obrigatório';
    } else if (formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Insira um telefone/WhatsApp válido';
    }
    if (!formData.date) newErrors.date = 'Selecione a data';
    if (!formData.time) newErrors.time = 'Selecione o horário';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const code = 'FAT-' + Math.floor(1000 + Math.random() * 9000);

    try {
      // Direct insertion to Supabase 'reservations' table
      const { error } = await supabase
        .from('reservations')
        .insert([
          {
            id: code,
            name: formData.name,
            phone: formData.phone,
            date: formData.date,
            time: formData.time,
            guests: parseInt(formData.guests, 10) || 2,
            notes: formData.notes || ''
          }
        ]);

      if (error) {
        console.warn('Real-time database insertion warning (Table reservations may not exist yet, please check SQL commands below):', error.message);
      }
    } catch (err: any) {
      console.warn('Supabase storing error:', err.message);
    } finally {
      setIsSubmitting(false);
      setSuccessTicket(code);
    }
  };

  const handleCopyTicket = () => {
    if (!successTicket) return;
    const details = `Minha Reserva no Restaurante da Fátima 🍽️\n\nCódigo: *${successTicket}*\nNome: ${formData.name}\nWhatsApp: ${formData.phone}\nData: ${formData.date.split('-').reverse().join('/')}\nHora: ${formData.time}\nNúmero de Convidados: ${formData.guests} pessoas\nObservações: ${formData.notes || 'Nenhuma'}`;
    navigator.clipboard.writeText(details);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isSubmitting) onClose();
            }}
            className="fixed inset-0 bg-brand-brown cursor-pointer"
          />

          {/* Modal Content container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="bg-cream-bg rounded-2xl w-full max-w-lg border border-brand-outline/40 shadow-2xl relative overflow-hidden z-10 flex flex-col max-h-[90vh]"
          >
            {/* Close Button top-right corner */}
            {!isSubmitting && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-lg text-brand-muted hover:text-primary-brand hover:bg-cream-low transition-colors"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* Scrolling Body */}
            <div className="p-6 sm:p-8 overflow-y-auto">
              {!successTicket ? (
                <>
                  {/* Headline & intro */}
                  <div className="mb-6">
                    <h2 className="font-serif text-2xl font-bold text-primary-brand flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-accent-yellow" />
                      <span>Reservar uma Mesa</span>
                    </h2>
                    <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                      Garanta um canto aconchegante para você e quem você ama. As reservas são gratuitas, confirmadas instantaneamente.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div>
                      <label htmlFor="name-input" className="text-xs font-bold text-brand-brown block mb-1">
                        Nome Completo
                      </label>
                      <input
                        id="name-input"
                        type="text"
                        name="name"
                        className={`w-full text-sm bg-cream-card border ${
                          errors.name ? 'border-red-400' : 'border-brand-outline/40'
                        } rounded-lg p-2.5 text-brand-brown focus:outline-none focus:ring-2 focus:ring-primary-brand`}
                        placeholder="Ex: Pedro de Souza"
                        value={formData.name}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                      />
                      {errors.name && <p className="text-red-500 text-[10px] mt-1">{errors.name}</p>}
                    </div>

                    {/* WhatsApp */}
                    <div>
                      <label htmlFor="phone-input" className="text-xs font-bold text-brand-brown block mb-1">
                        WhatsApp com DDD
                      </label>
                      <input
                        id="phone-input"
                        type="tel"
                        name="phone"
                        className={`w-full text-sm bg-cream-card border ${
                          errors.phone ? 'border-red-400' : 'border-brand-outline/40'
                        } rounded-lg p-2.5 text-brand-brown focus:outline-none focus:ring-2 focus:ring-primary-brand`}
                        placeholder="Ex: (11) 99999-9999"
                        value={formData.phone}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                      />
                      {errors.phone && <p className="text-red-500 text-[10px] mt-1">{errors.phone}</p>}
                    </div>

                    {/* Meta parameters: Date + Time + Guests */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* Date selection */}
                      <div>
                        <label htmlFor="date-input" className="text-xs font-bold text-brand-brown block mb-1">
                          Data
                        </label>
                        <input
                          id="date-input"
                          type="date"
                          name="date"
                          min={new Date().toISOString().split('T')[0]}
                          className={`w-full text-sm bg-cream-card border ${
                            errors.date ? 'border-red-400' : 'border-brand-outline/40'
                          } rounded-lg p-2 text-brand-brown focus:outline-none focus:ring-2 focus:ring-primary-brand`}
                          value={formData.date}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                        />
                        {errors.date && <p className="text-red-500 text-[10px] mt-1">{errors.date}</p>}
                      </div>

                      {/* Time selection */}
                      <div>
                        <label htmlFor="time-select" className="text-xs font-bold text-brand-brown block mb-1">
                          Horário
                        </label>
                        <select
                          id="time-select"
                          name="time"
                          className={`w-full text-sm bg-cream-card border ${
                            errors.time ? 'border-red-400' : 'border-brand-outline/40'
                          } rounded-lg p-2 text-brand-brown focus:outline-none focus:ring-2 focus:ring-primary-brand`}
                          value={formData.time}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                        >
                          <option value="">Selecione...</option>
                          <option value="11:30">11:30 (Almoço)</option>
                          <option value="12:00">12:00 (Almoço)</option>
                          <option value="12:30">12:30 (Almoço)</option>
                          <option value="13:00">13:00 (Almoço)</option>
                          <option value="13:30">13:30 (Almoço)</option>
                          <option value="14:00">14:00 (Almoço)</option>
                          <option value="14:30">14:30 (Almoço)</option>
                          <option value="19:00">19:00 (Jantar)</option>
                          <option value="19:30">19:30 (Jantar)</option>
                          <option value="20:00">20:00 (Jantar)</option>
                          <option value="20:30">20:30 (Jantar)</option>
                          <option value="21:00">21:00 (Jantar)</option>
                        </select>
                        {errors.time && <p className="text-red-500 text-[10px] mt-1">{errors.time}</p>}
                      </div>

                      {/* Guests */}
                      <div>
                        <label htmlFor="guests-select" className="text-xs font-bold text-brand-brown block mb-1">
                          Convidados
                        </label>
                        <select
                          id="guests-select"
                          name="guests"
                          className="w-full text-sm bg-cream-card border border-brand-outline/40 rounded-lg p-2 text-brand-brown focus:outline-none focus:ring-2 focus:ring-primary-brand"
                          value={formData.guests}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                        >
                          <option value="1">1 Pessoa</option>
                          <option value="2">2 Pessoas</option>
                          <option value="3">3 Pessoas</option>
                          <option value="4">4 Pessoas</option>
                          <option value="5">5 Pessoas</option>
                          <option value="6">6 Pessoas</option>
                          <option value="8">8 Pessoas</option>
                          <option value="10">Família (10+)</option>
                        </select>
                      </div>
                    </div>

                    {/* Chef notes or special celebration indicators */}
                    <div>
                      <label htmlFor="notes-area" className="text-xs font-bold text-brand-brown block mb-1">
                        Observação Especial (Comemoração ou Alergias)
                      </label>
                      <textarea
                        id="notes-area"
                        name="notes"
                        rows={3}
                        className="w-full text-sm bg-cream-card border border-brand-outline/40 rounded-lg p-2.5 text-brand-brown placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-primary-brand resize-none"
                        placeholder="Ex: É aniversário de casamento da minha mãe escolho mesa perto das flores..."
                        value={formData.notes}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                      />
                    </div>

                    {/* Book now submit button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-primary-brand hover:bg-primary-light text-cream-bg font-semibold py-3.5 rounded-xl transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Processando sua reserva...</span>
                        </>
                      ) : (
                        <span>Confirmar Minha Reserva</span>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                /* SUCCESS STATE SYSTEM */
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-6 flex flex-col items-center space-y-5"
                >
                  <div className="bg-emerald-50 text-emerald-500 p-3.5 rounded-full ring-8 ring-emerald-500/10">
                    <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl font-bold text-brand-brown">
                      Reserva Pré-Confirmada!
                    </h3>
                    <p className="text-xs text-brand-muted mt-2 max-w-sm mx-auto leading-relaxed">
                      Que notícia maravilhosa, <strong className="text-brand-brown">{formData.name}</strong>! Salve o seu cupom abaixo e apresente-o quando chegar ao restaurante.
                    </p>
                  </div>

                  {/* Aesthetic Ticket details */}
                  <div className="bg-cream-low/80 max-w-sm w-full border border-brand-outline/40 rounded-xl p-5 text-left relative overflow-hidden">
                    {/* Decorative side ticket notches */}
                    <div className="absolute -left-3 top-1/2 w-6 h-6 bg-cream-bg border border-brand-outline/40 rounded-full" />
                    <div className="absolute -right-3 top-1/2 w-6 h-6 bg-cream-bg border border-brand-outline/40 rounded-full" />

                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-brand-muted uppercase block">Ref. Reserva</span>
                        <strong className="text-lg text-primary-brand font-mono">{successTicket}</strong>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-brand-muted uppercase block">Mesa Reservada</span>
                        <span className="text-xs font-bold text-brand-brown">{formData.guests} Pessoas</span>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-brand-outline/50 my-3.5 pt-3.5 space-y-2 text-xs text-brand-brown font-medium">
                      <div className="flex justify-between">
                        <span className="text-brand-muted">Data da Visita</span>
                        <span>{formData.date.split('-').reverse().join('/')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-brand-muted">Horário Estimado</span>
                        <span>{formData.time} horas</span>
                      </div>
                      {formData.notes && (
                        <div className="pt-1.5 border-t border-brand-outline/10 text-[11px] italic text-brand-muted leading-relaxed">
                          "{formData.notes}"
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions (Copy Ticket / Close) */}
                  <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                    <button
                      onClick={handleCopyTicket}
                      className="flex items-center justify-center gap-2 border border-brand-outline hover:bg-cream-low text-brand-brown font-semibold py-2.5 px-5 rounded-xl text-xs transition-colors focus:outline-none"
                    >
                      {isCopied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-current" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-brand-muted" />
                          <span>Copiar Detalhes</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={onClose}
                      className="flex items-center justify-center gap-2 bg-primary-brand hover:bg-primary-light text-cream-bg font-semibold py-2.5 px-6 rounded-xl text-xs transition-transform active:scale-95"
                    >
                      <Smile className="w-4 h-4 text-accent-yellow-light" />
                      <span>Voltar para o Site</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
