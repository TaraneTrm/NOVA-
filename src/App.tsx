
import { useEffect, useState } from 'react'
import './App.css'


type Page = 'home' | 'mastery' | 'overview' | 'exams' | 'profile'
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



const defaultBookData = [
  {
    subject: 'زیست‌شناسی',
    grade: 'دهم',
    chapters: [
      'زیست‌شناسی، دیروز، امروز و فردا',
      'گوارش و جذب مواد',
      'تبادلات گازی',
      'گردش مواد در بدن',
      'تنظیم اسمزی و دفع مواد زائد',
      'از یاخته تا گیاه',
      'جذب و انتقال مواد در گیاهان',
    ],
  },
  {
    subject: 'زیست‌شناسی',
    grade: 'یازدهم',
    chapters: [
      'تنظیم عصبی', 'حواس', 'دستگاه حرکتی', 'تنظیم شیمیایی',
      'ایمنی', 'تقسیم یاخته', 'تولیدمثل',
      'تولیدمثل نهان‌دانگان', 'پاسخ گیاهان به محرک‌ها',
    ],
  },
  {
    subject: 'زیست‌شناسی',
    grade: 'دوازدهم',
    chapters: [
      'مولکول‌های اطلاعاتی', 'جریان اطلاعات در یاخته',
      'انتقال اطلاعات در نسل‌ها', 'تغییر در اطلاعات وراثتی',
      'از ماده به انرژی', 'از انرژی به ماده',
      'فناوری‌های نوین زیستی', 'رفتارهای جانوران',
    ],
  },
  {
    subject: 'شیمی',
    grade: 'دهم',
    chapters: [
      'کیهان، زادگاه الفبای هستی',
      'ردپای گازها در زندگی',
      'آب، آهنگ زندگی',
    ],
  },
  {
    subject: 'شیمی',
    grade: 'یازدهم',
    chapters: [
      'قدر هدایای زمینی را بدانیم',
      'در پی غذای سالم',
      'پوشاک، نیازی پایان‌ناپذیر',
    ],
  },
  {
    subject: 'شیمی',
    grade: 'دوازدهم',
    chapters: [
      'مولکول‌ها در خدمت تندرستی',
      'آسایش و رفاه در سایه شیمی',
      'شیمی، جلوه‌ای از هنر، زیبایی و ماندگاری',
      'شیمی، راهی به سوی آینده‌ای روشن‌تر',
    ],
  },
  {
    subject: 'فیزیک',
    grade: 'دهم',
    chapters: [
      'فیزیک و اندازه‌گیری',
      'ویژگی‌های فیزیکی مواد',
      'کار، انرژی و توان',
      'دما و گرما',
    ],
  },
  {
    subject: 'فیزیک',
    grade: 'یازدهم',
    chapters: [
      'الکتریسیته ساکن',
      'جریان الکتریکی و مدارهای جریان مستقیم',
      'مغناطیس و القای الکترومغناطیسی',
    ],
  },
  {
    subject: 'فیزیک',
    grade: 'دوازدهم',
    chapters: [
      'حرکت بر خط راست',
      'دینامیک',
      'نوسان و امواج',
      'آشنایی با فیزیک اتمی و هسته‌ای',
    ],
  },
  {
    subject: 'ریاضی',
    grade: 'دهم',
    chapters: [
      'مجموعه، الگو و دنباله', 'مثلثات',
      'توان‌های گویا و عبارت‌های جبری',
      'معادله‌ها و نامعادله‌ها', 'تابع',
      'شمارش، بدون شمردن', 'آمار و احتمال',
    ],
  },
  {
    subject: 'ریاضی',
    grade: 'یازدهم',
    chapters: [
      'هندسه تحلیلی و جبر', 'هندسه', 'تابع',
      'مثلثات', 'توابع نمایی و لگاریتمی',
      'حد و پیوستگی', 'آمار و احتمال',
    ],
  },
  {
    subject: 'ریاضی',
    grade: 'دوازدهم',
    chapters: [
      'تابع', 'مثلثات',
      'حد بی‌نهایت و حد در بی‌نهایت',
      'مشتق', 'کاربرد مشتق', 'هندسه', 'احتمال',
    ],
  },
  {
    subject: 'زمین‌شناسی',
    grade: 'یازدهم',
    chapters: [
      'آفرینش کیهان و تکوین زمین',
      'منابع معدنی و ذخایر انرژی، زیربنای تمدن و توسعه',
      'منابع آب و خاک',
      'زمین‌شناسی و سازه‌های مهندسی',
      'زمین‌شناسی و سلامت',
      'پویایی زمین',
      'زمین‌شناسی ایران',
    ],
  },
]

