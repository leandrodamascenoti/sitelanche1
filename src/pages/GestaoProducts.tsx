
import React, { useState, useEffect } from 'react'
import {Plus, Edit, Trash2, Search, Filter, Save, X} from 'lucide-react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface Produto {
  _id: string
  nome: string
  descricao: string
  preco: number
  categoria: string
  imagem?: string
  disponivel: boolean
  destaque?: boolean
  ingredientes?: string[]
}

const categorias = [
  'hamburgueres',
  'combos', 
  'bebidas',
  'sobremesas',
  'acompanhamentos'
]

const GestaoProducts: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null)
  const [filtroCategoria, setFiltroCategoria] = useState('todos')
  const [busca, setBusca] = useState('')

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    preco: '',
    categoria: 'hamburgueres',
    imagem: '',
    disponivel: true,
    destaque: false,
    ingredientes: ''
  })

  useEffect(() => {
    fetchProdutos()
  }, [])

  const fetchProdutos = async () => {
    try {
      setLoading(true)
      const { list } = await lumi.entities.produtos.list({
        sort: { categoria: 1, nome: 1 }
      })
      setProdutos(list || [])
    } catch (error) {
      console.error('Erro ao carregar produtos:', error)
      toast.error('Erro ao carregar produtos')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.nome || !formData.descricao || !formData.preco) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    try {
      const produtoData = {
        nome: formData.nome,
        descricao: formData.descricao,
        preco: parseFloat(formData.preco),
        categoria: formData.categoria,
        imagem: formData.imagem || undefined,
        disponivel: formData.disponivel,
        destaque: formData.destaque,
        ingredientes: formData.ingredientes 
          ? formData.ingredientes.split(',').map(i => i.trim()).filter(i => i)
          : [],
        criador: 'admin',
        criadoEm: new Date().toISOString(),
        atualizadoEm: new Date().toISOString()
      }

      if (editingProduct) {
        await lumi.entities.produtos.update(editingProduct._id, {
          ...produtoData,
          atualizadoEm: new Date().toISOString()
        })
        toast.success('Produto atualizado com sucesso!')
      } else {
        await lumi.entities.produtos.create(produtoData)
        toast.success('Produto criado com sucesso!')
      }

      resetForm()
      fetchProdutos()
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
      toast.error('Erro ao salvar produto')
    }
  }

  const handleEdit = (produto: Produto) => {
    setEditingProduct(produto)
    setFormData({
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco.toString(),
      categoria: produto.categoria,
      imagem: produto.imagem || '',
      disponivel: produto.disponivel,
      destaque: produto.destaque || false,
      ingredientes: produto.ingredientes?.join(', ') || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (produto: Produto) => {
    if (!confirm(`Tem certeza que deseja excluir "${produto.nome}"?`)) {
      return
    }

    try {
      await lumi.entities.produtos.delete(produto._id)
      toast.success('Produto excluído com sucesso!')
      fetchProdutos()
    } catch (error) {
      console.error('Erro ao excluir produto:', error)
      toast.error('Erro ao excluir produto')
    }
  }

  const resetForm = () => {
    setFormData({
      nome: '',
      descricao: '',
      preco: '',
      categoria: 'hamburgueres',
      imagem: '',
      disponivel: true,
      destaque: false,
      ingredientes: ''
    })
    setEditingProduct(null)
    setShowForm(false)
  }

  const produtosFiltrados = produtos.filter(produto => {
    const matchCategoria = filtroCategoria === 'todos' || produto.categoria === filtroCategoria
    const matchBusca = produto.nome.toLowerCase().includes(busca.toLowerCase()) ||
                      produto.descricao.toLowerCase().includes(busca.toLowerCase())
    return matchCategoria && matchBusca
  })

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Gestão de Produtos
            </h1>
            <p className="text-gray-600">
              Gerencie o cardápio do seu restaurante
            </p>
          </div>
          
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Produto</span>
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>

            {/* Filtro por categoria */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="todos">Todas as categorias</option>
                {categorias.map(categoria => (
                  <option key={categoria} value={categoria}>
                    {categoria.charAt(0).toUpperCase() + categoria.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Produtos */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg animate-pulse">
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
            <Package className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum produto encontrado
            </h3>
            <p className="text-gray-500">
              {produtos.length === 0 
                ? 'Comece criando seu primeiro produto'
                : 'Tente ajustar os filtros'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {produtosFiltrados.map((produto) => (
              <div key={produto._id} className="bg-white rounded-xl shadow-lg overflow-hidden group">
                <div className="relative">
                  <img
                    src={produto.imagem || 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg'}
                    alt={produto.nome}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 right-4 flex space-x-2">
                    {produto.destaque && (
                      <span className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        Destaque
                      </span>
                    )}
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      produto.disponivel 
                        ? 'bg-green-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      {produto.disponivel ? 'Disponível' : 'Indisponível'}
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="mb-4">
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full capitalize">
                      {produto.categoria}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold mb-2">{produto.nome}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{produto.descricao}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-bold text-orange-600">
                      R$ {produto.preco.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(produto)}
                      className="flex-1 flex items-center justify-center space-x-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit size={16} />
                      <span>Editar</span>
                    </button>
                    
                    <button
                      onClick={() => handleDelete(produto)}
                      className="flex-1 flex items-center justify-center space-x-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal de Formulário */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">
                    {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                  </h2>
                  <button
                    onClick={resetForm}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Produto *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nome}
                      onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                      className="input-field"
                      placeholder="Ex: X-Burger Clássico"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preço *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.preco}
                      onChange={(e) => setFormData(prev => ({ ...prev, preco: e.target.value }))}
                      className="input-field"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição *
                  </label>
                  <textarea
                    required
                    value={formData.descricao}
                    onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Descreva o produto..."
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria *
                    </label>
                    <select
                      required
                      value={formData.categoria}
                      onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
                      className="input-field"
                    >
                      {categorias.map(categoria => (
                        <option key={categoria} value={categoria}>
                          {categoria.charAt(0).toUpperCase() + categoria.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL da Imagem
                    </label>
                    <input
                      type="url"
                      value={formData.imagem}
                      onChange={(e) => setFormData(prev => ({ ...prev, imagem: e.target.value }))}
                      className="input-field"
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ingredientes (separados por vírgula)
                  </label>
                  <input
                    type="text"
                    value={formData.ingredientes}
                    onChange={(e) => setFormData(prev => ({ ...prev, ingredientes: e.target.value }))}
                    className="input-field"
                    placeholder="pão, carne, queijo, alface, tomate"
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.disponivel}
                      onChange={(e) => setFormData(prev => ({ ...prev, disponivel: e.target.checked }))}
                      className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Produto disponível</span>
                  </label>
                  
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.destaque}
                      onChange={(e) => setFormData(prev => ({ ...prev, destaque: e.target.checked }))}
                      className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Produto em destaque</span>
                  </label>
                </div>
                
                <div className="flex space-x-4 pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  >
                    <Save size={16} />
                    <span>{editingProduct ? 'Atualizar' : 'Criar'} Produto</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 btn-secondary"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default GestaoProducts
