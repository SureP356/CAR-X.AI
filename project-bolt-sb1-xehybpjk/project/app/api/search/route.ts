import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ratelimit } from '@/lib/redis'

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const { success } = await ratelimit.limit(request.ip || 'anonymous')
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' }, 
        { status: 429 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q') || ''
    const make = searchParams.get('make')
    const model = searchParams.get('model')
    const yearMin = searchParams.get('yearMin') ? parseInt(searchParams.get('yearMin')!) : undefined
    const yearMax = searchParams.get('yearMax') ? parseInt(searchParams.get('yearMax')!) : undefined
    const priceMin = searchParams.get('priceMin') ? parseInt(searchParams.get('priceMin')!) : undefined
    const priceMax = searchParams.get('priceMax') ? parseInt(searchParams.get('priceMax')!) : undefined
    const fuelType = searchParams.get('fuelType')
    const transmission = searchParams.get('transmission')
    const bodyType = searchParams.get('bodyType')
    const sort = searchParams.get('sort') || 'relevance'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '24')

    // Build where clause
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

    if (yearMin || yearMax) {
      where.years = {
        some: {
          year: {
            ...(yearMin && { gte: yearMin }),
            ...(yearMax && { lte: yearMax })
          }
        }
      }
    }

    if (fuelType || transmission || priceMin || priceMax) {
      where.years = {
        ...where.years,
        some: {
          ...where.years?.some,
          trims: {
            some: {
              ...(fuelType && { fuelType: { equals: fuelType, mode: 'insensitive' } }),
              ...(transmission && { transmission: { contains: transmission, mode: 'insensitive' } }),
              ...(priceMin || priceMax) && {
                priceEstimates: {
                  some: {
                    ...(priceMin && { p50Price: { gte: priceMin } }),
                    ...(priceMax && { p50Price: { lte: priceMax } })
                  }
                }
              }
            }
          }
        }
      }
    }

    if (bodyType) {
      where.bodyType = { equals: bodyType, mode: 'insensitive' }
    }

    // Build orderBy clause
    let orderBy: any = {}
    
    switch (sort) {
      case 'price_low':
        orderBy = { years: { _count: 'desc' } } // Simplified, should order by price
        break
      case 'price_high':
        orderBy = { years: { _count: 'desc' } } // Simplified, should order by price desc
        break
      case 'year_new':
        orderBy = { createdAt: 'desc' }
        break
      case 'year_old':
        orderBy = { createdAt: 'asc' }
        break
      case 'make':
        orderBy = { make: { name: 'asc' } }
        break
      default:
        orderBy = { make: { name: 'asc' } }
    }

    // Execute search
    const [models, total] = await Promise.all([
      prisma.carModel.findMany({
        where,
        include: {
          make: true,
          years: {
            include: {
              trims: {
                include: {
                  priceEstimates: {
                    where: { currency: 'USD' },
                    take: 1
                  }
                },
                take: 1
              }
            },
            orderBy: { year: 'desc' },
            take: 1
          },
          images: {
            where: { isPrimary: true },
            take: 1
          }
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.carModel.count({ where })
    ])

    // Transform to response format
    const cars = models.map(model => {
      const latestYear = model.years[0]
      const trim = latestYear?.trims[0]
      const priceEstimate = trim?.priceEstimates[0]
      const primaryImage = model.images[0]

      return {
        id: trim?.id || model.id,
        make: model.make.name,
        model: model.name,
        year: latestYear?.year || new Date().getFullYear(),
        trim: trim?.name || 'Base',
        imageUrl: primaryImage?.url,
        price: priceEstimate ? {
          p10: priceEstimate.p10Price,
          p50: priceEstimate.p50Price,
          p90: priceEstimate.p90Price,
          currency: priceEstimate.currency
        } : undefined,
        specs: {
          fuelType: trim?.fuelType,
          horsepower: trim?.horsepower,
          seatingCapacity: trim?.seatingCapacity,
          transmission: trim?.transmission,
          fuelEconomyCity: trim?.fuelEconomyCity,
          fuelEconomyHwy: trim?.fuelEconomyHwy
        }
      }
    })

    return NextResponse.json({
      cars,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    })

  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}