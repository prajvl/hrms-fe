import { Construction } from 'lucide-react'
import { Link } from 'react-router-dom'

interface ComingSoonProps { module?: string }

export function ComingSoon({ module }: ComingSoonProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-20 h-20 bg-primary-50 rounded-3xl flex items-center justify-center mb-6">
        <Construction size={36} className="text-primary" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        {module ? `${module} Module` : 'This Module'} is Coming Soon
      </h2>
      <p className="text-gray-500 max-w-sm mb-8 text-sm">
        We're working hard to bring you this feature. Stay tuned for updates!
      </p>
      <Link to="/dashboard" className="btn-primary">
        Back to Dashboard
      </Link>
    </div>
  )
}
