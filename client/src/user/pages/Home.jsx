import React, { useEffect, useState } from 'react'
import Header from '../components/layout/Header'
import { ManagedHero, ManagedPromos, ManagedFeatures, ManagedTestimonials } from '../components/home/ManagedContent'
import { DEFAULT_HOME } from '../../../../shared/homeContent.mjs'
import { apiRequest } from '../../api/client'
import CategorySection from '../components/home/CategorySection'
import BestSellingSection from '../components/home/BestSellingSection'
import FoodNeedsSection from '../components/home/FoodNeedsSection'
import NewsletterSection from '../components/home/NewsletterSection'
import Footer from '../components/layout/Footer'

export default function Home() {
  const [content, setContent] = useState(DEFAULT_HOME)
  useEffect(() => { apiRequest('/homepage').then(r => { if (r.data) setContent(r.data) }).catch(() => {}) }, [])
  return (
    <div className="landing min-h-screen flex flex-col font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
      {/* 1. Header Navigation */}
      <Header />

      {/* 2. Main Page Content (Compact, pixel-perfect spacing) */}
      <main className="flex-1">
        <ManagedHero content={content.hero} badges={content.badges} />
        <ManagedPromos items={content.promos} />
        <CategorySection />
        <BestSellingSection />
        <FoodNeedsSection />
        <ManagedFeatures items={content.features} />
        <ManagedTestimonials items={content.testimonials} />
        <NewsletterSection />
      </main>

      {/* 3. Footer */}
      <Footer />
    </div>
  )
}
