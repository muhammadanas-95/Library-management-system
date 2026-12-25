/// <reference types="vite/client" />
// Demo mode: runs the library without the Laravel API. Enabled only when VITE_DEMO=true.
import axios, { AxiosError } from 'axios';

const DEMO = {
  key: 'library',
  notice: 'Demo with sample data. Changes stay in this browser tab.\nStaff: admin@lms.test / password\nStudent: 2023-CS-01 / password',
};

const FINE_PER_DAY = 20;
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function seed() {
  const users: any[] = [
    ['Admin Librarian', 'admin@lms.test', null, null],
    ['Test Student', 'student@lms.test', '2023-CS-01', 'CS'],
    ['Ayesha Khan', 'ayesha@lms.test', '2023-MATH-02', 'Math'],
    ['Bilal Raza', 'bilal@lms.test', '2023-PHY-07', 'Physics'],
    ['Hina Tariq', 'hina@lms.test', '2024-ENG-11', 'English'],
    ['Usman Ali', 'usman@lms.test', '2024-CS-19', 'CS'],
  ].map(([name, email, roll_no, department], i) => ({
    id: i + 1, name, email, roll_no, department, role: i ? 'student' : 'admin', status: 'active',
    phone: i ? `+92300000000${i}` : null, password: 'password',
  }));
  const books = [
    ['Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 4, 'T1-04'],
    ['A Brief History of Time', 'Stephen Hawking', '9780553380163', 'Science', 3, 'S2-11'],
    ['Tareekh-e-Pakistan', 'K. K. Aziz', '9789693512345', 'History', 2, 'H3-07'],
    ['Design Patterns', 'Erich Gamma et al.', '9780201633610', 'Technology', 3, 'T1-09'],
    ['Introduction to Algorithms', 'Thomas H. Cormen et al.', '9780262033848', 'Technology', 5, 'T2-01'],
    ['The Selfish Gene', 'Richard Dawkins', '9780199291151', 'Science', 2, 'S1-06'],
    ['Nineteen Eighty-Four', 'George Orwell', '9780451524935', 'Fiction', 4, 'F1-02'],
    ['Pride and Prejudice', 'Jane Austen', '9780141439518', 'Fiction', 3, 'F1-08'],
  ].map(([title, author, isbn, category, total_copies, shelf_location], i) => ({
    id: i + 1, title, author, isbn, category, total_copies, shelf_location, image_url: null,
    created_at: ago(90000 - i * 1000), updated_at: ago(90000 - i * 1000),
  }));
  // student, book, issued (days ago), due (days from today), returned (days ago)
  const loans = [[2, 2, 60, -46, 47], [3, 6, 40, -26, 24], [2, 1, 20, -6], [4, 2, 17, -3], [5, 8, 12, 2], [3, 5, 10, 4], [2, 7, 5, 9], [6, 4, 3, 11]]
    .map(([student_id, book_id, issued, due, returned], i) => ({
      id: i + 1, student_id, book_id, issue_date: day(-issued), due_date: day(due),
      return_date: returned ? day(-returned) : null, status: returned ? 'returned' : 'issued',
      fine_amount: returned && -due > returned ? (-due - returned) * FINE_PER_DAY : 0,
    }));
  const late = loans[1];
  return {
    users, books, loans,
    fines: [{ id: 1, loan_id: late.id, user_id: 3, book_id: 6, days_overdue: 2, amount: late.fine_amount, status: 'paid', created_at: ago(24 * 1440), paid_at: ago(23 * 1440) }],
  };
}

const daysOverdue = (loan: any) => {
  const end = loan.return_date ?? day(0);
  return Math.max(0, Math.round((Date.parse(end) - Date.parse(loan.due_date)) / 86400000));
};
const issuedCount = (bookId: number) => db.loans.filter((l: any) => l.book_id === bookId && l.status === 'issued').length;
const userView = ({ password, ...user }: any) => user;
const bookView = (book: any) => ({ ...book, available_copies: book.total_copies - issuedCount(book.id) });
const loanView = (loan: any) => {
  const book = db.books.find((b: any) => b.id === loan.book_id);
  return {
    ...loan, student_name: db.users.find((u: any) => u.id === loan.student_id)?.name,
    book_title: book?.title, book_image_url: book?.image_url ?? null, days_overdue: daysOverdue(loan),
    fine_amount: loan.status === 'returned' ? loan.fine_amount : daysOverdue(loan) * FINE_PER_DAY,
  };
};
const fineView = (fine: any) => ({
  ...fine, student_id: fine.user_id, student_name: db.users.find((u: any) => u.id === fine.user_id)?.name,
  book_title: db.books.find((b: any) => b.id === fine.book_id)?.title,
});
const newest = (rows: any[]) => [...rows].sort((a, b) => b.id - a.id);

function syncFines() {
  for (const loan of db.loans) {
    const overdue = daysOverdue(loan);
    if (loan.status !== 'issued' || !overdue) continue;
    let fine = db.fines.find((f: any) => f.loan_id === loan.id);
    if (!fine) {
      fine = { id: nextId(db.fines), loan_id: loan.id, user_id: loan.student_id, book_id: loan.book_id, created_at: ago(0), days_overdue: 0 };
      db.fines.push(fine);
    }
    if (fine.status === 'paid' && overdue <= fine.days_overdue) continue;
    Object.assign(fine, { days_overdue: overdue, amount: overdue * FINE_PER_DAY, status: 'unpaid', paid_at: null });
  }
}

function currentUser(req: Req, role?: string) {
  const user = db.users.find((u: any) => `demo-${u.id}` === req.token);
  if (!user) throw new ApiError(401, 'Unauthenticated.');
  if (role && user.role !== role) throw new ApiError(403, 'This action is unauthorized.');
  syncFines();
  return user;
}

const signIn = (user: any) => ({ user: userView(user), token: `demo-${user.id}` });

function bookFields(body: any, exceptId = 0) {
  if (db.books.some((b: any) => b.id !== exceptId && b.isbn === body.isbn)) {
    throw new ApiError(422, 'The isbn has already been taken.', { isbn: ['The isbn has already been taken.'] });
  }
  const { image, ...fields } = body;
  return { ...fields, total_copies: Number(body.total_copies), image_url: image || body.image_url || null, updated_at: ago(0) };
}

function saveBook(req: Req, id: number) {
  currentUser(req, 'admin');
  const fields = bookFields(req.body, id);
  if (fields.total_copies < issuedCount(id)) {
    throw new ApiError(422, `Total copies cannot be lower than ${issuedCount(id)} currently issued copies.`);
  }
  return bookView(Object.assign(byId(db.books, id), fields));
}

const setStatus = (status: string): Handler => (req, id) => {
  currentUser(req, 'admin');
  return userView(Object.assign(byId(db.users, id), { status }));
};

const routes: Record<string, Handler> = {
  'POST /login': ({ body }) => {
    const user = db.users.find((u: any) => (u.email === body.id || u.roll_no === body.id) && u.password === body.password);
    if (!user) throw new ApiError(422, 'Invalid credentials.');
    if (user.status !== 'active') throw new ApiError(403, 'Your account is suspended.');
    return signIn(user);
  },
  'POST /register': ({ body }) => {
    for (const field of ['roll_no', 'email']) {
      if (db.users.some((u: any) => u[field] === body[field])) {
        const message = `The ${field.replace('_', ' ')} has already been taken.`;
        throw new ApiError(422, message, { [field]: [message] });
      }
    }
    const { confirmPassword, ...fields } = body;
    const user = { ...fields, id: nextId(db.users), role: 'student', status: 'active' };
    db.users.push(user);
    return signIn(user);
  },
  'POST /logout': () => ({ message: 'Logged out successfully.' }),
  'GET /user': (req) => userView(currentUser(req)),
  'GET /admin/stats': (req) => {
    currentUser(req, 'admin');
    const open = db.loans.filter((l: any) => l.status === 'issued');
    return {
      totalBooks: db.books.length,
      totalStudents: db.users.filter((u: any) => u.role === 'student').length,
      issuedBooks: open.length,
      totalFines: db.fines.filter((f: any) => f.status === 'unpaid').reduce((sum: number, f: any) => sum + f.amount, 0),
      recentIssued: newest(db.loans).slice(0, 5).map(loanView),
      overdueBooks: open.filter(daysOverdue).sort((a: any, b: any) => a.due_date.localeCompare(b.due_date)).map(loanView),
    };
  },
  'GET /student/stats': (req) => {
    const user = currentUser(req, 'student');
    const mine = db.loans.filter((l: any) => l.student_id === user.id);
    const open = mine.filter((l: any) => l.status === 'issued');
    return {
      myBooksCount: open.length,
      totalFineDue: db.fines.filter((f: any) => f.user_id === user.id && f.status === 'unpaid').reduce((sum: number, f: any) => sum + f.amount, 0),
      dueThisWeek: open.filter((l: any) => l.due_date >= day(0) && l.due_date <= day(7)).length,
      overdueItems: open.filter(daysOverdue).map(loanView),
      recentItems: newest(mine).slice(0, 5).map(loanView),
    };
  },
  'GET /books': (req) => {
    currentUser(req);
    const search = (req.query.get('search') || '').toLowerCase();
    const category = req.query.get('category');
    const available = ['1', 'true'].includes(req.query.get('available') || '');
    return db.books.map(bookView)
      .filter((b: any) => (!search || `${b.title}|${b.author}|${b.isbn}`.toLowerCase().includes(search))
        && (!category || b.category === category) && (!available || b.available_copies > 0))
      .sort((a: any, b: any) => a.title.localeCompare(b.title));
  },
  'GET /books/:id': (req, id) => { currentUser(req); return bookView(byId(db.books, id)); },
  'POST /books': (req) => {
    currentUser(req, 'admin');
    const book = { ...bookFields(req.body), id: nextId(db.books), created_at: ago(0) };
    db.books.push(book);
    return bookView(book);
  },
  'POST /books/:id': saveBook,
  'PUT /books/:id': saveBook,
  'DELETE /books/:id': (req, id) => {
    currentUser(req, 'admin');
    if (issuedCount(id)) throw new ApiError(422, 'Cannot delete a book while copies are currently issued.');
    removeById(db.books, id);
    db.loans = db.loans.filter((l: any) => l.book_id !== id);
    db.fines = db.fines.filter((f: any) => f.book_id !== id);
    return { message: 'Book deleted successfully.' };
  },
  'GET /students': (req) => {
    currentUser(req, 'admin');
    return db.users.filter((u: any) => u.role === 'student').sort((a: any, b: any) => a.name.localeCompare(b.name)).map(userView);
  },
  'GET /students/:id': (req, id) => {
    currentUser(req, 'admin');
    return {
      ...userView(byId(db.users, id)),
      issued_books: newest(db.loans.filter((l: any) => l.student_id === id)).map(loanView),
      fines: newest(db.fines.filter((f: any) => f.user_id === id)).map(fineView),
    };
  },
  'PUT /students/:id/suspend': setStatus('suspended'),
  'PUT /students/:id/activate': setStatus('active'),
  'GET /issued': (req) => {
    currentUser(req, 'admin');
    const status = req.query.get('status') || 'all';
    return newest(db.loans).filter((l: any) => status === 'all'
      || (status === 'overdue' ? l.status === 'issued' && daysOverdue(l) > 0 : l.status === status)).map(loanView);
  },
  'POST /issued': (req) => {
    currentUser(req, 'admin');
    const student = byId(db.users, req.body.student_id);
    const book = bookView(byId(db.books, req.body.book_id));
    const { due_date } = req.body;
    if (student.status !== 'active') throw new ApiError(422, 'Student account is suspended.');
    if (book.available_copies < 1) throw new ApiError(422, 'This book has no available copies.');
    if (!due_date || due_date < day(0) || due_date > day(14)) throw new ApiError(422, 'The due date must be within the next 14 days.');
    const loan = {
      id: nextId(db.loans), student_id: student.id, book_id: book.id, issue_date: day(0), due_date,
      return_date: null, status: 'issued', fine_amount: 0,
    };
    db.loans.push(loan);
    return loanView(loan);
  },
  'PUT /issued/:id/return': (req, id) => {
    currentUser(req, 'admin');
    const loan = byId(db.loans, id);
    if (loan.status === 'returned') throw new ApiError(422, 'This book has already been returned.');
    return loanView(Object.assign(loan, { fine_amount: daysOverdue(loan) * FINE_PER_DAY, status: 'returned', return_date: day(0) }));
  },
  'GET /my-books': (req) => {
    const user = currentUser(req, 'student');
    return newest(db.loans.filter((l: any) => l.student_id === user.id && l.status === 'issued')).map(loanView);
  },
  'GET /fines': (req) => { currentUser(req, 'admin'); return newest(db.fines).map(fineView); },
  'PUT /fines/:id/pay': (req, id) => {
    currentUser(req, 'admin');
    return fineView(Object.assign(byId(db.fines, id), { status: 'paid', paid_at: ago(0) }));
  },
  'GET /my-fines': (req) => {
    const user = currentUser(req, 'student');
    return newest(db.fines.filter((f: any) => f.user_id === user.id)).map(fineView);
  },
};

// ---------------------------------------------------------------------------
// In-browser API. Requests to /api never leave the page; changes live in
// sessionStorage, so every visitor gets a private copy that resets with the tab.
// ---------------------------------------------------------------------------
type Req = { method: string; path: string; query: URLSearchParams; body: any; token: string };
type Handler = (req: Req, ...ids: number[]) => any;

class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string[]>) {
    super(message);
  }
}

