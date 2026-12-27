import { format } from 'date-fns'
import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  Mail,
  UserRound,
  XCircle,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type {
  DefaultPortfolioDto,
  PortfolioItemDto,
  ProApplicationDto,
  ProPortfolioDto,
  ReviewPortfolioDto,
} from '@/api/types.gen'
import { Main } from '@/ui/layouts/main'
import { BoxLoader } from '@/ui/loader'
import PageHeader from '@/ui/page-header'
import { Alert, AlertDescription, AlertTitle } from '@/ui/shadcn/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/shadcn/avatar'
import { Badge } from '@/ui/shadcn/badge'
import { Button } from '@/ui/shadcn/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/ui/shadcn/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/shadcn/dialog'
import { Label } from '@/ui/shadcn/label'
import { Separator } from '@/ui/shadcn/separator'
import { Textarea } from '@/ui/shadcn/textarea'
import { type ReviewQueueEntry, reviewTargetLabels } from './review-types'
import { type ReviewInput, usePortfolioReviews } from './use-portfolio-reviews'

type ReviewDecision = ReviewPortfolioDto['decision']

function displayDate(value: string | null) {
  if (!value) return 'Submission time unavailable'
  try {
    return format(new Date(value), 'PPP, p')
  } catch {
    return value
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function TextDetail({ label, value }: { label: string; value?: string }) {
  if (!value?.trim()) return null
  return (
    <div className='space-y-1'>
      <h4 className='text-sm font-medium'>{label}</h4>
      <p className='whitespace-pre-wrap text-sm leading-6 text-muted-foreground'>
        {value}
      </p>
    </div>
  )
}

function StringList({ label, values }: { label: string; values?: string[] }) {
  if (!values?.length) return null
  return (
    <div className='space-y-2'>
      <h4 className='text-sm font-medium'>{label}</h4>
      <div className='flex flex-wrap gap-2'>
        {values.map((value) => (
          <Badge key={value} variant='secondary'>
            {value}
          </Badge>
        ))}
      </div>
    </div>
  )
}

function DefaultSubmissionPreview({
  submission,
}: {
  submission: DefaultPortfolioDto
}) {
  const links = submission.links
    ? Object.entries(submission.links).filter(([, value]) => value)
    : []

  return (
    <div className='space-y-5'>
      <TextDetail label='Introduction' value={submission.description} />
      <StringList label='Areas of expertise' values={submission.tags} />
      <div className='grid gap-4 sm:grid-cols-2'>
        <TextDetail label='Public email' value={submission.publicEmail} />
        <TextDetail label='Public phone' value={submission.publicPhone} />
      </div>
      {links.length > 0 && (
        <div className='space-y-2'>
          <h4 className='text-sm font-medium'>Web and social links</h4>
          <dl className='grid gap-2 text-sm sm:grid-cols-2'>
            {links.map(([label, value]) => (
              <div key={label} className='rounded-md border p-3'>
                <dt className='capitalize text-muted-foreground'>{label}</dt>
                <dd className='mt-1 break-all'>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {submission.gallery?.length ? (
        <div className='space-y-2'>
          <h4 className='text-sm font-medium'>Gallery</h4>
          <p className='text-sm text-muted-foreground'>
            {submission.gallery.length} image
            {submission.gallery.length === 1 ? '' : 's'} included
          </p>
          <ul className='list-inside list-disc text-sm text-muted-foreground'>
            {submission.gallery.map((image, index) => (
              <li key={`${image.imageUrl}:${index}`}>
                {image.caption || `Image ${index + 1}`}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function ProApplicationPreview({
  submission,
}: {
  submission: ProApplicationDto
}) {
  return (
    <div className='space-y-5'>
      <TextDetail
        label='Why they want a Pro portfolio'
        value={submission.motivation}
      />
      <TextDetail
        label='Climate work and experience'
        value={submission.climateExperience}
      />
      <TextDetail
        label='What they hope to achieve'
        value={submission.portfolioGoals}
      />
    </div>
  )
}

function PortfolioItems({
  label,
  items,
}: {
  label: string
  items?: PortfolioItemDto[]
}) {
  if (!items?.length) return null
  return (
    <section className='space-y-2'>
      <h4 className='text-sm font-medium'>
        {label} <Badge variant='outline'>{items.length}</Badge>
      </h4>
      <div className='space-y-2'>
        {items.map((item, index) => (
          <div
            key={`${item.title ?? item.qualification ?? label}:${index}`}
            className='rounded-md border p-3 text-sm'
          >
            <p className='font-medium'>
              {item.title || item.qualification || `${label} item ${index + 1}`}
            </p>
            {(item.organization || item.institution || item.year) && (
              <p className='mt-1 text-muted-foreground'>
                {[item.organization, item.institution, item.year]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            {item.description && (
              <p className='mt-2 whitespace-pre-wrap text-muted-foreground'>
                {item.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

const proSections = [
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['workExperience', 'Work experience'],
  ['workshopsAndTrainings', 'Workshops and training'],
  ['eventsAndConferences', 'Events and conferences'],
  ['publications', 'Publications'],
  ['achievements', 'Achievements'],
] as const

function ProSubmissionPreview({ submission }: { submission: ProPortfolioDto }) {
  const profile = submission.profile
  return (
    <div className='space-y-5'>
      <div className='grid gap-4 sm:grid-cols-2'>
        <TextDetail label='Headline' value={profile?.headline} />
        <TextDetail label='Affiliation' value={profile?.affiliation} />
      </div>
      <TextDetail label='Summary' value={profile?.summary} />
      <TextDetail label='About' value={profile?.about} />
      <StringList label='Expertise' values={profile?.expertise} />
      <StringList label='Open to' values={profile?.openTo} />
      <StringList
        label='Can contribute with'
        values={profile?.canContributeWith}
      />
      {proSections.map(([key, label]) => (
        <PortfolioItems key={key} label={label} items={submission[key]} />
      ))}
    </div>
  )
}

function SubmissionPreview({ entry }: { entry: ReviewQueueEntry }) {
  if (entry.target === 'default') {
    return <DefaultSubmissionPreview submission={entry.submission} />
  }
  if (entry.target === 'pro-application') {
    return <ProApplicationPreview submission={entry.submission} />
  }
  return <ProSubmissionPreview submission={entry.submission} />
}

function ReviewDialog({
  entry,
  open,
  onOpenChange,
  review,
  isReviewing,
}: {
  entry: ReviewQueueEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  review: (input: ReviewInput) => Promise<void>
  isReviewing: boolean
}) {
  const [message, setMessage] = useState('')
  const [validationError, setValidationError] = useState('')
  const messageInputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setMessage('')
    setValidationError('')
  }, [entry?.key])

  if (!entry) return null

  const submitDecision = async (decision: ReviewDecision) => {
    if (decision !== 'APPROVED' && !message.trim()) {
      setValidationError(
        'Add a feedback message before rejecting or requesting clarification.'
      )
      requestAnimationFrame(() => messageInputRef.current?.focus())
      return
    }

    setValidationError('')
    try {
      await review({
        id: entry.portfolioId,
        target: entry.target,
        decision,
        message,
      })
      onOpenChange(false)
    } catch {
      // The shared mutation handler displays the server error.
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[92vh] max-w-3xl flex-col overflow-hidden'>
        <DialogHeader>
          <DialogTitle>{reviewTargetLabels[entry.target]}</DialogTitle>
          <DialogDescription>
            Review {entry.user.fullName}&apos;s submission before making a
            decision.
          </DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 space-y-6 overflow-y-auto pr-2'>
          <SubmissionPreview entry={entry} />
          <Separator />
          <div className='space-y-2'>
            <Label htmlFor='portfolio-review-message'>Feedback</Label>
            <Textarea
              ref={messageInputRef}
              id='portfolio-review-message'
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                if (event.target.value.trim()) setValidationError('')
              }}
              placeholder='Optional when approving; required when rejecting or requesting clarification.'
              rows={4}
              maxLength={5000}
              disabled={isReviewing}
              aria-invalid={Boolean(validationError)}
              aria-describedby={
                validationError ? 'portfolio-review-message-error' : undefined
              }
              className={
                validationError
                  ? 'border-destructive ring-1 ring-destructive focus-visible:ring-destructive'
                  : undefined
              }
            />
            {validationError && (
              <div
                id='portfolio-review-message-error'
                role='alert'
                className='flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm font-medium text-destructive'
              >
                <AlertCircle className='mt-0.5 h-4 w-4 shrink-0' />
                <p>{validationError}</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className='flex-wrap gap-2 sm:space-x-0'>
          <Button
            variant='destructive'
            disabled={isReviewing}
            onClick={() => void submitDecision('REJECTED')}
          >
            <XCircle /> Reject
          </Button>
          <Button
            variant='outline'
            disabled={isReviewing}
            onClick={() => void submitDecision('NEEDS_CLARIFICATION')}
          >
            <CircleHelp /> Request clarification
          </Button>
          <Button
            loading={isReviewing}
            onClick={() => void submitDecision('APPROVED')}
          >
            <CheckCircle2 /> Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function ClimatePortfolioReviewsPage() {
  const { queueQuery, review, isReviewing } = usePortfolioReviews()
  const [selectedEntry, setSelectedEntry] = useState<ReviewQueueEntry | null>(
    null
  )

  if (queueQuery.isLoading) return <BoxLoader />

  return (
    <Main className='flex flex-col gap-6 pb-12 md:px-8'>
      <PageHeader
        title='Portfolio Reviews'
        description='Review Climate Practitioner portfolio submissions.'
      />

      {queueQuery.isError ? (
        <Alert variant='destructive'>
          <ClipboardCheck />
          <AlertTitle>Could not load the review queue</AlertTitle>
          <AlertDescription>
            Please try again.
            <Button
              variant='outline'
              size='sm'
              className='ml-3'
              onClick={() => void queueQuery.refetch()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : queueQuery.data?.length ? (
        <div className='grid gap-4 xl:grid-cols-2'>
          {queueQuery.data.map((entry) => (
            <Card key={entry.key}>
              <CardHeader>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex min-w-0 items-center gap-3'>
                    <Avatar className='h-12 w-12'>
                      {entry.user.profilePhotoUrl && (
                        <AvatarImage
                          src={entry.user.profilePhotoUrl}
                          alt={entry.user.fullName}
                        />
                      )}
                      <AvatarFallback>
                        {initials(entry.user.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className='min-w-0'>
                      <CardTitle className='truncate text-base'>
                        {entry.user.fullName}
                      </CardTitle>
                      <CardDescription className='truncate'>
                        {entry.user.username
                          ? `@${entry.user.username}`
                          : 'No username'}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge>{reviewTargetLabels[entry.target]}</Badge>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='space-y-2 text-sm text-muted-foreground'>
                  <p className='flex items-center gap-2'>
                    <Mail className='h-4 w-4' /> {entry.user.email}
                  </p>
                  <p className='flex items-center gap-2'>
                    <Clock3 className='h-4 w-4' />{' '}
                    {displayDate(entry.submittedAt)}
                  </p>
                </div>
                <Button
                  className='w-full'
                  onClick={() => setSelectedEntry(entry)}
                >
                  <UserRound /> Review submission
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className='border-dashed'>
          <CardContent className='flex min-h-56 flex-col items-center justify-center text-center'>
            <CheckCircle2 className='mb-4 h-10 w-10 text-emerald-600' />
            <h3 className='font-semibold'>Review queue is clear</h3>
            <p className='mt-1 max-w-md text-sm text-muted-foreground'>
              New Default portfolios, Pro applications, and Pro portfolios will
              appear here after they are submitted.
            </p>
          </CardContent>
        </Card>
      )}

      <ReviewDialog
        entry={selectedEntry}
        open={Boolean(selectedEntry)}
        review={review}
        isReviewing={isReviewing}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null)
        }}
      />
    </Main>
  )
}
