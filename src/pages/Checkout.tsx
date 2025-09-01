
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {CreditCard, MapPin, Phone, User, MessageSquare, ExternalLink, MessageCircle} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useTenant } from '../context/TenantContext'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface DadosCliente {
  nome: string
  telefone: string
  email: string
  endereco: {
    rua: string
    numero: string
    bairro: string
    cidade: string
    cep: string
    complemento: string
  }
}

const Checkout: React.FC = () => {
  const { items, total, clearCart } = useCart()
  const { estabelecimento } = useTenant()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [tipoEntrega, setTipoEntrega] = useState<'retirada' | 'entrega'>('entrega')
  const [formaPagamento, setFormaPagamento] = useState<'dinheiro' | 'pix' | 'cartao_debito' | 'cartao_credito' | 'whatsapp'>('pix')
  const [observacoes, setObservacoes] = useState('')
  
  const [dadosCliente, setDadosCliente] = useState<DadosCliente>({
    nome: '',
    telefone: '',
    email: '',
    endereco: {
      rua: '',
      numero: '',
      bairro: '',
      cidade: 'São Paulo',
      cep: '',
      complemento: ''
    }
  })

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('endereco.')) {
      const enderecoField = field.split('.')[1]
      setDadosCliente(prev => ({
        ...prev,
        endereco: {
          ...prev.endereco,
          [enderecoField]: value
        }
      }))
    } else {
      setDadosCliente(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const gerarNumeroPedido = () => {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 5)
    return `PED-${timestamp}${random}`.toUpperCase()
  }

  const gerarMensagemWhatsApp = (numeroPedido: string, dadosCliente: DadosCliente, total: number) => {
    const nomeEstabelecimento = estabelecimento?.configuracao.visual.nomeExibicao || estabelecimento?.nome || 'Estabelecimento'
    
    let mensagem = `🍔 *NOVO PEDIDO - ${numeroPedido}*\n\n`
    mensagem += `📋 *DADOS DO CLIENTE:*\n`
    mensagem += `👤 Nome: ${dadosCliente.nome}\n`
    mensagem += `📱 Telefone: ${dadosCliente.telefone}\n`
    if (dadosCliente.email) {
      mensagem += `📧 Email: ${dadosCliente.email}\n`
    }
    
    mensagem += `\n🚚 *ENTREGA:*\n`
    if (tipoEntrega === 'entrega') {
      mensagem += `📍 Endereço: ${dadosCliente.endereco.rua}, ${dadosCliente.endereco.numero}\n`
      mensagem += `🏘️ Bairro: ${dadosCliente.endereco.bairro} - ${dadosCliente.endereco.cidade}\n`
      if (dadosCliente.endereco.cep) {
        mensagem += `📮 CEP: ${dadosCliente.endereco.cep}\n`
      }
      if (dadosCliente.endereco.complemento) {
        mensagem += `🏠 Complemento: ${dadosCliente.endereco.complemento}\n`
      }
    } else {
      mensagem += `🏪 Retirada no balcão\n`
    }
    
    mensagem += `\n🛍️ *ITENS DO PEDIDO:*\n`
    items.forEach((item, index) => {
      mensagem += `${index + 1}. ${item.nome}\n`
      mensagem += `   Qtd: ${item.quantidade}x | R$ ${item.preco.toFixed(2)}\n`
      mensagem += `   Subtotal: R$ ${(item.preco * item.quantidade).toFixed(2)}\n\n`
    })
    
    const taxaEntrega = tipoEntrega === 'entrega' && total < 30 ? 5 : 0
    const totalFinal = total + taxaEntrega
    
    mensagem += `💰 *RESUMO FINANCEIRO:*\n`
    mensagem += `💵 Subtotal: R$ ${total.toFixed(2)}\n`
    mensagem += `🚚 Taxa entrega: ${taxaEntrega === 0 ? 'Grátis' : `R$ ${taxaEntrega.toFixed(2)}`}\n`
    mensagem += `💳 *TOTAL: R$ ${totalFinal.toFixed(2)}*\n`
    
    if (observacoes) {
      mensagem += `\n📝 *OBSERVAÇÕES:*\n${observacoes}\n`
    }
    
    mensagem += `\n⏰ Pedido realizado em: ${new Date().toLocaleString('pt-BR')}\n`
    mensagem += `🏪 ${nomeEstabelecimento}`
    
    return mensagem
  }

  const enviarPedidoWhatsApp = (numeroPedido: string, dadosCliente: DadosCliente, total: number) => {
    const whatsappConfig = estabelecimento?.configuracao?.whatsapp
    
    if (!whatsappConfig?.numero || !whatsappConfig.ativo) {
      toast.error('WhatsApp não configurado para este estabelecimento')
      return
    }
    
    const mensagem = gerarMensagemWhatsApp(numeroPedido, dadosCliente, total)
    const numeroWhatsApp = whatsappConfig.numero.replace(/\D/g, '')
    const mensagemCodificada = encodeURIComponent(mensagem)
    
    const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${mensagemCodificada}`
    
    // Abrir WhatsApp em nova aba
    window.open(linkWhatsApp, '_blank')
    
    return linkWhatsApp
  }

  const finalizarPedido = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (items.length === 0) {
      toast.error('Carrinho vazio')
      return
    }

    if (!dadosCliente.nome || !dadosCliente.telefone) {
      toast.error('Preencha os campos obrigatórios')
      return
    }

    if (tipoEntrega === 'entrega' && (!dadosCliente.endereco.rua || !dadosCliente.endereco.numero || !dadosCliente.endereco.bairro)) {
      toast.error('Preencha o endereço de entrega')
      return
    }

    if (formaPagamento === 'whatsapp') {
      const whatsappConfig = estabelecimento?.configuracao?.whatsapp
      if (!whatsappConfig?.numero || !whatsappConfig.ativo) {
        toast.error('Pagamento via WhatsApp não disponível')
        return
      }
    }

    setLoading(true)

    try {
      const numeroPedido = gerarNumeroPedido()
      const taxaEntrega = tipoEntrega === 'entrega' && total < 30 ? 5 : 0
      const totalFinal = total + taxaEntrega

      const pedido = {
        numeroPedido,
        estabelecimentoId: estabelecimento?._id,
        cliente: dadosCliente,
        itens: items.map(item => ({
          produtoId: item.id,
          nome: item.nome,
          preco: item.preco,
          quantidade: item.quantidade,
          observacoes: item.observacoes || ''
        })),
        total: totalFinal,
        status: formaPagamento === 'whatsapp' ? 'aguardando_confirmacao' : 'recebido',
        tipoEntrega,
        formaPagamento,
        observacoes,
        tempoEstimado: tipoEntrega === 'entrega' ? 45 : 25,
        criadoEm: new Date().toISOString(),
        atualizadoEm: new Date().toISOString()
      }

      await lumi.entities.pedidos.create(pedido)

      // SEMPRE enviar para WhatsApp do estabelecimento
      const whatsappConfig = estabelecimento?.configuracao?.whatsapp
      if (whatsappConfig?.numero && whatsappConfig.ativo) {
        enviarPedidoWhatsApp(numeroPedido, dadosCliente, totalFinal)
        toast.success('Pedido enviado para o WhatsApp do estabelecimento!')
      } else {
        toast.success('Pedido realizado com sucesso!')
      }

      clearCart()
      navigate(`/confirmacao/${numeroPedido}`)

    } catch (error) {
      console.error('Erro ao finalizar pedido:', error)
      toast.error('Erro ao finalizar pedido. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    navigate('/carrinho')
    return null
  }

  const taxaEntrega = tipoEntrega === 'entrega' && total < 30 ? 5 : 0
  const totalFinal = total + taxaEntrega

  // Verificar se WhatsApp está disponível
  const whatsappDisponivel = estabelecimento?.configuracao?.whatsapp?.ativo && estabelecimento?.configuracao?.whatsapp?.numero

  // Opções de pagamento disponíveis
  const opcoesFormaPagamento = [
    { value: 'pix', label: 'PIX', emoji: '💳', disponivel: true },
    { value: 'dinheiro', label: 'Dinheiro', emoji: '💰', disponivel: true },
    { value: 'cartao_debito', label: 'Cartão Débito', emoji: '💳', disponivel: true },
    { value: 'cartao_credito', label: 'Cartão Crédito', emoji: '💳', disponivel: true },
    { value: 'whatsapp', label: 'WhatsApp', emoji: '📱', disponivel: whatsappDisponivel }
  ].filter(opcao => opcao.disponivel)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Finalizar Pedido
          </h1>
          <p className="text-gray-600">
            Preencha seus dados para concluir o pedido
          </p>
        </div>

        <form onSubmit={finalizarPedido} className="grid lg:grid-cols-3 gap-8">
          {/* Formulário */}
          <div className="lg:col-span-2 space-y-8">
            {/* Dados Pessoais */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-6">
                <User className="text-orange-600" size={24} />
                <h2 className="text-xl font-semibold">Dados Pessoais</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={dadosCliente.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    className="input-field"
                    placeholder="Seu nome completo"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={dadosCliente.telefone}
                    onChange={(e) => handleInputChange('telefone', e.target.value)}
                    className="input-field"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={dadosCliente.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="input-field"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>
            </div>

            {/* Tipo de Entrega */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-6">
                <MapPin className="text-orange-600" size={24} />
                <h2 className="text-xl font-semibold">Tipo de Entrega</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <label className={`cursor-pointer border-2 rounded-lg p-4 transition-colors ${
                  tipoEntrega === 'entrega' ? 'border-orange-600 bg-orange-50' : 'border-gray-200'
                }`}>
                  <input
                    type="radio"
                    name="tipoEntrega"
                    value="entrega"
                    checked={tipoEntrega === 'entrega'}
                    onChange={(e) => setTipoEntrega(e.target.value as 'entrega')}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className="text-2xl mb-2">🚚</div>
                    <h3 className="font-semibold">Entrega</h3>
                    <p className="text-sm text-gray-600">Receba em casa</p>
                    <p className="text-sm font-medium text-orange-600 mt-1">
                      {total >= 30 ? 'Grátis' : 'R$ 5,00'}
                    </p>
                  </div>
                </label>
                
                <label className={`cursor-pointer border-2 rounded-lg p-4 transition-colors ${
                  tipoEntrega === 'retirada' ? 'border-orange-600 bg-orange-50' : 'border-gray-200'
                }`}>
                  <input
                    type="radio"
                    name="tipoEntrega"
                    value="retirada"
                    checked={tipoEntrega === 'retirada'}
                    onChange={(e) => setTipoEntrega(e.target.value as 'retirada')}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className="text-2xl mb-2">🏪</div>
                    <h3 className="font-semibold">Retirada</h3>
                    <p className="text-sm text-gray-600">Retire no balcão</p>
                    <p className="text-sm font-medium text-green-600 mt-1">Grátis</p>
                  </div>
                </label>
              </div>
              
              {tipoEntrega === 'entrega' && (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rua *
                    </label>
                    <input
                      type="text"
                      required
                      value={dadosCliente.endereco.rua}
                      onChange={(e) => handleInputChange('endereco.rua', e.target.value)}
                      className="input-field"
                      placeholder="Nome da rua"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número *
                    </label>
                    <input
                      type="text"
                      required
                      value={dadosCliente.endereco.numero}
                      onChange={(e) => handleInputChange('endereco.numero', e.target.value)}
                      className="input-field"
                      placeholder="123"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      required
                      value={dadosCliente.endereco.bairro}
                      onChange={(e) => handleInputChange('endereco.bairro', e.target.value)}
                      className="input-field"
                      placeholder="Nome do bairro"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CEP
                    </label>
                    <input
                      type="text"
                      value={dadosCliente.endereco.cep}
                      onChange={(e) => handleInputChange('endereco.cep', e.target.value)}
                      className="input-field"
                      placeholder="00000-000"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Complemento
                    </label>
                    <input
                      type="text"
                      value={dadosCliente.endereco.complemento}
                      onChange={(e) => handleInputChange('endereco.complemento', e.target.value)}
                      className="input-field"
                      placeholder="Apto, bloco, etc."
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Forma de Pagamento */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-6">
                <CreditCard className="text-orange-600" size={24} />
                <h2 className="text-xl font-semibold">Forma de Pagamento</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                {opcoesFormaPagamento.map((opcao) => (
                  <label
                    key={opcao.value}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-colors ${
                      formaPagamento === opcao.value ? 'border-orange-600 bg-orange-50' : 'border-gray-200'
                    } ${opcao.value === 'whatsapp' ? 'bg-green-50 border-green-200' : ''}`}
                  >
                    <input
                      type="radio"
                      name="formaPagamento"
                      value={opcao.value}
                      checked={formaPagamento === opcao.value}
                      onChange={(e) => setFormaPagamento(e.target.value as any)}
                      className="sr-only"
                    />
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{opcao.emoji}</span>
                      <div className="flex-1">
                        <span className="font-medium">{opcao.label}</span>
                        {opcao.value === 'whatsapp' && (
                          <p className="text-xs text-green-600 mt-1">
                            Finalize pelo WhatsApp
                          </p>
                        )}
                      </div>
                      {opcao.value === 'whatsapp' && (
                        <ExternalLink size={16} className="text-green-600" />
                      )}
                    </div>
                  </label>
                ))}
              </div>

              {formaPagamento === 'whatsapp' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <MessageCircle className="text-green-600 mt-1" size={20} />
                    <div>
                      <h4 className="font-medium text-green-800">Pagamento via WhatsApp</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Ao finalizar, você será direcionado para o WhatsApp do estabelecimento 
                        para confirmar o pedido e combinar o pagamento.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Observações */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-6">
                <MessageSquare className="text-orange-600" size={24} />
                <h2 className="text-xl font-semibold">Observações</h2>
              </div>
              
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="input-field"
                rows={4}
                placeholder="Alguma observação sobre seu pedido? (opcional)"
              />
            </div>

            {/* Aviso sobre WhatsApp */}
            {whatsappDisponivel && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <MessageCircle className="text-green-600 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-green-800 mb-2">
                      Pedido será enviado via WhatsApp
                    </h3>
                    <p className="text-sm text-green-700">
                      Independente da forma de pagamento escolhida, seu pedido será 
                      automaticamente enviado para o WhatsApp do estabelecimento para 
                      confirmação e acompanhamento.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Resumo do Pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h2 className="text-xl font-semibold mb-6">Resumo do Pedido</h2>
              
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <div>
                      <p className="font-medium">{item.nome}</p>
                      <p className="text-sm text-gray-600">
                        {item.quantidade}x R$ {item.preco.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-semibold">
                      R$ {(item.preco * item.quantidade).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Taxa de entrega:</span>
                  <span className={taxaEntrega === 0 ? 'text-green-600' : ''}>
                    {taxaEntrega === 0 ? 'Grátis' : `R$ ${taxaEntrega.toFixed(2)}`}
                  </span>
                </div>
                
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total:</span>
                  <span className="text-orange-600">R$ {totalFinal.toFixed(2)}</span>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary mt-6 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span>Finalizando...</span>
                ) : (
                  <>
                    <MessageCircle size={20} />
                    <span>Finalizar Pedido</span>
                  </>
                )}
              </button>
              
              {whatsappDisponivel && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Será enviado para o WhatsApp do estabelecimento
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Checkout
