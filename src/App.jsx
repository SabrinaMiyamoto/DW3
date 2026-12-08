import { useState, useEffect } from 'react'
import { validarCampo, normalizarPlaca } from './validacoes.js'

// Endpoint fictício: o backend não precisa existir para esta atividade.
const ENDPOINT = 'https://api.lavacaoweb.com.br/api/automoveis'

// Clientes do dump.sql (tabela `clientes`)
const CLIENTES = [
  { id: 1, nome: 'Sabrina Miyamoto' },
  { id: 2, nome: 'João Silva' },
]

const CAMPOS = ['marca', 'modelo', 'placa', 'cliente_id']

const VEICULO_VAZIO = { marca: '', modelo: '', placa: '', cliente_id: '' }

export default function App() {
  // ─── HOOK useState ──────────────────────────────────────────────
  // Dados digitados no formulário
  const [veiculo, setVeiculo] = useState(VEICULO_VAZIO)
  // Mensagem de erro de cada campo ('' = campo válido)
  const [erros, setErros] = useState({})
  // Campos que o usuário já mexeu (só mostramos erro depois disso)
  const [tocados, setTocados] = useState({})
  // Controla se o botão Salvar fica habilitado (atualizado pelo useEffect)
  const [formValido, setFormValido] = useState(false)
  // Última requisição POST montada e o histórico da sessão
  const [requisicao, setRequisicao] = useState(null)
  const [historico, setHistorico] = useState([])
  const [aba, setAba] = useState('http')
  const [copiado, setCopiado] = useState(false)

  // Placas já salvas nesta sessão (a placa é UNIQUE no banco)
  const placasCadastradas = historico.map((r) => r.body.placa)

  // ─── EVENTO onChange ────────────────────────────────────────────
  // Roda a cada tecla digitada: guarda o valor e valida o campo na hora.
  function handleChange(evento) {
    const { name, value } = evento.target
    const valor = name === 'placa' ? normalizarPlaca(value) : value

    setVeiculo((anterior) => ({ ...anterior, [name]: valor }))
    setErros((anterior) => ({ ...anterior, [name]: validarCampo(name, valor, placasCadastradas) }))
    setTocados((anterior) => ({ ...anterior, [name]: true }))
  }

  // ─── HOOK useEffect ─────────────────────────────────────────────
  // Sempre que os dados do veículo ou o histórico mudam, confere se TODOS
  // os campos estão válidos e habilita (ou desabilita) o botão Salvar.
  // Também revalida a placa, para acusar duplicidade logo após salvar.
  useEffect(() => {
    const todosValidos = CAMPOS.every(
      (campo) => validarCampo(campo, veiculo[campo], placasCadastradas) === ''
    )
    setFormValido(todosValidos)
    if (veiculo.placa) {
      setErros((anterior) => ({
        ...anterior,
        placa: validarCampo('placa', veiculo.placa, placasCadastradas),
      }))
    }
  }, [veiculo, historico])

  // Monta o corpo JSON que seria enviado ao backend
  function montarCorpo() {
    return {
      marca: veiculo.marca.trim(),
      modelo: veiculo.modelo.trim(),
      placa: veiculo.placa,
      cliente_id: Number(veiculo.cliente_id),
    }
  }

  // ─── Botão Salvar: constrói a requisição POST (não envia) ───────
  function handleSubmit(evento) {
    evento.preventDefault()
    if (!formValido) return

    const novaRequisicao = {
      method: 'POST',
      url: ENDPOINT,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: montarCorpo(),
      criadaEm: new Date().toLocaleTimeString('pt-BR'),
    }

    setRequisicao(novaRequisicao)
    setHistorico((anterior) => [novaRequisicao, ...anterior])
  }

  function limparFormulario() {
    setVeiculo(VEICULO_VAZIO)
    setErros({})
    setTocados({})
  }

  async function copiarJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(requisicao.body, null, 2))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {
      setCopiado(false)
    }
  }

  // Classe visual de cada campo: neutro, válido ou com erro
  function estadoCampo(nome) {
    if (!tocados[nome]) return ''
    return erros[nome] ? 'invalido' : 'valido'
  }

  const host = new URL(ENDPOINT).host
  const caminho = new URL(ENDPOINT).pathname

  return (
    <div className="pagina">
      <header className="topo">
        <img src="/logo.png" alt="Logo Lavação Web" className="logo" />
        <span className="topo-titulo">Sistema Norteador · Lavação Web</span>
      </header>

      <main className="conteudo">
        {/* ─── Formulário ─── */}
        <section className="cartao">
          <h1>Cadastro de Veículo</h1>
          <p className="subtitulo">Os campos são validados enquanto você digita.</p>

          <form onSubmit={handleSubmit} noValidate>
            <Campo
              rotulo="Marca"
              nome="marca"
              valor={veiculo.marca}
              onChange={handleChange}
              placeholder="Ex: Volkswagen"
              estado={estadoCampo('marca')}
              erro={tocados.marca && erros.marca}
              maxLength={50}
            />

            <Campo
              rotulo="Modelo"
              nome="modelo"
              valor={veiculo.modelo}
              onChange={handleChange}
              placeholder="Ex: Gol"
              estado={estadoCampo('modelo')}
              erro={tocados.modelo && erros.modelo}
              maxLength={50}
            />

            <Campo
              rotulo="Placa"
              nome="placa"
              valor={veiculo.placa}
              onChange={handleChange}
              placeholder="ABC1D23"
              estado={estadoCampo('placa')}
              erro={tocados.placa && erros.placa}
              dica={`${veiculo.placa.length}/7 · padrão antigo ou Mercosul`}
              classeExtra="placa"
            />

            <div className={`campo ${estadoCampo('cliente_id')}`}>
              <label htmlFor="cliente_id">Cliente</label>
              <select
                id="cliente_id"
                name="cliente_id"
                value={veiculo.cliente_id}
                onChange={handleChange}
              >
                <option value="">Selecione o cliente…</option>
                {CLIENTES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} · {c.nome}
                  </option>
                ))}
              </select>
              {tocados.cliente_id && erros.cliente_id && (
                <span className="mensagem-erro">{erros.cliente_id}</span>
              )}
            </div>

            <div className="acoes">
              <button type="submit" className="botao-salvar" disabled={!formValido}>
                {formValido ? 'Salvar veículo' : 'Preencha todos os campos'}
              </button>
              <button type="button" className="botao-limpar" onClick={limparFormulario}>
                Limpar
              </button>
            </div>
          </form>
        </section>

        {/* ─── Requisição POST montada ─── */}
        <section className="cartao painel-requisicao">
          <div className="painel-cabecalho">
            <h2>Requisição POST</h2>
            {requisicao && (
              <div className="abas">
                <button className={aba === 'http' ? 'ativa' : ''} onClick={() => setAba('http')}>
                  HTTP
                </button>
                <button className={aba === 'fetch' ? 'ativa' : ''} onClick={() => setAba('fetch')}>
                  fetch()
                </button>
              </div>
            )}
          </div>

          {!requisicao ? (
            <>
              <p className="subtitulo">
                Preencha o formulário e clique em <strong>Salvar veículo</strong> para montar a
                requisição. Prévia do JSON:
              </p>
              <pre className="codigo previa">{JSON.stringify(montarCorpo(), null, 2)}</pre>
            </>
          ) : (
            <>
              <div className="linha-metodo">
                <span className="metodo">POST</span>
                <code>{requisicao.url}</code>
              </div>

              {aba === 'http' ? (
                <pre className="codigo">
{`POST ${caminho} HTTP/1.1
Host: ${host}
Content-Type: application/json
Accept: application/json

${JSON.stringify(requisicao.body, null, 2)}`}
                </pre>
              ) : (
                <pre className="codigo">
{`fetch('${requisicao.url}', {
  method: 'POST',
  headers: ${JSON.stringify(requisicao.headers, null, 2).replace(/\n/g, '\n  ')},
  body: JSON.stringify(${JSON.stringify(requisicao.body, null, 2).replace(/\n/g, '\n  ')})
})`}
                </pre>
              )}

              <div className="rodape-requisicao">
                <span>Montada às {requisicao.criadaEm} · não enviada (sem backend)</span>
                <button className="botao-copiar" onClick={copiarJson}>
                  {copiado ? 'Copiado!' : 'Copiar JSON'}
                </button>
              </div>
            </>
          )}

          {historico.length > 0 && (
            <div className="historico">
              <h3>Requisições montadas nesta sessão ({historico.length})</h3>
              <ul>
                {historico.map((r, i) => (
                  <li key={i}>
                    <span className="metodo pequeno">POST</span>
                    <strong>{r.body.placa}</strong> {r.body.marca} {r.body.modelo}
                    <span className="hora">{r.criadaEm}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

// Componente de campo de texto reutilizável
function Campo({ rotulo, nome, valor, onChange, placeholder, estado, erro, dica, maxLength, classeExtra = '' }) {
  return (
    <div className={`campo ${estado}`}>
      <label htmlFor={nome}>{rotulo}</label>
      <input
        id={nome}
        name={nome}
        type="text"
        value={valor}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        className={classeExtra}
        autoComplete="off"
      />
      {erro ? (
        <span className="mensagem-erro">{erro}</span>
      ) : (
        dica && <span className="dica">{dica}</span>
      )}
    </div>
  )
}
