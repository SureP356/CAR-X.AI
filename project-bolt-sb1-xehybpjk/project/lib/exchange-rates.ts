interface ExchangeRateResponse {
  base: string
  date: string
  rates: Record<string, number>
}

export class ExchangeRateAPI {
  private baseUrl = 'https://api.exchangerate.host'

  async getLatestRates(base: string = 'USD'): Promise<Record<string, number>> {
    try {
      const response = await fetch(`${this.baseUrl}/latest?base=${base}`)
      const data: ExchangeRateResponse = await response.json()
      return data.rates || {}
    } catch (error) {
      console.error('Error fetching exchange rates:', error)
      return {}
    }
  }

  async convertPrice(amount: number, from: string, to: string): Promise<number> {
    if (from === to) return amount

    try {
      const response = await fetch(`${this.baseUrl}/convert?from=${from}&to=${to}&amount=${amount}`)
      const data = await response.json()
      return data.result || amount
    } catch (error) {
      console.error('Error converting price:', error)
      return amount
    }
  }

  getSupportedCurrencies(): string[] {
    return [
      'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
      'SEK', 'NZD', 'MXN', 'SGD', 'HKD', 'NOK', 'TRY', 'RUB',
      'INR', 'BRL', 'ZAR', 'KRW', 'DKK', 'PLN', 'CZK', 'HUF'
    ]
  }
}

export const exchangeRateAPI = new ExchangeRateAPI()