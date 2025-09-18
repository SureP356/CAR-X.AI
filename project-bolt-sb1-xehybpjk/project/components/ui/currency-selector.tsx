'use client'

import { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { exchangeRateAPI } from '@/lib/exchange-rates'

interface CurrencySelectorProps {
  value: string
  onValueChange: (value: string) => void
  className?: string
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'Fr',
  CNY: '¥',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
}

export function CurrencySelector({ value, onValueChange, className }: CurrencySelectorProps) {
  const [currencies] = useState(exchangeRateAPI.getSupportedCurrencies())

  // Detect user's currency from geolocation (simplified)
  useEffect(() => {
    if (!value) {
      const detectCurrency = () => {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
        const region = timezone.split('/')[0]
        
        const regionCurrencies: Record<string, string> = {
          Europe: 'EUR',
          America: 'USD',
          Asia: 'USD',
          Australia: 'AUD'
        }
        
        return regionCurrencies[region] || 'USD'
      }
      
      onValueChange(detectCurrency())
    }
  }, [value, onValueChange])

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
        <SelectValue placeholder="Currency" />
      </SelectTrigger>
      <SelectContent>
        {currencies.map((currency) => (
          <SelectItem key={currency} value={currency}>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-sm">
                {CURRENCY_SYMBOLS[currency] || currency}
              </span>
              <span>{currency}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}