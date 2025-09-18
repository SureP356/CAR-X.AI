'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent } from '@/components/ui/card'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

interface SearchFilters {
  make?: string
  model?: string
  yearMin?: number
  yearMax?: number
  priceMin?: number
  priceMax?: number
  fuelType?: string
  transmission?: string
  bodyType?: string
}

interface CarSearchProps {
  initialQuery?: string
  initialFilters?: SearchFilters
  onSearch: (query: string, filters: SearchFilters) => void
}

export function CarSearch({ initialQuery = '', initialFilters = {}, onSearch }: CarSearchProps) {
  const [query, setQuery] = useState(initialQuery)
  const [filters, setFilters] = useState<SearchFilters>(initialFilters)
  const [makes, setMakes] = useState<string[]>([])
  const [models, setModels] = useState<string[]>([])
  const router = useRouter()

  const currentYear = new Date().getFullYear()
  const yearRange = [1950, currentYear]
  const priceRange = [0, 200000]

  useEffect(() => {
    // Fetch available makes
    fetch('/api/cars/makes')
      .then(res => res.json())
      .then(data => setMakes(data))
  }, [])

  useEffect(() => {
    // Fetch models when make changes
    if (filters.make) {
      fetch(`/api/cars/models?make=${filters.make}`)
        .then(res => res.json())
        .then(data => setModels(data))
    } else {
      setModels([])
    }
  }, [filters.make])

  const handleSearch = () => {
    onSearch(query, filters)
    
    // Update URL with search params
    const searchParams = new URLSearchParams()
    if (query) searchParams.set('q', query)
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.set(key, value.toString())
      }
    })
    
    router.push(`/search?${searchParams.toString()}`)
  }

  const clearFilter = (key: keyof SearchFilters) => {
    setFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[key]
      return newFilters
    })
  }

  const clearAllFilters = () => {
    setFilters({})
  }

  const activeFiltersCount = Object.keys(filters).length

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search for cars (e.g., 'Toyota Camry', 'luxury SUV', 'fuel efficient')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="pl-10 pr-24 h-12 text-lg"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex space-x-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="relative">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="destructive" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[400px] sm:w-[540px]">
              <SheetHeader>
                <SheetTitle>Search Filters</SheetTitle>
                <SheetDescription>
                  Refine your search with advanced filters
                </SheetDescription>
              </SheetHeader>
              
              <div className="grid gap-6 py-6">
                {/* Make */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Make</label>
                  <Select value={filters.make} onValueChange={(value) => setFilters(prev => ({ ...prev, make: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any make" />
                    </SelectTrigger>
                    <SelectContent>
                      {makes.map(make => (
                        <SelectItem key={make} value={make}>{make}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Model */}
                {filters.make && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Model</label>
                    <Select value={filters.model} onValueChange={(value) => setFilters(prev => ({ ...prev, model: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Any model" />
                      </SelectTrigger>
                      <SelectContent>
                        {models.map(model => (
                          <SelectItem key={model} value={model}>{model}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Year Range */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Year Range</label>
                  <div className="px-3">
                    <Slider
                      value={[filters.yearMin || yearRange[0], filters.yearMax || yearRange[1]]}
                      onValueChange={([min, max]) => setFilters(prev => ({ ...prev, yearMin: min, yearMax: max }))}
                      max={yearRange[1]}
                      min={yearRange[0]}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                      <span>{filters.yearMin || yearRange[0]}</span>
                      <span>{filters.yearMax || yearRange[1]}</span>
                    </div>
                  </div>
                </div>

                {/* Price Range */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Price Range (USD)</label>
                  <div className="px-3">
                    <Slider
                      value={[filters.priceMin || priceRange[0], filters.priceMax || priceRange[1]]}
                      onValueChange={([min, max]) => setFilters(prev => ({ ...prev, priceMin: min, priceMax: max }))}
                      max={priceRange[1]}
                      min={priceRange[0]}
                      step={5000}
                      className="w-full"
                    />
                    <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                      <span>${(filters.priceMin || priceRange[0]).toLocaleString()}</span>
                      <span>${(filters.priceMax || priceRange[1]).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Fuel Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Fuel Type</label>
                  <Select value={filters.fuelType} onValueChange={(value) => setFilters(prev => ({ ...prev, fuelType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any fuel type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gasoline">Gasoline</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="plugin-hybrid">Plugin Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Transmission */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Transmission</label>
                  <Select value={filters.transmission} onValueChange={(value) => setFilters(prev => ({ ...prev, transmission: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="automatic">Automatic</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="cvt">CVT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Body Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Body Type</label>
                  <Select value={filters.bodyType} onValueChange={(value) => setFilters(prev => ({ ...prev, bodyType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any body type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedan">Sedan</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="coupe">Coupe</SelectItem>
                      <SelectItem value="hatchback">Hatchback</SelectItem>
                      <SelectItem value="wagon">Wagon</SelectItem>
                      <SelectItem value="convertible">Convertible</SelectItem>
                      <SelectItem value="pickup">Pickup Truck</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex space-x-3">
                  <Button onClick={clearAllFilters} variant="outline" className="flex-1">
                    Clear All
                  </Button>
                  <Button onClick={handleSearch} className="flex-1">
                    Apply Filters
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          <Button onClick={handleSearch}>
            Search
          </Button>
        </div>
      </div>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <Card>
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {Object.entries(filters).map(([key, value]) => (
                  <Badge key={key} variant="secondary" className="px-3 py-1">
                    {key}: {value}
                    <button
                      onClick={() => clearFilter(key as keyof SearchFilters)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                Clear All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}