
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {Share2, QrCode, MessageCircle, Copy, Download, Eye, ShoppingCart, Clock, Settings, ExternalLink, BarChart3, Smartphone, Globe, CheckCircle, AlertCircle} from 'lucide-react'
import { useTenant } from '../context/TenantContext'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface ConfiguracaoWhatsApp {
  numero: string
  ativo: boolean
  mensagemPadrao: string
  horarioAtendimento: {
    inicio: string
    fim: string
  }
  respostaAutomatica: string
}

interface ConfiguracaoDivulgacao {
  linkPersonalizado: string
  qrCodeUrl: string
  linkWhatsApp: string
  textoCompartilhamento: string
  estatisticas: {
    acessos: number
    pedidosOriginados: number
    ultimoAcesso: string
  }
}

const ConfiguracoesDivulgacao: React.FC = () => {
  const { estabelecimento, setEstabelecimento } = useTenant()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'divulgacao' | 'whatsapp' | 'estatisticas'>('divulgacao')
  
  const [configWhatsApp, setConfigWhatsApp] = useState<ConfiguracaoWhatsApp>({
    numero: '',
    ativo: false,
    mensagemPadrao: 'Olá! Gostaria de fazer um pedido pelo cardápio online.',
    horarioAtendimento: {
      inicio: '08:00',
      fim: '22:00'
    },
    respostaAutomatica: 'Obrigado pelo contato! Em breve entraremos em contato para confirmar seu pedido.'
  })

  const [configDivulgacao, setConfigDivulgacao] = useState<ConfiguracaoDivulgacao>({
    linkPersonalizado: '',
    qrCodeUrl: '',
    linkWhatsApp: '',
    textoCompartilhamento: '',
    estatisticas: {
      acessos: 0,
      pedidosOriginados: 0,
      ultimoAcesso: ''
    }
  })

  useEffect(() => {
    if (estabelecimento?.configuracao) {
      // Carregar configurações existentes
      const whatsapp = estabelecimento.configuracao.whatsapp
      const divulgacao = estabelecimento.configuracao.divulgacao

      if (whatsapp) {
        setConfigWhatsApp({
          numero: whatsapp.numero || '',
          ativo: whatsapp.ativo || false,
          mensagemPadrao: whatsapp.mensagemPadrao || 'Olá! Gostaria de fazer um pedido pelo cardápio online.',
          horarioAtendimento: whatsapp.horarioAtendimento || { inicio: '08:00', fim: '22:00' },
          respostaAutomatica: whatsapp.respostaAutomatica || 'Obrigado pelo contato! Em breve entraremos em contato para confirmar seu pedido.'
        })
      }

      if (divulgacao) {
        setConfigDivulgacao(divulgacao)
      } else {
        // Gerar configuração inicial se não existir
        gerarConfiguracoesIniciais()
      }
    }
  }, [estabelecimento])

  const gerarConfiguracoesIniciais = async () => {
    if (!estabelecimento) return

    const baseUrl = window.location.origin
    const linkPersonalizado = `${baseUrl}?ref=${estabelecimento.codigo}`
    const textoCompartilhamento = `🍔 Confira o cardápio do ${estabelecimento.configuracao.visual.nomeExibicao || estabelecimento.nome}! Peça online e receba em casa: ${linkPersonalizado}`
    
    const novaConfigDivulgacao = {
      linkPersonalizado,
      qrCodeUrl: await gerarQRCode(linkPersonalizado),
      linkWhatsApp: '',
      textoCompartilhamento,
      estatisticas: {
        acessos: 0,
        pedidosOriginados: 0,
        ultimoAcesso: ''
      }
    }

    setConfigDivulgacao(novaConfigDivulgacao)
  }

  const gerarQRCode = async (url: string): Promise<string> => {
    // Usar API gratuita para gerar QR Code
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`
    return qrUrl
  }

  const gerarLinkWhatsApp = () => {
    if (!configWhatsApp.numero) return ''
    
    const numero = configWhatsApp.numero.replace(/\D/g, '')
    const mensagem = encodeURIComponent(configWhatsApp.mensagemPadrao)
    const linkCardapio = configDivulgacao.linkPersonalizado
    const mensagemCompleta = encodeURIComponent(`${configWhatsApp.mensagemPadrao}\n\nCardápio: ${linkCardapio}`)
    
    return `https://wa.me/${numero}?text=${mensagemCompleta}`
  }

  const salvarConfiguracoes = async () => {
    if (!estabelecimento) return

    setLoading(true)
    try {
      const linkWhatsApp = gerarLinkWhatsApp()
      
      const novaConfiguracao = {
        ...estabelecimento.configuracao,
        whatsapp: configWhatsApp,
        divulgacao: {
          ...configDivulgacao,
          linkWhatsApp,
          qrCodeUrl: await gerarQRCode(configDivulgacao.linkPersonalizado)
        }
      }

      const estabelecimentoAtualizado = await lumi.entities.estabelecimentos.update(
        estabelecimento._id,
        { 
          configuracao: novaConfiguracao,
          atualizadoEm: new Date().toISOString()
        }
      )

      setEstabelecimento(estabelecimentoAtualizado)
      toast.success('Configurações salvas com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
      toast.error('Erro ao salvar configurações')
    } finally {
      setLoading(false)
    }
  }

  const copiarTexto = async (texto: string, tipo: string) => {
    try {
      await navigator.clipboard.writeText(texto)
      toast.success(`${tipo} copiado!`)
    } catch (error) {
      toast.error('Erro ao copiar')
    }
  }

  const compartilharNativo = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: estabelecimento?.configuracao.visual.nomeExibicao || estabelecimento?.nome,
          text: configDivulgacao.textoCompartilhamento,
          url: configDivulgacao.linkPersonalizado
        })
      } catch (error) {
        console.log('Compartilhamento cancelado')
      }
    } else {
      copiarTexto(configDivulgacao.textoCompartilhamento, 'Texto de compartilhamento')
    }
  }

  const baixarQRCode = () => {
    const link = document.createElement('a')
    link.href = configDivulgacao.qrCodeUrl
    link.download = `qrcode-${estabelecimento?.codigo}.png`
    link.click()
  }

  const atualizarEstatisticas = async () => {
    // Simular atualização de estatísticas (em produção seria automático)
    const novasEstatisticas = {
      ...configDivulgacao.estatisticas,
      acessos: Math.floor(Math.random() * 100) + configDivulgacao.estatisticas.acessos,
      pedidosOriginados: Math.floor(Math.random() * 10) + configDivulgacao.estatisticas.pedidosOriginados,
      ultimoAcesso: new Date().toISOString()
    }

    setConfigDivulgacao(prev => ({
      ...prev,
      estatisticas: novasEstatisticas
    }))

    toast.success('Estatísticas atualizadas!')
  }

  const verificarHorarioAtendimento = () => {
    const agora = new Date()
    const horaAtual = agora.getHours() * 60 + agora.getMinutes()
    
    const [inicioH, inicioM] = configWhatsApp.horarioAtendimento.inicio.split(':').map(Number)
    const [fimH, fimM] = configWhatsApp.horarioAtendimento.fim.split(':').map(Number)
    
    const inicioMinutos = inicioH * 60 + inicioM
    const fimMinutos = fimH * 60 + fimM
    
    return horaAtual >= inicioMinutos && horaAtual <= fimMinutos
  }

  if (!estabelecimento) {
    return <div className="flex justify-center items-center min-h-screen">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Marketing e Divulgação
          </h1>
          <p className="text-gray-600">
            Configure links de divulgação, WhatsApp e acompanhe estatísticas
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'divulgacao', label: 'Links de Divulgação', icon: Share2 },
                { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
                { id: 'estatisticas', label: 'Estatísticas', icon: BarChart3 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon size={20} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Tab: Links de Divulgação */}
            {activeTab === 'divulgacao' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Link Personalizado */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Globe className="text-blue-600" size={24} />
                    <h3 className="text-xl font-semibold text-gray-900">Link Personalizado</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL de Divulgação
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={configDivulgacao.linkPersonalizado}
                          onChange={(e) => setConfigDivulgacao(prev => ({
                            ...prev,
                            linkPersonalizado: e.target.value
                          }))}
                          className="flex-1 input-field"
                          placeholder="https://seusite.com/cardapio"
                        />
                        <button
                          onClick={() => copiarTexto(configDivulgacao.linkPersonalizado, 'Link')}
                          className="btn-secondary flex items-center space-x-2"
                        >
                          <Copy size={16} />
                          <span>Copiar</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Texto de Compartilhamento
                      </label>
                      <div className="flex space-x-2">
                        <textarea
                          value={configDivulgacao.textoCompartilhamento}
                          onChange={(e) => setConfigDivulgacao(prev => ({
                            ...prev,
                            textoCompartilhamento: e.target.value
                          }))}
                          className="flex-1 input-field"
                          rows={3}
                          placeholder="Texto que será usado ao compartilhar"
                        />
                        <button
                          onClick={compartilharNativo}
                          className="btn-primary flex items-center space-x-2 h-fit"
                        >
                          <Share2 size={16} />
                          <span>Compartilhar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <QrCode className="text-purple-600" size={24} />
                    <h3 className="text-xl font-semibold text-gray-900">QR Code</h3>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-gray-600 mb-4">
                        Use este QR Code em materiais impressos, cardápios físicos ou na vitrine
                      </p>
                      <div className="space-y-3">
                        <button
                          onClick={baixarQRCode}
                          className="btn-secondary flex items-center space-x-2 w-full"
                        >
                          <Download size={16} />
                          <span>Baixar QR Code</span>
                        </button>
                        <button
                          onClick={() => window.open(configDivulgacao.qrCodeUrl, '_blank')}
                          className="btn-outline flex items-center space-x-2 w-full"
                        >
                          <ExternalLink size={16} />
                          <span>Visualizar</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex justify-center">
                      {configDivulgacao.qrCodeUrl && (
                        <img
                          src={configDivulgacao.qrCodeUrl}
                          alt="QR Code do estabelecimento"
                          className="w-48 h-48 border-2 border-gray-200 rounded-lg"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Preview do Link */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Preview do Compartilhamento</h3>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">
                          {estabelecimento.nome.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {estabelecimento.configuracao.visual.nomeExibicao || estabelecimento.nome}
                        </h4>
                        <p className="text-gray-600 text-sm mt-1">
                          {configDivulgacao.textoCompartilhamento}
                        </p>
                        <a 
                          href={configDivulgacao.linkPersonalizado}
                          className="text-blue-600 text-sm hover:underline mt-2 inline-block"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {configDivulgacao.linkPersonalizado}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Tab: WhatsApp */}
            {activeTab === 'whatsapp' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Configuração Básica */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <MessageCircle className="text-green-600" size={24} />
                      <h3 className="text-xl font-semibold text-gray-900">Configuração do WhatsApp</h3>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">Status:</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        configWhatsApp.ativo 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {configWhatsApp.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="flex items-center space-x-2 mb-4">
                          <input
                            type="checkbox"
                            checked={configWhatsApp.ativo}
                            onChange={(e) => setConfigWhatsApp(prev => ({
                              ...prev,
                              ativo: e.target.checked
                            }))}
                            className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="font-medium text-gray-700">Ativar pedidos via WhatsApp</span>
                        </label>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Número do WhatsApp *
                        </label>
                        <input
                          type="text"
                          value={configWhatsApp.numero}
                          onChange={(e) => setConfigWhatsApp(prev => ({
                            ...prev,
                            numero: e.target.value
                          }))}
                          className="input-field"
                          placeholder="5511999999999"
                          maxLength={13}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Formato: código do país + DDD + número (ex: 5511999999999)
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Horário de Atendimento
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Início</label>
                            <input
                              type="time"
                              value={configWhatsApp.horarioAtendimento.inicio}
                              onChange={(e) => setConfigWhatsApp(prev => ({
                                ...prev,
                                horarioAtendimento: {
                                  ...prev.horarioAtendimento,
                                  inicio: e.target.value
                                }
                              }))}
                              className="input-field text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Fim</label>
                            <input
                              type="time"
                              value={configWhatsApp.horarioAtendimento.fim}
                              onChange={(e) => setConfigWhatsApp(prev => ({
                                ...prev,
                                horarioAtendimento: {
                                  ...prev.horarioAtendimento,
                                  fim: e.target.value
                                }
                              }))}
                              className="input-field text-sm"
                            />
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-center space-x-2">
                          {verificarHorarioAtendimento() ? (
                            <>
                              <CheckCircle className="text-green-500" size={16} />
                              <span className="text-sm text-green-600">Aberto agora</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="text-red-500" size={16} />
                              <span className="text-sm text-red-600">Fechado agora</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mensagens */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Mensagem Padrão</h4>
                    <textarea
                      value={configWhatsApp.mensagemPadrao}
                      onChange={(e) => setConfigWhatsApp(prev => ({
                        ...prev,
                        mensagemPadrao: e.target.value
                      }))}
                      className="input-field"
                      rows={4}
                      placeholder="Mensagem que será enviada automaticamente"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Esta mensagem será incluída no link de WhatsApp
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Resposta Automática</h4>
                    <textarea
                      value={configWhatsApp.respostaAutomatica}
                      onChange={(e) => setConfigWhatsApp(prev => ({
                        ...prev,
                        respostaAutomatica: e.target.value
                      }))}
                      className="input-field"
                      rows={4}
                      placeholder="Resposta automática para novos contatos"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Configure no WhatsApp Business para resposta automática
                    </p>
                  </div>
                </div>

                {/* Link do WhatsApp */}
                {configWhatsApp.numero && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Link Direto para WhatsApp</h4>
                    <div className="space-y-4">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={gerarLinkWhatsApp()}
                          readOnly
                          className="flex-1 input-field bg-gray-50"
                        />
                        <button
                          onClick={() => copiarTexto(gerarLinkWhatsApp(), 'Link do WhatsApp')}
                          className="btn-secondary flex items-center space-x-2"
                        >
                          <Copy size={16} />
                          <span>Copiar</span>
                        </button>
                      </div>
                      
                      <div className="flex space-x-3">
                        <button
                          onClick={() => window.open(gerarLinkWhatsApp(), '_blank')}
                          className="btn-primary flex items-center space-x-2"
                        >
                          <MessageCircle size={16} />
                          <span>Testar WhatsApp</span>
                        </button>
                        
                        <button
                          onClick={() => copiarTexto(
                            `${configDivulgacao.textoCompartilhamento}\n\nPedidos via WhatsApp: ${gerarLinkWhatsApp()}`,
                            'Texto completo'
                          )}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <Share2 size={16} />
                          <span>Compartilhar Completo</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Estatísticas */}
            {activeTab === 'estatisticas' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Métricas Principais */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm">Total de Acessos</p>
                        <p className="text-3xl font-bold">{configDivulgacao.estatisticas.acessos}</p>
                      </div>
                      <Eye size={32} className="text-blue-200" />
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm">Pedidos Originados</p>
                        <p className="text-3xl font-bold">{configDivulgacao.estatisticas.pedidosOriginados}</p>
                      </div>
                      <ShoppingCart size={32} className="text-green-200" />
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm">Taxa de Conversão</p>
                        <p className="text-3xl font-bold">
                          {configDivulgacao.estatisticas.acessos > 0 
                            ? ((configDivulgacao.estatisticas.pedidosOriginados / configDivulgacao.estatisticas.acessos) * 100).toFixed(1)
                            : '0.0'
                          }%
                        </p>
                      </div>
                      <BarChart3 size={32} className="text-purple-200" />
                    </div>
                  </div>
                </div>

                {/* Informações Detalhadas */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Detalhes das Estatísticas</h3>
                    <button
                      onClick={atualizarEstatisticas}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <BarChart3 size={16} />
                      <span>Atualizar</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <Clock className="text-gray-400" size={20} />
                        <span className="text-gray-700">Último Acesso</span>
                      </div>
                      <span className="text-gray-900 font-medium">
                        {configDivulgacao.estatisticas.ultimoAcesso 
                          ? new Date(configDivulgacao.estatisticas.ultimoAcesso).toLocaleString('pt-BR')
                          : 'Nenhum acesso ainda'
                        }
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <Smartphone className="text-gray-400" size={20} />
                        <span className="text-gray-700">Link Ativo</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        configDivulgacao.linkPersonalizado 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {configDivulgacao.linkPersonalizado ? 'Sim' : 'Não configurado'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-3">
                      <div className="flex items-center space-x-3">
                        <MessageCircle className="text-gray-400" size={20} />
                        <span className="text-gray-700">WhatsApp Configurado</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        configWhatsApp.ativo && configWhatsApp.numero
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {configWhatsApp.ativo && configWhatsApp.numero ? 'Sim' : 'Não'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dicas de Otimização */}
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">💡 Dicas para Aumentar Conversões</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">1.</span>
                        <span className="text-gray-700">Compartilhe o QR Code em materiais impressos</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">2.</span>
                        <span className="text-gray-700">Use o link do WhatsApp nas redes sociais</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">3.</span>
                        <span className="text-gray-700">Configure resposta automática no WhatsApp Business</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">4.</span>
                        <span className="text-gray-700">Atualize regularmente o texto de compartilhamento</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">5.</span>
                        <span className="text-gray-700">Monitore os horários de maior acesso</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-orange-500 font-bold">6.</span>
                        <span className="text-gray-700">Ofereça promoções exclusivas pelo link</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Botão Salvar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <button
            onClick={salvarConfiguracoes}
            disabled={loading}
            className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default ConfiguracoesDivulgacao
