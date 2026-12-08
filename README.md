# Cadastro de Veículo (React) — Sistema Norteador / Lavação Web

Formulário em React para cadastrar veículos no sistema norteador. Os campos seguem a tabela
`automoveis` do `dump.sql` do projeto: `marca`, `modelo`, `placa` e `cliente_id`.

## O que a aplicação faz

- **Valida cada campo enquanto você digita**, com `useState` e o evento `onChange`
  - Marca: obrigatória, de 2 a 50 caracteres
  - Modelo: obrigatório, até 50 caracteres
  - Placa: formato antigo (`ABC1234`) ou Mercosul (`ABC1D23`), em maiúsculas e sem hífen, feito automaticamente
  - Cliente: obrigatório (clientes 1 e 2 do `dump.sql`)
- **Habilita o botão Salvar** só quando todos os campos são válidos, com `useEffect`
- **Monta e mostra a requisição POST** (em HTTP e em `fetch()`) com o JSON dos dados.
  Nada é enviado: o endpoint `https://api.lavacaoweb.com.br/api/automoveis` é fictício.

## Onde estão os hooks (`src/App.jsx`)

| Hook / evento | Para quê |
|---|---|
| `useState` | guarda `veiculo`, `erros`, `tocados`, `formValido`, `requisicao` e `historico` |
| `onChange` → `handleChange` | atualiza o valor e chama `validarCampo()` a cada tecla |
| `useEffect(..., [veiculo])` | sempre que os dados mudam, confere todos os campos e chama `setFormValido` |
| `handleSubmit` | monta o objeto da requisição POST e mostra no painel |

As regras de validação ficam em `src/validacoes.js`.

## Como rodar

```bash
cd cadastro-veiculo-react
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

## Publicar na Vercel

1. Envie o código para o GitHub.
2. Em https://vercel.com, entre com a conta do GitHub e clique em **Add New → Project**.
3. Importe o repositório `sistemanorteadorifsc`.
4. Em **Root Directory**, escolha `cadastro-veiculo-react`. O preset **Vite** é detectado sozinho
   (build `npm run build`, saída `dist`).
5. Clique em **Deploy**. A cada novo `git push`, a Vercel publica uma nova versão.

> O repositório já tem um projeto na Vercel para o site HTML. Crie um **projeto novo** para o React
> (com outro nome, por exemplo `cadastro-veiculo-react`) para não substituir o site atual.
