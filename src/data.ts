import { MenuItem, OpeningHour, Testimonial, LocationData, FAQItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // Entradas (Starters)
  {
    id: 'e1',
    name: 'Pastéis Mistos da Fátima (6 un)',
    description: 'Pastéis super crocantes de carne com tempero da vó, queijo derretido e palmito cremoso.',
    category: 'entradas',
    price: 24.00,
    isPopular: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1628191140046-7c7a1f28b75e?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'e2',
    name: 'Dadinhos de Tapioca com Geléia de Pimenta',
    description: 'Tapioca crocante por fora e macia por dentro, servida com deliciosa geléia de pimenta caseira.',
    category: 'entradas',
    price: 22.00,
    isGlutenFree: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'e3',
    name: 'Bolinho de Mandioca com Carne Seca (6 un)',
    description: 'Massa leve de mandioca recheada com carne seca desfiada e catupiry legítimo.',
    category: 'entradas',
    price: 26.00,
    image: 'https://images.unsplash.com/photo-1581264385153-92b9fcd5339f?auto=format&fit=crop&w=700&q=80'
  },

  // Almoço (Main Dishes)
  {
    id: 'm1',
    name: 'Feijoada Completa da Fátima',
    description: 'Feijoada rica feita em panela de barro com carnes nobres. Acompanha arroz soltinho, farofa de alho, couve refogada na manteiga, torresmo pururuca e fatias de laranja fresca.',
    category: 'almoço',
    price: 55.00,
    isPopular: true,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMXZNfg-PiFSbWe7Y2HM3Beq6eE4gCKKfEPp7DALf5DvNrSvRE2gKphow_-fBQCvhDz3ZzqQt-MnzT7vgKR3Wcy4FoMc7znO1w-P5oBWyNKcvQXm69q3TBEUioJGeh5HkZoJ1Gh24kSo9W0NPpeLYfCS7tBvIt_Gx0MQLuaQR_vLjrCrZpUAkF4oBN5_h3cfo1gMyMPURbnYj1xs3--EBZ9VfAnwtNMuYHHiJkQ-wJghdNdQ2LDD50HmVePku5scqZVGWwqjOXcBwU',
    isFeatured: true,
    isDailySpecial: true,
    badgeText: '🔥 Favorito nº 1',
    extraText: 'Acompanhamento Completo'
  },
  {
    id: 'm2',
    name: 'Frango Caipira com Quiabo',
    description: 'Tradicional ensopado de frango caipira, regado com molho aromático e quiabo cozido no ponto certo. Servido com angu de milho verde cremoso e arroz.',
    category: 'almoço',
    price: 42.00,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC70gLvr9rRCyCSGlSe8romO8APeNzIqt9Sdl0Oky7mKTxPJgwtOUEwqje9AlTYkD4qEdbw9c1cMZ1GO_OlZTotNWzJWAGWdgZgAofLe9ffUCJBbJ-IdUY7NR5FoaY6G2zMUxF6Sh7ftSaiYXJoMXzEneERJ6e02t-Z8Z3N2ZdVaDdCx474bS8zLyFxW9hjJSH8RqQ3cZD1UUzItvaamlbPGG4_pZ7zYpc1M9P0d5YlTFJmZx8ohVwE29exiILJkKXcVypPDx_mnEY0',
    isFeatured: true,
    badgeText: 'Mais Pedido',
    extraText: 'Serve 2 Pessoas'
  },
  {
    id: 'm3',
    name: 'Bife à Parmegiana',
    description: 'Filé mignon empanado dourado, coberto com molho de tomate artesanal rústico da casa e queijo muçarela gratinado. Acompanha batata frita caseira e arroz.',
    category: 'almoço',
    price: 52.00,
    isPopular: true,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCy_O_evQ-FDYeToHvx_yAYGLDP14R65BRef_L45ug0sZRM3UQyFjh3qVn5X5XLBsW1dTNbymuDnQkJZBxi-pnNR_J_GO_5I230FqGRpup5eK4tJJkReTrbnlpYO5lODiOmicwIKOjzFBISQqHfCcBhiTv3bTorsc7XeJudzPUCie4lTTBs0gDlLixgtwsYh5sqRL7C8L8N9ylv2chc_hYQMWtHoVn5yt6y-eFyss2IxiD-uH3W1yWDFLsE9pN0g3o8rRsIMe1j9JLh',
    isFeatured: false,
    badgeText: 'Chef Recomenda',
    extraText: 'Receita da Casa'
  },
  {
    id: 'm4',
    name: 'Moqueca de Peixe Capixaba',
    description: 'Postas frescas de peixe cozidas em azeite de dendê e leite de coco, com pimentões coloridos, pirão cremoso e arroz branco aromático.',
    category: 'almoço',
    price: 62.00,
    isGlutenFree: true,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'm5',
    name: 'Lasanha Bolonhesa da Vovó',
    description: 'Massa artesanal super fina de lasanha, molho a bolonhesa encorpado e cozido lentamente por 4 horas, muito queijo muçarela e gratinado com parmesão.',
    category: 'almoço',
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'm6',
    name: 'Legumes Assados com Ervas Frescas',
    description: 'Florada de abóboras brasileiras, batata doce, mandioca cozida, berinjela e tomates confit assados no forno de pedra com alecrim, tomilho e azeite extravirgem.',
    category: 'almoço',
    price: 36.00,
    isGlutenFree: true,
    isVegan: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=700&q=80'
  },

  // Sobremesas (Desserts)
  {
    id: 'd1',
    name: 'Pudim de Leite Condensado com Fava de Baunilha',
    description: 'O clássico pudim de leite, liso e cremoso, sem furinhos, banhado com calda dourada brilhante.',
    category: 'sobremesas',
    price: 14.00,
    isPopular: true,
    isGlutenFree: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1528975612377-f2738fb6ac09?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'd2',
    name: 'Doce de Leite com Queijo Minas Padrão',
    description: 'Doce de leite pastoso tradicional de Minas Gerais, servido com fatias generosas de queijo minas.',
    category: 'sobremesas',
    price: 16.00,
    isGlutenFree: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1548507030-2f129e2ba93a?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'd3',
    name: 'Cocada de Colher Quente',
    description: 'Cocada fresca e macia feita com coco ralado na hora, servida quentinha com raspas de limão siciliano.',
    category: 'sobremesas',
    price: 15.00,
    isGlutenFree: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80'
  },

  // Bebidas (Drinks)
  {
    id: 'b1',
    name: 'Suco de Limão Natural com Capim-Santo',
    description: 'Suco super refrescante batido na hora com folhas frescas de capim-santo direto da horta.',
    category: 'bebidas',
    price: 10.00,
    isVegan: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'b2',
    name: 'Caipirinha de Limão com Cachaça de Alambique',
    description: 'Limão tahiti esmagado com açúcar orgânico e cachaça premium envelhecida em barril.',
    category: 'bebidas',
    price: 18.00,
    isGlutenFree: true,
    isVegan: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'b3',
    name: 'Guaraná Antarctica em Lata',
    description: 'Copo alto com gelo e rodelas de limão.',
    category: 'bebidas',
    price: 7.00,
    isGlutenFree: true,
    isVegan: true,
    isVegetarian: true,
    image: 'https://images.unsplash.com/photo-1527960656-2690279c0e44?auto=format&fit=crop&w=700&q=80'
  }
];

