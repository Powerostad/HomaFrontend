// Optional controls for existing components whose source should stay untouched.
// New components always keep defineControls in their own file.
// For existing components, honor the user/repo preference; fully integrated apps
// prefer component files. Non-dev work can use this file; ask developers if unsure.
// Both locations work across canvases without asset registration.
// Import app components here, and import defineControls from "tempo-sdk/assets".
// Example (adjust the import to your app):
// import { defineControls } from "tempo-sdk/assets";
// import { Button } from "../src/components/Button";
// defineControls(Button, { disabled: { type: "boolean" } });
// Keep one declaration per component; move existing declarations rather than copying them.
// Tempo discovers this file automatically. Do not import it into app or canvas entry points.
import { defineControls } from "tempo-sdk/assets";
import { BeforeAfterSlider } from "../src/components/BeforeAfterSlider";
import { ContextBar } from "../src/components/ContextBar";
import { HomaLoader } from "../src/components/HomaLoader";
import { InlineFeedbackWidget } from "../src/components/InlineFeedbackWidget";
import { LanguageSwitcher } from "../src/components/LanguageSwitcher";
import { LazySection } from "../src/components/LazySection";
import { Logo } from "../src/components/Logo";
import { OptimizedImage } from "../src/components/OptimizedImage";
import { ProductChip } from "../src/components/ProductChip";
import { ProgressScreen } from "../src/components/ProgressScreen";
import { SimpleButton } from "../src/components/SimpleButton";
import { SimpleDialog } from "../src/components/SimpleDialog";
import { SizeSelectionModal } from "../src/components/SizeSelectionModal";
import { TermsModal } from "../src/components/TermsModal";
import { ZoomParallax } from "../src/components/ZoomParallax";
import { ResultCard } from "../src/components/account/ResultCard";
import { BasketLine } from "../src/components/basket/BasketLine";
import { CheckoutConfirmModal } from "../src/components/basket/CheckoutConfirmModal";
import { CheckoutReviewModal } from "../src/components/basket/CheckoutReviewModal";
import { AuthenticatedImage } from "../src/components/figma/AuthenticatedImage";
import { ImageWithFallback } from "../src/components/figma/ImageWithFallback";
import { SSRContextBar } from "../src/components/seo/SSRContextBar";
import { SSRFooter } from "../src/components/seo/SSRFooter";
import { GalleryProductCard } from "../src/components/store/GalleryProductCard";
import { ContextLock } from "../src/components/studio/ContextLock";
import { HomaLoadingExperience } from "../src/components/studio/loading/HomaLoadingExperience";
import { Accordion } from "../src/components/ui/accordion";
import { Alert } from "../src/components/ui/alert";
import { AspectRatio } from "../src/components/ui/aspect-ratio";
import { AvatarFallback, AvatarImage } from "../src/components/ui/avatar";
import { Badge } from "../src/components/ui/badge";
import { Breadcrumb } from "../src/components/ui/breadcrumb";
import { Button } from "../src/components/ui/button";
import { Calendar } from "../src/components/ui/calendar";
import { CardDescription, CardTitle } from "../src/components/ui/card";
import { Carousel } from "../src/components/ui/carousel";
import { ChartContainer } from "../src/components/ui/chart";
import { Checkbox } from "../src/components/ui/checkbox";
import { Command, CommandDialog, CommandInput } from "../src/components/ui/command";
import { Dialog } from "../src/components/ui/dialog";
import { Drawer } from "../src/components/ui/drawer";
import { DropdownMenu } from "../src/components/ui/dropdown-menu";
import { Field } from "../src/components/ui/field";
import { ImageComparisonDialog } from "../src/components/ui/image-comparison-dialog";
import { Input } from "../src/components/ui/input";
import { InputOTP } from "../src/components/ui/input-otp";
import { Label } from "../src/components/ui/label";
import { LoadingAnnouncement, LoadingStatus, Spinner } from "../src/components/ui/loading";
import { OverlayDismissButton } from "../src/components/ui/overlay";
import { Popover } from "../src/components/ui/popover";
import { Progress } from "../src/components/ui/progress";
import { RadioGroup } from "../src/components/ui/radio-group";
import { ResizableHandle, ResizablePanelGroup } from "../src/components/ui/resizable";
import { ScrollArea } from "../src/components/ui/scroll-area";
import { Select, SelectValue } from "../src/components/ui/select";
import { Separator } from "../src/components/ui/separator";
import { Sheet, SheetContent } from "../src/components/ui/sheet";
import { Sidebar, SidebarMenuButton, SidebarProvider } from "../src/components/ui/sidebar";
import { Skeleton } from "../src/components/ui/skeleton";
import { Slider } from "../src/components/ui/slider";
import { StatePanel } from "../src/components/ui/state-panel";
import { Switch } from "../src/components/ui/switch";
import { TableCaption } from "../src/components/ui/table";
import { Tabs, TabsTrigger } from "../src/components/ui/tabs";
import { Textarea } from "../src/components/ui/textarea";
import { Toggle } from "../src/components/ui/toggle";
import { Tooltip } from "../src/components/ui/tooltip";
import { BlogView } from "../src/blog/BlogView";
import { InformationPage } from "../src/pages/Information/Page";
import { AudienceNavigation } from "../src/pages/ProductLanding/components/AudienceNavigation";
import { HomePricing } from "../src/pages/ProductLanding/components/HomePricing";
import { RoomEntrySection } from "../src/pages/ProductLanding/components/RoomEntrySection";
import { ConversationPanel, MessageText } from "../src/pages/RoomRedesign/components/ConversationPanel";
import { DiscoveryLoading } from "../src/pages/RoomRedesign/components/DiscoveryLoading";
import { DiscoveryProgress } from "../src/pages/RoomRedesign/components/DiscoveryProgress";
import { StudioConversationDrawer } from "../src/pages/RoomRedesign/components/StudioConversationDrawer";
import { StudioDiscovery } from "../src/pages/RoomRedesign/components/StudioDiscovery";
import { StudioImage } from "../src/pages/RoomRedesign/components/StudioImage";
import { StudioProductCard } from "../src/pages/RoomRedesign/components/StudioProductCard";
import { StudioProductCollection } from "../src/pages/RoomRedesign/components/StudioProductCollection";
import {
  ChatBubble, ChatThread, Chip, ChipRow, FindingsList, FindingsMessage,
  HeaderBadge, HomaAvatar, MessageInput, SystemEvent,
} from "../src/pages/RoomRedesign/components/chat";
import { AnalysisLoadingScreen } from "../src/pages/RoomRedesign/intake/AnalysisLoadingScreen";
import { BadPhotoWarning } from "../src/pages/RoomRedesign/intake/BadPhotoWarning";
import { OptionalUserNoteInput } from "../src/pages/RoomRedesign/intake/OptionalUserNoteInput";
import { PhotoIntakeScreen } from "../src/pages/RoomRedesign/intake/PhotoIntakeScreen";
import { PhotoPicker } from "../src/pages/RoomRedesign/intake/PhotoPicker";
import { StudioHomeIntake } from "../src/pages/RoomRedesign/intake/StudioHomeIntake";
import { PhotoReviewContextScreen } from "../src/pages/RoomRedesign/intake/PhotoReviewContextScreen";
import { PhotoTipsBottomSheet } from "../src/pages/RoomRedesign/intake/PhotoTipsBottomSheet";
import { RoomTypeSelector } from "../src/pages/RoomRedesign/intake/RoomTypeSelector";
import { StylePhoto } from "../src/pages/RoomRedesign/intake/StylePhoto";
import { ProductDetailSheet } from "../src/pages/Studio/components/ProductDetailSheet";
import { ActionRecommendationCard } from "../src/pages/Studio/result/ActionRecommendationCard";
import { CollectionSummary } from "../src/pages/Studio/result/CollectionSummary";
import { CompletionChecklist } from "../src/pages/Studio/result/CompletionChecklist";
import { HeroImageStage } from "../src/pages/Studio/result/HeroImagePanel";
import { ImpactProgressCard } from "../src/pages/Studio/result/ImpactProgressCard";
import { AnalysisGuide, ResultReveal } from "../src/pages/Studio/result/IntegratedResultJourney";
import { InvoiceSummary } from "../src/pages/Studio/result/InvoiceSummary";
import { ProductRefinement } from "../src/pages/Studio/result/ProductRefinement";
import { RecommendationCard } from "../src/pages/Studio/result/RecommendationCard";
import { SpatialDiagnosis } from "../src/pages/Studio/result/SpatialDiagnosis";
import { PrintReportDocument, StudioPrintReport } from "../src/pages/Studio/result/StudioPrintReport";
import { StudioProductSheet } from "../src/pages/Studio/result/StudioProductSheet";
import { TierSection } from "../src/pages/Studio/result/TierSection";

