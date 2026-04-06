export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface Question {
  id: string;
  title: string;
  body: string;
  author_id: string;
  category_id: string;
  created_at: string;
  author?: Profile;
  category?: Category;
  answers_count?: number;
}

export interface Answer {
  id: string;
  body: string;
  question_id: string;
  author_id: string;
  votes: number;
  created_at: string;
  author?: Profile;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  body: string;
  answer_id: string;
  author_id: string;
  created_at: string;
  author?: Profile;
}

export interface Vote {
  id: string;
  user_id: string;
  answer_id: string;
  vote_type: 'up' | 'down';
}
