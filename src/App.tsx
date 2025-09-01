
import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { TenantProvider } from './context/TenantContext'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'

// Páginas
import Home from './pages/Home'
import ClienteView from './pages/ClienteView'
import Cardapio from './pages/Cardapio'
import Carrinho from './pages/Carrinho'
import Checkout from './pages/Checkout'
import ConfirmacaoPedido from './pages/ConfirmacaoPedido'
import HistoricoPedidos from './pages/HistoricoPedidos'
import LoginAdmin from './pages/LoginAdmin'
import PainelAdmin from './pages/PainelAdmin'
import GestaoPedidos from './pages/GestaoPedidos'
import GestaoProducts from './pages/GestaoProducts'
import ConfiguracoesTenant from './pages/ConfiguracoesTenant'
import ConfiguracoesDivulgacao from './pages/ConfiguracoesDivulgacao'
import SeletorTenant from './pages/SeletorTenant'

function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <CartProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <Navbar />
              
              <main>
                <Routes>
                  {/* Rotas Públicas/Cliente */}
                  <Route path="/" element={<Home />} />
                  <Route path="/cliente/:estabelecimentoCodigo" element={<ClienteView />} />
                  <Route path="/cardapio" element={<Cardapio />} />
                  <Route path="/carrinho" element={<Carrinho />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/confirmacao/:numeroPedido" element={<ConfirmacaoPedido />} />
                  <Route path="/historico" element={<HistoricoPedidos />} />
                  
                  {/* Login Admin */}
                  <Route path="/login-admin" element={<LoginAdmin />} />
                  
                  {/* Rotas Admin (Estabelecimento + Admin Master) */}
                  <Route path="/admin" element={<PainelAdmin />} />
                  <Route path="/admin/pedidos" element={<GestaoPedidos />} />
                  <Route path="/admin/produtos" element={<GestaoProducts />} />
                  <Route path="/admin/configuracoes" element={<ConfiguracoesTenant />} />
                  <Route path="/admin/divulgacao" element={<ConfiguracoesDivulgacao />} />
                  
                  {/* Seletor de Tenant (Admin Master) */}
                  <Route path="/estabelecimentos" element={<SeletorTenant />} />
                  
                  {/* Redirect padrão */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#4ade80',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 4000,
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </CartProvider>
      </TenantProvider>
    </AuthProvider>
  )
}

export default App