defineControls(Button, {
  children: { type: "text" },
  variant: { type: "select" },
  size: { type: "select" },
  disabled: { type: "boolean" },
  "aria-label": { type: "text" },
  asChild: false,
  onClick: false,
});

defineControls(SimpleButton, {
  children: { type: "text" },
  variant: { type: "select" },
  size: { type: "select" },
  disabled: { type: "boolean" },
  "aria-label": { type: "text" },
  asChild: false,
  onClick: false,
});

defineControls(AvatarImage, {
  src: { type: "text" },
  alt: { type: "text" },
  onLoadingStatusChange: false,
});

defineControls(AvatarFallback, {
  children: { type: "text" },
});

defineControls(Badge, {
  children: { type: "text" },
  variant: { type: "select" },
  asChild: false,
});

defineControls(Checkbox, {
  defaultChecked: { type: "select", options: [false, true, "indeterminate"] },
  disabled: { type: "boolean" },
  required: { type: "boolean" },
  onCheckedChange: false,
});

defineControls(RadioGroup, {
  defaultValue: { type: "text" },
  orientation: { type: "select" },
  dir: { type: "select" },
  disabled: { type: "boolean" },
  onValueChange: false,
});

defineControls(Slider, {
  defaultValue: { type: "object" },
  orientation: { type: "select" },
  min: { type: "number" },
  max: { type: "number" },
  step: { type: "number" },
  disabled: { type: "boolean" },
  onValueChange: false,
});

