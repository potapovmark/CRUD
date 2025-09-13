import * as https from 'https';
import * as fs from 'fs';
import { URL } from 'url';
import { IncomingMessage, ServerResponse } from 'http';
import { Book, ApiResponse } from './types';
import { CreateBookDto, UpdateBookDto, BookListResponseDto } from './dto';

let books: Book[] = [
  {
    id: 1,
    title: "1984",
    author: "George Orwell",
    publishedYear: 1949,
    available: true
  },
  {
    id: 2,
    title: "Brave New World",
    author: "Aldous Huxley",
    publishedYear: 1932,
    available: true
  }
];

let nextId = 3;

function getBooksList(): BookListResponseDto[] {
  return books.map(book => ({
    id: book.id,
    title: book.title,
    author: book.author
  }));
}

function getBookById(id: number): Book | undefined {
  return books.find(book => book.id === id);
}

function createBook(book: CreateBookDto): Book {
  const newBook = { ...book, id: nextId++ };
  books.push(newBook);
  return newBook;
}

function updateBook(id: number, book: UpdateBookDto): Book | undefined {
  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex === -1) return undefined;
  books[bookIndex] = { ...books[bookIndex], ...book } as Book;
  return books[bookIndex];
}

function deleteBook(id: number): boolean {
  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex === -1) return false;
  books.splice(bookIndex, 1);
  return true;
}

function handleGetBooks(req: IncomingMessage, res: ServerResponse) {
  const booksList = getBooksList();
  const response: ApiResponse<BookListResponseDto[]> = {
    success: true,
    data: booksList,
    message: 'success'
  };
  res.writeHead(200);
  res.end(JSON.stringify(response));
}

function handleGetBook(req: IncomingMessage, res: ServerResponse, id: number) {
  const book = getBookById(id);
  if (!book) {
    res.writeHead(404);
    res.end(JSON.stringify({ success: false, message: 'Book not found' }));
    return;
  }
  const response: ApiResponse<Book> = {
    success: true,
    data: book,
    message: 'success'
  };
  res.writeHead(200);
  res.end(JSON.stringify(response));
}

function handleCreateBook(req: IncomingMessage, res: ServerResponse) {
  let body = '';

  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    try {
      const bookData: CreateBookDto = JSON.parse(body);
      const newBook = createBook(bookData);

      const response: ApiResponse<Book> = {
        success: true,
        data: newBook,
        message: 'success'
      };

      res.writeHead(201);
      res.end(JSON.stringify(response));
    } catch (error) {
      res.writeHead(400);
      res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
    }
  });
}

function handleUpdateBook(req: IncomingMessage, res: ServerResponse, id: number) {
  let body = '';

  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    try {
      const bookData: UpdateBookDto = JSON.parse(body);
      const updatedBook = updateBook(id, bookData);

      if (!updatedBook) {
        res.writeHead(404);
        res.end(JSON.stringify({ success: false, message: 'Book not found' }));
        return;
      }

      const response: ApiResponse<Book> = {
        success: true,
        data: updatedBook,
        message: 'success'
      };

      res.writeHead(200);
      res.end(JSON.stringify(response));
    } catch (error) {
      res.writeHead(400);
      res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
    }
  });
}

function handleDeleteBook(req: IncomingMessage, res: ServerResponse, id: number) {
  const deleted = deleteBook(id);

  if (!deleted) {
    res.writeHead(404);
    res.end(JSON.stringify({ success: false, message: 'Book not found' }));
    return;
  }

  const response: ApiResponse<BookListResponseDto[]> = {
    success: true,
    data: getBooksList(),
    message: 'success'
  };

  res.writeHead(200);
  res.end(JSON.stringify(response));
}

function createServer() {
  const options: https.ServerOptions = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
  };

  const server = https.createServer(options, handleRequest);

  server.listen(3000, () => {
    console.log('HTTPS Server running on https://localhost:3000');
  });
}

function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url!, `https://${req.headers.host}`);
  const method = req.method;
  const pathname = url.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (pathname === '/books' && method === 'GET') {
    handleGetBooks(req, res);
  } else if (pathname.startsWith('/books/') && method === 'GET') {
    const id = parseInt(pathname.split('/')[2]!);
    handleGetBook(req, res, id);
  } else if (pathname === '/books' && method === 'POST') {
    handleCreateBook(req, res);
  } else if (pathname.startsWith('/books/') && method === 'PUT') {
    const id = parseInt(pathname.split('/')[2]!);
    handleUpdateBook(req, res, id);
  } else if (pathname.startsWith('/books/') && method === 'DELETE') {
    const id = parseInt(pathname.split('/')[2]!);
    handleDeleteBook(req, res, id);
  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ success: false, message: 'Not Found' }));
  }
}

createServer();


