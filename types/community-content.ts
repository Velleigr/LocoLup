export type CommunityComment = {
  author: string;
  text: string;
};

export type CommunityPost = {
  id: string;
  author: string;
  location: string;
  timeAgo: string;
  image: string;
  imageAlt: string;
  caption: string;
  likes: number;
  comments: CommunityComment[];
};

export type CommunityContent = {
  schemaVersion: number;
  page: "cong-dong";
  hero: {
    title: string;
    subtitle: string;
    composerPrompt: string;
    composerPlaceholder: string;
  };
  posts: CommunityPost[];
};