function createDefaultBooks(): Book[] {
  const savedBooks = readStorage<Book[]>('nova_books', [])

  const defaults = defaultBookData.map((item, index): Book => {
    const oldBook = savedBooks.find(
      (book) =>
        book.subject === item.subject &&
        book.grade === item.grade
    )

    const bookId = oldBook?.id ?? 1000 + index

    const chapters: Chapter[] = item.chapters.map(
      (name, chapterIndex) => {
        const oldChapter = oldBook?.chapters.find(
          (chapter) => chapter.name === name
        )

        return {
          id: oldChapter?.id ?? bookId * 100 + chapterIndex + 1,
          name,
          level: oldChapter?.level ?? 'very_weak',
        }
      }
    )

    // فصل‌های اختصاصی قبلی کاربر را هم حفظ می‌کنیم.
    if (oldBook) {
      oldBook.chapters.forEach((oldChapter) => {
        if (!chapters.some((chapter) => chapter.name === oldChapter.name)) {
          chapters.push(oldChapter)
        }
      })
    }

    return {
      id: bookId,
      subject: item.subject,
      grade: item.grade,
      name: oldBook?.name ?? `${item.subject} ${item.grade}`,
      chapters,
    }
  })

  const unmatchedOldBooks = savedBooks.filter(
    (oldBook) =>
      !defaultBookData.some(
        (item) =>
          item.subject === oldBook.subject &&
          item.grade === oldBook.grade
      )
  )

  return [...defaults, ...unmatchedOldBooks]
}



function App() {
  const [activePage, setActivePage] = useState<Page>('home')

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
  const savedTheme = localStorage.getItem('nova_theme')
  return savedTheme === 'dark' ? 'dark' : 'light'
  })

  const [books, setBooks] = useState<Book[]>(() =>
  createDefaultBooks()
  )

  const [exams, setExams] = useState<Exam[]>(() =>
    readStorage<Exam[]>('nova_exams', [])
  )

  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(
  () => readStorage<Record<string, boolean>>('nova_daily_completed', {})
)

 
  

  
  const [selectedBookId, setSelectedBookId] = useState<number | null>(
  () => books[0]?.id ?? null
  )

  const [profile, setProfile] = useState<StudentProfile>(() =>
  readStorage<StudentProfile>('nova_profile', {
    fullName: '',
    grade: '',
    goal: '',
  })
  )

  const [examName, setExamName] = useState('')
  const [examDate, setExamDate] = useState('')
  const [organizer, setOrganizer] = useState('')
  const [examSelections, setExamSelections] = useState<Record<string, number>>({})

  type StudentProfile = {
  fullName: string
  grade: string
  goal: string
}
  
  useEffect(() => {
    localStorage.setItem('nova_books', JSON.stringify(books))
  }, [books])

  useEffect(() => {
  localStorage.setItem('nova_theme', theme)
  }, [theme])


  useEffect(() => {
    localStorage.setItem('nova_exams', JSON.stringify(exams))
  }, [exams])

  useEffect(() => {
  localStorage.setItem('nova_daily_completed', JSON.stringify(completedTasks))
  }, [completedTasks])

  useEffect(() => {
  localStorage.setItem('nova_profile', JSON.stringify(profile))
  }, [profile])
  
  
  const selectedBook = books.find((book) => book.id === selectedBookId) ?? null

  
    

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
    { id: 'overview', label: 'نقشه جامع', icon: '◉' },
    { id: 'exams', label: 'آزمون‌ها', icon: '▤' },
    { id: 'profile', label: 'پروفایل', icon: '○' },
  ] as const

  const pageTitles: Record<Page, string> = {
    home: 'خانه',
    mastery: 'نقشه تسلط من',
    overview: 'نقشه جامع',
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
  
const persianToday = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
}).formatToParts(new Date())

const today = [
  Number(persianToday.find((part) => part.type === 'year')?.value),
  Number(persianToday.find((part) => part.type === 'month')?.value),
  Number(persianToday.find((part) => part.type === 'day')?.value),
]

