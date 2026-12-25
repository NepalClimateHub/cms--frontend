import { useNavigate } from '@tanstack/react-router'
import { GripVertical, MapPin, PlusIcon, Trophy } from 'lucide-react'
import { parseAsString } from 'nuqs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFilters } from '@/hooks/use-filters'
import { usePagination } from '@/hooks/use-pagination'
import {
  type ClimateChampionResponseDto,
  useGetClimateChampions,
  useReorderClimateChampions,
} from '@/query/climate-champions/use-climate-champions'
import { Main } from '@/ui/layouts/main'
import { BoxLoader } from '@/ui/loader'
import { DataTablePagination } from '@/ui/molecules/data-table/data-table-pagination'
import PageHeader from '@/ui/page-header'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/shadcn/avatar'
import { Badge } from '@/ui/shadcn/badge'
import { Button } from '@/ui/shadcn/button'
import { Input } from '@/ui/shadcn/input'
import ChampionRowActions from './components/champion-row-actions'

const ClimateChampionList = () => {
  const navigate = useNavigate()
  const paginationOptions = usePagination()
  const filterOptions = useFilters({
    search: parseAsString,
  })

  const { pagination } = paginationOptions
  const { filters, setFilterDebounce } = filterOptions

  const [searchTerm, setSearchTerm] = useState((filters.search as string) ?? '')

  useEffect(() => {
    setSearchTerm((filters.search as string) ?? '')
  }, [filters.search])

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setFilterDebounce('search', value)
  }

  const { data: championsList, isLoading } = useGetClimateChampions({
    ...pagination,
    ...filters,
  })

  const championsData = useMemo(() => {
    return (championsList?.data ?? []) as ClimateChampionResponseDto[]
  }, [championsList?.data])
  const totalCount = championsList?.meta?.count ?? 0

  const [localChampions, setLocalChampions] = useState<
    ClimateChampionResponseDto[]
  >([])
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const reorderChampionsMutation = useReorderClimateChampions()

  useEffect(() => {
    if (championsData) {
      setLocalChampions(championsData)
    }
  }, [championsData])

  const localChampionsRef = useRef(localChampions)
  useEffect(() => {
    localChampionsRef.current = localChampions
  }, [localChampions])

  const handleDragStart = (e: React.DragEvent, index: number) => {
    const target = e.target as HTMLElement
    if (
      target.closest('button') ||
      target.closest('a') ||
      target.closest('input') ||
      target.closest('[role="button"]')
    ) {
      e.preventDefault()
      return
    }
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const updated = [...localChampions]
    const [draggedItem] = updated.splice(draggedIndex, 1)
    updated.splice(index, 0, draggedItem)
    setLocalChampions(updated)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)

    const finalChampions = localChampionsRef.current
    const offset = pagination.offset ?? 0
    const reorderedOrders = finalChampions.map((champion, idx) => ({
      id: champion.id,
      order: offset + idx,
    }))

    reorderChampionsMutation.mutate(reorderedOrders)
  }

  return (
    <Main className='flex flex-col gap-4 pb-12 md:px-8'>
      <PageHeader
        title='Climate Practitioners'
        description='Manage Climate Practitioners'
        actions={
          <Button
            onClick={() => {
              navigate({
                to: '/climate-champions/add',
              })
            }}
          >
            <PlusIcon className='mr-2 h-4 w-4' /> Add Champion
          </Button>
        }
      />

      <div className='mb-2 mt-4 flex flex-wrap items-center justify-between gap-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <Input
            placeholder='Search champions...'
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className='h-9 w-[180px] lg:w-[280px]'
          />
        </div>
      </div>

      <div className='flex-1 overflow-y-auto py-2'>
        {isLoading ? (
          <BoxLoader />
        ) : localChampions.length > 0 ? (
          <div className='flex flex-col gap-3'>
            {localChampions.map((champion, index) => (
              <div
                key={champion.id}
                draggable={true}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`group flex cursor-grab items-center gap-4 rounded-xl border border-border/50 bg-card/45 p-4 shadow-sm backdrop-blur transition-all duration-300 hover:border-primary/45 hover:shadow-md active:cursor-grabbing ${
                  draggedIndex === index
                    ? 'scale-[0.99] border-dashed border-primary bg-accent/20 opacity-30'
                    : ''
                }`}
              >
                {/* Drag Handle */}
                <div className='flex-shrink-0 text-muted-foreground/40 transition-colors duration-200 group-hover:text-muted-foreground'>
                  <GripVertical className='h-4 w-4' />
                </div>

                <div className='flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4'>
                  {/* Left Section: Avatar, Name, Email, Location */}
                  <div className='flex min-w-0 items-center gap-3 md:w-2/5'>
                    <Avatar className='h-12 w-12 flex-shrink-0 border border-border/60 bg-muted shadow-inner transition-transform duration-300 group-hover:scale-105'>
                      {champion.photoUrl ? (
                        <AvatarImage
                          src={champion.photoUrl}
                          alt={champion.name}
                          className='object-cover'
                        />
                      ) : null}
                      <AvatarFallback className='bg-primary/5 text-sm font-bold text-primary'>
                        {champion.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className='min-w-0 flex-1'>
                      <div className='flex flex-wrap items-baseline gap-1.5'>
                        <h3 className='truncate text-sm font-bold text-foreground transition-colors duration-200 group-hover:text-primary'>
                          {champion.name}
                        </h3>
                        {champion.location && (
                          <span className='truncate text-xs font-medium text-muted-foreground flex items-center gap-0.5'>
                            <MapPin className='h-3 w-3 inline-block' />{' '}
                            {champion.location}
                          </span>
                        )}
                      </div>
                      <p className='mt-0.5 truncate text-xs text-muted-foreground/85'>
                        {champion.email || 'No email provided'}
                      </p>
                    </div>
                  </div>

                  {/* Middle Section: Badges & Tags */}
                  <div className='flex min-w-0 flex-wrap items-center gap-4 md:flex-1 md:justify-between'>
                    {/* Tags List */}
                    <div className='flex flex-wrap gap-1.5 min-w-0 max-w-[70%]'>
                      {champion.tags && champion.tags.length > 0 ? (
                        champion.tags.slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            variant='secondary'
                            className='truncate max-w-[120px] text-[10px] font-normal px-2 py-0'
                          >
                            {tag}
                          </Badge>
                        ))
                      ) : (
                        <span className='text-xs text-muted-foreground/50'>
                          No tags
                        </span>
                      )}
                      {champion.tags && champion.tags.length > 3 && (
                        <Badge
                          variant='outline'
                          className='text-[10px] font-normal px-1.5 py-0'
                        >
                          +{champion.tags.length - 3} more
                        </Badge>
                      )}
                    </div>

                    {/* Active Status Badge */}
                    <div className='flex flex-wrap items-center gap-2'>
                      <Badge
                        variant={champion.isActive ? 'default' : 'destructive'}
                        className={
                          champion.isActive
                            ? 'border-green-500/20 bg-green-500/10 text-[10px] font-normal text-green-500 hover:bg-green-500/20'
                            : 'text-[10px] font-normal'
                        }
                      >
                        {champion.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>

                  {/* Right Section: Actions */}
                  <div className='mt-2 flex flex-shrink-0 items-center justify-end md:mt-0 md:w-auto'>
                    <ChampionRowActions champion={champion} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className='flex h-72 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border/60 bg-muted/20'>
            <Trophy className='h-10 w-10 text-muted-foreground/60' />
            <div className='text-sm font-medium text-muted-foreground'>
              No climate practitioners found.
            </div>
          </div>
        )}
      </div>

      <div className='mt-4'>
        <DataTablePagination
          totalCount={totalCount}
          paginationOptions={paginationOptions}
        />
      </div>
    </Main>
  )
}

export default ClimateChampionList
