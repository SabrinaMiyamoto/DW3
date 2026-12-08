// Regras de validação de cada campo do veículo.
// Os campos seguem a tabela `automoveis` do dump.sql:
// marca VARCHAR(50), modelo VARCHAR(50), placa VARCHAR(10) UNIQUE, cliente_id INT.

// Placa antiga (ABC1234) ou Mercosul (ABC1D23):
// 3 letras, 1 número, 1 letra ou número, 2 números.
const REGEX_PLACA = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/

// Letras (com acento), números, espaço, hífen e ponto.
const REGEX_TEXTO = /^[A-Za-zÀ-ÿ0-9 .-]+$/

// `placasCadastradas`: placas já salvas nesta sessão (a coluna placa é UNIQUE).
export function validarCampo(nome, valor, placasCadastradas = []) {
  const texto = String(valor ?? '').trim()

  switch (nome) {
    case 'marca':
      if (!texto) return 'Informe a marca do veículo.'
      if (texto.length < 2) return 'A marca precisa ter pelo menos 2 caracteres.'
      if (texto.length > 50) return 'A marca pode ter no máximo 50 caracteres.'
      if (!REGEX_TEXTO.test(texto)) return 'Use apenas letras, números, espaço, ponto ou hífen.'
      return ''

    case 'modelo':
      if (!texto) return 'Informe o modelo do veículo.'
      if (texto.length > 50) return 'O modelo pode ter no máximo 50 caracteres.'
      if (!REGEX_TEXTO.test(texto)) return 'Use apenas letras, números, espaço, ponto ou hífen.'
      return ''

    case 'placa':
      if (!texto) return 'Informe a placa do veículo.'
      if (texto.length < 7) return `Faltam ${7 - texto.length} caractere(s) na placa.`
      if (!REGEX_PLACA.test(texto)) return 'Placa inválida. Use ABC1234 ou ABC1D23 (Mercosul).'
      if (placasCadastradas.includes(texto)) return 'Esta placa já foi cadastrada nesta sessão.'
      return ''

    case 'cliente_id':
      if (!texto) return 'Selecione o cliente dono do veículo.'
      return ''

    default:
      return ''
  }
}

// Formata a placa enquanto o usuário digita: maiúsculas, sem hífen/espaço, até 7 caracteres.
export function normalizarPlaca(valor) {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
}
