import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type {
  DefaultPortfolioDto,
  PortfolioItemDto,
  PortfolioLinksDto,
  ProApplicationDto,
  ProPortfolioDto,
  ProPortfolioProfileDto,
} from '@/api/types.gen'
import { Button } from '@/ui/shadcn/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/ui/shadcn/card'
import { Input } from '@/ui/shadcn/input'
import { Label } from '@/ui/shadcn/label'
import { Textarea } from '@/ui/shadcn/textarea'
import type { PortfolioReviewStatus } from './types'

const clean = (value: string): string | undefined => value.trim() || undefined

const csv = (value: string): string[] | undefined => {
  const values = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  return values.length ? values : undefined
}

const list = (value: string): string[] | undefined => {
  const values = value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
  return values.length ? values : undefined
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  required?: boolean
}) {
  return (
    <div className='space-y-2'>
      <Label>
        {label} {required ? <span className='text-destructive'>*</span> : null}
      </Label>
      <Input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </div>
  )
}

function Area({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  rows = 4,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  rows?: number
}) {
  return (
    <div className='space-y-2'>
      <Label>
        {label} {required ? <span className='text-destructive'>*</span> : null}
      </Label>
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        rows={rows}
      />
    </div>
  )
}

function LinksFields({
  value,
  onChange,
}: {
  value: PortfolioLinksDto
  onChange: (value: PortfolioLinksDto) => void
}) {
  const update = (key: keyof PortfolioLinksDto, nextValue: string) =>
    onChange({ ...value, [key]: nextValue })
  return (
    <div className='grid gap-4 md:grid-cols-2'>
      <Field
        label='Website'
        type='url'
        value={value.website ?? ''}
        onChange={(next) => update('website', next)}
        placeholder='https://example.com'
      />
      <Field
        label='LinkedIn'
        type='url'
        value={value.linkedin ?? ''}
        onChange={(next) => update('linkedin', next)}
        placeholder='https://linkedin.com/in/...'
      />
      <Field
        label='Facebook'
        type='url'
        value={value.facebook ?? ''}
        onChange={(next) => update('facebook', next)}
        placeholder='https://facebook.com/...'
      />
      <Field
        label='Instagram'
        type='url'
        value={value.instagram ?? ''}
        onChange={(next) => update('instagram', next)}
        placeholder='https://instagram.com/...'
      />
    </div>
  )
}

const cleanLinks = (
  links: PortfolioLinksDto
): PortfolioLinksDto | undefined => {
  const value = {
    website: clean(links.website ?? ''),
    facebook: clean(links.facebook ?? ''),
    instagram: clean(links.instagram ?? ''),
    linkedin: clean(links.linkedin ?? ''),
  }
  return Object.values(value).some(Boolean) ? value : undefined
}

