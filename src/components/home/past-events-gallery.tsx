'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { differenceInCalendarDays, format, startOfDay } from 'date-fns'
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  History,
  ImageOff,
  MapPin,
  Users
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { EVENT_TYPES, type EventType } from '@/config/events'
import { useEventSlugMap } from '@/hooks/use-event-details'
import { usePastEvents } from '@/hooks/use-past-events'
import { getEventHref } from '@/lib/events/slug'
import { getFileUrl } from '@/lib/files'
import { cn } from '@/lib/utils'
import type { CommunityEvent } from '@/types/event'

const INITIAL_GALLERY_COUNT = 6

interface GalleryMemoryItem extends CommunityEvent {
  isStaticShowcase?: boolean
}

const STATIC_GALLERY_MEMORIES: readonly GalleryMemoryItem[] = [
  {
    id: 'static-gallery-feni-flood-relief',
    title: 'Feni Flood Relief & Emergency Ration Distribution',
    description:
      'Local volunteers loaded pickup vans with dry rations, clean drinking water, and household essentials to reach flood-affected families across Feni Sadar.',
    eventType: 'Donation',
    thumbnailUrl: getFileUrl('image', 'feni-flood-relief.jpg', 'gallery'),
    location: 'Feni Sadar, Bangladesh',
    eventDate: '2026-02-24T10:00:00.000Z',
    creatorEmail: 'relief@goodtogether.org',
    creatorName: 'GoodTogether Relief Desk',
    creatorPhotoURL: '',
    createdAt: '2026-02-10T08:00:00.000Z',
    participantsCount: 86,
    isStaticShowcase: true
  },
  {
    id: 'static-gallery-gulshan-cleanup',
    title: 'Gulshan Lakefront Morning Cleanup Drive',
    description:
      'Neighbors gathered along the lakeside brick walkway with reusable jute sacks and litter pickers to clear plastic waste and fallen debris.',
    eventType: 'Cleanup',
    thumbnailUrl: getFileUrl(
      'image',
      'gulshan-lakefront-cleanup.jpg',
      'gallery'
    ),
    location: 'Gulshan Lake Park, Dhaka',
    eventDate: '2026-02-14T08:00:00.000Z',
    creatorEmail: 'greendhaka@goodtogether.org',
    creatorName: 'Green Dhaka Collective',
    creatorPhotoURL: '',
    createdAt: '2026-02-01T08:00:00.000Z',
    participantsCount: 62,
    isStaticShowcase: true
  },
  {
    id: 'static-gallery-savar-plantation',
    title: 'Savar Family Sapling Plantation Drive',
    description:
      'Parents, youth volunteers, and neighborhood children planted and watered over 250 native shade and fruit saplings across community greenbelts.',
    eventType: 'Plantation',
    thumbnailUrl: getFileUrl(
      'image',
      'savar-sapling-plantation.jpg',
      'gallery'
    ),
    location: 'Savar, Dhaka',
    eventDate: '2026-01-28T09:00:00.000Z',
    creatorEmail: 'greendhaka@goodtogether.org',
    creatorName: 'Savar Eco Volunteers',
    creatorPhotoURL: '',
    createdAt: '2026-01-12T08:00:00.000Z',
    participantsCount: 54,
    isStaticShowcase: true
  },
  {
    id: 'static-gallery-mirpur-meals',
    title: 'Mirpur Neighborhood Hot Meal Food Drive',
    description:
      'Community cooks and student volunteers prepared and served warm, freshly packed lunches to elders and daily-wage workers along Mirpur.',
    eventType: 'Food Drive',
    thumbnailUrl: getFileUrl('image', 'mirpur-hot-meals.jpg', 'gallery'),
    location: 'Mirpur, Dhaka',
    eventDate: '2026-01-16T12:00:00.000Z',
    creatorEmail: 'care@goodtogether.org',
    creatorName: 'Dhaka Care Network',
    creatorPhotoURL: '',
    createdAt: '2026-01-03T08:00:00.000Z',
    participantsCount: 74,
    isStaticShowcase: true
  },
  {
    id: 'static-gallery-khulna-library',
    title: 'Khulna Community Storybook Library & Reading Day',
    description:
      "Volunteers organized wooden bookshelves with donated children's books and hosted a joyful afternoon reading circle for primary school kids.",
    eventType: 'Education',
    thumbnailUrl: getFileUrl(
      'image',
      'khulna-storybook-library.jpg',
      'gallery'
    ),
    location: 'Khulna, Bangladesh',
    eventDate: '2025-12-22T10:00:00.000Z',
    creatorEmail: 'learn@goodtogether.org',
    creatorName: 'Bright Steps Youth',
    creatorPhotoURL: '',
    createdAt: '2025-12-08T08:00:00.000Z',
    participantsCount: 41,
    isStaticShowcase: true
  },
  {
    id: 'static-gallery-barishal-eye-camp',
    title: 'Barishal Free Senior Eye Checkup & Glasses Camp',
    description:
      'Volunteer ophthalmologists and nursing students conducted free vision screenings and distributed prescription reading glasses to senior residents.',
    eventType: 'Healthcare',
    thumbnailUrl: getFileUrl('image', 'barishal-eye-camp.jpg', 'gallery'),
    location: 'Barishal, Bangladesh',
    eventDate: '2025-12-08T09:00:00.000Z',
    creatorEmail: 'health@goodtogether.org',
    creatorName: 'CarePulse Volunteers',
    creatorPhotoURL: '',
    createdAt: '2025-11-24T08:00:00.000Z',
    participantsCount: 93,
    isStaticShowcase: true
  }
]

