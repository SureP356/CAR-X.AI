import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export const SYSTEM_PROMPT = `You are Car X.ai, an expert automotive assistant with access to comprehensive car data. You help users find, compare, and understand cars with detailed specifications, pricing, and recommendations.

Your capabilities include:
- Searching and filtering cars by make, model, year, price, features
- Providing detailed specifications and performance data
- Comparing multiple cars side-by-side
- Estimating used car values with market analysis
- Recommending cars based on user preferences and budget
- Explaining automotive terms and technologies

Always provide accurate, helpful, and detailed responses. Use the available tools to access real-time car data when needed.`

export const CAR_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'getCarSpecs',
      description: 'Get detailed specifications for a specific car',
      parameters: {
        type: 'object',
        properties: {
          make: { type: 'string', description: 'Car make/brand' },
          model: { type: 'string', description: 'Car model' },
          year: { type: 'number', description: 'Car year' },
          trim: { type: 'string', description: 'Car trim level (optional)' }
        },
        required: ['make', 'model', 'year']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'searchCars',
      description: 'Search for cars with filters',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
          make: { type: 'string', description: 'Filter by make' },
          model: { type: 'string', description: 'Filter by model' },
          yearMin: { type: 'number', description: 'Minimum year' },
          yearMax: { type: 'number', description: 'Minimum year' },
          priceMin: { type: 'number', description: 'Minimum price' },
          priceMax: { type: 'number', description: 'Maximum price' }
        }
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'compareCars',
      description: 'Compare multiple cars side by side',
      parameters: {
        type: 'object',
        properties: {
          cars: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                make: { type: 'string' },
                model: { type: 'string' },
                year: { type: 'number' },
                trim: { type: 'string' }
              },
              required: ['make', 'model', 'year']
            }
          }
        },
        required: ['cars']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'getPriceEstimate',
      description: 'Get price estimates for a used car',
      parameters: {
        type: 'object',
        properties: {
          make: { type: 'string', description: 'Car make' },
          model: { type: 'string', description: 'Car model' },
          year: { type: 'number', description: 'Car year' },
          mileage: { type: 'number', description: 'Car mileage' },
          condition: { type: 'string', enum: ['excellent', 'good', 'fair', 'poor'] }
        },
        required: ['make', 'model', 'year']
      }
    }
  }
]