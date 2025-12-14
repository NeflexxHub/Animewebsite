# Design Guidelines: Anime Streaming Platform

## Design Approach
**Reference-Based Approach** drawing inspiration from premium streaming platforms (Netflix, Crunchyroll, Disney+) with anime-specific visual language. Focus on immersive content discovery and seamless video consumption.

## Layout System & Spacing

**Tailwind Spacing Units**: Use 2, 4, 6, 8, 12, 16, 20, 24 units consistently
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-24
- Card gaps: gap-4 to gap-6
- Container max-width: max-w-7xl with px-4 to px-8

**Grid Patterns**:
- Anime cards: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6
- Featured content: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Mobile-first stacking, expand to multi-column on larger screens

## Typography Hierarchy

**Font Selection**: Use 2 Google Fonts
- Primary (Headings): Inter or Poppins (700, 600, 500)
- Secondary (Body): Inter or Roboto (400, 500)

**Scale**:
- Hero titles: text-4xl to text-6xl, font-bold
- Anime titles: text-xl to text-2xl, font-semibold
- Episode titles: text-base to text-lg, font-medium
- Body text: text-sm to text-base
- Metadata (year, status): text-xs to text-sm, opacity-70

## Page-Specific Layouts

### Homepage
**Hero Section** (h-[70vh] to h-[85vh]):
- Large background image (featured anime backdrop with gradient overlay)
- Anime title, description (max-w-2xl), metadata (genres, year, rating)
- Primary CTA buttons (Watch Now, Add to List) with backdrop-blur-md
- Auto-rotating carousel of 3-5 featured anime

**Content Sections**:
- "Continue Watching" horizontal scroll (if authenticated)
- "Trending Now" grid layout
- "New Episodes" grid layout
- "Popular This Season" grid layout
- Each section: title (text-2xl font-bold mb-6), horizontal scroll or grid

**Anime Cards**:
- Aspect ratio: 2:3 (poster style)
- Hover effect: scale-105 transform, overlay with play icon and quick info
- Title below image, truncate with ellipsis
- Episode count, status badge overlay on image

### Anime Detail Page
**Hero Banner** (h-[50vh] to h-[60vh]):
- Backdrop image with gradient overlay
- Left side: vertical poster (w-48 to w-64)
- Right side: title, alt titles, description (max-w-3xl), metadata grid (genres, year, status, studio)
- Action buttons (Play First Episode, Add to Favorites, Share)

**Seasons & Episodes Section**:
- Tabs or dropdown for season selection
- Episode list: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Episode cards: thumbnail (16:9), episode number, title, duration, watch progress bar

### Video Player Page
**Player Container**: 
- Full-width video player with 16:9 aspect ratio, max centered container
- Custom controls overlay (play/pause, timeline, volume, quality, fullscreen, next/prev episode)
- Below player: episode title, description
- Side panel (lg screens): upcoming episodes in season (scrollable list with thumbnails)
- Related anime section below

### Authentication Pages
- Centered card layout (max-w-md)
- Logo at top
- Form with generous spacing (space-y-6)
- Social login options (Google, GitHub via Replit Auth)

## Component Library

**Navigation Bar**:
- Sticky top position, backdrop-blur-lg
- Logo left, search bar center (expandable on mobile), user menu right
- Main nav links: Home, Browse, My List (if authenticated)

**Search Interface**:
- Overlay modal or expanding header search
- Live results dropdown with anime thumbnails
- Filter pills below search (Genre, Year, Status)

**Cards - Anime Poster**:
- Rounded corners (rounded-lg)
- Shadow on hover (hover:shadow-2xl)
- Gradient overlay on hover revealing metadata
- Quality badge (HD, 4K) top-right corner

**Cards - Episode**:
- Thumbnail with play overlay
- Episode info: number, title, duration
- Progress bar below thumbnail if partially watched
- Compact spacing (p-3 to p-4)

**Buttons**:
- Primary CTA: px-8 py-3, rounded-full, font-semibold
- Secondary: outlined variant with border
- Icon buttons: rounded-full, p-3
- Backdrop blur for buttons on images (backdrop-blur-md bg-white/10)

**Filters/Tags**:
- Pill-shaped chips (rounded-full px-4 py-2)
- Horizontal scroll on mobile
- Active state with distinct styling

**Video Player Controls**:
- Bottom overlay with gradient fade
- Large center play button
- Timeline scrubber with preview thumbnails on hover
- Quality selector dropdown
- Episode navigation (prev/next) as icon buttons

## Images & Visual Content

**Required Images**:
- Hero backgrounds: 1920x1080 anime backdrop with cinematic composition
- Anime posters: 600x900 vertical format
- Episode thumbnails: 1280x720 screenshot from episode
- Placeholder: anime-style illustration or gradient when no image available

**Image Treatment**:
- Gradient overlays on hero sections (linear-gradient from transparent to dark)
- Lazy loading for performance
- Blur-up loading effect for smooth transitions

## Interactions & Microanimations

**Use Sparingly**:
- Card hover: smooth scale and shadow transition (transition-transform duration-200)
- Image loading: fade-in effect
- Page transitions: simple fade
- NO complex scroll animations or parallax effects

## Responsive Strategy

**Breakpoints**:
- Mobile: Single column, hamburger menu, full-width video
- Tablet (md): 2-3 column grids, expanded search
- Desktop (lg): 4-6 column grids, side panels visible, persistent navigation
- XL: Maximum content width with generous margins

**Mobile Priorities**:
- Stack all layouts vertically
- Full-width hero images
- Collapsible filters
- Bottom navigation bar for key actions
- Swipeable episode lists

## Accessibility

- All interactive elements: min 44x44px touch target
- Video player: keyboard navigation support
- Focus indicators on all interactive elements
- Alt text for all anime posters and thumbnails
- Sufficient contrast for text overlays on images (use semi-transparent backgrounds)