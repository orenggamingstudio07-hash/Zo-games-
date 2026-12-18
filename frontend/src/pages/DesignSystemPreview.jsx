import { useState } from 'react';
import { Bell, Gamepad2, Gem, Home, Play, Search, Shield, Trophy, User } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CategoryChip,
  Checkbox,
  Dialog,
  EmptyState,
  ErrorState,
  GameCardFoundation,
  IconContainer,
  Input,
  ListItem,
  NavItem,
  PasswordInput,
  Radio,
  SearchInput,
  SectionHeading,
  Select,
  Skeleton,
  Spinner,
  StatCard,
  StatusBanner,
  TabItem,
  TournamentInfoCard,
  WalletSummaryCard,
} from '../components/ui';
import { GameArtwork } from '../components/game/GameArtwork';

const PALETTE = [
  { name: 'Background', hex: '#F4F6FA', cls: 'bg-zo-bg border border-zo-border', dark: false },
  { name: 'Surface', hex: '#FFFFFF', cls: 'bg-zo-surface border border-zo-border', dark: false },
  { name: 'Midnight Navy', hex: '#0D192B', cls: 'bg-zo-navy', dark: true },
  { name: 'Primary Action', hex: '#2454D6', cls: 'bg-zo-primary', dark: true },
  { name: 'Emerald', hex: '#087D59', cls: 'bg-zo-emerald', dark: true },
  { name: 'Muted Gold', hex: '#D4A64E', cls: 'bg-zo-gold', dark: false },
  { name: 'Primary Text', hex: '#101828', cls: 'bg-zo-text', dark: true },
  { name: 'Secondary Text', hex: '#667085', cls: 'bg-zo-textMuted', dark: true },
  { name: 'Border', hex: '#E2E8F0', cls: 'bg-zo-border', dark: false },
  { name: 'Error', hex: '#DC2626', cls: 'bg-zo-error', dark: true },
];

