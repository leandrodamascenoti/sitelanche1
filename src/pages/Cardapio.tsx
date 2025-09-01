
import React, { useState, useEffect } from 'react'
import {Search, Filter, Plus} from 'lucide-react'
import { lumi } from '../lib/lumi'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

interface Produto {
  _id: string
  nome: string
  descricao: string
  preco: number
  categoria: string
  imagem?: string
  disponivel: boolean
  ingredientes?: string[]
}

const categorias = [
  { id: 'todos', nome: 'Todos', emoji: '🍽️' },
  { id: 'hamburgueres', nome: 'Hambúrgueres', emoji: '🍔' },
  { id: 'combos', nome: 'Combos', emoji: '🍟' },
  { id: 'bebidas', nome: 'Bebidas', emoji: '🥤' },
  { id: 'sobremesas', nome: 'Sobremesas', emoji: '🍰' },
  { id: 'acompanhamentos', nome: 'Acompanhamentos', emoji: '🍟' }
]

const Cardapio: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [categoriaAtiva, setCategoriaAtiva] = useState('todos')
  const [busca, setBusca] = useState('')
  const { addItem } = useCart()

  useEffect(() => {
    const fetchProdutos = async () => {
      try {
        setLoading(true)
        const { list } = await lumi.entities.produtos.list({
          filter: { disponivel: true },
          sort: { categoria: 1, nome: 1 }
        })
        setProdutos(list || [])
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        toast.error('Erro ao carregar cardápio')
      } finally {
        setLoading(false)
      }
    }

    fetchProdutos()
  }, [])

  const produtosFiltrados = produtos.filter(produto => {
    const matchCategoria = categoriaAtiva === 'todos' || produto.categoria === categoriaAtiva
    const matchBusca = produto.nome.toLowerCase().includes(busca.toLowerCase()) ||
                      produto.descricao.toLowerCase().includes(busca.toLowerCase())
    return matchCategoria && matchBusca
  })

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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Nosso <span className="text-gradient">Cardápio</span>
          </h1>
          <p className="text-xl text-gray-600">
            Escolha seus lanches favoritos e monte seu pedido
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8 max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar produtos..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categorias.map((categoria) => (
            <button
              key={categoria.id}
              onClick={() => setCategoriaAtiva(categoria.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-colors ${
                categoriaAtiva === categoria.id
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-orange-50 hover:text-orange-600 shadow-md'
              }`}
            >
              <span className="text-lg">{categoria.emoji}</span>
              <span>{categoria.nome}</span>
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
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
        ) : produtosFiltrados.length === 0 ? (
          <div className="text-center py-16">
            <Filter className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum produto encontrado
            </h3>
            <p className="text-gray-500">
              Tente ajustar os filtros ou buscar por outro termo
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {produtosFiltrados.map((produto) => (
              <div key={produto._id} className="card group">
                <div className="relative overflow-hidden">
                  <img
                    src={produto.imagem || 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg'}
                    alt={produto.nome}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                    <span className="text-sm font-semibold text-gray-700 capitalize">
                      {produto.categoria}
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{produto.nome}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{produto.descricao}</p>
                  
                  {produto.ingredientes && produto.ingredientes.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-500 mb-1">Ingredientes:</p>
                      <div className="flex flex-wrap gap-1">
                        {produto.ingredientes.slice(0, 3).map((ingrediente, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full"
                          >
                            {ingrediente}
                          </span>
                        ))}
                        {produto.ingredientes.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{produto.ingredientes.length - 3} mais
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-orange-600">
                      R$ {produto.preco.toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleAddToCart(produto)}
                      className="flex items-center space-x-2 bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors group"
                    >
                      <Plus size={16} className="group-hover:scale-110 transition-transform" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Cardapio
