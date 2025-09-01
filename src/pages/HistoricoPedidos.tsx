
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {Clock, MapPin, Phone, Package, CheckCircle, XCircle, AlertCircle} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { useTenant } from '../context/TenantContext'

interface Pedido {
  _id: string
  numeroPedido: string
  cliente: {
    nome: string
    telefone: string
    endereco?: {
      rua: string
      numero: string
      bairro: string
      cidade: string
    }
  }
  itens: Array<{
    nome: string
    preco: number
    quantidade: number
  }>
  total: number
  status: 'recebido' | 'preparando' | 'pronto' | 'saiu_entrega' | 'entregue' | 'cancelado'
  tipoEntrega: 'entrega' | 'retirada'
  formaPagamento: string
  criadoEm: string
  tempoEstimado: number
}

const HistoricoPedidos: React.FC = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroStatus, setFiltroStatus] = useState<string>('todos')
  const { estabelecimento } = useTenant()

  useEffect(() => {
    carregarPedidos()
  }, [estabelecimento])

  const carregarPedidos = async () => {
    if (!estabelecimento) return

    try {
      setLoading(true)
      // Em um sistema real, filtraria por cliente logado
      const { list } = await lumi.entities.pedidos.list({
        filter: { estabelecimentoId: estabelecimento._id },
        sort: { criadoEm: -1 },
        limit: 50
      })
      setPedidos(list || [])
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusInfo = (status: string) => {
    const statusMap = {
      recebido: { label: 'Recebido', color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
      preparando: { label: 'Preparando', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: AlertCircle },
      pronto: { label: 'Pronto', color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle },
      saiu_entrega: { label: 'Saiu para Entrega', color: 'text-purple-600', bg: 'bg-purple-50', icon: Package },
      entregue: { label: 'Entregue', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle },
      cancelado: { label: 'Cancelado', color: 'text-red-600', bg: 'bg-red-50', icon: XCircle }
    }
    return statusMap[status as keyof typeof statusMap] || statusMap.recebido
  }

  const pedidosFiltrados = filtroStatus === 'todos' 
    ? pedidos 
    : pedidos.filter(p => p.status === filtroStatus)

  const corPrimaria = estabelecimento?.configuracao?.visual?.corPrimaria || '#ea580c'

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-64 mb-6"></div>
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 mb-4">
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Meus Pedidos
          </h1>
          <p className="text-gray-600 mb-8">
            Acompanhe o status dos seus pedidos
          </p>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Filtrar por Status</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'todos', label: 'Todos' },
                { value: 'recebido', label: 'Recebidos' },
                { value: 'preparando', label: 'Preparando' },
                { value: 'pronto', label: 'Prontos' },
                { value: 'saiu_entrega', label: 'Saiu para Entrega' },
                { value: 'entregue', label: 'Entregues' },
                { value: 'cancelado', label: 'Cancelados' }
              ].map((filtro) => (
                <button
                  key={filtro.value}
                  onClick={() => setFiltroStatus(filtro.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filtroStatus === filtro.value
                      ? 'text-white'
                      : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                  }`}
                  style={filtroStatus === filtro.value ? { backgroundColor: corPrimaria } : {}}
                >
                  {filtro.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lista de Pedidos */}
          <div className="space-y-4">
            {pedidosFiltrados.map((pedido, index) => {
              const statusInfo = getStatusInfo(pedido.status)
              const StatusIcon = statusInfo.icon

              return (
                <motion.div
                  key={pedido._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Header do Pedido */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Pedido #{pedido.numeroPedido}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {new Date(pedido.criadoEm).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      
                      <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${statusInfo.bg}`}>
                        <StatusIcon size={16} className={statusInfo.color} />
                        <span className={`text-sm font-medium ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Phone size={16} />
                        <span>{pedido.cliente.telefone}</span>
                      </div>
                      
                      {pedido.tipoEntrega === 'entrega' && pedido.cliente.endereco && (
                        <div className="flex items-center space-x-2 text-gray-600">
                          <MapPin size={16} />
                          <span>
                            {pedido.cliente.endereco.rua}, {pedido.cliente.endereco.numero}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Clock size={16} />
                        <span>
                          {pedido.tipoEntrega === 'entrega' ? 'Entrega' : 'Retirada'} - {pedido.tempoEstimado} min
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Itens do Pedido */}
                  <div className="p-6">
                    <h4 className="font-medium text-gray-900 mb-3">Itens do Pedido</h4>
                    <div className="space-y-2 mb-4">
                      {pedido.itens.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantidade}x {item.nome}
                          </span>
                          <span className="font-medium">
                            R$ {(item.preco * item.quantidade).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                      <span className="font-medium text-gray-900">Total:</span>
                      <span className="text-xl font-bold" style={{ color: corPrimaria }}>
                        R$ {pedido.total.toFixed(2)}
                      </span>
                    </div>
                    
                    <div className="mt-2 text-sm text-gray-500">
                      Pagamento: {pedido.formaPagamento.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {pedidosFiltrados.length === 0 && (
            <div className="text-center py-12">
              <Package size={64} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Nenhum pedido encontrado
              </h3>
              <p className="text-gray-500">
                {filtroStatus === 'todos' 
                  ? 'Você ainda não fez nenhum pedido.'
                  : `Não há pedidos com status "${getStatusInfo(filtroStatus).label}".`
                }
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default HistoricoPedidos
