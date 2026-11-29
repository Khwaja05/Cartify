import { useContext } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-cobalt" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
            Checking session
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