function getCompletedAgoLabel (eventDate: Date): string {
  const daysAgo = differenceInCalendarDays(
    startOfDay(new Date()),
    startOfDay(eventDate)
  )
  if (daysAgo <= 0) return 'Completed drive'
  if (daysAgo === 1) return 'Completed yesterday'
  if (daysAgo < 7) return `Completed ${daysAgo} days ago`
  const weeks = Math.round(daysAgo / 7)
  if (daysAgo < 30) {
    return weeks === 1 ? 'Completed 1 week ago' : `Completed ${weeks} weeks ago`
  }
  if (daysAgo >= 365) {
    const years = Math.max(1, Math.round(daysAgo / 365))
    return years === 1
      ? 'Completed 1 year ago'
      : `Completed ${years} years ago`
  }
  const months = Math.max(1, Math.round(daysAgo / 30))
  return months === 1
    ? 'Completed 1 month ago'
    : `Completed ${months} months ago`
}

function getMosaicTileClasses (index: number, total: number): string {
  if (total === 1) {
    return 'sm:col-span-2 lg:col-span-12 min-h-[320px] lg:min-h-[380px]'
  }
  if (total === 2) {
    return 'lg:col-span-6 min-h-[290px] lg:min-h-[340px]'
  }
  if (total === 3) {
    if (index === 0) {
      return 'sm:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[320px] lg:min-h-[450px]'
    }
    return 'lg:col-span-5 min-h-[215px]'
  }
  if (total === 4) {
    if (index === 0 || index === 3) {
      return 'lg:col-span-7 min-h-[270px] lg:min-h-[300px]'
    }
    return 'lg:col-span-5 min-h-[270px] lg:min-h-[300px]'
  }
  if (total === 5) {
    if (index === 0) {
      return 'sm:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[320px] lg:min-h-[450px]'
    }
    if (index === 1 || index === 2) {
      return 'lg:col-span-5 min-h-[215px]'
    }
    return 'lg:col-span-6 min-h-[250px]'
  }
  // 6+ tiles: Hero 7x2 + 2 stacked 5-col frames + 3-up 4-col panoramic row
  if (index === 0) {
    return 'sm:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[330px] lg:min-h-[465px]'
  }
  if (index === 1 || index === 2) {
    return 'lg:col-span-5 min-h-[222px]'
  }
  return 'lg:col-span-4 min-h-[250px]'
}

