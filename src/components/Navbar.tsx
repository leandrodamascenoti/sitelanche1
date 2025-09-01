
import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {ShoppingCart, Menu, X, Store, Settings, BarChart3, Package, ClipboardList, Share2, Building2, LogOut, User, History} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useTenant } from '../context/TenantContext'
import { useAuth } from '../context/AuthContext'

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { items } = useCart()
  const { estabelecimento } = useTenant()
  const { tipoUsuario, logout, isCliente, isEstabelecimento, isAdminMaster } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const totalItems = items.reduce((total, item) => total + item.quantidade, 0)
  const isAdminRoute = location.pathname.startsWith('/admin')
  const isLoginRoute = location.pathname === '/login-admin'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Menus baseados no tipo de usuário
  const menuItemsCliente = [
    { name: 'Início', path: '/', icon: Store },
    { name: 'Cardápio', path: '/cardapio', icon: Package },
    { name: 'Meus Pedidos', path: '/historico', icon: History },
    { name: 'Estabelecimentos', path: '/estabelecimentos', icon: Building2 }
  ]

  const menuItemsEstabelecimento = [
    { name: 'Dashboard', path: '/admin', icon: BarChart3 },
    { name: 'Pedidos', path: '/admin/pedidos', icon: ClipboardList },
    { name: 'Produtos', path: '/admin/produtos', icon: Package },
    { name: 'Configurações', path: '/admin/configuracoes', icon: Settings },
    { name: 'Divulgação', path: '/admin/divulgacao', icon: Share2 }
  ]

  const menuItemsAdminMaster = [
    { name: 'Dashboard', path: '/admin', icon: BarChart3 },
    { name: 'Estabelecimentos', path: '/admin/estabelecimentos', icon: Building2 },
    { name: 'Pedidos Gerais', path: '/admin/pedidos-gerais', icon: ClipboardList },
    { name: 'Configurações', path: '/admin/configuracoes-master', icon: Settings }
  ]

  // Selecionar menu baseado no contexto
  let menuItems = menuItemsCliente
  if (isAdminRoute) {
    if (isAdminMaster) {
      menuItems = menuItemsAdminMaster
    } else if (isEstabelecimento) {
      menuItems = menuItemsEstabelecimento
    }
  }

  const corPrimaria = estabelecimento?.configuracao?.visual?.corPrimaria || '#ea580c'
  const nomeExibicao = estabelecimento?.configuracao?.visual?.nomeExibicao || estabelecimento?.nome || 'LancheExpress'

  // Não mostrar navbar na página de login admin
  if (isLoginRoute) {
    return null
  }

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to={isAdminRoute ? "/admin" : "/"} className="flex items-center space-x-3">
            {estabelecimento?.configuracao?.visual?.logoUrl ? (
              <img
                src={estabelecimento.configuracao.visual.logoUrl}
                alt={nomeExibicao}
                className="h-8 w-8 object-cover rounded"
              />
            ) : (
              <div 
                className="h-8 w-8 rounded flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: corPrimaria }}
              >
                {nomeExibicao.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xl font-bold text-gray-900">
              {nomeExibicao}
            </span>
          </Link>

          {/* Menu Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  style={isActive ? { backgroundColor: corPrimaria } : {}}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              )
            })}
            
            {/* Botões de contexto */}
            {isCliente && !isAdminRoute && (
              <>
                <Link
                  to="/login-admin"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Admin
                </Link>

                {/* Carrinho */}
                <Link
                  to="/carrinho"
                  className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ShoppingCart size={24} />
                  {totalItems > 0 && (
                    <span 
                      className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                      style={{ backgroundColor: corPrimaria }}
                    >
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}

            {(isEstabelecimento || isAdminMaster) && (
              <>
                <Link
                  to="/"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Ver Site
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  <LogOut size={18} />
                  <span>Sair</span>
                </button>
              </>
            )}

            {/* Indicador de tipo de usuário */}
            {!isCliente && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                <User size={16} className="text-gray-600" />
                <span className="text-xs font-medium text-gray-700">
                  {isAdminMaster ? 'Master' : 'Estabelecimento'}
                </span>
              </div>
            )}
          </div>

          {/* Menu Mobile */}
          <div className="md:hidden flex items-center space-x-4">
            {isCliente && !isAdminRoute && (
              <Link
                to="/carrinho"
                className="relative p-2 text-gray-600 hover:text-gray-900"
              >
                <ShoppingCart size={24} />
                {totalItems > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                    style={{ backgroundColor: corPrimaria }}
                  >
                    {totalItems}
                  </span>
                )}
              </Link>
            )}
            
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-600 hover:text-gray-900"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Menu Mobile Expandido */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-white rounded-md mx-4'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    style={isActive ? { backgroundColor: corPrimaria } : {}}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
              
              {/* Botões de contexto mobile */}
              {isCliente && !isAdminRoute && (
                <Link
                  to="/login-admin"
                  className="flex items-center space-x-3 px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Settings size={20} />
                  <span>Admin</span>
                </Link>
              )}

              {(isEstabelecimento || isAdminMaster) && (
                <>
                  <Link
                    to="/"
                    className="flex items-center space-x-3 px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Store size={20} />
                    <span>Ver Site</span>
                  </Link>
                  
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMenuOpen(false)
                    }}
                    className="flex items-center space-x-3 px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 w-full text-left"
                  >
                    <LogOut size={20} />
                    <span>Sair</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
