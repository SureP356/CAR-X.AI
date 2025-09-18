'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { CarSearch } from '@/components/search/car-search'
import { CarCard } from '@/components/car/car-card'
import { CurrencySelector } from '@/components/ui/currency-selector'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LayoutGrid, List, Filter, SortAsc } from 'lucide-react'

interface Car {
  id: string
  make: string
  model: string
  year: number
  trim: string
  imageUrl?: string
  price?: {
    p10: number
    p50: number
    p90: number
    currency: string
  }
  specs: {
    fuelType?: string
    horsepower?: number
    seatingCapacity?: number
    transmission?: string
    fuelEconomyCity?: number
    fuelEconomyHwy?: number
  }
}

function SearchPageContent() {
  const searchParams = useSearchParams()
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(false)
  const [currency, setCurrency] = useState('USD')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState('relevance')
  const [compareList, setCompareList] = useState<string[]>([])
  const [totalResults, setTotalResults] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)

  const initialQuery = searchParams.get('q') || ''
  const initialFilters = {
    make: searchParams.get('make') || undefined,
    model: searchParams.get('model') || undefined,
    yearMin: searchParams.get('yearMin') ? parseInt(searchParams.get('yearMin')!) : undefined,
    yearMax: searchParams.get('yearMax') ? parseInt(searchParams.get('yearMax')!) : undefined,
    priceMin: searchParams.get('priceMin') ? parseInt(searchParams.get('priceMin')!) : undefined,
    priceMax: searchParams.get('priceMax') ? parseInt(searchParams.get('priceMax')!) : undefined,
    fuelType: searchParams.get('fuelType') || undefined,
    transmission: searchParams.get('transmission') || undefined,
    bodyType: searchParams.get('bodyType') || undefined,
  }

  const handleSearch = async (query: string, filters: any) => {
    setLoading(true)
    try {
      const searchParams = new URLSearchParams()
      if (query) searchParams.set('q', query)
      if (sortBy !== 'relevance') searchParams.set('sort', sortBy)
      searchParams.set('page', '1')
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.set(key, value.toString())
        }
      })

      const response = await fetch(`/api/search?${searchParams.toString()}`)
      const data = await response.json()
      
      setCars(data.cars || [])
      setTotalResults(data.total || 0)
      setCurrentPage(1)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompare = (carId: string) => {
    setCompareList(prev => {
      if (prev.includes(carId)) {
        return prev.filter(id => id !== carId)
      } else if (prev.length < 4) {
        return [...prev, carId]
      } else {
        // Replace oldest comparison
        return [...prev.slice(1), carId]
      }
    })
  }

  // Initial search on page load
  useEffect(() => {
    if (initialQuery || Object.values(initialFilters).some(v => v !== undefined)) {
      handleSearch(initialQuery, initialFilters)
    }
  }, [])

  // Search when sort changes
  useEffect(() => {
    if (cars.length > 0) {
      handleSearch(initialQuery, initialFilters)
    }
  }, [sortBy])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Search Section */}
        <div className="mb-8">
          <CarSearch
            initialQuery={initialQuery}
            initialFilters={initialFilters}
            onSearch={handleSearch}
          />
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-semibold">
              {loading ? 'Searching...' : `${totalResults.toLocaleString()} Cars Found`}
            </h2>
            
            {compareList.length > 0 && (
              <Badge variant="secondary" className="text-sm">
                {compareList.length} cars selected for comparison
              </Badge>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Currency Selector */}
            <CurrencySelector
              value={currency}
              onValueChange={setCurrency}
              className="w-24"
            />

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">
                  <div className="flex items-center">
                    <SortAsc className="mr-2 h-4 w-4" />
                    Relevance
                  </div>
                </SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="year_new">Year: Newest First</SelectItem>
                <SelectItem value="year_old">Year: Oldest First</SelectItem>
                <SelectItem value="make">Make A-Z</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="flex rounded-lg border">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Compare Bar */}
        {compareList.length > 0 && (
          <Card className="mb-6">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-medium">Compare Selected Cars:</span>
                  <Badge variant="outline">{compareList.length}/4</Badge>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCompareList([])}
                  >
                    Clear All
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      const compareUrl = `/compare?cars=${compareList.join(',')}`
                      window.open(compareUrl, '_blank')
                    }}
                    disabled={compareList.length < 2}
                  >
                    Compare Now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }>
            {Array.from({ length: 12 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="aspect-[4/3] w-full" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-6 w-1/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : cars.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }>
            {cars.map(car => (
              <CarCard
                key={car.id}
                car={car}
                currency={currency}
                onCompare={handleCompare}
                isComparing={compareList.includes(car.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="space-y-4">
                <div className="text-6xl">🔍</div>
                <h3 className="text-xl font-semibold">No cars found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or filters to find more results.
                </p>
                <Button onClick={() => handleSearch('', {})}>
                  Browse All Cars
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Load More */}
        {cars.length > 0 && cars.length < totalResults && (
          <div className="text-center mt-8">
            <Button
              variant="outline"
              onClick={() => {
                // Load next page
                setCurrentPage(prev => prev + 1)
              }}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Load More Cars'}
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageContent />
    </Suspense>
  )
}