defineControls(Switch, {
  defaultChecked: { type: "boolean" },
  disabled: { type: "boolean" },
  onCheckedChange: false,
});

defineControls(Toggle, {
  children: { type: "text" },
  variant: { type: "select" },
  size: { type: "select" },
  defaultPressed: { type: "boolean" },
  disabled: { type: "boolean" },
  onPressedChange: false,
});

defineControls(Chip, {
  chip: { type: "object" },
  selected: { type: "boolean" },
  variant: { type: "select" },
  onClick: false,
});

defineControls(ChipRow, {
  group: { type: "object" },
  selectedId: { type: "text" },
  layout: { type: "select" },
  onSelect: false,
});

defineControls(HeaderBadge, {
  tint: { type: "color" },
  icon: false,
});

defineControls(HomaAvatar, {
  size: { type: "number" },
});

defineControls(Input, {
  type: { type: "text" },
  placeholder: { type: "text" },
  defaultValue: { type: "text" },
  disabled: { type: "boolean" },
  required: { type: "boolean" },
  readOnly: { type: "boolean" },
  onChange: false,
});

defineControls(Textarea, {
  placeholder: { type: "text" },
  defaultValue: { type: "text" },
  rows: { type: "number" },
  disabled: { type: "boolean" },
  required: { type: "boolean" },
  readOnly: { type: "boolean" },
  onChange: false,
});

defineControls(Label, {
  children: { type: "text" },
  htmlFor: { type: "text" },
});

defineControls(Field, {
  label: { type: "text" },
  description: { type: "text" },
  error: { type: "text" },
  children: false,
});

defineControls(Alert, {
  variant: { type: "select" },
});

defineControls(LoadingStatus, {
  as: { type: "select" },
  children: { type: "text" },
});

defineControls(LoadingAnnouncement, {
  children: { type: "text" },
});

