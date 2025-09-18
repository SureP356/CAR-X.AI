'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Heart, GitCompare as Compare, Fuel, Gauge, Users, Calendar } from 'lucide-react'
import { formatPrice } from '@/components/ui/currency-selector'

interface CarCardProps {
  car: {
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
  currency?: string
  onCompare?: (carId: string) => void
  isComparing?: boolean
}

export function CarCard({ car, currency = 'USD', onCompare, isComparing = false }: CarCardProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [imageError, setImageError] = useState(false)

  const carUrl = `/car/${car.make.toLowerCase()}/${car.model.toLowerCase().replace(/\s+/g, '-')}/${car.year}/${car.trim.toLowerCase().replace(/\s+/g, '-')}`

  const defaultImage = `https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=400`

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={!imageError ? (car.imageUrl || defaultImage) : defaultImage}
          alt={`${car.make} ${car.model} ${car.year}`}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => setImageError(true)}
        />
        
        {/* Overlay Actions */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <Button
            size="sm"
            variant={isLiked ? "default" : "secondary"}
            className="h-8 w-8 p-0 rounded-full"
            onClick={() => setIsLiked(!isLiked)}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </Button>
          
          {onCompare && (
            <Button
              size="sm"
              variant={isComparing ? "default" : "secondary"}
              className="h-8 w-8 p-0 rounded-full"
              onClick={() => onCompare(car.id)}
            >
              <Compare className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Year Badge */}
        <Badge className="absolute top-3 left-3" variant="secondary">
          <Calendar className="h-3 w-3 mr-1" />
          {car.year}
        </Badge>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Title */}
          <div>
            <h3 className="font-semibold text-lg leading-tight">
              {car.make} {car.model}
            </h3>
            <p className="text-sm text-muted-foreground">{car.trim}</p>
          </div>

          {/* Price */}
          {car.price && (
            <div>
              <div className="text-2xl font-bold">
                {formatPrice(car.price.p50, currency)}
              </div>
              <div className="text-xs text-muted-foreground">
                Range: {formatPrice(car.price.p10, currency)} - {formatPrice(car.price.p90, currency)}
              </div>
            </div>
          )}

          {/* Key Specs */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {car.specs.horsepower && (
              <div className="flex items-center space-x-1">
                <Gauge className="h-3 w-3 text-muted-foreground" />
                <span>{car.specs.horsepower} HP</span>
              </div>
            )}
            
            {car.specs.fuelType && (
              <div className="flex items-center space-x-1">
                <Fuel className="h-3 w-3 text-muted-foreground" />
                <span className="capitalize">{car.specs.fuelType}</span>
              </div>
            )}
            
            {car.specs.seatingCapacity && (
              <div className="flex items-center space-x-1">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span>{car.specs.seatingCapacity} seats</span>
              </div>
            )}
            
            {(car.specs.fuelEconomyCity || car.specs.fuelEconomyHwy) && (
              <div className="text-muted-foreground">
                {car.specs.fuelEconomyCity && car.specs.fuelEconomyHwy ? 
                  `${car.specs.fuelEconomyCity}/${car.specs.fuelEconomyHwy} MPG` :
                  `${car.specs.fuelEconomyCity || car.specs.fuelEconomyHwy} MPG`
                }
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full">
          <Link href={carUrl}>
            View Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}