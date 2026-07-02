import AppRoutes from './routes/AppRoutes'
import { Toaster } from 'react-hot-toast'

function App() {
  return (
    <>
      {/* Toast notifications handler */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-900 dark:text-gray-100 dark:border dark:border-gray-800 shadow-premium',
          duration: 4000,
          style: {
            borderRadius: '12px',
            fontFamily: 'Outfit, sans-serif',
          },
        }}
      />
      
      {/* Central app routing */}
      <AppRoutes />
    </>
  )
}

export default App