defineControls(Spinner, {
  size: { type: "number" },
  strokeWidth: { type: "number" },
});

defineControls(Progress, {
  value: { type: "number", min: 0 },
  max: { type: "number", min: 1 },
  "aria-label": { type: "text" },
});

defineControls(StatePanel, {
  title: { type: "text" },
  description: { type: "text" },
  tone: { type: "select" },
  heading: { type: "select" },
  icon: false,
  actions: false,
});

defineControls(OverlayDismissButton, {
  label: { type: "text" },
  disabled: { type: "boolean" },
  onClick: false,
});

defineControls(Skeleton, {
  className: { type: "text" },
});

defineControls(HomaLoader, {
  message: { type: "text" },
});

defineControls(ProgressScreen, {
  steps: { type: "object" },
  tips: { type: "object" },
  activeStepIndex: { type: "number", min: 0 },
  bgImage: { type: "text" },
  uploadProgress: { type: "range", min: 0, max: 100 },
  isUploading: { type: "boolean" },
  statusOverride: false,
  liveStatus: false,
});

defineControls(Dialog, {
  defaultOpen: { type: "boolean" },
  onOpenChange: false,
});

defineControls(SimpleDialog, {
  open: { type: "boolean" },
  onOpenChange: false,
});

defineControls(Sheet, {
  defaultOpen: { type: "boolean" },
  onOpenChange: false,
});

defineControls(SheetContent, {
  side: { type: "select" },
});

defineControls(Drawer, {
  defaultOpen: { type: "boolean" },
  direction: { type: "select" },
  onOpenChange: false,
});

defineControls(Popover, {
  defaultOpen: { type: "boolean" },
  onOpenChange: false,
});

defineControls(Tooltip, {
  defaultOpen: { type: "boolean" },
  delayDuration: { type: "number", min: 0 },
  onOpenChange: false,
});

defineControls(DropdownMenu, {
  dir: { type: "select" },
  defaultOpen: { type: "boolean" },
  onOpenChange: false,
});

defineControls(ImageComparisonDialog, {
  title: { type: "text" },
  closeLabel: { type: "text" },
  dir: { type: "select" },
  onClose: false,
  renderResult: false,
  opener: false,
  fallbackFocus: false,
});

defineControls(TermsModal, {
  open: { type: "boolean" },
  onClose: false,
});

defineControls(SizeSelectionModal, {
  isOpen: { type: "boolean" },
  sizes: { type: "object" },
  productName: { type: "text" },
  onSelect: false,
  onClose: false,
});

defineControls(InlineFeedbackWidget, {
  flow: { type: "select" },
  imageId: false,
  sessionId: false,
});

defineControls(Select, {
  defaultValue: { type: "text" },
  dir: { type: "select" },
  disabled: { type: "boolean" },
  required: { type: "boolean" },
  onValueChange: false,
});

defineControls(SelectValue, {
  placeholder: { type: "text" },
});

defineControls(Calendar, {
  mode: { type: "select" },
  numberOfMonths: { type: "number", min: 1 },
  showOutsideDays: { type: "boolean" },
  weekStartsOn: { type: "select" },
});

defineControls(Command, {
  shouldFilter: { type: "boolean" },
  loop: { type: "boolean" },
});

defineControls(CommandDialog, {
  open: { type: "boolean" },
  title: { type: "text" },
  description: { type: "text" },
  onOpenChange: false,
});

defineControls(CommandInput, {
  placeholder: { type: "text" },
  disabled: { type: "boolean" },
  onValueChange: false,
});

defineControls(InputOTP, {
  maxLength: { type: "number", min: 1 },
  inputMode: { type: "select" },
  autoComplete: { type: "text" },
  pattern: { type: "text" },
  placeholder: { type: "text" },
  disabled: { type: "boolean" },
  onComplete: false,
});

defineControls(Tabs, {
  defaultValue: { type: "text" },
  dir: { type: "select" },
  orientation: { type: "select" },
  activationMode: { type: "select" },
  onValueChange: false,
});

defineControls(TabsTrigger, {
  children: { type: "text" },
  value: { type: "text" },
  disabled: { type: "boolean" },
});

