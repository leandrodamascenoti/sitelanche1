
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {ShoppingBag, Clock, MapPin, Phone, Star, ChefHat} from 'lucide-react'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'
import { useTenant } from '../context/TenantContext'
import { lumi } from '../lib/lumi'

interface Produto {
  _id: string
  nome: string
  descricao: string
  preco: number
  categoria: string
  disponivel: boolean
  imagemUrl?: string
  ingredientes?: string[]
  tempoPreparoMinutos?: number
}

const ClienteView: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [categorias, setCategorias] = useState<string[]>([])
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('todos')
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()
  const { estabelecimento } = useTenant()

  useEffect(() => {
    carregarProdutos()
  }, [estabelecimento])

  const carregarProdutos = async () => {
    if (!estabelecimento) return

    try {
      setLoading(true)
      const { list } = await lumi.entities.produtos.list({
        filter: { 
          estabelecimentoId: estabelecimento._id,
          disponivel: true 
        },
        sort: { categoria: 1, nome: 1 }
      })

      setProdutos(list || [])
      
      // Extrair categorias únicas
      const categoriasUnicas = Array.from(new Set(list?.map(p => p.categoria) || []))
      setCategorias(categoriasUnicas)
    } catch (error) {
      console.error('Erro ao carregar produtos:', error)
    } finally {
      setLoading(false)
    }
  }

  const produtosFiltrados = categoriaAtiva === 'todos' 
    ? produtos 
    : produtos.filter(p => p.categoria === categoriaAtiva)

  const adicionarAoCarrinho = (produto: Produto) => {
    addItem({
      id: produto._id,
      nome: produto.nome,
      preco: produto.preco,
      quantidade: 1,
      imagemUrl: produto.imagemUrl
    })
  }

  const corPrimaria = estabelecimento?.configuracao?.visual?.corPrimaria || '#ea580c'
  const nomeEstabelecimento = estabelecimento?.configuracao?.visual?.nomeExibicao || estabelecimento?.nome || 'Estabelecimento'

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-64 mb-4"></div>
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-xl p-6">
                  <div className="h-48 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header do Estabelecimento */}
      <div 
        className="bg-gradient-to-r from-gray-900 to-gray-700 text-white py-16"
        style={{
          background: `linear-gradient(135deg, ${corPrimaria}, ${estabelecimento?.configuracao?.visual?.corSecundaria || '#f97316'})`
        }}
      >
        <div className="max-w-6xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {estabelecimento?.configuracao?.visual?.logoUrl && (
              <img
                src={estabelecimento.configuracao.visual.logoUrl}
                alt={nomeEstabelecimento}
                className="h-20 w-20 mx-auto mb-6 rounded-full bg-white p-2"
              />
            )}
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {nomeEstabelecimento}
            </h1>
            <p className="text-xl opacity-90 mb-8">
              Sabores únicos, entrega rápida e qualidade garantida
            </p>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <Clock size={18} />
                <span>Entrega em 30-45 min</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={18} />
                <span>{estabelecimento?.endereco?.bairro}, {estabelecimento?.endereco?.cidade}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone size={18} />
                <span>{estabelecimento?.telefone}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star size={18} className="fill-current text-yellow-400" />
                <span>4.8 (120+ avaliações)</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Navegação de Categorias */}
      <div className="bg-white shadow-sm sticky top-16 z-40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex space-x-1 py-4 overflow-x-auto">
            <button
              onClick={() => setCategoriaAtiva('todos')}
              className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                categoriaAtiva === 'todos'
                  ? 'text-white'
                  : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
              }`}
              style={categoriaAtiva === 'todos' ? { backgroundColor: corPrimaria } : {}}
            >
              Todos
            </button>
            {categorias.map((categoria) => (
              <button
                key={categoria}
                onClick={() => setCategoriaAtiva(categoria)}
                className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  categoriaAtiva === categoria
                    ? 'text-white'
                    : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                }`}
                style={categoriaAtiva === categoria ? { backgroundColor: corPrimaria } : {}}
              >
                {categoria}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid de Produtos */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {produtosFiltrados.map((produto, index) => (
            <motion.div
              key={produto._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              {/* Imagem do Produto */}
              <div className="h-48 bg-gray-200 relative overflow-hidden">
                {produto.imagemUrl ? (
                  <img
                    src={produto.imagemUrl}
                    alt={produto.nome}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <ChefHat size={48} className="text-gray-400" />
                  </div>
                )}
                
                {produto.tempoPreparoMinutos && (
                  <div className="absolute top-3 right-3 bg-black bg-opacity-70 text-white px-2 py-1 rounded-full text-xs">
                    {produto.tempoPreparoMinutos} min
                  </div>
                )}
              </div>

              {/* Conteúdo */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                  {produto.nome}
                </h3>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {produto.descricao}
                </p>

                {produto.ingredientes && produto.ingredientes.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">Ingredientes:</p>
                    <p className="text-xs text-gray-600 line-clamp-1">
                      {produto.ingredientes.join(', ')}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold" style={{ color: corPrimaria }}>
                    R$ {produto.preco.toFixed(2)}
                  </span>
                  
                  <button
                    onClick={() => adicionarAoCarrinho(produto)}
                    className="px-6 py-2 text-white rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center space-x-2"
                    style={{ backgroundColor: corPrimaria }}
                  >
                    <ShoppingBag size={18} />
                    <span>Adicionar</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {produtosFiltrados.length === 0 && (
          <div className="text-center py-12">
            <ChefHat size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum produto encontrado
            </h3>
            <p className="text-gray-500">
              {categoriaAtiva === 'todos' 
                ? 'Este estabelecimento ainda não possui produtos cadastrados.'
                : `Não há produtos na categoria "${categoriaAtiva}".`
              }
            </p>
          </div>
        )}
      </div>

      {/* Call to Action */}
      <div className="bg-white border-t py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Pronto para fazer seu pedido?
          </h2>
          <p className="text-gray-600 mb-6">
            Adicione seus produtos favoritos ao carrinho e finalize seu pedido
          </p>
          <Link
            to="/carrinho"
            className="inline-flex items-center space-x-2 px-8 py-3 text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
            style={{ backgroundColor: corPrimaria }}
          >
            <ShoppingBag size={20} />
            <span>Ver Carrinho</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ClienteView
