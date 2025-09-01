
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {Lock, User, Building, Shield, ArrowRight} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTenant } from '../context/TenantContext'
import toast from 'react-hot-toast'

type TipoUsuario = 'estabelecimento' | 'admin_master'

const LoginAdmin: React.FC = () => {
  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>('estabelecimento')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const { definirTipoUsuario } = useAuth()
  const { estabelecimento } = useTenant()
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !senha) {
      toast.error('Preencha todos os campos')
      return
    }

    setLoading(true)

    try {
      // Simulação de autenticação
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (tipoUsuario === 'admin_master') {
        // Admin master tem acesso a tudo
        definirTipoUsuario('admin_master')
        toast.success('Login realizado como Admin Master')
        navigate('/admin')
      } else {
        // Estabelecimento tem acesso apenas ao seu próprio painel
        definirTipoUsuario('estabelecimento', estabelecimento?._id)
        toast.success('Login realizado como Estabelecimento')
        navigate('/admin')
      }
    } catch (error) {
      toast.error('Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Acesso Administrativo
            </h2>
            <p className="text-gray-600 mt-2">
              Faça login para acessar o painel de controle
            </p>
          </div>

          {/* Seleção de Tipo de Usuário */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Tipo de Acesso
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTipoUsuario('estabelecimento')}
                className={`p-4 border-2 rounded-lg text-center transition-colors ${
                  tipoUsuario === 'estabelecimento'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Building className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Estabelecimento</span>
              </button>
              
              <button
                type="button"
                onClick={() => setTipoUsuario('admin_master')}
                className={`p-4 border-2 rounded-lg text-center transition-colors ${
                  tipoUsuario === 'admin_master'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Shield className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Admin Master</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="seu@email.com"
                  required
                />
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="input-field pl-10"
                  placeholder="••••••••"
                  required
                />
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Entrando...</span>
              ) : (
                <>
                  <span>Entrar</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Voltar ao site
            </button>
          </div>

          {/* Informações de Acesso */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-2">
              Tipos de Acesso:
            </h3>
            <div className="text-xs text-gray-600 space-y-1">
              <p><strong>Estabelecimento:</strong> Gerencia produtos, pedidos e configurações do próprio estabelecimento</p>
              <p><strong>Admin Master:</strong> Acesso completo a todos os estabelecimentos e configurações do sistema</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LoginAdmin