const upcomingExams = exams
  .map((exam) => ({
    ...exam,
    dateParts: exam.date.split('/').map(Number),
  }))
  .filter((exam) => {
    const [year, month, day] = exam.dateParts
    if (!year || !month || !day || month > 12 || day > 31) return false

    const [todayYear, todayMonth, todayDay] = today

    return (
      year > todayYear ||
      (year === todayYear && month > todayMonth) ||
      (year === todayYear && month === todayMonth && day >= todayDay)
    )
  })
  .sort((a, b) => {
    for (let i = 0; i < 3; i++) {
      if (a.dateParts[i] !== b.dateParts[i]) {
        return a.dateParts[i] - b.dateParts[i]
      }
    }
    return 0
  })

const nextExam = upcomingExams[0]

const masteryOrder: Record<Level, number> = {
  very_weak: 0,
  weak: 1,
  medium: 2,
  good: 3,
}

const dailyTasks = nextExam
  ? nextExam.chapters
      .map((item) => {
        const book = books.find((b) => b.id === item.bookId)
        const chapter = book?.chapters.find((c) => c.id === item.chapterId)

        if (!book || !chapter) return null

        return {
          key: `${nextExam.id}-${item.bookId}-${item.chapterId}`,
          bookName: book.name,
          chapterName: chapter.name,
          level: chapter.level,
          targetTests: item.targetTests,
        }
      })
      .filter((task): task is NonNullable<typeof task> => task !== null)
      .sort((a, b) => masteryOrder[a.level] - masteryOrder[b.level])
      .slice(0, 4)
  : []

const recommendedTask = dailyTasks.find(
  (task) => !completedTasks[task.key] && task.level !== 'good'
) ?? dailyTasks.find((task) => !completedTasks[task.key])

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
    <div className="app-container" dir="rtl" data-theme={theme}>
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
          <div className="topbar-actions">
  <button
    className="theme-toggle"
    onClick={() =>
      setTheme((previous) => previous === 'light' ? 'dark' : 'light')
    }
    aria-label="تغییر حالت نمایش"
    title={theme === 'light' ? 'فعال‌کردن حالت تاریک' : 'فعال‌کردن حالت روشن'}
  >
    {theme === 'light' ? '🌙' : '☀️'}
  </button>

  <div className="user-avatar">ت</div>
</div>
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
      <h3>برنامه امروز</h3>
      <p>
        {nextExam
          ? `آماده‌سازی برای آزمون ${nextExam.name}`
          : 'برنامه‌ای برای آزمون آینده ثبت نشده است.'}
      </p>
    </div>
    {nextExam && <span className="status-tag">{dailyTasks.length} فعالیت</span>}
  </div>

  {!nextExam ? (
    <p className="empty-message">
      برای ساخت برنامه امروز، ابتدا یک آزمون آینده ثبت کن.
    </p>
  ) : dailyTasks.length === 0 ? (
    <p className="empty-message">
      برای این آزمون هنوز فصلی انتخاب نشده است.
    </p>
  ) : (
    <div className="chapter-list">
      {dailyTasks.map((task) => (
        <div className="chapter-item" key={task.key}>
          <div className="chapter-title">
            <div>
              <strong>{task.chapterName}</strong>
              <span> . {task.bookName}</span>
            </div>
          </div>

          <span className="level-label">
            {task.targetTests} تست
          </span>

          <input
            type="checkbox"
            checked={!!completedTasks[task.key]}
            onChange={(e) =>
              setCompletedTasks((previous) => ({
                ...previous,
                [task.key]: e.target.checked,
              }))
            }
          />
        </div>
      ))}
    </div>
  )}
</section>

<section className="content-card">
  <div className="section-heading">
    <h3>پیشنهاد هوشمند نوا</h3>
    <span className="welcome-symbol">✦</span>
  </div>

  {recommendedTask ? (
    <>
      <p>
        پیشنهاد می‌کنیم امروز فصل «{recommendedTask.chapterName}» از
        کتاب {recommendedTask.bookName} را در اولویت قرار بدهی.
      </p>
      <p className="level-label">
        سطح تسلط فعلی: {
          levels.find((level) => level.id === recommendedTask.level)?.label
        }
      </p>
    </>
  ) : (
    <p className="empty-message">
      فعلاً پیشنهاد جدیدی نداریم. می‌توانی وضعیت تسلط فصل‌هایت را به‌روزرسانی کنی.
    </p>
  )}
