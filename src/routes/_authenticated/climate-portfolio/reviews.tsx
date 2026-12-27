import { createFileRoute, redirect } from '@tanstack/react-router'
import ClimatePortfolioReviewsPage from '@/features/climate-portfolio/reviews'
import { getRoleFromToken } from '@/utils/jwt.util'
import { isAdminLevel } from '@/utils/role-check.util'

export const Route = createFileRoute(
  '/_authenticated/climate-portfolio/reviews'
)({
  beforeLoad: () => {
    const role = getRoleFromToken()
    if (!isAdminLevel(role)) {
      throw redirect({ to: '/' })
    }
  },
  component: ClimatePortfolioReviewsPage,
})
