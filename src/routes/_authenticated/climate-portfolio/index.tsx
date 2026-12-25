import { createFileRoute } from '@tanstack/react-router'
import ClimatePortfolioPage from '@/features/climate-portfolio'

export const Route = createFileRoute('/_authenticated/climate-portfolio/')({
  component: ClimatePortfolioPage,
})