const DB_KEY = `${DEMO.key}-demo-db`;
let db: any;

function loadDb() {
  try {
    const saved = sessionStorage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* storage unavailable: use fresh data */ }
  return seed();
}

function saveDb() {
  try { sessionStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* keep in memory only */ }
}

const nextId = (rows: any[]) => rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
const byId = (rows: any[], id: any) => {
  const row = rows.find((r) => r.id === Number(id));
  if (!row) throw new ApiError(404, 'Record not found.');
  return row;
};
const removeById = (rows: any[], id: any) => rows.splice(rows.indexOf(byId(rows, id)), 1);
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

function paginate(rows: any[], req: Req, perPage = 10) {
  const total = rows.length;
  const last_page = Math.max(1, Math.ceil(total / perPage));
  const current_page = Math.min(last_page, Math.max(1, Number(req.query.get('page')) || 1));
  const start = (current_page - 1) * perPage;
  const data = rows.slice(start, start + perPage);
  return {
    data, current_page, last_page, per_page: perPage, total,
    from: total ? start + 1 : null, to: total ? start + data.length : null,
  };
}

const readFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

async function parseBody(body: any) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  if (body instanceof FormData) {
    const out: any = {};
    for (const [key, value] of body.entries()) {
      out[key] = value instanceof File ? await readFile(value) : value;
    }
    return out;
  }
  return body;
}

