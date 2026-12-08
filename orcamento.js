export function montarPedido({nome, categoria, quantidade, ideia}) {
  const details = [
    'Nome: ' + nome.trim(),
    categoria?.trim() && 'Categoria: ' + categoria.trim(),
    quantidade?.trim() && 'Quantidade: ' + quantidade.trim(),
    'Minha ideia: ' + ideia.trim(),
  ].filter(Boolean);
  return ['Olá, Nuance Artlab! Gostaria de solicitar um orçamento.', '', ...details].join('\n');
}

export function linkWhatsApp(numero, mensagem) {
  if (!/^55[1-9]\d\d{8,9}$/.test(numero)) throw new Error('Número brasileiro inválido.');
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensagem);
}
