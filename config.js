/* Troque aqui os dados fictícios pelos reais. */
window.SITE = {
  nome: "Vilaris Imobiliária",

  whatsapp: {
    numero: "5547900000000", // FICTÍCIO. Só dígitos: 55 + DDD + número
    mensagem: "Olá, vim pelo site da Vilaris e quero falar com um corretor.",
  },

  contato: {
    email: "contato@vilaris.example", // FICTÍCIO. Recebe os pedidos de "Desenhe o imóvel"; com .example nada é enviado
  },

  // Google Meu Negócio: cole aqui os links do perfil. O botão "Avaliar" só aparece quando houver link.
  google: {
    perfil: "",  // link "Compartilhar" do perfil no Google
    avaliar: "", // link "Pedir avaliações" do perfil
    nota: "",       // nota real do perfil, ex.: "4,9". Vazio = o rodapé mostra "nota de exemplo"
    avaliacoes: "", // quantidade real de avaliações, ex.: "87"
  },

  simulador: { taxaAnual: 11, entradaMinima: 0.2 }, // taxa de exemplo, em % ao ano

  frames: {
    total: 160,
    porta: "assets/frames/porta.webp", // porta com a fechadura inteira (fonte/porta_inteira.py)
    desktop: "assets/frames/desktop/f_{n}.webp",
    mobile: "assets/frames/mobile/f_{n}.webp",
  },
};