export const OPENING_HOURS: OpeningHour[] = [
  { day: 'Segunda-feira', hours: 'Fechado', notes: 'Dia de descanso da equipe', closed: true },
  { day: 'Terça a Quinta', hours: '11:30 às 15:00', notes: 'Somente Almoço' },
  { day: 'Sexta e Sábado', hours: '11:30 às 16:00 | 18:30 às 22:30', notes: 'Almoço e Jantar' },
  { day: 'Domingo', hours: '11:30 às 17:00', notes: 'Almoço em Família' }
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq1',
    question: 'Vocês fazem entrega (delivery)?',
    answer: 'Sim! Entregamos delícias fresquinhas de terça a domingo em toda a região central e bairros vizinhos. Você pode pedir pelo WhatsApp no número correspondente ou no nosso botão de pedidos flutuante.'
  },
  {
    id: 'faq2',
    question: 'Aceitam reservas para eventos e aniversários?',
    answer: 'Com certeza! Reservamos mesas ou o salão inteiro para casamentos, aniversários e confraternizações. Recomendamos entrar em contato via WhatsApp com pelo menos 5 dias de antecedência para ajustarmos o menu especial.'
  },
  {
    id: 'faq3',
    question: 'Há opções vegetarianas e veganas no cardápio de vocês?',
    answer: 'Sim, nós acreditamos em comida que abraça a todos! Possuímos opções deliciosas como nossos Pastéis de queijo, Tapioca assada, nosso cozido especial de Legumes Assados no forno a lenha, além de sobremesas exclusivas.'
  },
  {
    id: 'faq4',
    question: 'Há pratos livres de glúten?',
    answer: 'Temos vários pratos naturalmente sem glúten (como nossa Moqueca, Frango Caipira e Dadinhos de Tapioca). No entanto, nossa cozinha manuseia farinha de trigo, portanto existe o risco de contaminação cruzada.'
  },
  {
    id: 'faq5',
    question: 'Quais as formas de pagamento aceitas?',
    answer: 'Aceitamos todos os principais cartões de crédito e débito (Visa, Mastercard, Elo, Amex), Pix (com desconto especial) e vales-refeição (Alelo, Sodexo, VR, Ticket).'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Juliana Mendes',
    role: 'Cliente VIP desde 2021',
    comment: 'A Feijoada daqui me traz de volta aos almoços na casa de minha avó. O tempero da Dona Fátima é mágico, dá pra sentir o amor nas panelas!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 't2',
    name: 'Carlos Schmidt',
    role: 'Crítico de Gastronomia Regional',
    comment: 'Um tesouro escondido. O Frango Caipira com angu é impecável, com textura de polenta de milho de verdade. O atendimento é extremamente cordial e afetuoso.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 't3',
    name: 'Mariana & Pietro',
    role: 'Comemorações Dominicais',
    comment: 'Viramos clientes cativos aos domingos. O ambiente é acolhedor e parece que fomos convidados para a casa da família Fátima. O Pudim de leite é o melhor que já comi.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'
  }
];

export const LOCATION_DATA: LocationData = {
  address: 'Rua das Flores do Campo, 412',
  neighborhood: 'Vila da Harmonia',
  cityState: 'São Paulo - SP, CEP: 04210-010',
  phone: '(11) 3214-5678',
  whatsappNumber: '5511999990000', // Actual link compatible
  email: 'contato@restaurantedafatima.com.br',
  openingNotes: 'Vagas com manobrista cortesia nos fins de semana.'
};
