import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/tasks/'
const STATUSES = ['Pending', 'In Progress', 'Completed']
const PRIORITIES = ['Low', 'Medium', 'High']

const iconShapes = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  tasks: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="m3 6 .8.8L5.5 5M3 12l.8.8 1.7-1.8M3 18l.8.8 1.7-1.8" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  edit: (
    <>
      <path d="m15 5 4 4M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  spark: (
    <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
    </>
  ),
  arrow: <path d="m9 18 6-6-6-6" />,
}

function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name]}
    </svg>
  )
}

async function requestApi(url, options) {
  let response
  try {
    response = await fetch(url, options)
  } catch {
    throw new Error('Could not reach the TaskFlow API. Check that the backend is running.')
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an unreadable response.')
  }

  if (!response.ok) {
    throw new Error(result.message || 'The request could not be completed.')
  }

  return result
}

function formatDueDate(value) {
  if (!value) return 'No due date'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'No due date'

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [activeView, setActiveView] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'Pending',
    priority: 'Medium',
    dueDate: '',
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')

  const fetchTasks = useCallback(async () => {
    const result = await requestApi(API_URL)
    if (!Array.isArray(result.data)) {
      throw new Error('The server returned an unexpected task list.')
    }
    return result.data
  }, [])

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
      setTasks(await fetchTasks())
    } catch (error) {
      setPageError(error.message)
    } finally {
      setLoading(false)
    }
  }, [fetchTasks])

  useEffect(() => {
    let isMounted = true

    const loadInitialTasks = async () => {
      try {
        const initialTasks = await fetchTasks()
        if (isMounted) {
          setTasks(initialTasks)
          setPageError('')
        }
      } catch (error) {
        if (isMounted) setPageError(error.message)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadInitialTasks()
    return () => {
      isMounted = false
    }
  }, [fetchTasks])

  const refreshTasks = () => {
    loadTasks()
  }

  const visibleTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return tasks.filter((task) => {
      const matchesSearch = !searchText || task.title.toLowerCase().includes(searchText)
      const matchesStatus = !statusFilter || task.status === statusFilter
      const matchesPriority = !priorityFilter || task.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesPriority
    })
  }, [tasks, search, statusFilter, priorityFilter])

  const taskCounts = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => task.status === 'Pending').length,
      inProgress: tasks.filter((task) => task.status === 'In Progress').length,
      completed: tasks.filter((task) => task.status === 'Completed').length,
    }),
    [tasks],
  )

  const openCreateForm = () => {
    setEditingTask(null)
    setForm({
      title: '',
      description: '',
      status: 'Pending',
      priority: 'Medium',
      dueDate: '',
    })
    setFormError('')
    setIsFormOpen(true)
  }

  const openEditForm = (task) => {
    setEditingTask(task)
    setForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'Pending',
      priority: task.priority || 'Medium',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
    })
    setFormError('')
    setIsFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return
    setIsFormOpen(false)
    setEditingTask(null)
    setFormError('')
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.title.trim()) {
      setFormError('Add a title to save this task.')
      return
    }

    setSaving(true)
    setFormError('')
    const taskData = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null,
    }

    try {
      const url = editingTask ? `${API_URL}${editingTask._id}` : API_URL
      await requestApi(url, {
        method: editingTask ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      })
      setIsFormOpen(false)
      setEditingTask(null)
      await loadTasks()
    } catch (error) {
      setFormError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return

    setDeletingId(task._id)
    setPageError('')
    try {
      await requestApi(`${API_URL}${task._id}`, { method: 'DELETE' })
      await loadTasks()
    } catch (error) {
      setPageError(error.message)
    } finally {
      setDeletingId('')
    }
  }

  const cards = [
    { label: 'Total tasks', count: taskCounts.total, icon: 'tasks', tone: 'violet' },
    { label: 'Pending', count: taskCounts.pending, icon: 'calendar', tone: 'amber' },
    { label: 'In progress', count: taskCounts.inProgress, icon: 'spark', tone: 'blue' },
    { label: 'Completed', count: taskCounts.completed, icon: 'dashboard', tone: 'green' },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><Icon name="spark" size={21} /></span>
          <span>taskflow<span className="brand-period">.</span></span>
        </a>

        <div className="sidebar-label">Workspace</div>
        <nav className="side-nav" aria-label="Main navigation">
          {[
            { label: 'Dashboard', icon: 'dashboard' },
            { label: 'Tasks', icon: 'tasks' },
          ].map((item) => (
            <button
              className={`nav-link ${activeView === item.label ? 'active' : ''}`}
              key={item.label}
              onClick={() => setActiveView(item.label)}
              type="button"
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.label === 'Tasks' && <span className="nav-count">{tasks.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Icon name="spark" size={17} /></span>
            <p>Small steps add up. Keep your momentum going.</p>
          </div>
          <div className="profile">
            <div className="avatar">TF</div>
            <div className="profile-copy">
              <strong>My workspace</strong>
              <span>Personal plan</span>
            </div>
            <Icon name="arrow" size={16} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <Icon name="arrow" size={15} />
            <strong>{activeView}</strong>
          </div>
          <div className="topbar-actions">
            <span className="today-label">
              {new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}
            </span>
            <div className="avatar avatar-small">TF</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR DAY, ORGANIZED</p>
              <h1>{activeView === 'Dashboard' ? 'Good things are in motion.' : 'Your tasks'}</h1>
              <p className="welcome-copy">
                {activeView === 'Dashboard'
                  ? 'A little progress each day adds up to big results.'
                  : 'Everything you need to move your work forward.'}
              </p>
            </div>
            <button className="primary-button" onClick={openCreateForm} type="button">
              <Icon name="plus" size={18} />
              Create task
            </button>
          </section>

          <section className="summary-grid" aria-label="Task summary">
            {cards.map((card) => (
              <article className="summary-card" key={card.label}>
                <div className={`summary-icon ${card.tone}`}><Icon name={card.icon} size={19} /></div>
                <div className="summary-copy">
                  <span>{card.label}</span>
                  <strong>{loading ? '—' : card.count}</strong>
                </div>
                <span className={`summary-dot ${card.tone}`} />
              </article>
            ))}
          </section>

          <section className="tasks-panel">
            <div className="panel-heading">
              <div>
                <h2>{activeView === 'Dashboard' ? 'Your tasks' : 'All tasks'}</h2>
                <p>{loading ? 'Syncing your workspace…' : `${visibleTasks.length} ${visibleTasks.length === 1 ? 'task' : 'tasks'} shown`}</p>
              </div>
              {activeView === 'Dashboard' && (
                <button className="text-button" onClick={() => setActiveView('Tasks')} type="button">
                  View all <Icon name="arrow" size={16} />
                </button>
              )}
            </div>

            <div className="toolbar">
              <label className="search-field">
                <Icon name="search" size={18} />
                <input
                  aria-label="Search tasks"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tasks..."
                  type="search"
                  value={search}
                />
                <kbd>⌘ K</kbd>
              </label>
              <div className="filter-fields">
                <label className="select-wrap">
                  <span className="sr-only">Filter by status</span>
                  <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                    <option value="">All statuses</option>
                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
                <label className="select-wrap">
                  <span className="sr-only">Filter by priority</span>
                  <select onChange={(event) => setPriorityFilter(event.target.value)} value={priorityFilter}>
                    <option value="">All priorities</option>
                    {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority} priority</option>)}
                  </select>
                </label>
              </div>
            </div>

            {pageError && (
              <div className="error-banner" role="alert">
                <span>{pageError}</span>
                <button onClick={refreshTasks} type="button">Try again</button>
              </div>
            )}

            {loading ? (
              <div className="loading-state" role="status">
                <span className="loading-spinner" />
                <span>Loading your tasks…</span>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon name={search || statusFilter || priorityFilter ? 'search' : 'tasks'} size={25} /></div>
                <h3>{tasks.length === 0 ? 'Your list is looking fresh' : 'No tasks found'}</h3>
                <p>
                  {tasks.length === 0
                    ? 'Create your first task and make today count.'
                    : 'Try a different search or adjust your filters.'}
                </p>
                {tasks.length === 0 && (
                  <button className="secondary-button" onClick={openCreateForm} type="button">
                    <Icon name="plus" size={17} /> Create your first task
                  </button>
                )}
              </div>
            ) : (
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <article className="task-row" key={task._id}>
                    <div className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}>
                      {task.status === 'Completed' && <span>✓</span>}
                    </div>
                    <div className="task-main">
                      <h3>{task.title}</h3>
                      <p>{task.description || 'No description provided'}</p>
                    </div>
                    <div className="task-meta">
                      <span className={`priority-badge ${task.priority?.toLowerCase() || 'medium'}`}>
                        <span className="badge-dot" />{task.priority || 'Medium'}
                      </span>
                      <span className={`status-badge ${task.status?.toLowerCase().replaceAll(' ', '-') || 'pending'}`}>
                        {task.status || 'Pending'}
                      </span>
                      <span className="due-date"><Icon name="calendar" size={15} />{formatDueDate(task.dueDate)}</span>
                    </div>
                    <div className="task-actions">
                      <button
                        aria-label={`Edit ${task.title}`}
                        className="icon-button"
                        onClick={() => openEditForm(task)}
                        type="button"
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        aria-label={`Delete ${task.title}`}
                        className="icon-button danger"
                        disabled={deletingId === task._id}
                        onClick={() => handleDelete(task)}
                        type="button"
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="page-footer">
            <span>Made for meaningful progress.</span>
            <span>TaskFlow <span className="brand-period">•</span> Keep moving forward</span>
          </footer>
        </div>
      </main>

      {isFormOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeForm()
        }}>
          <section aria-labelledby="task-form-title" aria-modal="true" className="task-modal" role="dialog">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editingTask ? 'REFINE YOUR PLAN' : 'MAKE IT HAPPEN'}</p>
                <h2 id="task-form-title">{editingTask ? 'Edit task' : 'Create a task'}</h2>
              </div>
              <button aria-label="Close dialog" className="icon-button" onClick={closeForm} type="button">
                <Icon name="close" size={19} />
              </button>
            </div>
            <form className="task-form" onSubmit={handleSubmit}>
              <label>
                <span>Task title <b>*</b></span>
                <input
                  autoFocus
                  maxLength="160"
                  name="title"
                  onChange={handleFormChange}
                  placeholder="e.g. Prepare project proposal"
                  required
                  value={form.title}
                />
              </label>
              <label>
                <span>Description <small>Optional</small></span>
                <textarea
                  maxLength="1000"
                  name="description"
                  onChange={handleFormChange}
                  placeholder="Add a few details to help you get started..."
                  rows="3"
                  value={form.description}
                />
              </label>
              <div className="form-grid">
                <label>
                  <span>Status</span>
                  <select name="status" onChange={handleFormChange} value={form.status}>
                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
                <label>
                  <span>Priority</span>
                  <select name="priority" onChange={handleFormChange} value={form.priority}>
                    {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                  </select>
                </label>
              </div>
              <label>
                <span>Due date <small>Optional</small></span>
                <input name="dueDate" onChange={handleFormChange} type="date" value={form.dueDate} />
              </label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions">
                <button className="secondary-button" disabled={saving} onClick={closeForm} type="button">Cancel</button>
                <button className="primary-button" disabled={saving} type="submit">
                  {saving ? 'Saving…' : editingTask ? 'Save changes' : 'Create task'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
