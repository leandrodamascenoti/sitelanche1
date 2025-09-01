
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type TipoUsuario = 'cliente' | 'estabelecimento' | 'admin_master'

interface Usuario {
  id: string
  nome: string
  email: string
  tipo: TipoUsuario
  estabelecimentoId?: string // Para usuários do tipo estabelecimento
}

interface AuthContextType {
  usuario: Usuario | null
  tipoUsuario: TipoUsuario
  login: (email: string, senha: string) => Promise<void>
  logout: () => void
  definirTipoUsuario: (tipo: TipoUsuario, estabelecimentoId?: string) => void
  isCliente: boolean
  isEstabelecimento: boolean
  isAdminMaster: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>('cliente')

  useEffect(() => {
    // Verificar se há um tipo de usuário salvo
    const tipoSalvo = localStorage.getItem('tipo_usuario') as TipoUsuario
    const usuarioSalvo = localStorage.getItem('usuario_dados')
    
    if (tipoSalvo) {
      setTipoUsuario(tipoSalvo)
    }
    
    if (usuarioSalvo) {
      setUsuario(JSON.parse(usuarioSalvo))
    }
  }, [])

  const definirTipoUsuario = (tipo: TipoUsuario, estabelecimentoId?: string) => {
    setTipoUsuario(tipo)
    localStorage.setItem('tipo_usuario', tipo)
    
    // Criar usuário mock baseado no tipo
    const novoUsuario: Usuario = {
      id: Date.now().toString(),
      nome: tipo === 'admin_master' ? 'Admin Master' : 
            tipo === 'estabelecimento' ? 'Gestor Estabelecimento' : 'Cliente',
      email: tipo === 'admin_master' ? 'admin@sistema.com' : 
             tipo === 'estabelecimento' ? 'gestor@estabelecimento.com' : 'cliente@email.com',
      tipo,
      estabelecimentoId
    }
    
    setUsuario(novoUsuario)
    localStorage.setItem('usuario_dados', JSON.stringify(novoUsuario))
  }

  const login = async (email: string, senha: string) => {
    // Simulação de login - em produção seria uma API real
    let tipo: TipoUsuario = 'cliente'
    let estabelecimentoId: string | undefined
    
    if (email.includes('admin')) {
      tipo = 'admin_master'
    } else if (email.includes('gestor') || email.includes('estabelecimento')) {
      tipo = 'estabelecimento'
      estabelecimentoId = 'estabelecimento_id_exemplo'
    }
    
    definirTipoUsuario(tipo, estabelecimentoId)
  }

  const logout = () => {
    setUsuario(null)
    setTipoUsuario('cliente')
    localStorage.removeItem('tipo_usuario')
    localStorage.removeItem('usuario_dados')
  }

  const isCliente = tipoUsuario === 'cliente'
  const isEstabelecimento = tipoUsuario === 'estabelecimento'
  const isAdminMaster = tipoUsuario === 'admin_master'

  return (
    <AuthContext.Provider
      value={{
        usuario,
        tipoUsuario,
        login,
        logout,
        definirTipoUsuario,
        isCliente,
        isEstabelecimento,
        isAdminMaster
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