export default function DesignSystemPreview() {
  const [searchVal, setSearchVal] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [activeTab, setActiveTab] = useState('overview');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [mode, setMode] = useState('practice');

  return (
    <div className="min-h-screen bg-zo-bg text-zo-text pb-12">
      {/* Compact Preview Topbar */}
      <header className="sticky top-0 z-40 h-16 bg-zo-navy text-white border-b border-white/10">
        <div className="zo-page h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-zo-md bg-zo-primary font-display font-extrabold text-[15px] shrink-0">
              ZO
            </span>
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-tight truncate">ZO Fusion Design System</div>
              <div className="text-[11px] text-white/65 truncate">Dev-Only Preview • Competitive Edition</div>
            </div>
          </div>
          <Badge variant="gold">PHASE 1</Badge>
        </div>
      </header>

      <main className="zo-page py-6 space-y-8">
        {/* 1. Color Palette */}
        <section className="zo-section">
          <SectionHeading title="Color System" subtitle="ZO Fusion — Competitive Edition semantic tokens" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {PALETTE.map((c) => (
              <Card key={c.name} padding="p-2.5" className="space-y-2">
                <div className={`h-14 rounded-zo-md ${c.cls}`} />
                <div className="min-w-0">
                  <div className="zo-caption font-semibold text-zo-text truncate">{c.name}</div>
                  <div className="zo-caption text-zo-textMuted zo-numeric">{c.hex}</div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* 2. Typography Scale */}
        <section className="zo-section">
          <SectionHeading title="Typography Scale" subtitle="Plus Jakarta Sans with tabular numerals" />
          <Card className="space-y-3">
            <div className="zo-display">Display Heading (28–32px)</div>
            <div className="zo-page-title">Page Title (24px)</div>
            <div className="zo-section-title">Section Title (20px)</div>
            <div className="zo-card-title">Card Title (15–16px)</div>
            <p className="zo-body text-zo-text">Body Text (14px) — Crisp, legible competitive gaming copy.</p>
            <p className="zo-secondary text-zo-textMuted">Secondary Description (13px) — Supporting metadata &amp; instructions.</p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="zo-caption text-zo-textMuted">Caption (12px)</span>
              <span className="zo-label text-zo-primary">LABEL (12PX UPPER)</span>
              <span className="zo-numeric font-bold text-[16px]">12,450 • 04:32 • #01</span>
            </div>
          </Card>
        </section>

        {/* 3. Buttons & Touch Targets */}
        <section className="zo-section">
          <SectionHeading title="Buttons & States" subtitle="Minimum 44×44px interactive touch targets" />
          <Card className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary Action</Button>
              <Button variant="secondary">Midnight Navy</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="emerald">Success / Join</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="primary" loading>Loading</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="outline" size="icon" aria-label="Notifications">
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="primary" size="icon" aria-label="Play Game">
                <Play className="h-5 w-5" />
              </Button>
            </div>
          </Card>
        </section>

        {/* 4. Form Controls & Search */}
        <section className="zo-section">
          <SectionHeading title="Form Controls" subtitle="Labels, validation, search, and selection" />
          <Card className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Player Username" placeholder="e.g. demo_player_1" helperText="3 to 30 characters" />
            <Input label="Invalid Field" defaultValue="bad@" error="Please enter a valid email address." />
            <PasswordInput label="Account Password" placeholder="Minimum 8 characters" />
            <Select label="Game Category" defaultValue="ARCADE">
              <option value="ARCADE">Arcade</option>
              <option value="BOARD">Board</option>
              <option value="SURVIVAL">Survival</option>
            </Select>
            <div className="sm:col-span-2">
              <SearchInput
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onClear={() => setSearchVal('')}
                placeholder="Search games by title..."
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-6">
              <Checkbox label="Enable match notifications" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <Radio name="mode" label="Practice Mode" checked={mode === 'practice'} onChange={() => setMode('practice')} />
              <Radio name="mode" label="Tournament" checked={mode === 'tournament'} onChange={() => setMode('tournament')} />
            </div>
          </Card>
        </section>

        {/* 5. Navigation Primitives */}
        <section className="zo-section">
          <SectionHeading title="Navigation, Chips & Tabs" />
          <Card className="space-y-4 min-w-0 overflow-hidden">
            <div className="flex flex-wrap gap-2">
              <NavItem icon={<Home className="h-4 w-4" />} label="Home" active />
              <NavItem icon={<Gamepad2 className="h-4 w-4" />} label="Games" />
              <NavItem icon={<Trophy className="h-4 w-4" />} label="Tournaments" />
              <NavItem icon={<User className="h-4 w-4" />} label="Profile" />
              <IconContainer active><Gem className="h-4 w-4" /></IconContainer>
            </div>
            <div className="zo-scroll-row">
              {['ALL', 'ARCADE', 'BOARD', 'SURVIVAL', 'CASUAL'].map((c) => (
                <CategoryChip key={c} label={c} active={selectedCat === c} onClick={() => setSelectedCat(c)} />
              ))}
            </div>
            <div role="tablist" className="flex border-b border-zo-border">
              {['overview', 'matches', 'ranks'].map((t) => (
                <TabItem key={t} label={t.toUpperCase()} active={activeTab === t} onClick={() => setActiveTab(t)} />
              ))}
            </div>
          </Card>
        </section>

        {/* 6. Wallet, Tournament & Stat Cards */}
        <section className="zo-section">
          <SectionHeading title="Wallet, Tournament & Stats" subtitle="Explicitly labelled sample preview data" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <WalletSummaryCard
              diamondBalance={1450}
              label="Sample Virtual Balance (Preview)"
              sublabel="Sample preview data • Virtual diamonds have no cash value"
              action={<Button variant="emerald" size="sm">Bundles</Button>}
            />
            <TournamentInfoCard
              title="Sample Weekend Open"
              gameCode="TIC_TAC_TOE • SAMPLE"
              status="OPEN"
              rewardPoolDiamonds={1000}
              registeredPlayers={42}
              maxPlayers={500}
              action={<Button variant="primary" fullWidth>Join Free</Button>}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Matches" value="24" />
            <StatCard label="Wins" value="14" tone="emerald" />
            <StatCard label="Rank" value="#12" tone="gold" />
          </div>
          <ListItem
            title="Monster Survival"
            subtitle="Unity WebGL • Practice Mode"
            leading={<IconContainer active><Gamepad2 className="h-4 w-4" /></IconContainer>}
            trailing={<Badge variant="primary">ACTIVE</Badge>}
            onClick={() => {}}
          />
        </section>

        {/* 7. Game Artwork Containers & Responsive Grid */}
        <section className="zo-section">
          <SectionHeading title="Game Artwork Presets" subtitle="4:3 Cover, 1:1 Thumb, 16:9 Promo, Hero" />
          <div className="zo-grid-games">
            <GameCardFoundation
              title="Monster Survival"
              category="SURVIVAL • UNITY"
              badge="PRACTICE"
              artwork={<GameArtwork gameCode="MONSTER_SURVIVAL" name="Monster Survival" preset="cover" />}
              onClick={() => {}}
            />
            <GameCardFoundation
              title="Road Cross Ultra"
              category="ARCADE • UNITY"
              badge="PRACTICE"
              artwork={<GameArtwork gameCode="ROAD_CROSS_ULTRA" name="Road Cross Ultra" preset="cover" />}
              onClick={() => {}}
            />
            <GameCardFoundation
              title="Tic Tac Toe"
              category="BOARD • REACT"
              artwork={<GameArtwork gameCode="TIC_TAC_TOE" name="Tic Tac Toe" preset="cover" />}
              onClick={() => {}}
            />
            <GameCardFoundation
              title="Ludo Online"
              category="BOARD • UNITY"
              artwork={<GameArtwork gameCode="LUDO_ONLINE" name="Ludo Online" preset="cover" />}
              onClick={() => {}}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card padding="p-2" className="space-y-1.5">
              <div className="rounded-zo-md overflow-hidden">
                <GameArtwork gameCode="SUBWAY_SURF" name="Subway Surf" preset="thumb" />
              </div>
              <div className="zo-caption text-zo-textMuted">1:1 Thumb</div>
            </Card>
            <Card padding="p-2" className="space-y-1.5 sm:col-span-2">
              <div className="rounded-zo-md overflow-hidden">
                <GameArtwork gameCode="FLY_FOR_FUN" name="Fly For Fun" preset="promo" />
              </div>
              <div className="zo-caption text-zo-textMuted">16:9 Promo</div>
            </Card>
            <Card padding="p-2" className="space-y-1.5">
              <div className="rounded-zo-md overflow-hidden">
                <GameArtwork gameCode="FRUIT_NINJA" name="Fruit Ninja" preset="hero" />
              </div>
              <div className="zo-caption text-zo-textMuted">Hero Preset</div>
            </Card>
          </div>
        </section>

        {/* 8. Feedback, Badges, Skeletons & Dialog */}
        <section className="zo-section">
          <SectionHeading title="Feedback, Badges & Dialog" />
          <div className="flex flex-wrap gap-2">
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="primary">Active</Badge>
            <Badge variant="emerald">Verified</Badge>
            <Badge variant="gold">Top 10</Badge>
            <Badge variant="error">Offline</Badge>
            <Badge variant="navy">Unity WebGL</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StatusBanner tone="success" title="Session Ready" message="Game session initialized cleanly." />
            <StatusBanner tone="info" title="Practice Mode" message="Scores saved to personal history." />
          </div>
          <Card className="space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-zo-std shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2 rounded-zo-sm" />
                <Skeleton className="h-3 w-3/4 rounded-zo-sm" />
              </div>
              <Spinner size="sm" />
            </div>
          </Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No Matches Found"
              description="Try adjusting your category or search query."
              action={<Button variant="outline" size="sm">Reset Filters</Button>}
            />
            <ErrorState
              title="Connection Interrupted"
              message="Unable to reach the game server. Please retry."
              onRetry={() => {}}
            />
          </div>
          <div>
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              <Shield className="h-4 w-4" /> Open Modal Dialog
            </Button>
          </div>
        </section>
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Confirm Action"
        description="This dialog demonstrates accessible focus, Escape close, and 44px touch controls."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setDialogOpen(false)}>Confirm</Button>
          </>
        }
      >
        <p className="zo-secondary text-zo-textMuted">
          All interactive controls inside ZO Fusion dialogs maintain WCAG AA contrast and keyboard navigation.
        </p>
      </Dialog>
    </div>
  );
}
