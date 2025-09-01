
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { lumi } from '../lib/lumi'

interface TenantConfig {
  visual: {
    nomeExibicao: string
    logoUrl: string
    corPrimaria: string
    corSecundaria: string
    favicon: string
    bannerUrl: string
    tema: string
  }
  operacional: {
    horarioFuncionamento: Record<string, string>
    taxaEntrega: number
    tempoEntregaMinimo: number
    tempoEntregaMaximo: number
    valorMinimoEntrega: number
    formasPagamento: string[]
    notificacoes: {
      emailAdmin: string
      whatsappAdmin: string
      notificarNovoPedido: boolean
      notificarStatusPedido: boolean
    }
  }
}

interface Estabelecimento {
  _id: string
  codigo: string
  nome: string
  email: string
  telefone: string
  configuracao: TenantConfig
  ativo: boolean
}

interface TenantContextType {
  estabelecimento: Estabelecimento | null
  loading: boolean
  setEstabelecimento: (estabelecimento: Estabelecimento) => void
  atualizarConfiguracaoVisual: (visual: Partial<TenantConfig['visual']>) => Promise<void>
  atualizarConfiguracaoOperacional: (operacional: Partial<TenantConfig['operacional']>) => Promise<void>
}

const TenantContext = createContext<TenantContextType | undefined>(undefined)

export const useTenant = () => {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error('useTenant deve ser usado dentro de TenantProvider')
  }
  return context
}

interface TenantProviderProps {
  children: ReactNode
}

export const TenantProvider: React.FC<TenantProviderProps> = ({ children }) => {
  const [estabelecimento, setEstabelecimentoState] = useState<Estabelecimento | null>(null)
  const [loading, setLoading] = useState(true)

  // Aplicar tema dinâmico
  const aplicarTema = (config: TenantConfig['visual']) => {
    const root = document.documentElement
    root.style.setProperty('--primary-color', config.corPrimaria)
    root.style.setProperty('--secondary-color', config.corSecundaria)
    
    // Atualizar favicon
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
    if (favicon && config.favicon) {
      favicon.href = config.favicon
    }
    
    // Atualizar título da página
    if (config.nomeExibicao) {
      document.title = config.nomeExibicao
    }
  }

  // Carregar estabelecimento padrão (simulando identificação por domínio/código)
  useEffect(() => {
    const carregarEstabelecimento = async () => {
      try {
        setLoading(true)
        
        // Simular identificação do tenant (em produção seria por domínio/subdomain)
        const codigoTenant = localStorage.getItem('tenant_codigo') || 'burger-palace'
        
        const { list } = await lumi.entities.estabelecimentos.list({
          filter: { codigo: codigoTenant, ativo: true },
          limit: 1
        })
        
        if (list && list.length > 0) {
          const estabelecimentoEncontrado = list[0]
          setEstabelecimentoState(estabelecimentoEncontrado)
          aplicarTema(estabelecimentoEncontrado.configuracao.visual)
        }
      } catch (error) {
        console.error('Erro ao carregar estabelecimento:', error)
      } finally {
        setLoading(false)
      }
    }

    carregarEstabelecimento()
  }, [])

  const setEstabelecimento = (novoEstabelecimento: Estabelecimento) => {
    setEstabelecimentoState(novoEstabelecimento)
    aplicarTema(novoEstabelecimento.configuracao.visual)
    localStorage.setItem('tenant_codigo', novoEstabelecimento.codigo)
  }

  const atualizarConfiguracaoVisual = async (visual: Partial<TenantConfig['visual']>) => {
    if (!estabelecimento) return

    try {
      const novaConfiguracao = {
        ...estabelecimento.configuracao,
        visual: { ...estabelecimento.configuracao.visual, ...visual }
      }

      const estabelecimentoAtualizado = await lumi.entities.estabelecimentos.update(
        estabelecimento._id,
        { 
          configuracao: novaConfiguracao,
          atualizadoEm: new Date().toISOString()
        }
      )

      setEstabelecimentoState(estabelecimentoAtualizado)
      aplicarTema(estabelecimentoAtualizado.configuracao.visual)
    } catch (error) {
      console.error('Erro ao atualizar configuração visual:', error)
      throw error
    }
  }

  const atualizarConfiguracaoOperacional = async (operacional: Partial<TenantConfig['operacional']>) => {
    if (!estabelecimento) return

    try {
      const novaConfiguracao = {
        ...estabelecimento.configuracao,
        operacional: { ...estabelecimento.configuracao.operacional, ...operacional }
      }

      const estabelecimentoAtualizado = await lumi.entities.estabelecimentos.update(
        estabelecimento._id,
        { 
          configuracao: novaConfiguracao,
          atualizadoEm: new Date().toISOString()
        }
      )

      setEstabelecimentoState(estabelecimentoAtualizado)
    } catch (error) {
      console.error('Erro ao atualizar configuração operacional:', error)
      throw error
    }
  }

  return (
    <TenantContext.Provider
      value={{
        estabelecimento,
        loading,
        setEstabelecimento,
        atualizarConfiguracaoVisual,
        atualizarConfiguracaoOperacional
      }}
    >
      {children}
    </TenantContext.Provider>
  )
}
