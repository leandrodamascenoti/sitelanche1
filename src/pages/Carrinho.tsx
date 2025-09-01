
import React from 'react'
import { Link } from 'react-router-dom'
import {Minus, Plus, Trash2, ShoppingBag, ArrowRight} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { motion } from 'framer-motion'

const Carrinho: React.FC = () => {
  const { items, updateQuantity, removeItem, total, itemCount } = useCart()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <ShoppingBag className="mx-auto text-gray-400 mb-8" size={120} />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Seu carrinho está vazio
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Que tal dar uma olhada no nosso cardápio?
            </p>
            <Link
              to="/cardapio"
              className="inline-flex items-center btn-primary text-lg"
            >
              Ver Cardápio
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Seu Carrinho
          </h1>
          <p className="text-gray-600">
            {itemCount} {itemCount === 1 ? 'item' : 'itens'} no carrinho
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold">Itens do Pedido</h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="p-6 flex items-center space-x-4"
                  >
                    <img
                      src={item.imagem || 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg'}
                      alt={item.nome}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{item.nome}</h3>
                      <p className="text-orange-600 font-bold">
                        R$ {item.preco.toFixed(2)}
                      </p>
                      {item.observacoes && (
                        <p className="text-sm text-gray-500 mt-1">
                          Obs: {item.observacoes}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantidade - 1)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                          disabled={item.quantidade <= 1}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {item.quantidade}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantidade + 1)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      
                      {/* Subtotal */}
                      <div className="text-right min-w-[80px]">
                        <p className="font-bold text-gray-900">
                          R$ {(item.preco * item.quantidade).toFixed(2)}
                        </p>
                      </div>
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remover item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
            >
              <h2 className="text-xl font-semibold mb-6">Resumo do Pedido</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold">R$ {total.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Taxa de entrega:</span>
                  <span className="font-semibold text-green-600">
                    {total >= 30 ? 'Grátis' : 'R$ 5,00'}
                  </span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-orange-600">
                      R$ {(total + (total >= 30 ? 0 : 5)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              
              {total < 30 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-yellow-800">
                    <strong>Frete grátis</strong> para pedidos acima de R$ 30,00
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Adicione mais R$ {(30 - total).toFixed(2)} para ganhar frete grátis!
                  </p>
                </div>
              )}
              
              <div className="space-y-3">
                <Link
                  to="/checkout"
                  className="w-full btn-primary flex items-center justify-center"
                >
                  Finalizar Pedido
                  <ArrowRight className="ml-2" size={18} />
                </Link>
                
                <Link
                  to="/cardapio"
                  className="w-full btn-secondary text-center block"
                >
                  Continuar Comprando
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Carrinho