function GalleryPhotoTile ({
  event,
  index,
  total,
  onSelect
}: {
  event: GalleryMemoryItem
  index: number
  total: number
  onSelect: (event: GalleryMemoryItem) => void
}) {
  const [brokenUrl, setBrokenUrl] = React.useState<string | null>(null)
  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate]
  )
  const formattedDate = format(parsedDate, 'dd MMM yyyy')
  const completedAgo = getCompletedAgoLabel(parsedDate)
  const isHeroTile = index === 0 && total !== 2
  const isImageBroken = brokenUrl === event.thumbnailUrl

  return (
    <button
      type='button'
      onClick={() => onSelect(event)}
      aria-label={`Inspect completed event: ${event.title}`}
      className={cn(
        'group relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl bg-brand-deep text-left shadow-[0_18px_42px_-18px_rgba(10,61,49,0.34)] ring-1 ring-inset ring-white/12 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_56px_-18px_rgba(10,61,49,0.46)] hover:ring-emerald-300/45 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.6)]',
        getMosaicTileClasses(index, total)
      )}
    >
      {/* Full-Bleed Archival Photograph */}
      <div className='absolute inset-0 overflow-hidden'>
        {isImageBroken ? (
          <div className='flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-deep via-primary/25 to-emerald-950 text-emerald-100/75'>
            <ImageOff className='size-8 opacity-70' aria-hidden='true' />
            <span className='text-xs font-medium'>{event.eventType}</span>
          </div>
        ) : (
          <Image
            src={event.thumbnailUrl}
            alt={event.title}
            fill
            sizes={
              isHeroTile
                ? '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 58vw'
                : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 42vw'
            }
            unoptimized={!event.isStaticShowcase}
            onError={() => setBrokenUrl(event.thumbnailUrl)}
            className='object-cover transition-transform duration-700 ease-out group-hover:scale-105'
          />
        )}

        {/* Brand-tinted forest-teal archival vignette for crisp text contrast */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05211a]/95 via-[#06241d]/45 to-[#06241d]/20 transition-opacity duration-300 group-hover:via-[#06241d]/38'
        />
      </div>

      {/* Top Row: Completed Stamp, Event Type & Date Stamp + Expand Trigger */}
      <div className='relative z-10 flex items-start justify-between gap-2 p-4 sm:p-5'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <span className='inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-[#06241d]/80 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-200 backdrop-blur-md'>
            <CheckCircle2
              className='size-3 text-emerald-300'
              aria-hidden='true'
            />
            Completed
          </span>

          <Badge className='rounded-full border border-white/18 bg-white/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md'>
            {event.eventType}
          </Badge>
        </div>

        <div className='flex shrink-0 items-center gap-1.5'>
          <span className='hidden rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10.5px] font-medium text-emerald-50/90 backdrop-blur-md sm:inline-flex'>
            {formattedDate}
          </span>
          <span
            aria-hidden='true'
            className='flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all duration-200 group-hover:border-emerald-300/60 group-hover:bg-primary group-hover:text-primary-foreground'
          >
            <Expand className='size-3.5' />
          </span>
        </div>
      </div>

      {/* Bottom Row: Editorial Caption Overlay */}
      <div className='relative z-10 p-4 pt-8 sm:p-5 sm:pt-10'>
        <p className='text-[11px] font-semibold tracking-wide text-emerald-300'>
          {completedAgo}
        </p>

        <h3
          className={cn(
            'mt-1 font-heading leading-snug font-extrabold tracking-tight text-white transition-colors group-hover:text-emerald-200',
            isHeroTile
              ? 'line-clamp-2 text-xl sm:text-2xl lg:text-[26px]'
              : 'line-clamp-2 text-base sm:text-lg'
          )}
        >
          {event.title}
        </h3>

        {isHeroTile && (
          <p className='mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-emerald-50/80 sm:text-sm'>
            {event.description}
          </p>
        )}

        <div className='mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[11.5px] text-emerald-100/85'>
          <div className='flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1'>
            <span className='inline-flex min-w-0 items-center gap-1'>
              <MapPin
                className='size-3.5 shrink-0 text-emerald-300'
                aria-hidden='true'
              />
              <span className='truncate'>{event.location}</span>
            </span>

            <span className='inline-flex shrink-0 items-center gap-1'>
              <Users
                className='size-3.5 shrink-0 text-emerald-300'
                aria-hidden='true'
              />
              <span>{event.participantsCount} joined</span>
            </span>
          </div>

          <span className='inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-200 transition-transform duration-200 group-hover:translate-x-0.5'>
            <span>Inspect</span>
            <ArrowRight className='size-3.5' aria-hidden='true' />
          </span>
        </div>
      </div>
    </button>
  )
}

function PastEventsGallerySkeleton () {
  return (
    <div
      aria-label='Loading past events gallery'
      className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12'
    >
      <Skeleton className='min-h-[340px] rounded-3xl sm:col-span-2 lg:col-span-7 lg:row-span-2 lg:min-h-[465px]' />
      <Skeleton className='min-h-[222px] rounded-3xl lg:col-span-5' />
      <Skeleton className='min-h-[222px] rounded-3xl lg:col-span-5' />
      <Skeleton className='min-h-[250px] rounded-3xl lg:col-span-4' />
      <Skeleton className='min-h-[250px] rounded-3xl lg:col-span-4' />
      <Skeleton className='min-h-[250px] rounded-3xl lg:col-span-4' />
    </div>
  )
}

export function PastEventsGallery () {
  const { events: livePastEvents, isLoading } = usePastEvents()
  const slugMap = useEventSlugMap()
  const [selectedType, setSelectedType] = React.useState<'all' | EventType>(
    'all'
  )
  const [showAll, setShowAll] = React.useState(false)
  const [activeEventId, setActiveEventId] = React.useState<string | null>(null)
  const [brokenLightboxUrl, setBrokenLightboxUrl] = React.useState<
    string | null
  >(null)

  // Live expired MongoDB events always appear first, paired with curated static community moments
  // so the Gallery section always showcases real service photography even before live drives expire.
  const allPastEvents = React.useMemo<GalleryMemoryItem[]>(
    () => [...livePastEvents, ...STATIC_GALLERY_MEMORIES],
    [livePastEvents]
  )

  // Close transient lightbox dialog if Next.js Activity hides this route.
  React.useLayoutEffect(() => {
    return () => setActiveEventId(null)
  }, [])

  const totalVolunteers = React.useMemo(
    () => allPastEvents.reduce((sum, item) => sum + item.participantsCount, 0),
    [allPastEvents]
  )

  const availableCategories = React.useMemo(() => {
    const counts = new Map<EventType, number>()
    for (const item of allPastEvents) {
      counts.set(item.eventType, (counts.get(item.eventType) ?? 0) + 1)
    }
    return EVENT_TYPES.filter(type => (counts.get(type) ?? 0) > 0).map(
      type => ({
        type,
        count: counts.get(type) ?? 0
      })
    )
  }, [allPastEvents])

  const filteredPastEvents = React.useMemo(() => {
    if (selectedType === 'all') return allPastEvents
    return allPastEvents.filter(item => item.eventType === selectedType)
  }, [allPastEvents, selectedType])

  const displayedEvents = React.useMemo(
    () =>
      showAll
        ? filteredPastEvents
        : filteredPastEvents.slice(0, INITIAL_GALLERY_COUNT),
    [filteredPastEvents, showAll]
  )

  const activeIndex = React.useMemo(
    () =>
      activeEventId
        ? displayedEvents.findIndex(item => item.id === activeEventId)
        : -1,
    [displayedEvents, activeEventId]
  )
  const activeEvent = activeIndex >= 0 ? displayedEvents[activeIndex] : null

  const handleStepLightbox = (direction: -1 | 1) => {
    if (displayedEvents.length <= 1 || activeIndex < 0) return
    const nextIndex =
      (activeIndex + direction + displayedEvents.length) %
      displayedEvents.length
    setActiveEventId(displayedEvents[nextIndex].id)
  }

  return (
    <section
      id='gallery'
      aria-labelledby='past-events-gallery-heading'
      className='relative scroll-mt-24 overflow-hidden border-t border-primary/10 py-16 sm:py-20'
    >
      {/* Subtle archival sage-mint wash differentiating Gallery from Upcoming Events */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 bg-gradient-to-b from-[#eaf5ef]/85 via-[#f4faf7]/70 to-transparent dark:from-[#0c1e19]/80 dark:via-[#0a1714]/45 dark:to-transparent'
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -top-24 right-1/4 size-80 rounded-full bg-primary/8 blur-3xl dark:bg-primary/10'
      />

      <div className='relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
        {/* Asymmetric Header with Live Completed Impact Summary */}
        <div className='flex flex-col justify-between gap-6 lg:flex-row lg:items-end'>
          <div className='max-w-2xl'>
            <p className='inline-flex items-center gap-2 rounded-full border border-brand-deep/15 bg-brand-deep/8 px-3.5 py-1 text-xs font-semibold tracking-wider text-brand-deep uppercase dark:border-emerald-300/20 dark:bg-emerald-400/12 dark:text-emerald-200'>
              <Camera
                className='size-3.5 shrink-0 text-primary'
                aria-hidden='true'
              />
              <span>Impact Archive</span>
            </p>

            <h2
              id='past-events-gallery-heading'
              className='mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-brand-deep sm:text-4xl lg:text-[40px] dark:text-emerald-50'
            >
              Past Events <span className='text-primary'>Gallery</span>
            </h2>

            <p className='mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]'>
              A curated photo archive of completed community drives whose
              scheduled dates have passed—honoring every neighborhood moment we
              built together.
            </p>
          </div>

          {/* Live Archive Impact Summary Chips */}
          {!isLoading && allPastEvents.length > 0 && (
            <div className='flex flex-wrap items-center gap-2.5 self-start lg:self-auto'>
              <div className='flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/90 px-4 py-2.5 shadow-2xs backdrop-blur-xs'>
                <span className='flex size-8 items-center justify-center rounded-xl bg-brand-deep text-emerald-200'>
                  <History className='size-4' aria-hidden='true' />
                </span>
                <div>
                  <p className='font-heading text-base leading-none font-extrabold text-brand-deep dark:text-emerald-50'>
                    {allPastEvents.length}
                  </p>
                  <p className='mt-0.5 text-[11px] font-medium text-muted-foreground'>
                    Completed Drives
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/90 px-4 py-2.5 shadow-2xs backdrop-blur-xs'>
                <span className='flex size-8 items-center justify-center rounded-xl bg-primary/12 text-primary'>
                  <Users className='size-4' aria-hidden='true' />
                </span>
                <div>
                  <p className='font-heading text-base leading-none font-extrabold text-brand-deep dark:text-emerald-50'>
                    {totalVolunteers.toLocaleString()}
                  </p>
                  <p className='mt-0.5 text-[11px] font-medium text-muted-foreground'>
                    Volunteers Mobilized
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cause Filter Bar for Completed Memories */}
        {!isLoading && allPastEvents.length > 0 && (
          <div
            role='group'
            aria-label='Filter past events gallery by cause'
            className='mt-7 flex flex-wrap items-center gap-2'
          >
            <button
              type='button'
              onClick={() => {
                setSelectedType('all')
                setShowAll(false)
              }}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                selectedType === 'all'
                  ? 'border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs'
                  : 'border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200'
              )}
            >
              <span>All Memories</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold',
                  selectedType === 'all'
                    ? 'bg-white/18 text-white'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {allPastEvents.length}
              </span>
            </button>

            {availableCategories.map(({ type, count }) => {
              const active = selectedType === type
              return (
                <button
                  key={type}
                  type='button'
                  onClick={() => {
                    setSelectedType(type)
                    setShowAll(false)
                  }}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                    active
                      ? 'border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs'
                      : 'border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200'
                  )}
                >
                  <span>{type}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold',
                      active
                        ? 'bg-white/18 text-white'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Loading Skeleton OR Editorial Photo Mosaic OR Empty Archive */}
        {isLoading ? (
          <PastEventsGallerySkeleton />
        ) : displayedEvents.length === 0 ? (
          <div className='mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-2xs'>
            <span className='flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
              <Camera className='size-7' aria-hidden='true' />
            </span>

            <h3 className='mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50'>
              No completed drives archived yet
            </h3>

            <p className='mt-2 max-w-md text-sm leading-relaxed text-muted-foreground'>
              Once scheduled community events conclude and their dates pass,
              they will automatically appear here as part of our community
              impact gallery.
            </p>
          </div>
        ) : (
          <>
            <div className='mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12'>
              {displayedEvents.map((event, index) => (
                <GalleryPhotoTile
                  key={event.id}
                  event={event}
                  index={index}
                  total={displayedEvents.length}
                  onSelect={picked => setActiveEventId(picked.id)}
                />
              ))}
            </div>

            {/* Expand Archive Toggle when > 6 Past Events exist */}
            {filteredPastEvents.length > INITIAL_GALLERY_COUNT && (
              <div className='mt-6 flex justify-center'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setShowAll(prev => !prev)}
                  className='h-10 cursor-pointer gap-2 rounded-full border-brand-deep/20 bg-card px-5 text-xs font-semibold text-brand-deep hover:border-primary/45 hover:bg-accent hover:text-primary dark:border-emerald-300/20 dark:text-emerald-100'
                >
                  <span>
                    {showAll
                      ? 'Show Fewer Memories'
                      : `View All ${filteredPastEvents.length} Archived Drives`}
                  </span>
                  <ArrowRight className='size-3.5' aria-hidden='true' />
                </Button>
              </div>
            )}

            {/* Closing Inspiration Bar */}
            <div className='mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card/90 px-5 py-4 shadow-2xs backdrop-blur-xs sm:flex-row sm:items-center sm:px-6'>
              <p className='text-sm text-muted-foreground'>
                Inspired by what neighbors have already achieved?{' '}
                <span className='font-semibold text-brand-deep dark:text-emerald-100'>
                  Start the next story in your area.
                </span>
              </p>

              <Button
                nativeButton={false}
                render={<Link href='/create-event' />}
                className='h-9.5 shrink-0 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-4 text-xs font-semibold text-brand-deep-foreground shadow-xs hover:bg-brand-deep/90 dark:border-emerald-300/20'
              >
                <CalendarPlus className='size-3.5' aria-hidden='true' />
                <span>Organize a Drive</span>
                <ArrowUpRight className='size-3.5' aria-hidden='true' />
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Interactive Past Event Memory Lightbox */}
      <Dialog
        open={Boolean(activeEvent)}
        onOpenChange={open => {
          if (!open) setActiveEventId(null)
        }}
      >
        <DialogContent className='max-h-[90vh] overflow-y-auto rounded-3xl p-0 sm:max-w-2xl'>
          {activeEvent && (
            <>
              <div className='relative aspect-video w-full overflow-hidden rounded-t-3xl bg-brand-deep'>
                {brokenLightboxUrl === activeEvent.thumbnailUrl ? (
                  <div className='flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-deep via-primary/25 to-emerald-950 text-emerald-100/80'>
                    <ImageOff
                      className='size-8 opacity-70'
                      aria-hidden='true'
                    />
                    <span className='text-sm font-medium'>
                      {activeEvent.eventType}
                    </span>
                  </div>
                ) : (
                  <Image
                    src={activeEvent.thumbnailUrl}
                    alt={activeEvent.title}
                    fill
                    sizes='(max-width: 672px) 100vw, 672px'
                    unoptimized={!activeEvent.isStaticShowcase}
                    onError={() =>
                      setBrokenLightboxUrl(activeEvent.thumbnailUrl)
                    }
                    className='object-cover'
                  />
                )}

                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent'
                />

                <div className='absolute top-4 left-4 flex flex-wrap items-center gap-2'>
                  <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-[#06241d]/85 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md'>
                    <CheckCircle2
                      className='size-3.5 text-emerald-300'
                      aria-hidden='true'
                    />
                    Completed Drive
                  </span>
                  <Badge className='rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md'>
                    {activeEvent.eventType}
                  </Badge>
                </div>

                {displayedEvents.length > 1 && (
                  <div className='absolute right-4 bottom-4 flex items-center gap-1.5'>
                    <button
                      type='button'
                      onClick={() => handleStepLightbox(-1)}
                      aria-label='Previous completed event'
                      className='flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-primary hover:text-primary-foreground'
                    >
                      <ChevronLeft className='size-4' aria-hidden='true' />
                    </button>
                    <span className='rounded-full bg-black/55 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-md'>
                      {activeIndex + 1} / {displayedEvents.length}
                    </span>
                    <button
                      type='button'
                      onClick={() => handleStepLightbox(1)}
                      aria-label='Next completed event'
                      className='flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-primary hover:text-primary-foreground'
                    >
                      <ChevronRight className='size-4' aria-hidden='true' />
                    </button>
                  </div>
                )}
              </div>

              <div className='space-y-5 p-6'>
                <DialogHeader className='text-left'>
                  <p className='text-xs font-semibold tracking-wide text-primary uppercase'>
                    {getCompletedAgoLabel(new Date(activeEvent.eventDate))}
                  </p>
                  <DialogTitle className='mt-1 font-heading text-xl leading-snug font-extrabold text-brand-deep sm:text-2xl dark:text-emerald-50'>
                    {activeEvent.title}
                  </DialogTitle>
                  <DialogDescription className='pt-1 text-sm leading-relaxed text-muted-foreground'>
                    {activeEvent.description}
                  </DialogDescription>
                </DialogHeader>

                <div className='grid grid-cols-1 gap-3 rounded-2xl border border-border/75 bg-muted/40 p-4 text-xs sm:grid-cols-3'>
                  <div className='flex items-start gap-2.5'>
                    <Calendar
                      className='mt-0.5 size-4 shrink-0 text-primary'
                      aria-hidden='true'
                    />
                    <div>
                      <p className='text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                        Held On
                      </p>
                      <p className='mt-0.5 font-semibold text-foreground'>
                        {format(new Date(activeEvent.eventDate), 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-2.5'>
                    <MapPin
                      className='mt-0.5 size-4 shrink-0 text-primary'
                      aria-hidden='true'
                    />
                    <div className='min-w-0'>
                      <p className='text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                        Location
                      </p>
                      <p className='mt-0.5 truncate font-semibold text-foreground'>
                        {activeEvent.location}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-2.5'>
                    <Users
                      className='mt-0.5 size-4 shrink-0 text-primary'
                      aria-hidden='true'
                    />
                    <div>
                      <p className='text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                        Turnout
                      </p>
                      <p className='mt-0.5 font-semibold text-foreground'>
                        {activeEvent.participantsCount} volunteers
                      </p>
                    </div>
                  </div>
                </div>

                <div className='flex flex-col justify-between gap-3 border-t border-border/75 pt-4 sm:flex-row sm:items-center'>
                  <p className='text-xs text-muted-foreground'>
                    Organized by{' '}
                    <span className='font-semibold text-foreground'>
                      {activeEvent.creatorName}
                    </span>
                  </p>

                  <Button
                    nativeButton={false}
                    render={
                      <Link
                        href={
                          activeEvent.isStaticShowcase
                            ? `/upcoming-events?type=${encodeURIComponent(
                                activeEvent.eventType
                              )}`
                            : getEventHref(activeEvent, slugMap)
                        }
                      />
                    }
                    className='h-10 gap-2 rounded-xl border border-white/10 bg-brand-deep px-5 text-xs font-semibold text-brand-deep-foreground shadow-xs hover:bg-brand-deep/90 dark:border-emerald-300/20'
                  >
                    <span>
                      {activeEvent.isStaticShowcase
                        ? `Explore ${activeEvent.eventType} Drives`
                        : 'View Event Archive'}
                    </span>
                    <ArrowRight className='size-3.5' aria-hidden='true' />
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
