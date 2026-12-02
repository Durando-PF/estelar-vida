/* Padaria shelf items (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   id: never reuse or rename (future saves and the journal use it).
   pt / plural: what customers say; gender: m | f (articles and um/uma, dois/duas agree with it).
   en / enPlural: tap-to-translate. price: reais (multiples of 0.05). icon: placeholder emoji (no text in art).
   cat: shelf group (the order of CATS is the shelf order). */
(window.VIDA = window.VIDA || { content: {} }).content.items = {
  CATS: [
    { id: 'cafe', pt: 'Cafés', en: 'Coffee' },
    { id: 'salgado', pt: 'Salgados e lanches', en: 'Savory snacks' },
    { id: 'doce', pt: 'Doces', en: 'Sweets' },
    { id: 'bebida', pt: 'Bebidas', en: 'Drinks' },
    { id: 'mercado', pt: 'Mercearia', en: 'Groceries' }
  ],
  ITEMS: [
    { id: 'cafezinho', cat: 'cafe', pt: 'cafezinho', plural: 'cafezinhos', gender: 'm', en: 'small black coffee', enPlural: 'small black coffees', price: 4.00, icon: '☕' },
    { id: 'pingado', cat: 'cafe', pt: 'pingado', plural: 'pingados', gender: 'm', en: 'coffee with a splash of milk', enPlural: 'coffees with a splash of milk', price: 5.50, icon: '🥛' },
    { id: 'cafe-com-leite', cat: 'cafe', pt: 'café com leite', plural: 'cafés com leite', gender: 'm', en: 'milky coffee', enPlural: 'milky coffees', price: 6.00, icon: '☕' },
    { id: 'capuccino', cat: 'cafe', pt: 'cappuccino', plural: 'cappuccinos', gender: 'm', en: 'cappuccino', enPlural: 'cappuccinos', price: 8.50, icon: '🍮' },
    { id: 'pao-frances', cat: 'salgado', pt: 'pão francês', plural: 'pães franceses', gender: 'm', en: 'bread roll', enPlural: 'bread rolls', price: 1.00, icon: '🥖' },
    { id: 'pao-na-chapa', cat: 'salgado', pt: 'pão na chapa', plural: 'pães na chapa', gender: 'm', en: 'griddled buttered roll', enPlural: 'griddled buttered rolls', price: 6.50, icon: '🍞' },
    { id: 'pao-de-queijo', cat: 'salgado', pt: 'pão de queijo', plural: 'pães de queijo', gender: 'm', en: 'cheese bread', enPlural: 'cheese breads', price: 4.50, icon: '🧀' },
    { id: 'misto-quente', cat: 'salgado', pt: 'misto quente', plural: 'mistos quentes', gender: 'm', en: 'toasted ham and cheese', enPlural: 'toasted ham and cheeses', price: 12.00, icon: '🥪' },
    { id: 'coxinha', cat: 'salgado', pt: 'coxinha', plural: 'coxinhas', gender: 'f', en: 'chicken croquette', enPlural: 'chicken croquettes', price: 8.00, icon: '🍗' },
    { id: 'esfiha', cat: 'salgado', pt: 'esfiha', plural: 'esfihas', gender: 'f', en: 'meat pastry', enPlural: 'meat pastries', price: 6.00, icon: '🥟' },
    { id: 'pastel', cat: 'salgado', pt: 'pastel', plural: 'pastéis', gender: 'm', en: 'fried pastry', enPlural: 'fried pastries', price: 9.00, icon: '🥠' },
    { id: 'sonho', cat: 'doce', pt: 'sonho', plural: 'sonhos', gender: 'm', en: 'cream doughnut', enPlural: 'cream doughnuts', price: 7.00, icon: '🍩' },
    { id: 'bolo-de-fuba', cat: 'doce', pt: 'fatia de bolo de fubá', plural: 'fatias de bolo de fubá', gender: 'f', en: 'slice of cornmeal cake', enPlural: 'slices of cornmeal cake', price: 6.50, icon: '🍰' },
    { id: 'brigadeiro', cat: 'doce', pt: 'brigadeiro', plural: 'brigadeiros', gender: 'm', en: 'chocolate truffle', enPlural: 'chocolate truffles', price: 3.50, icon: '🍫' },
    { id: 'pao-doce', cat: 'doce', pt: 'pão doce', plural: 'pães doces', gender: 'm', en: 'sweet bun', enPlural: 'sweet buns', price: 5.00, icon: '🥐' },
    { id: 'suco-de-laranja', cat: 'bebida', pt: 'suco de laranja', plural: 'sucos de laranja', gender: 'm', en: 'orange juice', enPlural: 'orange juices', price: 9.00, icon: '🍊' },
    { id: 'agua', cat: 'bebida', pt: 'água', plural: 'águas', gender: 'f', en: 'bottle of water', enPlural: 'bottles of water', price: 3.50, icon: '💧' },
    { id: 'refrigerante', cat: 'bebida', pt: 'refrigerante', plural: 'refrigerantes', gender: 'm', en: 'soda', enPlural: 'sodas', price: 6.00, icon: '🥤' },
    { id: 'leite', cat: 'mercado', pt: 'leite', plural: 'leites', gender: 'm', en: 'carton of milk', enPlural: 'cartons of milk', price: 6.50, icon: '🥛' },
    { id: 'manteiga', cat: 'mercado', pt: 'manteiga', plural: 'manteigas', gender: 'f', en: 'tub of butter', enPlural: 'tubs of butter', price: 12.00, icon: '🧈' },
    { id: 'requeijao', cat: 'mercado', pt: 'requeijão', plural: 'requeijões', gender: 'm', en: 'cream cheese spread', enPlural: 'cream cheese spreads', price: 10.50, icon: '🫙' },
    { id: 'pao-de-forma', cat: 'mercado', pt: 'pão de forma', plural: 'pães de forma', gender: 'm', en: 'sliced loaf', enPlural: 'sliced loaves', price: 9.50, icon: '🍞' },
    { id: 'bisnaguinha', cat: 'mercado', pt: 'pacote de bisnaguinha', plural: 'pacotes de bisnaguinha', gender: 'm', en: 'pack of mini rolls', enPlural: 'packs of mini rolls', price: 8.50, icon: '🥯' },
    { id: 'ovos', cat: 'mercado', pt: 'dúzia de ovos', plural: 'dúzias de ovos', gender: 'f', en: 'dozen eggs', enPlural: 'dozen eggs', price: 14.00, icon: '🥚' },
    { id: 'cafe-em-po', cat: 'mercado', pt: 'café em pó', plural: 'cafés em pó', gender: 'm', en: 'bag of ground coffee', enPlural: 'bags of ground coffee', price: 22.00, icon: '🫘' },
    { id: 'acucar', cat: 'mercado', pt: 'pacote de açúcar', plural: 'pacotes de açúcar', gender: 'm', en: 'bag of sugar', enPlural: 'bags of sugar', price: 5.50, icon: '🍚' }
  ]
};