</section>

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
      <p>کتاب موردنظرت را انتخاب کن و میزان تسلط خودت را برای هر فصل مشخص کن.</p>
    </div>

    <section className="content-card">
      <div className="section-heading">
        <div>
          <h3>کتاب‌های درسی من</h3>
          <p>برای مشاهده فصل‌ها، یک کتاب را انتخاب کن.</p>
        </div>
        <span className="status-tag">{books.length} کتاب</span>
      </div>

      <div className="book-list">
        {books.map((book) => {
          const scores: Record<Level, number> = {
            very_weak: 25,
            weak: 50,
            medium: 75,
            good: 100,
          }

          const average = book.chapters.length
            ? Math.round(
                book.chapters.reduce(
                  (sum, chapter) => sum + scores[chapter.level],
                  0
                ) / book.chapters.length
              )
            : 0

          return (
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
                  {book.subject} · پایه {book.grade} · {book.chapters.length} فصل · تسلط {average}٪
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </section>

    {selectedBook && (
      <section className="content-card">
        <div className="section-heading">
          <div>
            <h3>{selectedBook.name}</h3>
            <p>سطح تسلط خودت را برای هر فصل مشخص کن.</p>
          </div>
          <span className="status-tag">
            {selectedBook.chapters.length} فصل
          </span>
        </div>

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


{activePage === 'overview' && (
  <section className="page-content">
    <div className="page-intro">
      <h2>نقشه جامع تسلط</h2>
      <p>
        نمای کلی میزان تسلطت بر تمام فصل‌های درس‌ها و پایه‌های مختلف.
      </p>
    </div>

    <div className="overview-legend">
      {levels.map((level) => (
        <span key={level.id}>
          <i style={{ backgroundColor: level.color }} />
          {level.label}
        </span>
      ))}
    </div>

    {Array.from(new Set(books.map((book) => book.subject))).map(
      (subject) => (
        <section className="content-card overview-subject" key={subject}>
          <div className="section-heading">
            <div>
              <h3>{subject}</h3>
              <p>نمای کلی فصل‌های این درس</p>
            </div>
          </div>

          {books
            .filter((book) => book.subject === subject)
            .map((book) => (
              <div className="overview-book" key={book.id}>
                <h4>{book.grade} · {book.name}</h4>

                <div className="overview-chapters">
                  {book.chapters.map((chapter) => {
                    const chapterLevel = levels.find(
                      (level) => level.id === chapter.level
                    )

                    return (
                      <span
                        className="overview-chip"
                        key={`${book.id}-${chapter.id}`}
                        style={{
                          backgroundColor: chapterLevel?.color ?? '#eeeeee',
                        }}
                        title={chapterLevel?.label ?? 'تعیین‌نشده'}
                      >
                        {chapter.name}
                      </span>
                    )
                  })}
                </div>
              </div>
            ))}
        </section>
      )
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
      <h2>پروفایل دانش‌آموز</h2>
      <p>اطلاعات و هدف تحصیلی خودت را ثبت کن.</p>
    </div>

    <section className="content-card profile-card">
      <div className="profile-avatar">
        {profile.fullName.trim()
          ? profile.fullName.trim().charAt(0)
          : 'ت'}
      </div>

      <h3>اطلاعات دانش‌آموز</h3>

      <form
        className="profile-form"
        onSubmit={(event) => event.preventDefault()}
      >
        <label>
          نام و نام خانوادگی
          <input
            type="text"
            value={profile.fullName}
            placeholder="نام خود را وارد کن"
            onChange={(event) =>
              setProfile({ ...profile, fullName: event.target.value })
            }
          />
        </label>

        <label>
          پایه تحصیلی
          <select
            value={profile.grade}
            onChange={(event) =>
              setProfile({ ...profile, grade: event.target.value })
            }
          >
            <option value="">انتخاب پایه</option>
            <option value="دهم">دهم</option>
            <option value="یازدهم">یازدهم</option>
            <option value="دوازدهم">دوازدهم</option>
          </select>
        </label>

        <label>
          هدف تحصیلی
          <textarea
            value={profile.goal}
            placeholder="هدف تحصیلی خود را بنویس..."
            rows={4}
            onChange={(event) =>
              setProfile({ ...profile, goal: event.target.value })
            }
          />
        </label>

        <button type="submit" className="primary-button">
          اطلاعات ذخیره شد
        </button>
      </form>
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