async function handle(method: string, url: string, rawBody: any, auth = '') {
  const { pathname, searchParams } = new URL(url, window.location.origin);
  const path = pathname.replace(/^\/api/, '');
  const body = await parseBody(rawBody);
  const verb = String(body._method || method).toUpperCase();
  delete body._method;
  await new Promise((resolve) => setTimeout(resolve, 150));
  db ??= loadDb();
  try {
    for (const [route, handler] of Object.entries(routes)) {
      const [routeMethod, pattern] = route.split(' ');
      if (routeMethod !== verb) continue;
      const match = path.match(new RegExp(`^${pattern.replace(/:id/g, '(\\d+)')}/?$`));
      if (!match) continue;
      const req: Req = { method: verb, path, query: searchParams, body, token: auth.replace('Bearer ', '') };
      const data = handler(req, ...match.slice(1).map(Number));
      if (verb !== 'GET') saveDb();
      return { status: verb === 'POST' ? 201 : 200, data: JSON.parse(JSON.stringify(data ?? null)) };
    }
    throw new ApiError(404, 'Not available in the demo.');
  } catch (error: any) {
    if (!(error instanceof ApiError)) throw error;
    return { status: error.status, data: { message: error.message, errors: error.errors } };
  }
}

function showNotice() {
  const box = document.createElement('div');
  box.setAttribute('role', 'note');
  box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;max-width:min(340px,calc(100vw - 24px));'
    + 'padding:10px 36px 10px 12px;border-radius:8px;background:#111827;color:#f9fafb;border:1px solid #374151;'
    + 'font:13px/1.45 system-ui,sans-serif;white-space:pre-line;text-align:left';
  box.textContent = DEMO.notice;
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close demo note');
  close.style.cssText = 'position:absolute;top:2px;right:4px;width:28px;height:28px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer';
  close.onclick = () => {
    box.remove();
    try { sessionStorage.setItem(`${DB_KEY}-note`, '1'); } catch { /* ignore */ }
  };
  box.append(close);
  try { if (sessionStorage.getItem(`${DB_KEY}-note`)) return; } catch { /* ignore */ }
  document.body.append(box);
}

if (import.meta.env.VITE_DEMO === 'true') {
  axios.defaults.adapter = async (config: any) => {
    const url = axios.getUri({ ...config, url: config.url });
    const result = await handle(config.method || 'get', url, config.data, String(config.headers?.Authorization ?? ''));
    const response: any = { ...result, statusText: '', headers: {}, config, request: {} };
    if (result.status >= 400) {
      throw new AxiosError(`Request failed with status code ${result.status}`, AxiosError.ERR_BAD_REQUEST, config, {}, response);
    }
    return response;
  };

  // Uploaded pictures are kept as data URLs, while the app prefixes every image with /storage/.
  const setAttribute = HTMLImageElement.prototype.setAttribute;
  HTMLImageElement.prototype.setAttribute = function (name: string, value: string) {
    setAttribute.call(this, name, name === 'src' ? String(value).replace(/^\/storage\/data:/, 'data:') : value);
  };
  showNotice();
}