defineControls(Breadcrumb, {
  "aria-label": { type: "text" },
});

defineControls(ContextBar, {
  items: { type: "object" },
  price: { type: "number" },
});

defineControls(SSRContextBar, {
  items: { type: "object" },
  price: { type: "number" },
  translations: { type: "object" },
});

defineControls(LanguageSwitcher, {
  variant: { type: "select" },
});

defineControls(CardTitle, {
  children: { type: "text" },
});

defineControls(CardDescription, {
  children: { type: "text" },
});

defineControls(TableCaption, {
  children: { type: "text" },
});

defineControls(Accordion, {
  type: { type: "select" },
  dir: { type: "select" },
  orientation: { type: "select" },
});

defineControls(Carousel, {
  opts: { type: "object" },
  orientation: { type: "select" },
  setApi: false,
});

defineControls(ChartContainer, {
  config: { type: "object" },
});

defineControls(AspectRatio, {
  ratio: { type: "number" },
});

defineControls(ScrollArea, {
  type: { type: "select" },
  dir: { type: "select" },
  scrollHideDelay: { type: "number", min: 0 },
});

defineControls(ResizablePanelGroup, {
  direction: { type: "select" },
  onLayout: false,
});

defineControls(ResizableHandle, {
  withHandle: { type: "boolean" },
});

defineControls(Separator, {
  orientation: { type: "select" },
  decorative: { type: "boolean" },
});

defineControls(BeforeAfterSlider, {
  beforeImage: { type: "text" },
  afterImage: { type: "text" },
  beforeAlt: { type: "text" },
  afterAlt: { type: "text" },
  label: { type: "text" },
  initialPosition: { type: "range", min: 0, max: 100 },
  mobileVariant: { type: "boolean" },
});

defineControls(OptimizedImage, {
  src: { type: "text" },
  alt: { type: "text" },
  priority: { type: "boolean" },
  lazy: { type: "boolean" },
  mobileVariant: { type: "boolean" },
});

defineControls(AuthenticatedImage, {
  src: { type: "text" },
  alt: { type: "text" },
  fallbackSrc: { type: "text" },
  onLoad: false,
  onError: false,
});

defineControls(ImageWithFallback, {
  src: { type: "text" },
  alt: { type: "text" },
});

defineControls(LazySection, {
  rootMargin: { type: "text" },
  minHeight: { type: "text" },
});

defineControls(ZoomParallax, {
  images: { type: "object" },
});

defineControls(ProductChip, {
  product: { type: "object" },
  compact: { type: "boolean" },
  onShowDetails: false,
});

defineControls(GalleryProductCard, {
  product: { type: "object" },
  onTryOn: false,
});

defineControls(BasketLine, {
  item: { type: "object" },
  roomy: { type: "boolean" },
  updateQuantity: false,
  removeItem: false,
  acceptPrice: false,
});

defineControls(CheckoutReviewModal, {
  changes: { type: "object" },
  open: { type: "boolean" },
  busy: { type: "boolean" },
  onClose: false,
  onCloseAutoFocus: false,
  onConfirm: false,
});

defineControls(CheckoutConfirmModal, {
  result: { type: "object" },
  busy: { type: "boolean" },
  isCurrent: false,
  onClose: false,
  onCloseAutoFocus: false,
  onConfirmHandoff: false,
});

defineControls(Logo, {
  color: { type: "select" },
  size: { type: "select" },
});

defineControls(SSRFooter, {
  translations: { type: "object" },
});

defineControls(Sidebar, {
  side: { type: "select" },
  variant: { type: "select" },
  collapsible: { type: "select" },
});

defineControls(SidebarProvider, {
  defaultOpen: { type: "boolean" },
  onOpenChange: false,
});

defineControls(SidebarMenuButton, {
  isActive: { type: "boolean" },
  size: { type: "select" },
  variant: { type: "select" },
});

defineControls(ResultCard, {
  result: { type: "object" },
  isDeleting: { type: "boolean" },
  onDelete: false,
  onShare: false,
  onTogglePin: false,
  onClick: false,
});

