'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  TrendingUp, 
  Shield, 
  Zap, 
  Users, 
  Star,
  ArrowRight,
  Car,
  BarChart3,
  Crown,
  Brain,
  Globe,
  Clock
} from 'lucide-react'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const popularSearches = [
    'Tesla Model 3', 'Toyota Camry', 'BMW X5', 'Mercedes C-Class',
    'Porsche 911', 'Honda Civic', 'Ford Mustang', 'Audi A4'
  ]

  const features = [
    {
      icon: <Brain className="h-8 w-8" />,
      title: 'AI-Powered Search',
      description: 'Find cars using natural language. Ask "fuel efficient sedan under $30k" and get perfect matches.'
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: 'Smart Comparisons',
      description: 'Compare cars side-by-side with detailed specs, pricing, and performance metrics.'
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: 'Real-Time Pricing',
      description: 'Get accurate market values with P10/P50/P90 estimates updated daily.'
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: 'Multi-Currency Support',
      description: 'View prices in your local currency with live exchange rates.'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Verified Data',
      description: 'Comprehensive specs from trusted sources, regularly updated and verified.'
    },
    {
      icon: <Clock className="h-8 w-8" />,
      title: 'Real-Time Updates',
      description: 'Fresh data synced nightly from multiple automotive databases.'
    }
  ]

  const stats = [
    { label: 'Car Models', value: '50K+' },
    { label: 'Daily Searches', value: '100K+' },
    { label: 'Happy Users', value: '10K+' },
    { label: 'Countries', value: '25+' }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-blue-800/20 hero-glow" />
        
        <div className="container relative">
          <div className="text-center max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Logo & Title */}
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3">
                <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
                  <Car className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-6xl font-bold gradient-text">Car X.ai</h1>
              </div>
              
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                The world's most intelligent car search platform. Find, compare, and analyze cars 
                with AI-powered insights and real-time market data.
              </p>
            </div>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative flex rounded-xl bg-card border shadow-2xl">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Try 'electric SUV under $50k' or 'compare Toyota Camry vs Honda Accord'"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-12 pr-4 py-6 text-lg border-0 bg-transparent focus:ring-0"
                    />
                  </div>
                  <Button 
                    onClick={handleSearch}
                    size="lg"
                    className="m-2 px-8 rounded-lg bg-primary hover:bg-primary/90"
                  >
                    Search
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Popular Searches */}
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Popular searches:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {popularSearches.map((search) => (
                  <Button
                    key={search}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery(search)
                      router.push(`/search?q=${encodeURIComponent(search)}`)
                    }}
                    className="rounded-full hover:bg-primary/10 hover:border-primary/30"
                  >
                    {search}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto pt-8">
              <Button asChild variant="outline" className="p-6 h-auto flex-col space-y-2 card-hover">
                <Link href="/search">
                  <Search className="h-6 w-6 text-primary" />
                  <span className="font-medium">Advanced Search</span>
                  <span className="text-xs text-muted-foreground">Filter by specs, price, year</span>
                </Link>
              </Button>
              
              <Button asChild variant="outline" className="p-6 h-auto flex-col space-y-2 card-hover">
                <Link href="/compare">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  <span className="font-medium">Compare Cars</span>
                  <span className="text-xs text-muted-foreground">Side-by-side analysis</span>
                </Link>
              </Button>
              
              <Button asChild variant="outline" className="p-6 h-auto flex-col space-y-2 card-hover">
                <Link href="/vip">
                  <Crown className="h-6 w-6 text-primary" />
                  <span className="font-medium">Go VIP</span>
                  <span className="text-xs text-muted-foreground">Unlock premium features</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-t border-border/50">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm md:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <Badge variant="outline" className="px-4 py-2 rounded-full">
              <Zap className="h-4 w-4 mr-2" />
              Powered by AI
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold">
              Why Choose Car X.ai?
            </h2>
            <p className="text-xl text-muted-foreground">
              Experience the future of car shopping with cutting-edge AI technology 
              and comprehensive market insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 card-hover animate-slide-up border-border/50" style={{ animationDelay: `${index * 100}ms` }}>
                <CardContent className="p-0 space-y-4">
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 w-fit">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container">
          <Card className="p-12 text-center glass-effect border-border/50">
            <CardContent className="p-0 space-y-6">
              <div className="space-y-4">
                <Badge variant="outline" className="px-4 py-2 rounded-full text-primary border-primary/30">
                  <Crown className="h-4 w-4 mr-2" />
                  VIP Access
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold">
                  Ready to Find Your Perfect Car?
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Join thousands of satisfied users who found their dream cars with Car X.ai. 
                  Get started for free or upgrade to VIP for premium features.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <Button asChild size="lg" className="flex-1">
                  <Link href="/search">
                    Start Searching
                    <Search className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="flex-1">
                  <Link href="/vip">
                    Upgrade to VIP
                    <Crown className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>

              <div className="flex items-center justify-center space-x-4 pt-6 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>10K+ Users</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>4.9/5 Rating</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Shield className="h-4 w-4" />
                  <span>Trusted Data</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <Car className="h-6 w-6 text-primary" />
              <span className="font-bold gradient-text">Car X.ai</span>
            </div>
            
            <div className="text-sm text-muted-foreground">
              © 2025 Car X.ai. All rights reserved.
            </div>
            
            <div className="flex items-center space-x-6 text-sm">
              <Link href="/privacy" className="hover:text-primary transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-primary transition-colors">
                Terms
              </Link>
              <Link href="/support" className="hover:text-primary transition-colors">
                Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}