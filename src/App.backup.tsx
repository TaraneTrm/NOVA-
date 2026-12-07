
import { useEffect, useState } from 'react'
import './App.css'

type Page = 'home' | 'mastery' | 'exams' | 'profile'
type Level = 'very_weak' | 'weak' | 'medium' | 'good'

type Chapter = {
  id: number
  name: string
  level: Level
}

type Book = {
  id: number
  subject: string
  grade: string
  name: string
  chapters: Chapter[]
}

type ExamChapter = {
  bookId: number
  chapterId: number
  targetTests: number
}

type Exam = {
  id: number
  name: string
  date: string
  organizer: string
  chapters: ExamChapter[]
}

const levels: { id: Level; label: string; color: string }[] = [
  { id: 'very_weak', label: 'خیلی ضعیف', color: '#D9EAF5' },
  { id: 'weak', label: 'ضعیف', color: '#F1DAD5' },
  { id: 'medium', label: 'متوسط', color: '#FBF2C9' },
  { id: 'good', label: 'خوب', color: '#D9F3E1' },
]

function readStorage<T,>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [activePage, setActivePage] = useState<Page>('home')

  const [books, setBooks] = useState<Book[]>(() =>
    readStorage<Book[]>('nova_books', [])
  )

  const [exams, setExams] = useState<Exam[]>(() =>
    readStorage<Exam[]>('nova_exams', [])
  )

  const [subject, setSubject] = useState('زیست‌شناسی')
  const [grade, setGrade] = useState('دهم')
  const [bookName, setBookName] = useState('')
  const [chapterName, setChapterName] = useState('')
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null)

  const [examName, setExamName] = useState('')
  const [examDate, setExamDate] = useState('')
  const [organizer, setOrganizer] = useState('')
  const [examSelections, setExamSelections] = useState<Record<string, number>>({})

  useEffect(() => {
    localStorage.setItem('nova_books', JSON.stringify(books))
  }, [books])

  useEffect(() => {
    localStorage.setItem('nova_exams', JSON.stringify(exams))
  }, [exams])

  const selectedBook = books.find((book) => book.id === selectedBookId) ?? null

  const addBook = () => {
    if (!bookName.trim()) return

    const newBook: Book = {
      id: Date.now(),
      subject,
      grade,
      name: bookName.trim(),
      chapters: [],
    }

    setBooks((previous) => [...previous, newBook])
    setSelectedBookId(newBook.id)
    setBookName('')
  }

  const addChapter = () => {
    if (!chapterName.trim() || !selectedBook) return

    const newChapter: Chapter = {
      id: Date.now(),
      name: chapterName.trim(),
      level: 'very_weak',
    }

    setBooks((previous) =>
      previous.map((book) =>
        book.id === selectedBook.id
          ? { ...book, chapters: [...book.chapters, newChapter] }
          : book
      )
    )
    setChapterName('')
  }

  const updateChapterLevel = (chapterId: number, level: Level) => {
    if (!selectedBook) return

    setBooks((previous) =>
      previous.map((book) =>
        book.id === selectedBook.id
          ? {
              ...book,
              chapters: book.chapters.map((chapter) =>
                chapter.id === chapterId ? { ...chapter, level } : chapter
              ),
            }
          : book
      )
    )
  }

  const deleteBook = (bookId: number) => {
    setBooks((previous) => previous.filter((book) => book.id !== bookId))
    setExams((previous) =>
      previous.map((exam) => ({
        ...exam,
        chapters: exam.chapters.filter((chapter) => chapter.bookId !== bookId),
      }))
    )
    if (selectedBookId === bookId) setSelectedBookId(null)
  }

  const toggleExamChapter = (key: string, checked: boolean) => {
    setExamSelections((previous) => {
      const updated = { ...previous }
      if (checked) {
        updated[key] = 20
      } else {
        delete updated[key]
      }
      return updated
    })
  }

  const updateTargetTests = (key: string, value: number) => {
    setExamSelections((previous) => ({
      ...previous,
      [key]: Math.max(1, value),
    }))
  }

  const addExam = () => {
    if (!examName.trim() || !examDate.trim() || !organizer.trim()) return

    const datePattern = /^\d{4}\/\d{1,2}\/\d{1,2}$/
    if (!datePattern.test(examDate.trim())) return

    const selectedChapters: ExamChapter[] = Object.entries(examSelections).map(
      ([key, targetTests]) => {
        const [bookId, chapterId] = key.split(':').map(Number)
        return { bookId, chapterId, targetTests }
      }
    )

    const newExam: Exam = {
      id: Date.now(),
      name: examName.trim(),
      date: examDate.trim(),
      organizer: organizer.trim(),
      chapters: selectedChapters,
    }

    setExams((previous) => [...previous, newExam])
    setExamName('')
    setExamDate('')
    setOrganizer('')
    setExamSelections({})
  }

  const deleteExam = (examId: number) => {
    setExams((previous) => previous.filter((exam) => exam.id !== examId))
  }

  const navigation = [
    { id: 'home', label: 'خانه', icon: '⌂' },
    { id: 'mastery', label: 'نقشه تسلط', icon: '▦' },
    { id: 'exams', label: 'آزمون‌ها', icon: '▤' },
    { id: 'profile', label: 'پروفایل', icon: '○' },
  ] as const

  const pageTitles: Record<Page, string> = {
    home: 'خانه',
    mastery: 'نقشه تسلط من',
    exams: 'آزمون‌های من',
    profile: 'پروفایل دانش‌آموز',
  }

  const totalChapters = books.reduce(
    (total, book) => total + book.chapters.length,
    0
  )

  

  const masteryPercent = totalChapters
    ? Math.round(
        books.reduce(
          (total, book) =>
            total +
            book.chapters.reduce((sum, chapter) => {
              const scores: Record<Level, number> = {
                very_weak: 25,
                weak: 50,
                medium: 75,
                good: 100,
              }
              return sum + scores[chapter.level]
            }, 0),
          0
        ) / totalChapters
      )
    : 0

  const navigationButtons = navigation.map((item) => (
    <button
      key={item.id}
      className={`nav-item ${activePage === item.id ? 'active' : ''}`}
      onClick={() => setActivePage(item.id)}
    >
      <span className="nav-icon">{item.icon}</span>
      {item.label}
    </button>
  ))

  return (
    <div className="app-container" dir="rtl">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NOVA</h2>
            <span>دستیار تحصیلی</span>
          </div>
        </div>

        <nav className="navigation">
          <p className="nav-caption">منوی اصلی</p>
          {navigationButtons}
        </nav>

        <div className="sidebar-footer">
          <span>نسخه اولیه NOVA</span>
          <small>همراه مسیر یادگیری تو</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="topbar-label">NOVA / {pageTitles[activePage]}</span>
            <h1>{pageTitles[activePage]}</h1>
          </div>
          <div className="user-avatar">ت</div>
        </header>

        {activePage === 'home' && (
          <section className="page-content">
            <div className="welcome-card">
              <div>
                <span className="welcome-label">به نوا خوش آمدی</span>
                <h2>هر روز یک قدم به هدفت نزدیک‌تر شو!</h2>
                <p>مسیر مطالعه‌ات را ببین و پیشرفتت را دنبال کن.</p>
              </div>
              <div className="welcome-symbol">✦</div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>کتاب‌های من</span>
                <strong>{books.length}</strong>
                <small>کتاب ثبت‌شده</small>
              </div>
              <div className="stat-card">
                <span>میانگین تسلط</span>
                <strong>{masteryPercent}٪</strong>
                <small>بر اساس فصل‌های ثبت‌شده</small>
              </div>
              <div className="stat-card">
                <span>آزمون‌های من</span>
                <strong>{exams.length}</strong>
                <small>{totalChapters} فصل ثبت‌شده</small>
              </div>
            </div>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h3>نقشه تسلط من</h3>
                  <p>وضعیت فصل‌های ثبت‌شده</p>
                </div>
                <button className="text-button" onClick={() => setActivePage('mastery')}>
                  مدیریت نقشه
                </button>
              </div>

              {books.length === 0 ? (
                <p className="empty-message">
                  هنوز کتابی ثبت نکرده‌ای. از نقشه تسلط شروع کن.
                </p>
              ) : (
                <div className="subject-list">
                  {books.map((book) => (
                    <div className="book-summary" key={book.id}>
                      <strong>{book.name}</strong>
                      <span>
                        {book.subject} · {book.grade} · {book.chapters.length} فصل
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="content-card">
              <div className="section-heading">
                <h3>آزمون‌های پیش رو</h3>
                <button className="text-button" onClick={() => setActivePage('exams')}>
                  مدیریت آزمون‌ها
                </button>
              </div>
              {exams.length === 0 ? (
                <p className="empty-message">هنوز آزمونی ثبت نکرده‌ای.</p>
              ) : (
                <div className="exam-list">
                  {exams.map((exam) => (
                    <div className="exam-card" key={exam.id}>
                      <div className="exam-date">{exam.date}</div>
                      <div>
                        <strong>{exam.name}</strong>
                        <p>{exam.organizer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </section>
        )}

        {activePage === 'mastery' && (
          <section className="page-content">
            <div className="page-intro">
              <h2>نقشه تسلط فصل‌های درسی</h2>
              <p>کتاب‌ها و فصل‌هایت را اضافه کن و میزان تسلط خودت را مشخص کن.</p>
            </div>

            <section className="content-card">
              <h3>افزودن کتاب جدید</h3>
              <div className="form-grid">
                <label className="field">
                  <span>درس</span>
                  <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                    <option>زیست‌شناسی</option>
                    <option>شیمی</option>
                    <option>فیزیک</option>
                    <option>ریاضی</option>
                    <option>زمین‌شناسی</option>
                  </select>
                </label>

                <label className="field">
                  <span>پایه تحصیلی</span>
                  <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                    <option>دهم</option>
                    <option>یازدهم</option>
                    <option>دوازدهم</option>
                  </select>
                </label>

                <label className="field field-wide">
                  <span>نام کتاب</span>
                  <input
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    placeholder="مثلاً زیست‌شناسی ۱۰"
                  />
                </label>
              </div>
              <button
                className="primary-button"
                onClick={addBook}
                disabled={!bookName.trim()}
              >
                افزودن کتاب
              </button>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h3>کتاب‌های من</h3>
                  <p>برای مشاهده فصل‌ها، یک کتاب را انتخاب کن.</p>
                </div>
                <span className="status-tag">{books.length} کتاب</span>
              </div>

              {books.length === 0 ? (
                <p className="empty-message">هنوز کتابی اضافه نشده است.</p>
              ) : (
                <div className="book-list">
                  {books.map((book) => (
                    <div
                      className={`book-item ${selectedBookId === book.id ? 'selected' : ''}`}
                      key={book.id}
                    >
                      <button
                        className="book-select"
                        onClick={() => setSelectedBookId(book.id)}
                      >
                        <strong>{book.name}</strong>
                        <span>
                          {book.subject} · پایه {book.grade} · {book.chapters.length} فصل
                        </span>
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => deleteBook(book.id)}
                        aria-label={`حذف ${book.name}`}
                        title="حذف کتاب"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {selectedBook && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h3>{selectedBook.name}</h3>
                    <p>افزودن و ارزیابی فصل‌ها</p>
                  </div>
                </div>

                <div className="add-chapter-row">
                  <input
                    value={chapterName}
                    onChange={(e) => setChapterName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addChapter()
                    }}
                    placeholder="نام فصل را وارد کن"
                  />
                  <button
                    className="primary-button"
                    onClick={addChapter}
                    disabled={!chapterName.trim()}
                  >
                    افزودن فصل
                  </button>
                </div>

                {selectedBook.chapters.length === 0 ? (
                  <p className="empty-message">
                    هنوز فصلی برای این کتاب ثبت نکرده‌ای.
                  </p>
                ) : (
                  <div className="chapter-list">
                    {selectedBook.chapters.map((chapter, index) => (
                      <div className="chapter-item" key={chapter.id}>
                        <div className="chapter-title">
                          <span>{index + 1}.</span>
                          <strong>{chapter.name}</strong>
                        </div>
                        <div className="level-options">
                          {levels.map((level) => (
                            <button
                              key={level.id}
                              className={`level-button ${chapter.level === level.id ? 'chosen' : ''}`}
                              style={{ backgroundColor: level.color }}
                              onClick={() => updateChapterLevel(chapter.id, level.id)}
                              title={level.label}
                              aria-label={`${chapter.name}: ${level.label}`}
                            >
                              {chapter.level === level.id ? '✓' : ''}
                            </button>
                          ))}
                        </div>
                        <span className="level-label">
                          {levels.find((level) => level.id === chapter.level)?.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="legend">
                  {levels.map((level) => (
                    <span key={level.id}>
                      <i style={{ backgroundColor: level.color }} />
                      {level.label}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </section>
        )}

        {activePage === 'exams' && (
          <section className="page-content">
            <div className="page-intro">
              <h2>مدیریت آزمون‌ها</h2>
              <p>آزمون جدید ثبت کن و فصل‌هایی را که باید برای آن آماده شوی انتخاب کن.</p>
            </div>

            <section className="content-card">
              <h3>ثبت آزمون جدید</h3>

              <div className="form-grid">
                <label className="field">
                  <span>نام آزمون</span>
                  <input
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    placeholder="مثلاً آزمون جامع"
                  />
                </label>

                <label className="field">
                  <span>تاریخ آزمون (شمسی)</span>
                  <input
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    placeholder="۱۴۰۵/۱۰/۱۵"
                    dir="ltr"
                  />
                </label>

                <label className="field field-wide">
                  <span>برگزارکننده</span>
                  <input
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    placeholder="مثلاً قلم‌چی یا گزینه دو"
                  />
                </label>
              </div>

              <div className="exam-chapter-selection">
                <h4>انتخاب فصل‌های آزمون</h4>
                {books.length === 0 || books.every((book) => book.chapters.length === 0) ? (
                  <p className="empty-message">
                    ابتدا در نقشه تسلط، کتاب و فصل ثبت کن.
                  </p>
                ) : (
                  books.map((book) => {
                    if (book.chapters.length === 0) return null

                    return (
                      <div className="exam-book-group" key={book.id}>
                        <h5>{book.subject} · {book.name}</h5>
                        {book.chapters.map((chapter) => {
                          const key = `${book.id}:${chapter.id}`
                          const checked = Object.prototype.hasOwnProperty.call(
                            examSelections,
                            key
                          )

                          return (
                            <div className="exam-chapter-row" key={chapter.id}>
                              <label className="exam-chapter-check">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) =>
                                    toggleExamChapter(key, e.target.checked)
                                  }
                                />
                                <span>{chapter.name}</span>
                              </label>

                              {checked && (
                                <label className="target-tests-field">
                                  <span>تعداد تست هدف</span>
                                  <input
                                    type="number"
                                    min="1"
                                    value={examSelections[key]}
                                    onChange={(e) =>
                                      updateTargetTests(key, Number(e.target.value))
                                    }
                                  />
                                </label>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )
                  })
                )}
              </div>

              <button
                className="primary-button"
                onClick={addExam}
                disabled={
                  !examName.trim() ||
                  !organizer.trim() ||
                  !/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(examDate.trim())
                }
              >
                ثبت آزمون
              </button>
              <small className="sample-note">
                تاریخ را به شکل سال/ماه/روز وارد کن؛ مثلاً ۱۴۰۵/۱۰/۱۵.
              </small>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h3>آزمون‌های ثبت‌شده</h3>
                  <p>آزمون‌هایی که برای خودت تعریف کرده‌ای</p>
                </div>
                <span className="status-tag">{exams.length} آزمون</span>
              </div>

              {exams.length === 0 ? (
                <p className="empty-message">هنوز آزمونی ثبت نکرده‌ای.</p>
              ) : (
                <div className="exam-list">
                  {exams.map((exam) => (
                    <div className="saved-exam" key={exam.id}>
                      <div className="saved-exam-header">
                        <div>
                          <h4>{exam.name}</h4>
                          <p>{exam.date} · {exam.organizer}</p>
                        </div>
                        <button
                          className="delete-button"
                          onClick={() => deleteExam(exam.id)}
                        >
                          حذف آزمون
                        </button>
                      </div>

                      <div className="saved-exam-topics">
                        <strong>فصل‌های انتخاب‌شده: {exam.chapters.length}</strong>
                        {exam.chapters.length === 0 ? (
                          <p>برای این آزمون فصلی انتخاب نشده است.</p>
                        ) : (
                          exam.chapters.map((item) => {
                            const book = books.find((b) => b.id === item.bookId)
                            const chapter = book?.chapters.find(
                              (c) => c.id === item.chapterId
                            )
                            return (
                              <p key={`${item.bookId}:${item.chapterId}`}>
                                {book?.name ?? 'کتاب حذف‌شده'} / {chapter?.name ?? 'فصل حذف‌شده'}
                                {' — '}
                                {item.targetTests} تست هدف
                              </p>
                            )
                          })
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </section>
        )}

        {activePage === 'profile' && (
          <section className="page-content">
            <div className="page-intro">
              <h2>اطلاعات حساب دانش‌آموز</h2>
              <p>در مرحله بعد امکان ثبت و ویرایش مشخصات را اضافه می‌کنیم.</p>
            </div>
            <section className="content-card profile-card">
              <div className="profile-avatar">ت</div>
              <h3>پروفایل دانش‌آموز</h3>
              <p>هنوز اطلاعاتی ثبت نشده است.</p>
            </section>
          </section>
        )}
      </main>

      <nav className="mobile-nav">
        {navigation.map((item) => (
          <button
            key={item.id}
            className={activePage === item.id ? 'active' : ''}
            onClick={() => setActivePage(item.id)}
          >
            <span>{item.icon}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
