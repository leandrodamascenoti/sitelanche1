
import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {CheckCircle, Clock, MapPin, Phone, CreditCard} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { motion } from 'framer-motion'

interface Pedido {
  _id: string
  numeropedido: string
  cliente: {
    nome: string
    telefone: string
    email?: string
    endereco?: {
      rua: string
      numero: string
      bairro: string
      cidade: string
      cep: string
      complemento?: string
    }
  }
  itens: Array<{
    produtoId: string
    nome: string
    preco: number
    quantidade: number
    observacoes?: string
  }>
  total: number
  status: string
  tipoEntrega: 'retirada' | 'entrega'
  formaPagamento: string
  observacoes?: string
  tempoEstimado: number
  criadoEm: string
}

const ConfirmacaoPedido: React.FC = () => {
  const { numeroPedido } = useParams<{ numeroPedido: string }>()
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPedido = async () => {
      if (!numeroPedido) return

      try {
        const { list } = await lumi.entities.pedidos.list({
          filter: { numeropedido: numeroPedido }
        })
        
        if (list && list.length > 0) {
          setPedido(list[0])
        }
      } catch (error) {
        console.error('Erro ao carregar pedido:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPedido()
  }, [numeroPedido])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  if (!pedido) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Pedido não encontrado
          </h1>
          <Link to="/" className="btn-primary">
            Voltar ao Início
          </Link>
        </div>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'recebido': return 'text-blue-600 bg-blue-100'
      case 'preparando': return 'text-yellow-600 bg-yellow-100'
      case 'pronto': return 'text-green-600 bg-green-100'
      case 'saiu_entrega': return 'text-purple-600 bg-purple-100'
      case 'entregue': return 'text-green-600 bg-green-100'
      case 'cancelado': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'recebido': return 'Pedido Recebido'
      case 'preparando': return 'Em Preparo'
      case 'pronto': return 'Pronto'
      case 'saiu_entrega': return 'Saiu para Entrega'
      case 'entregue': return 'Entregue'
      case 'cancelado': return 'Cancelado'
      default: return status
    }
  }

  const formatFormaPagamento = (forma: string) => {
    switch (forma) {
      case 'pix': return 'PIX'
      case 'dinheiro': return 'Dinheiro'
      case 'cartao_debito': return 'Cartão de Débito'
      case 'cartao_credito': return 'Cartão de Crédito'
      default: return forma
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header de Confirmação */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600" size={40} />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Pedido Confirmado!
          </h1>
          
          <p className="text-xl text-gray-600 mb-2">
            Obrigado, <span className="font-semibold">{pedido.cliente.nome}</span>!
          </p>
          
          <p className="text-gray-600">
            Seu pedido <span className="font-semibold text-orange-600">{pedido.numeroPedido}</span> foi recebido com sucesso.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Detalhes do Pedido */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Status do Pedido</h2>
              
              <div className="flex items-center justify-between mb-4">
                <span className={`px-4 py-2 rounded-full font-semibold ${getStatusColor(pedido.status)}`}>
                  {getStatusText(pedido.status)}
                </span>
                
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock size={16} />
                  <span>Tempo estimado: {pedido.tempoEstimado} min</span>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Acompanhe seu pedido:</strong> Você pode ligar para nosso restaurante 
                  para acompanhar o andamento do seu pedido.
                </p>
              </div>
            </motion.div>

            {/* Itens do Pedido */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Itens do Pedido</h2>
              
              <div className="space-y-4">
                {pedido.itens.map((item, index) => (
                  <div key={index} className="flex justify-between items-start border-b border-gray-200 pb-4">
                    <div className="flex-1">
                      <h3 className="font-medium">{item.nome}</h3>
                      <p className="text-sm text-gray-600">
                        Quantidade: {item.quantidade} | R$ {item.preco.toFixed(2)} cada
                      </p>
                      {item.observacoes && (
                        <p className="text-sm text-gray-500 mt-1">
                          Obs: {item.observacoes}
                        </p>
                      )}
                    </div>
                    <span className="font-semibold text-orange-600">
                      R$ {(item.preco * item.quantidade).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-orange-600">R$ {pedido.total.toFixed(2)}</span>
                </div>
              </div>
            </motion.div>

            {/* Observações */}
            {pedido.observacoes && (
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h2 className="text-xl font-semibold mb-4">Observações</h2>
                <p className="text-gray-600">{pedido.observacoes}</p>
              </motion.div>
            )}
          </div>

          {/* Informações de Entrega e Contato */}
          <div className="lg:col-span-1 space-y-6">
            {/* Entrega */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center space-x-2 mb-4">
                <MapPin className="text-orange-600" size={20} />
                <h2 className="text-lg font-semibold">
                  {pedido.tipoEntrega === 'entrega' ? 'Entrega' : 'Retirada'}
                </h2>
              </div>
              
              {pedido.tipoEntrega === 'entrega' && pedido.cliente.endereco ? (
                <div className="text-sm text-gray-600">
                  <p>{pedido.cliente.endereco.rua}, {pedido.cliente.endereco.numero}</p>
                  <p>{pedido.cliente.endereco.bairro} - {pedido.cliente.endereco.cidade}</p>
                  {pedido.cliente.endereco.cep && <p>CEP: {pedido.cliente.endereco.cep}</p>}
                  {pedido.cliente.endereco.complemento && (
                    <p>Complemento: {pedido.cliente.endereco.complemento}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  Retire seu pedido no balcão do restaurante
                </p>
              )}
            </motion.div>

            {/* Contato */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center space-x-2 mb-4">
                <Phone className="text-orange-600" size={20} />
                <h2 className="text-lg font-semibold">Contato</h2>
              </div>
              
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Nome:</strong> {pedido.cliente.nome}</p>
                <p><strong>Telefone:</strong> {pedido.cliente.telefone}</p>
                {pedido.cliente.email && (
                  <p><strong>E-mail:</strong> {pedido.cliente.email}</p>
                )}
              </div>
            </motion.div>

            {/* Pagamento */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center space-x-2 mb-4">
                <CreditCard className="text-orange-600" size={20} />
                <h2 className="text-lg font-semibold">Pagamento</h2>
              </div>
              
              <p className="text-sm text-gray-600">
                <strong>Forma:</strong> {formatFormaPagamento(pedido.formaPagamento)}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                <strong>Total:</strong> <span className="text-orange-600 font-semibold">R$ {pedido.total.toFixed(2)}</span>
              </p>
            </motion.div>

            {/* Ações */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-3"
            >
              <Link
                to="/cardapio"
                className="w-full btn-primary text-center block"
              >
                Fazer Novo Pedido
              </Link>
              
              <Link
                to="/"
                className="w-full btn-secondary text-center block"
              >
                Voltar ao Início
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmacaoPedido
