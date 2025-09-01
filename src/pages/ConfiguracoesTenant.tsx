
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {Save, Upload, Palette, Settings, Clock, DollarSign, Mail, Phone} from 'lucide-react'
import { useTenant } from '../context/TenantContext'
import toast from 'react-hot-toast'

const ConfiguracoesTenant: React.FC = () => {
  const { estabelecimento, atualizarConfiguracaoVisual, atualizarConfiguracaoOperacional } = useTenant()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'visual' | 'operacional'>('visual')

  // Estados para configurações visuais
  const [configVisual, setConfigVisual] = useState({
    nomeExibicao: estabelecimento?.configuracao.visual.nomeExibicao || '',
    logoUrl: estabelecimento?.configuracao.visual.logoUrl || '',
    corPrimaria: estabelecimento?.configuracao.visual.corPrimaria || '#FF6B35',
    corSecundaria: estabelecimento?.configuracao.visual.corSecundaria || '#F7931E',
    favicon: estabelecimento?.configuracao.visual.favicon || '',
    bannerUrl: estabelecimento?.configuracao.visual.bannerUrl || '',
    tema: estabelecimento?.configuracao.visual.tema || 'personalizado'
  })

  // Estados para configurações operacionais
  const [configOperacional, setConfigOperacional] = useState({
    taxaEntrega: estabelecimento?.configuracao.operacional.taxaEntrega || 0,
    tempoEntregaMinimo: estabelecimento?.configuracao.operacional.tempoEntregaMinimo || 30,
    tempoEntregaMaximo: estabelecimento?.configuracao.operacional.tempoEntregaMaximo || 60,
    valorMinimoEntrega: estabelecimento?.configuracao.operacional.valorMinimoEntrega || 20,
    emailAdmin: estabelecimento?.configuracao.operacional.notificacoes.emailAdmin || '',
    whatsappAdmin: estabelecimento?.configuracao.operacional.notificacoes.whatsappAdmin || '',
    notificarNovoPedido: estabelecimento?.configuracao.operacional.notificacoes.notificarNovoPedido || true,
    notificarStatusPedido: estabelecimento?.configuracao.operacional.notificacoes.notificarStatusPedido || true
  })

  const salvarConfiguracaoVisual = async () => {
    try {
      setLoading(true)
      await atualizarConfiguracaoVisual(configVisual)
      toast.success('Configurações visuais atualizadas com sucesso!')
    } catch (error) {
      toast.error('Erro ao salvar configurações visuais')
    } finally {
      setLoading(false)
    }
  }

  const salvarConfiguracaoOperacional = async () => {
    try {
      setLoading(true)
      await atualizarConfiguracaoOperacional({
        taxaEntrega: configOperacional.taxaEntrega,
        tempoEntregaMinimo: configOperacional.tempoEntregaMinimo,
        tempoEntregaMaximo: configOperacional.tempoEntregaMaximo,
        valorMinimoEntrega: configOperacional.valorMinimoEntrega,
        notificacoes: {
          emailAdmin: configOperacional.emailAdmin,
          whatsappAdmin: configOperacional.whatsappAdmin,
          notificarNovoPedido: configOperacional.notificarNovoPedido,
          notificarStatusPedido: configOperacional.notificarStatusPedido
        }
      })
      toast.success('Configurações operacionais atualizadas com sucesso!')
    } catch (error) {
      toast.error('Erro ao salvar configurações operacionais')
    } finally {
      setLoading(false)
    }
  }

  if (!estabelecimento) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Configurações do Estabelecimento
          </h1>
          <p className="text-gray-600">
            Personalize a aparência e funcionamento do seu estabelecimento
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('visual')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'visual'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Palette className="inline-block mr-2" size={20} />
              Configurações Visuais
            </button>
            <button
              onClick={() => setActiveTab('operacional')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'operacional'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Settings className="inline-block mr-2" size={20} />
              Configurações Operacionais
            </button>
          </div>

          <div className="p-6">
            {/* Configurações Visuais */}
            {activeTab === 'visual' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Preview */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Preview</h3>
                  <div 
                    className="h-24 rounded-lg flex items-center justify-center text-white font-bold text-xl"
                    style={{
                      background: `linear-gradient(135deg, ${configVisual.corPrimaria}, ${configVisual.corSecundaria})`
                    }}
                  >
                    {configVisual.nomeExibicao || 'Nome do Estabelecimento'}
                  </div>
                </div>

                {/* Formulário Visual */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome de Exibição
                    </label>
                    <input
                      type="text"
                      value={configVisual.nomeExibicao}
                      onChange={(e) => setConfigVisual(prev => ({ ...prev, nomeExibicao: e.target.value }))}
                      className="input-field"
                      placeholder="Nome que aparecerá para os clientes"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL do Logo
                    </label>
                    <input
                      type="url"
                      value={configVisual.logoUrl}
                      onChange={(e) => setConfigVisual(prev => ({ ...prev, logoUrl: e.target.value }))}
                      className="input-field"
                      placeholder="https://exemplo.com/logo.png"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cor Primária
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="color"
                        value={configVisual.corPrimaria}
                        onChange={(e) => setConfigVisual(prev => ({ ...prev, corPrimaria: e.target.value }))}
                        className="w-12 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={configVisual.corPrimaria}
                        onChange={(e) => setConfigVisual(prev => ({ ...prev, corPrimaria: e.target.value }))}
                        className="flex-1 input-field"
                        placeholder="#FF6B35"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cor Secundária
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="color"
                        value={configVisual.corSecundaria}
                        onChange={(e) => setConfigVisual(prev => ({ ...prev, corSecundaria: e.target.value }))}
                        className="w-12 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={configVisual.corSecundaria}
                        onChange={(e) => setConfigVisual(prev => ({ ...prev, corSecundaria: e.target.value }))}
                        className="flex-1 input-field"
                        placeholder="#F7931E"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL do Banner
                    </label>
                    <input
                      type="url"
                      value={configVisual.bannerUrl}
                      onChange={(e) => setConfigVisual(prev => ({ ...prev, bannerUrl: e.target.value }))}
                      className="input-field"
                      placeholder="https://exemplo.com/banner.jpg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL do Favicon
                    </label>
                    <input
                      type="url"
                      value={configVisual.favicon}
                      onChange={(e) => setConfigVisual(prev => ({ ...prev, favicon: e.target.value }))}
                      className="input-field"
                      placeholder="https://exemplo.com/favicon.ico"
                    />
                  </div>
                </div>

                <button
                  onClick={salvarConfiguracaoVisual}
                  disabled={loading}
                  className="btn-primary flex items-center"
                >
                  <Save className="mr-2" size={20} />
                  {loading ? 'Salvando...' : 'Salvar Configurações Visuais'}
                </button>
              </motion.div>
            )}

            {/* Configurações Operacionais */}
            {activeTab === 'operacional' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Entrega */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Clock className="mr-2" size={20} />
                    Configurações de Entrega
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Taxa de Entrega (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={configOperacional.taxaEntrega}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, taxaEntrega: parseFloat(e.target.value) || 0 }))}
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Valor Mínimo para Entrega (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={configOperacional.valorMinimoEntrega}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, valorMinimoEntrega: parseFloat(e.target.value) || 0 }))}
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tempo Mínimo de Entrega (min)
                      </label>
                      <input
                        type="number"
                        min="10"
                        value={configOperacional.tempoEntregaMinimo}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, tempoEntregaMinimo: parseInt(e.target.value) || 30 }))}
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tempo Máximo de Entrega (min)
                      </label>
                      <input
                        type="number"
                        min="15"
                        value={configOperacional.tempoEntregaMaximo}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, tempoEntregaMaximo: parseInt(e.target.value) || 60 }))}
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>

                {/* Notificações */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Mail className="mr-2" size={20} />
                    Configurações de Notificações
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email do Administrador
                      </label>
                      <input
                        type="email"
                        value={configOperacional.emailAdmin}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, emailAdmin: e.target.value }))}
                        className="input-field"
                        placeholder="admin@estabelecimento.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        WhatsApp do Administrador
                      </label>
                      <input
                        type="tel"
                        value={configOperacional.whatsappAdmin}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, whatsappAdmin: e.target.value }))}
                        className="input-field"
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={configOperacional.notificarNovoPedido}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, notificarNovoPedido: e.target.checked }))}
                        className="mr-3 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">Notificar sobre novos pedidos</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={configOperacional.notificarStatusPedido}
                        onChange={(e) => setConfigOperacional(prev => ({ ...prev, notificarStatusPedido: e.target.checked }))}
                        className="mr-3 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">Notificar sobre mudanças de status</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={salvarConfiguracaoOperacional}
                  disabled={loading}
                  className="btn-primary flex items-center"
                >
                  <Save className="mr-2" size={20} />
                  {loading ? 'Salvando...' : 'Salvar Configurações Operacionais'}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfiguracoesTenant
