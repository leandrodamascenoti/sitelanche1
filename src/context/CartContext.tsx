
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface CartItem {
  id: string
  nome: string
  preco: number
  quantidade: number
  imagem?: string
  observacoes?: string
  opcoesSelecionadas?: string[]
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantidade'>) => void
  updateQuantity: (id: string, quantidade: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
  total: number
  itemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart deve ser usado dentro de CartProvider')
  }
  return context
}

interface CartProviderProps {
  children: ReactNode
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([])

  // Carregar carrinho do localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('carrinho')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (error) {
        console.error('Erro ao carregar carrinho:', error)
      }
    }
  }, [])

  // Salvar carrinho no localStorage
  useEffect(() => {
    localStorage.setItem('carrinho', JSON.stringify(items))
  }, [items])

  const addItem = (newItem: Omit<CartItem, 'quantidade'>) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => 
        item.id === newItem.id && 
        JSON.stringify(item.opcoesSelecionadas) === JSON.stringify(newItem.opcoesSelecionadas)
      )
      
      if (existingItem) {
        return prevItems.map(item =>
          item.id === newItem.id && 
          JSON.stringify(item.opcoesSelecionadas) === JSON.stringify(newItem.opcoesSelecionadas)
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        )
      }
      
      return [...prevItems, { ...newItem, quantidade: 1 }]
    })
  }

  const updateQuantity = (id: string, quantidade: number) => {
    if (quantidade <= 0) {
      removeItem(id)
      return
    }
    
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, quantidade } : item
      )
    )
  }

  const removeItem = (id: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id))
  }

  const clearCart = () => {
    setItems([])
  }

  const total = items.reduce((sum, item) => sum + (item.preco * item.quantidade), 0)
  const itemCount = items.reduce((sum, item) => sum + item.quantidade, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        total,
        itemCount
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