export function DefaultPortfolioForm({
  draft,
  status,
  onSave,
  onSubmit,
  saving,
  submitting,
  canSubmit,
}: {
  draft: DefaultPortfolioDto | null
  status: PortfolioReviewStatus
  onSave: (value: DefaultPortfolioDto) => Promise<unknown>
  onSubmit: () => Promise<unknown>
  saving: boolean
  submitting: boolean
  canSubmit: boolean
}) {
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [publicEmail, setPublicEmail] = useState('')
  const [publicPhone, setPublicPhone] = useState('')
  const [links, setLinks] = useState<PortfolioLinksDto>({})
  const [gallery, setGallery] = useState('')
  const locked = status === 'PENDING_REVIEW'

  useEffect(() => {
    setDescription(draft?.description ?? '')
    setTags(draft?.tags?.join(', ') ?? '')
    setPublicEmail(draft?.publicEmail ?? '')
    setPublicPhone(draft?.publicPhone ?? '')
    setLinks(draft?.links ?? {})
    setGallery(draft?.gallery?.map((image) => image.imageUrl).join('\n') ?? '')
  }, [draft])

  const payload = (): DefaultPortfolioDto => ({
    description: description.trim(),
    tags: csv(tags),
    publicEmail: clean(publicEmail),
    publicPhone: clean(publicPhone),
    links: cleanLinks(links),
    gallery: list(gallery)?.map((imageUrl) => ({ imageUrl })),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Default portfolio</CardTitle>
        <CardDescription>
          Your existing Climate Practitioner layout. Changes are published only
          after NCH review.
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-5'>
        <fieldset disabled={locked} className='space-y-5 disabled:opacity-70'>
          <Area
            label='About your climate work'
            value={description}
            onChange={setDescription}
            required
            rows={7}
            placeholder='Describe your climate work, focus, and impact.'
          />
          <Field
            label='Tags'
            value={tags}
            onChange={setTags}
            placeholder='adaptation, youth, policy (comma separated)'
          />
          <div className='grid gap-4 md:grid-cols-2'>
            <Field
              label='Public email'
              type='email'
              value={publicEmail}
              onChange={setPublicEmail}
              placeholder='Only if you want it shown publicly'
            />
            <Field
              label='Public phone'
              value={publicPhone}
              onChange={setPublicPhone}
              placeholder='Only if you want it shown publicly'
            />
          </div>
          <LinksFields value={links} onChange={setLinks} />
          <Area
            label='Gallery image links'
            value={gallery}
            onChange={setGallery}
            rows={4}
            placeholder={'https://.../image-1.jpg\nhttps://.../image-2.jpg'}
          />
          <p className='text-xs text-muted-foreground'>
            Add one image URL per line. Direct R2 uploads will appear here after
            storage configuration is available.
          </p>
        </fieldset>
        <div className='flex flex-wrap justify-end gap-3 border-t pt-5'>
          <Button
            type='button'
            variant='outline'
            loading={saving}
            disabled={locked || !description.trim()}
            onClick={() => void onSave(payload())}
          >
            Save draft
          </Button>
          <Button
            type='button'
            loading={submitting}
            disabled={locked || !canSubmit || !draft}
            onClick={() => void onSubmit()}
          >
            Submit for review
          </Button>
        </div>
        {!draft ? (
          <p className='text-right text-xs text-muted-foreground'>
            Save your draft before submitting it.
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function ProApplicationForm({
  application,
  status,
  onSave,
  onSubmit,
  saving,
  submitting,
}: {
  application: ProApplicationDto | null
  status: PortfolioReviewStatus
  onSave: (value: ProApplicationDto) => Promise<unknown>
  onSubmit: () => Promise<unknown>
  saving: boolean
  submitting: boolean
}) {
  const [motivation, setMotivation] = useState('')
  const [experience, setExperience] = useState('')
  const [goals, setGoals] = useState('')
  const locked = status === 'PENDING_REVIEW' || status === 'APPROVED'

  useEffect(() => {
    setMotivation(application?.motivation ?? '')
    setExperience(application?.climateExperience ?? '')
    setGoals(application?.portfolioGoals ?? '')
  }, [application])

  const payload = (): ProApplicationDto => ({
    motivation: motivation.trim(),
    climateExperience: clean(experience),
    portfolioGoals: clean(goals),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apply for Climate Portfolio Pro</CardTitle>
        <CardDescription>
          Pro adds a richer profile and project history. NCH reviews the
          application before the Pro editor is unlocked.
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-5'>
        <fieldset disabled={locked} className='space-y-5 disabled:opacity-70'>
          <Area
            label='Why do you want a Pro portfolio?'
            value={motivation}
            onChange={setMotivation}
            required
            rows={5}
            placeholder='Tell us why the Pro format is useful for your climate work.'
          />
          <Area
            label='Climate work and experience'
            value={experience}
            onChange={setExperience}
            rows={5}
          />
          <Area
            label='What do you hope to achieve?'
            value={goals}
            onChange={setGoals}
            rows={5}
          />
        </fieldset>
        <div className='flex flex-wrap justify-end gap-3 border-t pt-5'>
          <Button
            type='button'
            variant='outline'
            loading={saving}
            disabled={locked || motivation.trim().length < 20}
            onClick={() => void onSave(payload())}
          >
            Save application
          </Button>
          <Button
            type='button'
            loading={submitting}
            disabled={locked || !application}
            onClick={() => void onSubmit()}
          >
            Submit application
          </Button>
        </div>
        {!application && status !== 'APPROVED' ? (
          <p className='text-right text-xs text-muted-foreground'>
            Save the application before submitting it.
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

type PortfolioSection = Exclude<keyof ProPortfolioDto, 'profile'>

const sectionLabels: Record<PortfolioSection, string> = {
  projects: 'Projects',
  education: 'Education',
  workExperience: 'Work experience',
  workshopsAndTrainings: 'Workshops and trainings',
  eventsAndConferences: 'Events and conferences',
  publications: 'Publications',
  achievements: 'Achievements',
}

const emptyItem = (): PortfolioItemDto => ({ title: '', description: '' })

function ItemEditor({
  section,
  items,
  onChange,
}: {
  section: PortfolioSection
  items: PortfolioItemDto[]
  onChange: (value: PortfolioItemDto[]) => void
}) {
  const update = (
    index: number,
    key: keyof PortfolioItemDto,
    value: string
  ) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value || undefined }
    onChange(next)
  }

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex-row items-center justify-between space-y-0'>
        <div>
          <CardTitle className='text-base'>{sectionLabels[section]}</CardTitle>
          <CardDescription>{items.length} added</CardDescription>
        </div>
        <Button
          type='button'
          size='sm'
          variant='outline'
          onClick={() => onChange([...items, emptyItem()])}
        >
          <Plus /> Add
        </Button>
      </CardHeader>
      <CardContent className='space-y-4'>
        {items.length === 0 ? (
          <p className='rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground'>
            No information added
          </p>
        ) : null}
        {items.map((item, index) => (
          <details
            key={index}
            open={index === items.length - 1}
            className='rounded-lg border p-4'
          >
            <summary className='cursor-pointer font-medium'>
              {item.title || `${sectionLabels[section]} item ${index + 1}`}
            </summary>
            <div className='mt-4 grid gap-4 md:grid-cols-2'>
              <Field
                label='Title'
                value={item.title ?? ''}
                onChange={(value) => update(index, 'title', value)}
              />
              <Field
                label='Organization'
                value={item.organization ?? ''}
                onChange={(value) => update(index, 'organization', value)}
              />
              <Field
                label='Qualification'
                value={item.qualification ?? ''}
                onChange={(value) => update(index, 'qualification', value)}
              />
              <Field
                label='Institution'
                value={item.institution ?? ''}
                onChange={(value) => update(index, 'institution', value)}
              />
              <Field
                label='Location'
                value={item.location ?? ''}
                onChange={(value) => update(index, 'location', value)}
              />
              <Field
                label='Year'
                value={item.year ?? ''}
                onChange={(value) => update(index, 'year', value)}
              />
              <Field
                label='Start date'
                type='date'
                value={item.startDate ?? ''}
                onChange={(value) => update(index, 'startDate', value)}
              />
              <Field
                label='End date'
                type='date'
                value={item.endDate ?? ''}
                onChange={(value) => update(index, 'endDate', value)}
              />
              <Field
                label='Link'
                type='url'
                value={item.url ?? ''}
                onChange={(value) => update(index, 'url', value)}
              />
              <Field
                label='Image link'
                type='url'
                value={item.imageUrl ?? ''}
                onChange={(value) => update(index, 'imageUrl', value)}
              />
              {section === 'workExperience' ? (
                <div className='space-y-2'>
                  <Label>Experience type</Label>
                  <select
                    value={item.type ?? ''}
                    onChange={(event) =>
                      update(index, 'type', event.target.value)
                    }
                    className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm'
                  >
                    <option value=''>Choose type</option>
                    <option value='PROFESSIONAL'>Professional</option>
                    <option value='VOLUNTEERING'>Volunteering</option>
                  </select>
                </div>
              ) : null}
              <div className='md:col-span-2'>
                <Area
                  label='Description'
                  value={item.description ?? ''}
                  onChange={(value) => update(index, 'description', value)}
                  rows={3}
                />
              </div>
            </div>
            <div className='mt-4 flex justify-end'>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='text-destructive hover:text-destructive'
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 /> Remove
              </Button>
            </div>
          </details>
        ))}
      </CardContent>
    </Card>
  )
}

export function ProPortfolioForm({
  draft,
  status,
  onSave,
  onSubmit,
  saving,
  submitting,
  canSubmit,
}: {
  draft: ProPortfolioDto | null
  status: PortfolioReviewStatus
  onSave: (value: ProPortfolioDto) => Promise<unknown>
  onSubmit: () => Promise<unknown>
  saving: boolean
  submitting: boolean
  canSubmit: boolean
}) {
  const [profile, setProfile] = useState<ProPortfolioProfileDto>({})
  const [sections, setSections] = useState<
    Record<PortfolioSection, PortfolioItemDto[]>
  >({
    projects: [],
    education: [],
    workExperience: [],
    workshopsAndTrainings: [],
    eventsAndConferences: [],
    publications: [],
    achievements: [],
  })
  const locked = status === 'PENDING_REVIEW'

  useEffect(() => {
    setProfile(draft?.profile ?? {})
    setSections({
      projects: draft?.projects ?? [],
      education: draft?.education ?? [],
      workExperience: draft?.workExperience ?? [],
      workshopsAndTrainings: draft?.workshopsAndTrainings ?? [],
      eventsAndConferences: draft?.eventsAndConferences ?? [],
      publications: draft?.publications ?? [],
      achievements: draft?.achievements ?? [],
    })
  }, [draft])

  const updateProfile = (key: keyof ProPortfolioProfileDto, value: unknown) =>
    setProfile((current) => ({ ...current, [key]: value }))

  const payload = (): ProPortfolioDto => ({
    profile: {
      headline: clean(profile.headline ?? ''),
      summary: clean(profile.summary ?? ''),
      about: clean(profile.about ?? ''),
      affiliation: clean(profile.affiliation ?? ''),
      publicEmail: clean(profile.publicEmail ?? ''),
      links: cleanLinks(profile.links ?? {}),
      expertise: profile.expertise,
      openTo: profile.openTo,
      canContributeWith: profile.canContributeWith,
    },
    ...sections,
  })

  return (
    <div className='space-y-5'>
      <Card>
        <CardHeader>
          <CardTitle>Pro portfolio</CardTitle>
          <CardDescription>
            Build the expanded profile shown after NCH approves this version.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-5'>
          <fieldset disabled={locked} className='space-y-5 disabled:opacity-70'>
            <div className='grid gap-4 md:grid-cols-2'>
              <Field
                label='Headline'
                value={profile.headline ?? ''}
                onChange={(value) => updateProfile('headline', value)}
                placeholder='Climate practitioner and policy researcher'
              />
              <Field
                label='Affiliation'
                value={profile.affiliation ?? ''}
                onChange={(value) => updateProfile('affiliation', value)}
              />
            </div>
            <Area
              label='Short summary'
              value={profile.summary ?? ''}
              onChange={(value) => updateProfile('summary', value)}
              rows={3}
            />
            <Area
              label='About'
              value={profile.about ?? ''}
              onChange={(value) => updateProfile('about', value)}
              rows={7}
            />
            <Field
              label='Public email'
              type='email'
              value={profile.publicEmail ?? ''}
              onChange={(value) => updateProfile('publicEmail', value)}
            />
            <LinksFields
              value={profile.links ?? {}}
              onChange={(value) => updateProfile('links', value)}
            />
            <div className='grid gap-4 md:grid-cols-3'>
              <Field
                label='Expertise'
                value={profile.expertise?.join(', ') ?? ''}
                onChange={(value) => updateProfile('expertise', csv(value))}
                placeholder='Comma separated'
              />
              <Field
                label='Open to'
                value={profile.openTo?.join(', ') ?? ''}
                onChange={(value) => updateProfile('openTo', csv(value))}
                placeholder='Comma separated'
              />
              <Field
                label='Can contribute with'
                value={profile.canContributeWith?.join(', ') ?? ''}
                onChange={(value) =>
                  updateProfile('canContributeWith', csv(value))
                }
                placeholder='Comma separated'
              />
            </div>
          </fieldset>
        </CardContent>
      </Card>

      <fieldset disabled={locked} className='space-y-5 disabled:opacity-70'>
        {(Object.keys(sectionLabels) as PortfolioSection[]).map((section) => (
          <ItemEditor
            key={section}
            section={section}
            items={sections[section]}
            onChange={(items) =>
              setSections((current) => ({ ...current, [section]: items }))
            }
          />
        ))}
      </fieldset>

      <div className='sticky bottom-0 flex flex-wrap justify-end gap-3 rounded-xl border bg-background/95 p-4 shadow-lg backdrop-blur'>
        <Button
          type='button'
          variant='outline'
          loading={saving}
          disabled={locked}
          onClick={() => void onSave(payload())}
        >
          Save Pro draft
        </Button>
        <Button
          type='button'
          loading={submitting}
          disabled={locked || !canSubmit || !draft}
          onClick={() => void onSubmit()}
        >
          Submit Pro for review
        </Button>
      </div>
    </div>
  )
}
