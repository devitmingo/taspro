'use client'

import { AuthProvider } from '@/context/AuthContext'
import { BookingProvider } from '@/context/BookingContext'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <BookingProvider>
        {children}
      </BookingProvider>
    </AuthProvider>
  )
}