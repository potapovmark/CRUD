export interface Book {
  id: number;
  title: string;
  author: string;
  publishedYear: number;
  available: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export type BookListResponse = Pick<Book, 'id' | 'title' | 'author'>;
