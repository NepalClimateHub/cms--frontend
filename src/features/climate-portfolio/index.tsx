import { Link } from '@tanstack/react-router'
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileClock,
  Loader2,
} from 'lucide-react'
import { env } from '@/config/env.config'
import { useGetProfile } from '@/query/auth/use-auth'
import { Alert, AlertDescription, AlertTitle } from '@/ui/shadcn/alert'
import { Badge } from '@/ui/shadcn/badge'
import { Button } from '@/ui/shadcn/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/ui/shadcn/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/shadcn/tabs'
import {
  DefaultPortfolioForm,
  ProApplicationForm,
  ProPortfolioForm,
} from './forms'
import type { PortfolioReviewStatus } from './types'
import { useClimatePortfolio } from './use-climate-portfolio'

const labels: Record<PortfolioReviewStatus, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Under review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  NEEDS_CLARIFICATION: 'Needs clarification',
}

function StatusBadge({ status }: { status: PortfolioReviewStatus }) {
  const variant =
    status === 'APPROVED'
      ? 'default'
      : status === 'REJECTED'
        ? 'destructive'
        : status === 'PENDING_REVIEW'
          ? 'secondary'
          : 'outline'
  return <Badge variant={variant}>{labels[status]}</Badge>
}

function ReviewNotice({
  status,
  message,
  label,
}: {
  status: PortfolioReviewStatus
  message: string | null
  label: string
}) {
  if (status === 'DRAFT' && !message) return null
  const needsAction = status === 'REJECTED' || status === 'NEEDS_CLARIFICATION'
  return (
    <Alert variant={status === 'REJECTED' ? 'destructive' : 'default'}>
      {needsAction ? <AlertCircle /> : <FileClock />}
      <AlertTitle>
        {label}: {labels[status]}
      </AlertTitle>
      <AlertDescription>
        {message ||
          (status === 'PENDING_REVIEW'
            ? 'NCH is reviewing this submission. Editing is paused until a decision is made.'
            : status === 'APPROVED'
              ? 'This submission has been approved.'
              : 'Update the draft and submit it again when ready.')}
      </AlertDescription>
    </Alert>
  )
}

