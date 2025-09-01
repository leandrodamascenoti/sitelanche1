
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {Package, ShoppingCart, TrendingUp, Clock, Users, DollarSign} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { motion } from 'framer-motion'

interface DashboardStats {
  totalPedidos: number
  pedidosHoje: number
  faturamentoHoje: number
  pedidosPendentes: number
  produtosAtivos: number
  ticketMedio: number
}

const PainelAdmin: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPedidos: 0,
    pedidosHoje: 0,
    faturamentoHoje: 0,
    pedidosPendentes: 0,
    produtosAtivos: 0,
    ticketMedio: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        // Buscar todos os pedidos
        const { list: pedidos } = await lumi.entities.pedidos.list({
          sort: { criadoEm: -1 }
        })
        
        // Buscar produtos ativos
        const { list: produtos } = await lumi.entities.produtos.list({
          filter: { disponivel: true }
        })

        // Calcular estatísticas
        const hoje = new Date().toISOString().split('T')[0]
        const pedidosHoje = pedidos?.filter(p => 
          p.criadoEm?.startsWith(hoje)
        ) || []
        
        const pedidosPendentes = pedidos?.filter(p => 
          ['recebido', 'preparando', 'pronto', 'saiu_entrega'].includes(p.status)
        ) || []

        const faturamentoHoje = pedidosHoje.reduce((sum, p) => sum + (p.total || 0), 0)
        const ticketMedio = pedidos && pedidos.length > 0 
          ? pedidos.reduce((sum, p) => sum + (p.total || 0), 0) / pedidos.length 
          : 0

        setStats({
          totalPedidos: pedidos?.length || 0,
          pedidosHoje: pedidosHoje.length,
          faturamentoHoje,
          pedidosPendentes: pedidosPendentes.length,
          produtosAtivos: produtos?.length || 0,
          ticketMedio
        })
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const statCards = [
    {
      title: 'Pedidos Hoje',
      value: stats.pedidosHoje,
      icon: ShoppingCart,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Faturamento Hoje',
      value: `R$ ${stats.faturamentoHoje.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Pedidos Pendentes',
      value: stats.pedidosPendentes,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Produtos Ativos',
      value: stats.produtosAtivos,
      icon: Package,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'Total de Pedidos',
      value: stats.totalPedidos,
      icon: TrendingUp,
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    },
    {
      title: 'Ticket Médio',
      value: `R$ ${stats.ticketMedio.toFixed(2)}`,
      icon: Users,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600'
    }
  ]

  const quickActions = [
    {
      title: 'Gerenciar Pedidos',
      description: 'Visualize e atualize o status dos pedidos',
      icon: ShoppingCart,
      link: '/admin/pedidos',
      color: 'bg-blue-500'
    },
    {
      title: 'Gerenciar Produtos',
      description: 'Adicione, edite ou remova produtos do cardápio',
      icon: Package,
      link: '/admin/produtos',
      color: 'bg-green-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Painel Administrativo
          </h1>
          <p className="text-gray-600">
            Gerencie seu restaurante e acompanhe as vendas
          </p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-300 rounded mb-4"></div>
                <div className="h-8 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className={`text-2xl font-bold ${stat.textColor}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                    <stat.icon className="text-white" size={24} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Ações Rápidas</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Link
                  to={action.link}
                  className="block bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <action.icon className="text-white" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Informações Importantes */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-gradient-to-r from-orange-500 to-red-600 rounded-xl shadow-lg p-6 text-white"
        >
          <h2 className="text-2xl font-bold mb-4">Sistema de Gestão LancheExpress</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Funcionalidades:</h3>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• Gestão completa de pedidos em tempo real</li>
                <li>• Controle de produtos e cardápio</li>
                <li>• Notificações automáticas por email</li>
                <li>• Relatórios de vendas e estatísticas</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Próximos Passos:</h3>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• Configure os produtos do seu cardápio</li>
                <li>• Acompanhe os pedidos recebidos</li>
                <li>• Monitore o faturamento diário</li>
                <li>• Analise o desempenho das vendas</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default PainelAdmin