defineControls(AudienceNavigation, {
  host: { type: "boolean" },
});

defineControls(RoomEntrySection, {
  host: { type: "boolean" },
});

defineControls(ContextLock, {
  projectName: { type: "text" },
  targetStyle: { type: "text" },
  variant: { type: "select" },
});

defineControls(HomaLoadingExperience, {
  conceptImage: { type: "text" },
  originalImage: { type: "text" },
  analysisReady: { type: "boolean" },
  statusLabel: { type: "text" },
  busy: { type: "boolean" },
  error: { type: "text" },
  complete: { type: "boolean" },
  onComplete: false,
  onRetry: false,
});

defineControls(StudioDiscovery, {
  sessionId: false,
  originalImage: { type: "text" },
  conceptImage: { type: "text" },
  stage: { type: "text" },
  busy: { type: "boolean" },
  error: { type: "text" },
  resultAvailable: { type: "boolean" },
  onRetry: false,
  onComplete: false,
});

defineControls(DiscoveryLoading, {
  hasPlan: { type: "boolean" },
});

defineControls(DiscoveryProgress, {
  hasAnalysis: { type: "boolean" },
  hasPlan: { type: "boolean" },
  done: { type: "boolean" },
  failed: { type: "boolean" },
  running: { type: "boolean" },
});

defineControls(ConversationPanel, {
  messages: { type: "object" },
  chipGroups: { type: "object" },
  busy: { type: "boolean" },
  failed: { type: "boolean" },
  statusText: { type: "text" },
  value: { type: "text" },
  onChange: false,
  onSend: false,
  onSelectChip: false,
});

defineControls(StudioConversationDrawer, {
  open: { type: "boolean" },
  compact: { type: "boolean" },
  busy: { type: "boolean" },
  error: { type: "text" },
  onOpenChange: false,
  onRetry: false,
});

defineControls(ChatBubble, {
  message: { type: "object" },
});

defineControls(SystemEvent, {
  message: { type: "object" },
});

defineControls(ChatThread, {
  messages: { type: "object" },
  chipGroups: { type: "object" },
  findings: { type: "object" },
  busy: { type: "boolean" },
  rendering: { type: "boolean" },
  chipLayout: { type: "select" },
  onSelectChip: false,
});

defineControls(FindingsList, {
  findings: { type: "object" },
});

defineControls(FindingsMessage, {
  findings: { type: "object" },
});

defineControls(MessageInput, {
  placeholder: { type: "text" },
  value: { type: "text" },
  disabled: { type: "boolean" },
  onChange: false,
  onSend: false,
});

defineControls(AnalysisLoadingScreen, {
  imageUrl: { type: "text" },
  stage: { type: "text" },
  error: { type: "boolean" },
  onRetry: false,
});

defineControls(PhotoPicker, {
  disabled: { type: "boolean" },
  onPick: false,
  children: false,
});

defineControls(StudioHomeIntake, {
  submitting: { type: "boolean" },
  accountId: false,
  header: false,
  introduction: false,
  requiresSignIn: false,
  submission: false,
  onStartAnalysis: false,
  onEditSubmission: false,
});

defineControls(PhotoIntakeScreen, {
  preparing: { type: "boolean" },
  error: { type: "text" },
  onPick: false,
  onOpenTips: false,
});

defineControls(PhotoReviewContextScreen, {
  image: { type: "object" },
  preparing: { type: "boolean" },
  roomType: { type: "select", options: ["accommodation_test"] },
  note: { type: "text" },
  preferences: { type: "object" },
  goals: false,
  onSubmit: false,
});

defineControls(RoomTypeSelector, {
  value: { type: "select", options: ["accommodation_test"] },
  onSelect: false,
});

defineControls(OptionalUserNoteInput, {
  value: { type: "text" },
  onChange: false,
});

defineControls(PhotoTipsBottomSheet, {
  open: { type: "boolean" },
  onClose: false,
});

defineControls(BadPhotoWarning, {
  open: { type: "boolean" },
  onClose: false,
  onContinue: false,
  onRetry: false,
});

