
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {Clock, CheckCircle, Truck, Package, X, Mail, Phone, MapPin} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { useTenant } from '../context/TenantContext'
import toast from 'react-hot-toast'

interface Pedido {
  _id: string
  estabelecimentoId: string
  numeroPedido: string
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
  tipoEntrega: string
  formaPagamento: string
  observacoes?: string
  tempoEstimado?: number
  criadoEm: string
  atualizadoEm: string
}

const GestaoPedidos: React.FC = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroStatus, setFiltroStatus] = useState<string>('todos')
  const { estabelecimento } = useTenant()

  const statusOptions = [
    { value: 'todos', label: 'Todos os Pedidos', cor: 'bg-gray-500' },
    { value: 'recebido', label: 'Recebidos', cor: 'bg-blue-500' },
    { value: 'confirmado', label: 'Confirmados', cor: 'bg-yellow-500' },
    { value: 'preparando', label: 'Em Preparo', cor: 'bg-orange-500' },
    { value: 'pronto', label: 'Prontos', cor: 'bg-green-500' },
    { value: 'saiu_entrega', label: 'Saiu p/ Entrega', cor: 'bg-purple-500' },
    { value: 'entregue', label: 'Entregues', cor: 'bg-green-600' },
    { value: 'cancelado', label: 'Cancelados', cor: 'bg-red-500' }
  ]

  useEffect(() => {
    fetchPedidos()
  }, [estabelecimento])

  const fetchPedidos = async () => {
    if (!estabelecimento) return

    try {
      setLoading(true)
      const { list } = await lumi.entities.pedidos.list({
        filter: { estabelecimentoId: estabelecimento._id },
        sort: { criadoEm: -1 }
      })
      setPedidos(list || [])
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error)
      toast.error('Erro ao carregar pedidos')
    } finally {
      setLoading(false)
    }
  }

  const atualizarStatusPedido = async (pedidoId: string, novoStatus: string) => {
    try {
      const pedidoAtualizado = await lumi.entities.pedidos.update(pedidoId, {
        status: novoStatus,
        atualizadoEm: new Date().toISOString()
      })

      setPedidos(prev => prev.map(p => p._id === pedidoId ? pedidoAtualizado : p))
      
      // Enviar notificação por email se configurado
      if (estabelecimento?.configuracao.operacional.notificacoes.notificarStatusPedido &&
          estabelecimento?.configuracao.operacional.notificacoes.emailAdmin) {
        
        const pedido = pedidos.find(p => p._id === pedidoId)
        if (pedido) {
          await enviarNotificacaoStatus(pedido, novoStatus)
        }
      }

      toast.success(`Status atualizado para: ${getStatusLabel(novoStatus)}`)
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
      toast.error('Erro ao atualizar status do pedido')
    }
  }

  const enviarNotificacaoStatus = async (pedido: Pedido, novoStatus: string) => {
    try {
      const emailAdmin = estabelecimento?.configuracao.operacional.notificacoes.emailAdmin
      if (!emailAdmin) return

      const statusLabel = getStatusLabel(novoStatus)
      const nomeEstabelecimento = estabelecimento?.configuracao.visual.nomeExibicao || estabelecimento?.nome

      await lumi.tools.email.send({
        to: emailAdmin,
        subject: `[${nomeEstabelecimento}] Status do Pedido ${pedido.numeroPedido} Atualizado`,
        fromName: nomeEstabelecimento || 'Sistema de Pedidos',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: ${estabelecimento?.configuracao.visual.corPrimaria || '#FF6B35'};">
              Status do Pedido Atualizado
            </h2>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Pedido #${pedido.numeroPedido}</h3>
              <p><strong>Novo Status:</strong> <span style="color: ${estabelecimento?.configuracao.visual.corPrimaria || '#FF6B35'};">${statusLabel}</span></p>
              <p><strong>Cliente:</strong> ${pedido.cliente.nome}</p>
              <p><strong>Telefone:</strong> ${pedido.cliente.telefone}</p>
              <p><strong>Total:</strong> R$ ${pedido.total.toFixed(2)}</p>
              <p><strong>Tipo:</strong> ${pedido.tipoEntrega === 'entrega' ? 'Entrega' : 'Retirada'}</p>
            </div>

            <div style="background: #fff; border: 1px solid #dee2e6; padding: 15px; border-radius: 8px;">
              <h4>Itens do Pedido:</h4>
              <ul>
                ${pedido.itens.map(item => 
                  `<li>${item.quantidade}x ${item.nome} - R$ ${(item.preco * item.quantidade).toFixed(2)}</li>`
                ).join('')}
              </ul>
            </div>

            <p style="margin-top: 20px; color: #6c757d; font-size: 14px;">
              Esta é uma notificação automática do sistema de pedidos.
            </p>
          </div>
        `
      })

      console.log('Notificação de status enviada por email')
    } catch (error) {
      console.error('Erro ao enviar notificação por email:', error)
      // Não mostrar erro para o usuário, apenas log
    }
  }

  const getStatusLabel = (status: string) => {
    const statusOption = statusOptions.find(opt => opt.value === status)
    return statusOption?.label || status
  }

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(opt => opt.value === status)
    return statusOption?.cor || 'bg-gray-500'
  }

  const pedidosFiltrados = filtroStatus === 'todos' 
    ? pedidos 
    : pedidos.filter(p => p.status === filtroStatus)

  const getProximoStatus = (statusAtual: string) => {
    const sequencia = ['recebido', 'confirmado', 'preparando', 'pronto', 'saiu_entrega', 'entregue']
    const indiceAtual = sequencia.indexOf(statusAtual)
    return indiceAtual < sequencia.length - 1 ? sequencia[indiceAtual + 1] : null
  }

  if (!estabelecimento) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Gestão de Pedidos
          </h1>
          <p className="text-gray-600">
            Gerencie os pedidos do {estabelecimento.configuracao.visual.nomeExibicao}
          </p>
        </motion.div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Filtrar por Status</h2>
          <div className="flex flex-wrap gap-2">
            {statusOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setFiltroStatus(option.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filtroStatus === option.value
                    ? `${option.cor} text-white`
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {option.label}
                {option.value !== 'todos' && (
                  <span className="ml-2 bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                    {pedidos.filter(p => p.status === option.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Pedidos */}
        {loading ? (
          <div className="grid gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-300 rounded mb-4"></div>
                <div className="h-8 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Package size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum pedido encontrado
            </h3>
            <p className="text-gray-500">
              {filtroStatus === 'todos' 
                ? 'Ainda não há pedidos registrados'
                : `Não há pedidos com status: ${getStatusLabel(filtroStatus)}`
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {pedidosFiltrados.map((pedido, index) => (
              <motion.div
                key={pedido._id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden"
              >
                <div className="p-6">
                  {/* Header do Pedido */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Pedido #{pedido.numeroPedido}
                      </h3>
                      <p className="text-gray-600">
                        {new Date(pedido.criadoEm).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-white text-sm font-medium ${getStatusColor(pedido.status)}`}>
                        {getStatusLabel(pedido.status)}
                      </span>
                      <p className="text-xl font-bold text-primary mt-1">
                        R$ {pedido.total.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Informações do Cliente */}
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <Phone size={16} className="mr-2" />
                        Cliente
                      </h4>
                      <p className="text-gray-700">{pedido.cliente.nome}</p>
                      <p className="text-gray-600">{pedido.cliente.telefone}</p>
                      {pedido.cliente.email && (
                        <p className="text-gray-600">{pedido.cliente.email}</p>
                      )}
                    </div>

                    {pedido.tipoEntrega === 'entrega' && pedido.cliente.endereco && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <MapPin size={16} className="mr-2" />
                          Endereço de Entrega
                        </h4>
                        <p className="text-gray-700">
                          {pedido.cliente.endereco.rua}, {pedido.cliente.endereco.numero}
                        </p>
                        <p className="text-gray-600">
                          {pedido.cliente.endereco.bairro} - {pedido.cliente.endereco.cidade}
                        </p>
                        <p className="text-gray-600">CEP: {pedido.cliente.endereco.cep}</p>
                        {pedido.cliente.endereco.complemento && (
                          <p className="text-gray-600">{pedido.cliente.endereco.complemento}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Itens do Pedido */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Itens do Pedido</h4>
                    <div className="space-y-2">
                      {pedido.itens.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <div>
                            <span className="font-medium">{item.quantidade}x {item.nome}</span>
                            {item.observacoes && (
                              <p className="text-sm text-gray-600">Obs: {item.observacoes}</p>
                            )}
                          </div>
                          <span className="font-semibold">
                            R$ {(item.preco * item.quantidade).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Informações Adicionais */}
                  <div className="grid md:grid-cols-3 gap-4 mb-6 text-sm">
                    <div>
                      <span className="font-medium">Tipo:</span> {pedido.tipoEntrega === 'entrega' ? 'Entrega' : 'Retirada'}
                    </div>
                    <div>
                      <span className="font-medium">Pagamento:</span> {pedido.formaPagamento.replace('_', ' ')}
                    </div>
                    {pedido.tempoEstimado && (
                      <div>
                        <span className="font-medium">Tempo estimado:</span> {pedido.tempoEstimado} min
                      </div>
                    )}
                  </div>

                  {pedido.observacoes && (
                    <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <span className="font-medium text-yellow-800">Observações:</span>
                      <p className="text-yellow-700">{pedido.observacoes}</p>
                    </div>
                  )}

                  {/* Ações */}
                  <div className="flex flex-wrap gap-2">
                    {getProximoStatus(pedido.status) && (
                      <button
                        onClick={() => atualizarStatusPedido(pedido._id, getProximoStatus(pedido.status)!)}
                        className="btn-primary flex items-center"
                      >
                        <CheckCircle size={16} className="mr-2" />
                        Avançar para: {getStatusLabel(getProximoStatus(pedido.status)!)}
                      </button>
                    )}

                    {pedido.status !== 'cancelado' && pedido.status !== 'entregue' && (
                      <button
                        onClick={() => atualizarStatusPedido(pedido._id, 'cancelado')}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center"
                      >
                        <X size={16} className="mr-2" />
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default GestaoPedidos
