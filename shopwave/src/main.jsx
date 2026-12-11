import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import RealtimeSync from './api/RealtimeSync'
import { CartProvider } from './store/CartContext'
import { WishlistProvider } from './store/WishlistContext'
import './styles.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <WishlistProvider>
          <CartProvider>
            <RealtimeSync />
            <App />
          </CartProvider>
        </WishlistProvider>
      </HashRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