defineControls(RecommendationCard, {
  tier: { type: "select" },
  isTopPriority: { type: "boolean" },
  isWhyExpanded: { type: "boolean" },
  isAccepted: { type: "boolean" },
  busy: { type: "boolean" },
  onProductClick: false,
});

defineControls(ActionRecommendationCard, {
  group: { type: "object" },
  selected: { type: "boolean" },
  onToggle: false,
});

defineControls(TierSection, {
  tier: { type: "select" },
  hideHeading: { type: "boolean" },
  busy: { type: "boolean" },
});

defineControls(SpatialDiagnosis, {
  headlineText: { type: "text" },
  diagnosisDetail: { type: "text" },
  diagnosisExpanded: { type: "boolean" },
  harmonyScore: { type: "number" },
  projectedScore: { type: "number" },
  onToggleDiagnosis: false,
});

defineControls(ImpactProgressCard, {
  currentScore: { type: "number" },
  liveProjectedScore: { type: "number" },
  maxProjectedScore: { type: "number" },
  acceptedCount: { type: "number", min: 0 },
  totalCount: { type: "number", min: 0 },
});

defineControls(HeroImageStage, {
  resultImage: { type: "text" },
  originalImage: { type: "text" },
  imageAlt: { type: "object" },
  showOriginal: { type: "boolean" },
  markers: { type: "object" },
  onToggleOriginal: false,
});

defineControls(StudioProductSheet, {
  isOpen: { type: "boolean" },
  isAlternative: { type: "boolean" },
  isInBasket: { type: "boolean" },
  previewBusy: { type: "boolean" },
  preview: false,
  sessionId: false,
  onClose: false,
});

defineControls(ProductDetailSheet, {
  isOpen: { type: "boolean" },
  isInBasket: { type: "boolean" },
  previewBusy: { type: "boolean" },
  redesignSessionId: false,
  onClose: false,
  onReplace: false,
});

defineControls(ProductRefinement, {
  product: { type: "object" },
  busy: { type: "boolean" },
  onSubmit: false,
});

defineControls(StudioProductCollection, {
  items: { type: "object" },
  busy: { type: "boolean" },
  onPreview: false,
});

defineControls(StudioProductCard, {
  product: { type: "object" },
  compact: { type: "boolean" },
  busy: { type: "boolean" },
  rank: { type: "number" },
  onPreview: false,
});

defineControls(StudioImage, {
  image: { type: "text" },
  alt: { type: "text" },
  onRefresh: false,
});

defineControls(CompletionChecklist, {
  items: { type: "object" },
  checkedIds: false,
  sessionId: false,
  onToggleItem: false,
});

defineControls(InvoiceSummary, {
  categoryGroups: { type: "object" },
  selectedPrice: { type: "number" },
  isFinalizing: { type: "boolean" },
  onFinalize: false,
});

defineControls(PrintReportDocument, {
  date: { type: "text" },
});

defineControls(StudioPrintReport, {
  busy: { type: "boolean" },
});

defineControls(BlogView, {
  data: { type: "object" },
  retryHref: { type: "text" },
});

defineControls(InformationPage, {
  page: { type: "select" },
});

defineControls(HomePricing, {
  standalone: { type: "boolean" },
});

defineControls(StylePhoto, {
  row: { type: "range", min: 0, max: 3, step: 1 },
  col: { type: "range", min: 0, max: 3, step: 1 },
  label: { type: "text" },
});

defineControls(MessageText, {
  text: { type: "text" },
});

defineControls(ResultReveal, {
  before: { type: "text" },
  after: { type: "text" },
  onComplete: false,
});

defineControls(AnalysisGuide, {
  image: { type: "text" },
  findings: false,
  onClose: false,
  onProduct: false,
});

defineControls(CollectionSummary, {
  activePhase: { type: "select" },
  selectedCount: { type: "number" },
  totalRecommendations: { type: "number" },
  selectedPrice: { type: "number" },
  totalCount: { type: "number" },
  isAtBasket: { type: "boolean" },
  chatOpen: { type: "boolean" },
  onNavigateToPhase: false,
  onOpenChat: false,
});
