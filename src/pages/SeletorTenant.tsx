
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {Store, MapPin, Clock, Star, ArrowRight} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { useTenant } from '../context/TenantContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

interface Estabelecimento {
  _id: string
  codigo: string
  nome: string
  email: string
  telefone: string
  endereco: {
    rua: string
    numero: string
    bairro: string
    cidade: string
    estado: string
  }
  configuracao: {
    visual: {
      nomeExibicao: string
      logoUrl: string
      corPrimaria: string
      corSecundaria: string
    }
    operacional: {
      horarioFuncionamento: Record<string, string>
      taxaEntrega: number
    }
  }
  plano: string
  ativo: boolean
}

const SeletorTenant: React.FC = () => {
  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([])
  const [loading, setLoading] = useState(true)
  const { estabelecimento: estabelecimentoAtual, setEstabelecimento } = useTenant()
  const navigate = useNavigate()

  useEffect(() => {
    const carregarEstabelecimentos = async () => {
      try {
        setLoading(true)
        const { list } = await lumi.entities.estabelecimentos.list({
          filter: { ativo: true },
          sort: { nome: 1 }
        })
        setEstabelecimentos(list || [])
      } catch (error) {
        console.error('Erro ao carregar estabelecimentos:', error)
        toast.error('Erro ao carregar estabelecimentos')
      } finally {
        setLoading(false)
      }
    }

    carregarEstabelecimentos()
  }, [])

  const selecionarEstabelecimento = (estabelecimento: Estabelecimento) => {
    setEstabelecimento(estabelecimento)
    toast.success(`Estabelecimento alterado para: ${estabelecimento.nome}`)
    navigate('/')
  }

  const getStatusHorario = (horarios: Record<string, string>) => {
    const agora = new Date()
    const diaSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'][agora.getDay()]
    const horarioHoje = horarios[diaSemana]
    
    if (!horarioHoje || horarioHoje === 'Fechado') {
      return { status: 'Fechado', cor: 'text-red-600' }
    }
    
    return { status: 'Aberto', cor: 'text-green-600' }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="animate-pulse bg-gray-300 h-8 w-96 mx-auto rounded mb-4"></div>
            <div className="animate-pulse bg-gray-300 h-4 w-64 mx-auto rounded"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="h-16 bg-gray-300 rounded mb-4"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded mb-4"></div>
                <div className="h-8 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Escolha seu <span className="text-gradient">Estabelecimento</span>
          </h1>
          <p className="text-xl text-gray-600">
            Selecione o restaurante ou lanchonete que deseja acessar
          </p>
          
          {estabelecimentoAtual && (
            <div className="mt-6 inline-flex items-center bg-blue-50 text-blue-700 px-4 py-2 rounded-lg">
              <Store size={20} className="mr-2" />
              Atual: {estabelecimentoAtual.nome}
            </div>
          )}
        </motion.div>

        {/* Grid de Estabelecimentos */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {estabelecimentos.map((estabelecimento, index) => {
            const horario = getStatusHorario(estabelecimento.configuracao.operacional.horarioFuncionamento)
            const isAtual = estabelecimentoAtual?._id === estabelecimento._id
            
            return (
              <motion.div
                key={estabelecimento._id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group ${
                  isAtual ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => !isAtual && selecionarEstabelecimento(estabelecimento)}
              >
                {/* Header com Logo */}
                <div 
                  className="h-32 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${estabelecimento.configuracao.visual.corPrimaria}, ${estabelecimento.configuracao.visual.corSecundaria})`
                  }}
                >
                  {estabelecimento.configuracao.visual.logoUrl ? (
                    <img
                      src={estabelecimento.configuracao.visual.logoUrl}
                      alt={estabelecimento.nome}
                      className="h-16 w-16 object-cover rounded-lg bg-white p-2"
                    />
                  ) : (
                    <Store size={48} className="text-white" />
                  )}
                  
                  {isAtual && (
                    <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      ATUAL
                    </div>
                  )}
                </div>

                {/* Conteúdo */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {estabelecimento.configuracao.visual.nomeExibicao || estabelecimento.nome}
                  </h3>
                  
                  {/* Endereço */}
                  <div className="flex items-start text-gray-600 mb-3">
                    <MapPin size={16} className="mr-2 mt-1 flex-shrink-0" />
                    <span className="text-sm">
                      {estabelecimento.endereco.rua}, {estabelecimento.endereco.numero} - {estabelecimento.endereco.bairro}, {estabelecimento.endereco.cidade}
                    </span>
                  </div>

                  {/* Status e Horário */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Clock size={16} className="mr-2" />
                      <span className={`text-sm font-medium ${horario.cor}`}>
                        {horario.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-yellow-500">
                      <Star size={16} className="mr-1 fill-current" />
                      <span className="text-sm font-medium">
                        {estabelecimento.plano === 'premium' ? '4.9' : '4.5'}
                      </span>
                    </div>
                  </div>

                  {/* Informações Adicionais */}
                  <div className="text-sm text-gray-500 mb-4">
                    <p>Taxa de entrega: R$ {estabelecimento.configuracao.operacional.taxaEntrega.toFixed(2)}</p>
                    <p className="capitalize">Plano: {estabelecimento.plano}</p>
                  </div>

                  {/* Botão de Ação */}
                  {isAtual ? (
                    <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-center font-medium">
                      Estabelecimento Atual
                    </div>
                  ) : (
                    <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center group">
                      Selecionar
                      <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Informações Adicionais */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 bg-white rounded-xl shadow-lg p-8 text-center"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sistema Multi-Tenant</h2>
          <p className="text-gray-600 mb-6">
            Este sistema permite que múltiplos estabelecimentos operem de forma independente, 
            cada um com suas próprias configurações visuais, produtos e pedidos.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Personalização Visual</h3>
              <p className="text-blue-700">Cada estabelecimento pode personalizar cores, logo e nome de exibição</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Dados Isolados</h3>
              <p className="text-green-700">Produtos e pedidos são completamente separados por estabelecimento</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">Gestão Independente</h3>
              <p className="text-purple-700">Cada estabelecimento gerencia seus próprios produtos e pedidos</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default SeletorTenant