export default function ClimatePortfolioPage() {
  const { data: profile } = useGetProfile()
  const {
    portfolioQuery,
    saveDefault,
    submitDefault,
    saveApplication,
    submitApplication,
    savePro,
    submitPro,
    switchVersion,
    pending,
  } = useClimatePortfolio()
  const portfolio = portfolioQuery.data
  const username = profile?.username
  const publicOrigin = env.VITE_PUBLIC_SITE_URL ?? 'https://nepalclimatehub.org'
  const publicUrl = username ? `${publicOrigin}/people/${username}` : null

  if (portfolioQuery.isLoading) {
    return (
      <main className='flex flex-1 items-center justify-center p-6'>
        <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
      </main>
    )
  }

  if (portfolioQuery.isError) {
    return (
      <main className='flex-1 p-6'>
        <Alert variant='destructive'>
          <AlertCircle />
          <AlertTitle>Could not load your Climate Portfolio</AlertTitle>
          <AlertDescription>
            Check your connection, then try again.
            <Button
              variant='outline'
              size='sm'
              className='ml-3'
              onClick={() => void portfolioQuery.refetch()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </main>
    )
  }

  const defaultStatus = portfolio?.defaultStatus ?? 'DRAFT'
  const applicationStatus = portfolio?.proApplicationStatus ?? 'DRAFT'
  const proStatus = portfolio?.proStatus ?? 'DRAFT'
  const proUnlocked = applicationStatus === 'APPROVED'

  return (
    <main className='flex-1 overflow-y-auto p-4 md:p-6'>
      <div className='mx-auto max-w-6xl space-y-6'>
        <div className='flex flex-col justify-between gap-4 md:flex-row md:items-start'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>
              Climate Portfolio
            </h1>
            <p className='mt-1 text-muted-foreground'>
              Create and manage your public Climate Practitioner profile.
            </p>
          </div>
          {publicUrl &&
          (portfolio?.defaultPublished || portfolio?.proPublished) ? (
            <Button asChild variant='outline'>
              <a href={publicUrl} target='_blank' rel='noreferrer'>
                View public portfolio <ExternalLink />
              </a>
            </Button>
          ) : null}
        </div>

        {!username ? (
          <Alert>
            <AlertCircle />
            <AlertTitle>Choose your public username</AlertTitle>
            <AlertDescription>
              A username is required before you can submit either portfolio.
              Your final address will be nepalclimatehub.org/people/username.
              <Button asChild variant='link' className='h-auto px-2 py-0'>
                <Link to='/dashboard/profile' search={{ highlightEdit: true }}>
                  Add it in Profile
                </Link>
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className='border-emerald-200 bg-emerald-50 text-emerald-950'>
            <CheckCircle2 className='text-emerald-700' />
            <AlertTitle>Your public address is reserved</AlertTitle>
            <AlertDescription>{publicUrl}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Publishing overview</CardTitle>
            <CardDescription>
              Draft changes do not replace your approved public portfolio until
              NCH approves them.
            </CardDescription>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-2'>
            <div className='rounded-lg border p-4'>
              <div className='flex items-center justify-between gap-3'>
                <p className='font-medium'>Default</p>
                <StatusBadge status={defaultStatus} />
              </div>
              <p className='mt-2 text-sm text-muted-foreground'>
                {portfolio?.defaultPublished
                  ? 'An approved Default version is available.'
                  : 'No approved Default version yet.'}
              </p>
              {portfolio?.defaultPublished &&
              portfolio.activeVersion !== 'DEFAULT' ? (
                <Button
                  size='sm'
                  variant='outline'
                  className='mt-3'
                  loading={pending.switchVersion}
                  onClick={() => void switchVersion('DEFAULT')}
                >
                  Make public
                </Button>
              ) : portfolio?.activeVersion === 'DEFAULT' &&
                portfolio.defaultPublished ? (
                <Badge className='mt-3 bg-emerald-700'>Currently public</Badge>
              ) : null}
            </div>
            <div className='rounded-lg border p-4'>
              <div className='flex items-center justify-between gap-3'>
                <p className='font-medium'>Pro</p>
                <StatusBadge status={proStatus} />
              </div>
              <p className='mt-2 text-sm text-muted-foreground'>
                {portfolio?.proPublished
                  ? 'An approved Pro version is available.'
                  : 'No approved Pro version yet.'}
              </p>
              {portfolio?.proPublished && portfolio.activeVersion !== 'PRO' ? (
                <Button
                  size='sm'
                  variant='outline'
                  className='mt-3'
                  loading={pending.switchVersion}
                  onClick={() => void switchVersion('PRO')}
                >
                  Switch to Pro
                </Button>
              ) : portfolio?.activeVersion === 'PRO' &&
                portfolio.proPublished ? (
                <Badge className='mt-3 bg-emerald-700'>Currently public</Badge>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue='default' className='space-y-4'>
          <TabsList className='grid w-full grid-cols-2 md:w-[420px]'>
            <TabsTrigger value='default'>Default portfolio</TabsTrigger>
            <TabsTrigger value='pro'>Portfolio Pro</TabsTrigger>
          </TabsList>

          <TabsContent value='default' className='space-y-4'>
            <ReviewNotice
              label='Default portfolio'
              status={defaultStatus}
              message={portfolio?.defaultReviewMessage ?? null}
            />
            <DefaultPortfolioForm
              draft={portfolio?.defaultDraft ?? null}
              status={defaultStatus}
              onSave={saveDefault}
              onSubmit={submitDefault}
              saving={pending.saveDefault}
              submitting={pending.submitDefault}
              canSubmit={Boolean(username)}
            />
          </TabsContent>

          <TabsContent value='pro' className='space-y-4'>
            <ReviewNotice
              label='Pro application'
              status={applicationStatus}
              message={portfolio?.proApplicationMessage ?? null}
            />
            {!proUnlocked ? (
              <ProApplicationForm
                application={portfolio?.proApplication ?? null}
                status={applicationStatus}
                onSave={saveApplication}
                onSubmit={submitApplication}
                saving={pending.saveApplication}
                submitting={pending.submitApplication}
              />
            ) : (
              <>
                <Alert className='border-emerald-200 bg-emerald-50 text-emerald-950'>
                  <CheckCircle2 className='text-emerald-700' />
                  <AlertTitle>Pro application approved</AlertTitle>
                  <AlertDescription>
                    The Pro portfolio editor is now available.
                  </AlertDescription>
                </Alert>
                <ReviewNotice
                  label='Pro portfolio'
                  status={proStatus}
                  message={portfolio?.proReviewMessage ?? null}
                />
                <ProPortfolioForm
                  draft={portfolio?.proDraft ?? null}
                  status={proStatus}
                  onSave={savePro}
                  onSubmit={submitPro}
                  saving={pending.savePro}
                  submitting={pending.submitPro}
                  canSubmit={Boolean(username)}
                />
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
