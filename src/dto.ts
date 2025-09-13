import { Book } from "./types";

export class CreateBookDto implements Omit<Book, 'id'> {
  title!: string;
  author!: string;
  publishedYear!: number;
  available!: boolean;
}

export class UpdateBookDto implements Omit<Book, 'id'> {
  title!: string;
  author!: string;
  publishedYear!: number;
  available!: boolean;
}

export class BookListResponseDto implements Pick<Book, 'id' | 'title' | 'author'> {
  id!: number;
  title!: string;
  author! : string;
}
