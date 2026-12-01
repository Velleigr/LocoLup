export type ImageAsset = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type LinkContent = {
  label: string;
  href: string;
};

export type StoryContent = {
  place: string;
  title: string;
  note: string;
  image: ImageAsset;
};

export type DecorativeImage = ImageAsset & {
  className: "heroBasket" | "heroWovenBasket" | "heroBroom";
  direction: "forward" | "reverse";
};

export type EditorialPanel = {
  index: string;
  title: string;
  description: string;
  primaryImage: ImageAsset;
  secondaryImages: ImageAsset[];
};

export type StackedStory = {
  title: string;
  paragraphs: string[];
  image: ImageAsset;
  surface: "paper" | "yellow" | "sky" | "red";
};

export type CommunityPost = {
  variant: "default" | "large" | "quote";
  title: string;
  meta: string;
  description: string;
  image?: ImageAsset;
};

export type ArtworkContent = {
  passages: { text: string; heading?: boolean }[];
  images: ImageAsset[];
};

export type MoreTrailContent = {
  heading: string;
  wheel: ImageAsset;
  photos: ImageAsset[];
};

export type MainPageContent = {
  schemaVersion: number;
  page: "home";
  loader: {
    ariaLabel: string;
    skipLabel: string;
    skipToContentLabel: string;
    replayLabel: string;
    caption: string;
    durationMs: number;
    image: ImageAsset;
  };
  header: {
    brandLabel: string;
    logo: ImageAsset;
    navigationLabel: string;
    navigation: LinkContent[];
    action: LinkContent;
    openMenuLabel: string;
    closeMenuLabel: string;
    menuTitle: string;
  };
  hero: {
    titleLead: string;
    titleEmphasis: string;
    description: string;
    action: LinkContent;
    scrollLabel: string;
    galleryLabel: string;
    previousLabel: string;
    nextLabel: string;
    basket: ImageAsset;
    decorativeImages: DecorativeImage[];
    stories: StoryContent[];
  };
  editorialJourney: {
    title: string;
    ariaLabel: string;
    panels: EditorialPanel[];
  };
  stackedStories: {
    title: string;
    ariaLabel: string;
    stories: StackedStory[];
  };
  artwork: ArtworkContent;
  moreTrail: MoreTrailContent;
  manifesto: {
    title: string;
    description: string;
    action: LinkContent;
    image: ImageAsset;
  };
  fieldStory: {
    title: string;
    label: string;
    description: string;
    action: LinkContent;
    image: ImageAsset;
  };
  community: {
    title: string;
    disclaimer: string;
    posts: CommunityPost[];
  };
  map: {
    titleLines: string[];
    description: string;
    statusLabel: string;
    statusTitle: string;
    stamp: string[];
    image: ImageAsset;
  };
  footer: {
    brand: string;
    tagline: string;
    backToTopLabel: string;
    copyright: string;
  };
};
