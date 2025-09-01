
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {ArrowRight, Star, Clock, Truck} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

interface Produto {
  _id: string
  nome: string
  descricao: string
  preco: number
  imagem?: string
  destaque?: boolean
}

const Home: React.FC = () => {
  const [produtosDestaque, setProdutosDestaque] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    const fetchProdutosDestaque = async () => {
      try {
        const { list } = await lumi.entities.produtos.list({
          filter: { destaque: true, disponivel: true },
          limit: 3
        })
        setProdutosDestaque(list || [])
      } catch (error) {
        console.error('Erro ao carregar produtos em destaque:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProdutosDestaque()
  }, [])

  const handleAddToCart = (produto: Produto) => {
    addItem({
      id: produto._id,
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem
    })
    toast.success(`${produto.nome} adicionado ao carrinho!`)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-primary text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Os Melhores
                <span className="block text-yellow-300">Lanches da Cidade</span>
              </h1>
              <p className="text-xl text-gray-100 leading-relaxed">
                Sabores únicos, ingredientes frescos e entrega rápida. 
                Experimente nossos hambúrgueres artesanais e se apaixone!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/cardapio"
                  className="inline-flex items-center justify-center bg-white text-orange-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors group"
                >
                  Ver Cardápio
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
                </Link>
                <Link
                  to="/carrinho"
                  className="inline-flex items-center justify-center border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-orange-600 transition-colors"
                >
                  Fazer Pedido
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <img
                src="https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg"
                alt="Hambúrguer delicioso"
                className="w-full h-96 object-cover rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-yellow-400 text-orange-800 p-4 rounded-xl shadow-lg">
                <div className="flex items-center space-x-2">
                  <Star className="fill-current" size={20} />
                  <span className="font-bold">4.9/5</span>
                </div>
                <p className="text-sm font-medium">+500 avaliações</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-orange-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Entrega Rápida</h3>
              <p className="text-gray-600">Seus lanches chegam quentinhos em até 30 minutos</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="text-orange-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Qualidade Premium</h3>
              <p className="text-gray-600">Ingredientes selecionados e receitas exclusivas</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="text-orange-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Entrega Grátis</h3>
              <p className="text-gray-600">Frete grátis para pedidos acima de R$ 30</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Produtos em <span className="text-gradient">Destaque</span>
            </h2>
            <p className="text-xl text-gray-600">
              Experimente nossos lanches mais populares
            </p>
          </motion.div>

          {loading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-300"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-8 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {produtosDestaque.map((produto, index) => (
                <motion.div
                  key={produto._id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="card group"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={produto.imagem || 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg'}
                      alt={produto.nome}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-4 right-4 bg-orange-600 text-white px-2 py-1 rounded-full text-sm font-bold">
                      Destaque
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{produto.nome}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{produto.descricao}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-orange-600">
                        R$ {produto.preco.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleAddToCart(produto)}
                        className="btn-primary"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center mt-12"
          >
            <Link
              to="/cardapio"
              className="inline-flex items-center btn-primary text-lg"
            >
              Ver Cardápio Completo
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Home
