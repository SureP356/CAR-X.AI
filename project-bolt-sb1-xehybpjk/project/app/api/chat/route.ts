import { NextRequest, NextResponse } from 'next/server'
import { openai, SYSTEM_PROMPT, CAR_TOOLS } from '@/lib/openai'
import { prisma } from '@/lib/prisma'
import { ratelimit } from '@/lib/redis'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const { success } = await ratelimit.limit(request.ip || 'anonymous')
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' }, 
        { status: 429 }
      )
    }

    const { messages } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      )
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ],
      tools: CAR_TOOLS,
      tool_choice: 'auto',
      temperature: 0.7,
      max_tokens: 1000
    })

    const response = completion.choices[0]?.message

    if (response?.tool_calls) {
      // Handle tool calls
      const toolResults = await Promise.all(
        response.tool_calls.map(async (toolCall) => {
          try {
            const { name, arguments: args } = toolCall.function
            const parsedArgs = JSON.parse(args)

            switch (name) {
              case 'getCarSpecs':
                return await getCarSpecs(parsedArgs)
              case 'searchCars':
                return await searchCars(parsedArgs)
              case 'compareCars':
                return await compareCars(parsedArgs)
              case 'getPriceEstimate':
                return await getPriceEstimate(parsedArgs)
              default:
                return { error: 'Unknown tool' }
            }
          } catch (error) {
            console.error('Tool execution error:', error)
            return { error: 'Tool execution failed' }
          }
        })
      )

      // Create follow-up completion with tool results
      const followUpCompletion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
          response,
          ...toolResults.map((result, index) => ({
            role: 'tool' as const,
            content: JSON.stringify(result),
            tool_call_id: response.tool_calls![index].id
          }))
        ],
        temperature: 0.7,
        max_tokens: 1000
      })

      return NextResponse.json({
        message: followUpCompletion.choices[0]?.message?.content || 'No response generated'
      })
    }

    return NextResponse.json({
      message: response?.content || 'No response generated'
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Tool implementations
async function getCarSpecs(args: { make: string; model: string; year: number; trim?: string }) {
  const { make, model, year, trim } = args

  const carData = await prisma.carModel.findFirst({
    where: {
      make: { name: { equals: make, mode: 'insensitive' } },
      name: { contains: model, mode: 'insensitive' }
    },
    include: {
      make: true,
      years: {
        where: { year },
        include: {
          trims: {
            ...(trim && { where: { name: { contains: trim, mode: 'insensitive' } } }),
            include: {
              priceEstimates: {
                where: { currency: 'USD' },
                take: 1
              }
            }
          }
        }
      }
    }
  })

  if (!carData) {
    return { error: 'Car not found' }
  }

  const yearData = carData.years[0]
  const trimData = yearData?.trims[0]

  return {
    make: carData.make.name,
    model: carData.name,
    year,
    trim: trimData?.name,
    specs: {
      engine: trimData?.engine,
      transmission: trimData?.transmission,
      drivetrain: trimData?.drivetrain,
      horsepower: trimData?.horsepower,
      torque: trimData?.torque,
      fuelType: trimData?.fuelType,
      fuelEconomyCity: trimData?.fuelEconomyCity,
      fuelEconomyHwy: trimData?.fuelEconomyHwy,
      seatingCapacity: trimData?.seatingCapacity,
      cargoCapacity: trimData?.cargoCapacity,
      weight: trimData?.weight,
      length: trimData?.length,
      width: trimData?.width,
      height: trimData?.height
    },
    pricing: trimData?.priceEstimates[0] ? {
      low: trimData.priceEstimates[0].p10Price,
      median: trimData.priceEstimates[0].p50Price,
      high: trimData.priceEstimates[0].p90Price,
      currency: trimData.priceEstimates[0].currency
    } : null
  }
}

async function searchCars(args: any) {
  const { query, make, model, yearMin, yearMax, priceMin, priceMax } = args

  const where: any = {}
  
  if (query) {
    where.OR = [
      { make: { name: { contains: query, mode: 'insensitive' } } },
      { name: { contains: query, mode: 'insensitive' } },
    ]
  }

  if (make) {
    where.make = { name: { equals: make, mode: 'insensitive' } }
  }

  if (model) {
    where.name = { contains: model, mode: 'insensitive' }
  }

  const cars = await prisma.carModel.findMany({
    where,
    include: {
      make: true,
      years: {
        where: {
          ...(yearMin && { year: { gte: yearMin } }),
          ...(yearMax && { year: { lte: yearMax } })
        },
        include: {
          trims: {
            include: {
              priceEstimates: {
                where: { 
                  currency: 'USD',
                  ...(priceMin && { p50Price: { gte: priceMin } }),
                  ...(priceMax && { p50Price: { lte: priceMax } })
                },
                take: 1
              }
            },
            take: 1
          }
        },
        orderBy: { year: 'desc' },
        take: 3
      }
    },
    take: 10
  })

  return cars.map(car => ({
    make: car.make.name,
    model: car.name,
    years: car.years.map(y => y.year),
    latestPrice: car.years[0]?.trims[0]?.priceEstimates[0]
  }))
}

async function compareCars(args: { cars: Array<{ make: string; model: string; year: number; trim?: string }> }) {
  const comparisons = await Promise.all(
    args.cars.map(async (car) => {
      const result = await getCarSpecs(car)
      return { ...car, ...result }
    })
  )

  return comparisons
}

async function getPriceEstimate(args: { make: string; model: string; year: number; mileage?: number; condition?: string }) {
  const { make, model, year, mileage, condition } = args

  const estimate = await prisma.priceEstimate.findFirst({
    where: {
      trim: {
        year: {
          year,
          model: {
            make: { name: { equals: make, mode: 'insensitive' } },
            name: { contains: model, mode: 'insensitive' }
          }
        }
      },
      currency: 'USD',
      ...(condition && { condition })
    },
    include: {
      trim: {
        include: {
          year: {
            include: {
              model: {
                include: { make: true }
              }
            }
          }
        }
      }
    }
  })

  if (!estimate) {
    return { error: 'Price estimate not available' }
  }

  // Apply mileage and condition adjustments (simplified)
  let adjustmentFactor = 1.0
  
  if (condition) {
    const conditionFactors = {
      excellent: 1.1,
      good: 1.0,
      fair: 0.85,
      poor: 0.7
    }
    adjustmentFactor *= conditionFactors[condition as keyof typeof conditionFactors] || 1.0
  }

  if (mileage) {
    const age = new Date().getFullYear() - year
    const expectedMileage = age * 12000 // 12k miles per year average
    const mileageDiff = mileage - expectedMileage
    
    if (mileageDiff > 0) {
      adjustmentFactor *= Math.max(0.7, 1 - (mileageDiff / 100000) * 0.3)
    } else {
      adjustmentFactor *= Math.min(1.2, 1 + Math.abs(mileageDiff) / 100000 * 0.2)
    }
  }

  return {
    car: `${estimate.trim.year.model.make.name} ${estimate.trim.year.model.name} ${year}`,
    estimates: {
      low: Math.round(estimate.p10Price * adjustmentFactor),
      median: Math.round(estimate.p50Price * adjustmentFactor),
      high: Math.round(estimate.p90Price * adjustmentFactor),
      currency: estimate.currency
    },
    factors: {
      condition: condition || 'good',
      mileage: mileage || 'average',
      adjustmentFactor: Math.round(adjustmentFactor * 100) / 100
    }
  }
}