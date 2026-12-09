import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react'

type Status = 'Pending' | 'In Review' | 'Approved' | 'Rejected'
type Page = 'dashboard' | 'documents' | 'add' | 'history' | 'track' | 'details' | 'edit'

type HistoryItem = {
  status: Status
  date: string
  remarks?: string
}

type DocumentRecord = {
  id: string
  title: string
  type: string
  description: string
  submittedBy: string
  submittedAt: string
  status: Status
  remarks: string
  fileName?: string
  fileData?: string
  history: HistoryItem[]
}

const STORAGE_KEY = 'document-tracker-records-v1'

const sampleDocuments: DocumentRecord[] = [
  {
    id: 'DOC-2025-001',
    title: 'Student Organization Accreditation',
    type: 'Application Form',
    description: 'Annual accreditation application for the Campus Business Society.',
    submittedBy: 'Angela Santos',
    submittedAt: '2025-02-18T09:20:00',
    status: 'Pending',
    remarks: '',
    fileName: 'organization-accreditation.pdf',
    history: [{ status: 'Pending', date: '2025-02-18T09:20:00' }],
  },
  {
    id: 'DOC-2025-002',
    title: 'Laboratory Clearance Request',
    type: 'Clearance',
    description: 'End-of-semester laboratory equipment clearance.',
    submittedBy: 'Marco Reyes',
    submittedAt: '2025-02-20T13:45:00',
    status: 'In Review',
    remarks: 'Verifying returned equipment with the laboratory custodian.',
    fileName: 'laboratory-clearance.pdf',
    history: [
      { status: 'Pending', date: '2025-02-20T13:45:00' },
      {
        status: 'In Review',
        date: '2025-02-21T10:15:00',
        remarks: 'Verifying returned equipment with the laboratory custodian.',
      },
    ],
  },
  {
    id: 'DOC-2025-003',
    title: 'Certificate of Enrollment',
    type: 'Certificate',
    description: 'Certificate request for scholarship documentation.',
    submittedBy: 'Sophia Mendoza',
    submittedAt: '2025-02-22T08:05:00',
    status: 'Approved',
    remarks: 'Verified and approved for release.',
    fileName: 'enrollment-certificate.pdf',
    history: [
      { status: 'Pending', date: '2025-02-22T08:05:00' },
      { status: 'In Review', date: '2025-02-22T14:30:00' },
      {
        status: 'Approved',
        date: '2025-02-24T09:10:00',
        remarks: 'Verified and approved for release.',
      },
    ],
  },
  {
    id: 'DOC-2025-004',
    title: 'Quarterly Research Progress Report',
    type: 'Report',
    description: 'Quarterly progress report for the undergraduate research program.',
    submittedBy: 'Daniel Cruz',
    submittedAt: '2025-02-25T16:20:00',
    status: 'Rejected',
    remarks: 'Please include the adviser’s signed endorsement.',
    fileName: 'research-progress-report.pdf',
    history: [
      { status: 'Pending', date: '2025-02-25T16:20:00' },
      { status: 'In Review', date: '2025-02-26T11:00:00' },
      {
        status: 'Rejected',
        date: '2025-02-27T15:40:00',
        remarks: 'Please include the adviser’s signed endorsement.',
      },
    ],
  },
  {
    id: 'DOC-2025-005',
    title: 'Internship Endorsement Application',
    type: 'Application Form',
    description: 'Request for internship endorsement addressed to Northfield Technologies.',
    submittedBy: 'Leah Villanueva',
    submittedAt: '2025-03-01T10:30:00',
    status: 'Pending',
    remarks: '',
    fileName: 'internship-endorsement.pdf',
    history: [{ status: 'Pending', date: '2025-03-01T10:30:00' }],
  },
]

const statusStyle: Record<Status, string> = {
  Pending: 'status-pending',
  'In Review': 'status-review',
  Approved: 'status-approved',
  Rejected: 'status-rejected',
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    documents: (
      <>
        <path d="M6 2h9l4 4v16H6z" />
        <path d="M14 2v5h5M9 12h6M9 16h6" />
      </>
    ),
    add: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    file: (
      <>
        <path d="M6 2h9l4 4v16H6z" />
        <path d="M14 2v5h5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    track: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5M8 10.8h5.6M10.8 8v5.6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m7 7 10 10M17 7 7 17" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    upload: (
      <>
        <path d="M12 16V4M8 8l4-4 4 4" />
        <path d="M4 15v5h16v-5" />
      </>
    ),
    arrow: <path d="m15 18-6-6 6-6" />,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge ${statusStyle[status]}`}>{status}</span>
}

function formatDate(value: string, includeTime = false) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(new Date(value))
}

function loadDocuments() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as DocumentRecord[]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleDocuments))
  } catch {
    // Keep the sample data available if browser storage is unavailable.
  }
  return sampleDocuments
}

function EmptyState({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="empty-state">
        <div className="empty-icon">
          <Icon name="documents" />
        </div>
        <strong>No documents found</strong>
        <span>Try changing your search or status filter.</span>
      </td>
    </tr>
  )
}

function DocumentTable({
  documents,
  showType = true,
  showStatus = true,
  showActions = true,
  onView,
  onEdit,
  onDelete,
}: {
  documents: DocumentRecord[]
  showType?: boolean
  showStatus?: boolean
  showActions?: boolean
  onView: (document: DocumentRecord) => void
  onEdit?: (document: DocumentRecord) => void
  onDelete?: (document: DocumentRecord) => void
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Document ID</th>
            <th>Document Title</th>
            {showType && <th>Document Type</th>}
            <th>Submitted By</th>
            <th>Date Submitted</th>
            {showStatus && <th>Status</th>}
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {documents.length === 0 ? (
            <EmptyState colSpan={4 + Number(showType) + Number(showStatus) + Number(showActions)} />
          ) : (
            documents.map((document) => (
              <tr key={document.id}>
                <td>
                  <span className="document-id">{document.id}</span>
                </td>
                <td>
                  <div className="title-cell">
                    <span className="file-mini">
                      <Icon name="file" size={16} />
                    </span>
                    <span>{document.title}</span>
                  </div>
                </td>
                {showType && <td className="muted-cell">{document.type}</td>}
                <td>{document.submittedBy}</td>
                <td className="muted-cell">{formatDate(document.submittedAt)}</td>
                {showStatus && <td><StatusBadge status={document.status} /></td>}
                {showActions && (
                  <td>
                    <div className="action-buttons">
                      <button className="view-button" onClick={() => onView(document)}>
                        View <Icon name="chevron" size={15} />
                      </button>
                      {onEdit && <button className="view-button" onClick={() => onEdit(document)}>Edit</button>}
                      {onDelete && <button className="view-button delete-button" onClick={() => onDelete(document)}>Delete</button>}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function App() {
  const [documents, setDocuments] = useState<DocumentRecord[]>(loadDocuments)
  const [page, setPage] = useState<Page>('dashboard')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents))
    } catch {
      setNotice('The document was updated, but browser storage is full.')
    }
  }, [documents])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const navigate = (nextPage: Page) => {
    setPage(nextPage)
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const viewDocument = (document: DocumentRecord) => {
    setSelectedId(document.id)
    navigate('details')
  }

  const editDocument = (document: DocumentRecord) => {
    setSelectedId(document.id)
    navigate('edit')
  }

  const deleteHistoryEntry = (documentId: string, historyIndex: number) => {
    if (!window.confirm('Delete this status history entry?')) return
    setDocuments((current) => current.map((document) => {
      if (document.id !== documentId) return document
      const latestIndex = document.history.reduce((latest, item, index, history) =>
        new Date(item.date) >= new Date(history[latest]?.date ?? 0) ? index : latest, 0)
      const history = document.history.filter((_, index) => index !== historyIndex)
      if (historyIndex !== latestIndex) return { ...document, history }
      const latest = history.reduce<HistoryItem | undefined>((result, item) =>
        !result || new Date(item.date) > new Date(result.date) ? item : result, undefined)
      return { ...document, history, status: latest?.status ?? 'Pending', remarks: latest?.remarks ?? '' }
    }))
    setNotice('Status history entry deleted.')
  }

  const deleteDocument = (document: DocumentRecord) => {
    if (!window.confirm(`Delete "${document.title}" and its status history?`)) return
    setDocuments((current) => current.filter((item) => item.id !== document.id))
    setNotice(`${document.id} was deleted.`)
  }

  const selectedDocument = documents.find((document) => document.id === selectedId)

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Icon name="documents" size={22} />
          </div>
          <div>
            <strong>Document</strong>
            <span>Tracker</span>
          </div>
        </div>

        <div className="nav-label">Workspace</div>
        <nav>
          <button
            className={page === 'dashboard' ? 'active' : ''}
            onClick={() => navigate('dashboard')}
          >
            <Icon name="dashboard" /> Dashboard
          </button>
          <button
            className={page === 'documents' || page === 'details' || page === 'edit' ? 'active' : ''}
            onClick={() => navigate('documents')}
          >
            <Icon name="documents" /> Documents
          </button>
          <button className={page === 'add' ? 'active' : ''} onClick={() => navigate('add')}>
            <Icon name="add" /> Add Document
          </button>
          <button className={page === 'history' ? 'active' : ''} onClick={() => navigate('history')}>
            <Icon name="clock" /> Status History
          </button>
          <button className={page === 'track' ? 'active' : ''} onClick={() => navigate('track')}>
            <Icon name="track" /> Track Documents
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="footer-icon">
            <Icon name="file" size={18} />
          </div>
          <div>
            <strong>Document Tracker</strong>
            <span>
              {new Intl.DateTimeFormat('en-US', {
                weekday: 'short',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }).format(new Date())}
            </span>
          </div>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <main>
        <header className="mobile-header">
          <button aria-label="Open navigation" onClick={() => setSidebarOpen(true)}>
            <Icon name="menu" />
          </button>
          <span>Document Tracker</span>
        </header>

        <div className="page-container">
          {page === 'dashboard' && (
            <Dashboard documents={documents} onAdd={() => navigate('add')} onView={viewDocument} />
          )}
          {page === 'documents' && (
            <DocumentsPage
              documents={documents}
              onAdd={() => navigate('add')}
              onView={viewDocument}
              onEdit={editDocument}
              onDelete={deleteDocument}
            />
          )}
          {page === 'add' && (
            <AddDocumentPage
              documents={documents}
              onCancel={() => navigate('documents')}
              onSave={(document) => {
                setDocuments((current) => [document, ...current])
                setNotice(`${document.id} was submitted successfully.`)
                navigate('documents')
              }}
            />
          )}
          {page === 'history' && (
            <StatusHistoryPage documents={documents} onView={viewDocument} onDelete={deleteHistoryEntry} />
          )}
          {page === 'track' && <TrackDocumentsPage documents={documents} onView={viewDocument} />}
          {page === 'details' && selectedDocument && (
            <DocumentDetails
              document={selectedDocument}
              onBack={() => navigate('documents')}
              onSave={(updated) => {
                setDocuments((current) =>
                  current.map((document) => (document.id === updated.id ? updated : document)),
                )
                setNotice(`${updated.id} was updated successfully.`)
              }}
            />
          )}
          {page === 'edit' && selectedDocument && (
            <EditDocumentPage
              document={selectedDocument}
              onCancel={() => navigate('documents')}
              onSave={(updated) => {
                setDocuments((current) => current.map((document) => document.id === updated.id ? updated : document))
                setNotice(`${updated.id} was updated successfully.`)
                navigate('documents')
              }}
            />
          )}
          {(page === 'details' || page === 'edit') && !selectedDocument && (
            <div className="not-found">
              <h2>Document not found</h2>
              <button className="primary-button" onClick={() => navigate('documents')}>
                Return to Documents
              </button>
            </div>
          )}
        </div>
      </main>

      {notice && (
        <div className="toast" role="status">
          <span>
            <Icon name="check" size={16} />
          </span>
          {notice}
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function Dashboard({
  documents,
  onAdd,
  onView,
}: {
  documents: DocumentRecord[]
  onAdd: () => void
  onView: (document: DocumentRecord) => void
}) {
  const counts = {
    Pending: documents.filter((document) => document.status === 'Pending').length,
    'In Review': documents.filter((document) => document.status === 'In Review').length,
    Approved: documents.filter((document) => document.status === 'Approved').length,
    Rejected: documents.filter((document) => document.status === 'Rejected').length,
  }
  const recent = [...documents]
    .sort((a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt))
    .slice(0, 5)

  return (
    <>
      <div className="page-heading heading-with-action">
        <div>
          <p>Overview</p>
          <h1>Dashboard</h1>
          <span>Monitor document submissions and status updates.</span>
        </div>
        <button className="primary-button" onClick={onAdd}>
          <Icon name="add" size={18} /> Add Document
        </button>
      </div>

      <section className="summary-grid">
        <SummaryCard
          label="Total Documents"
          value={documents.length}
          icon="documents"
          color="navy"
        />
        <SummaryCard label="Pending Documents" value={counts.Pending} icon="clock" color="amber" />
        <SummaryCard label="In Review" value={counts['In Review']} icon="search" color="blue" />
        <SummaryCard label="Approved" value={counts.Approved} icon="check" color="green" />
        <SummaryCard label="Rejected" value={counts.Rejected} icon="close" color="red" />
      </section>

      <section className="panel overview-panel">
        <div className="panel-header">
          <div>
            <h2>Status Overview</h2>
            <p>Distribution of all document records</p>
          </div>
          <span className="total-pill">{documents.length} records</span>
        </div>
        <div className="status-overview">
          {(Object.keys(counts) as Status[]).map((status) => {
            const percentage = documents.length ? (counts[status] / documents.length) * 100 : 0
            return (
              <div className="overview-item" key={status}>
                <div>
                  <span className={`overview-dot ${statusStyle[status]}`} />
                  <span>{status}</span>
                  <strong>{counts[status]}</strong>
                </div>
                <div className="progress-track">
                  <span
                    className={`progress-fill progress-${statusStyle[status]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Recent Documents</h2>
            <p>Latest submissions in the system</p>
          </div>
        </div>
        <DocumentTable documents={recent} showType={false} showStatus={false} showActions={false} onView={onView} />
      </section>
    </>
  )
}

function SummaryCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: number
  icon: string
  color: string
}) {
  return (
    <div className="summary-card">
      <div className={`summary-icon icon-${color}`}>
        <Icon name={icon} size={21} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}

function DocumentsPage({
  documents,
  onAdd,
  onView,
  onEdit,
  onDelete,
}: {
  documents: DocumentRecord[]
  onAdd: () => void
  onView: (document: DocumentRecord) => void
  onEdit: (document: DocumentRecord) => void
  onDelete: (document: DocumentRecord) => void
}) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const filtered = useMemo(
    () =>
      documents.filter((document) => {
        const matchesSearch =
          document.id.toLowerCase().includes(search.toLowerCase()) ||
          document.title.toLowerCase().includes(search.toLowerCase())
        return matchesSearch && (status === 'All Statuses' || document.status === status)
      }),
    [documents, search, status],
  )

  return (
    <>
      <div className="page-heading heading-with-action">
        <div>
          <p>Document Management</p>
          <h1>All Documents</h1>
          <span>Search, review, and manage all submitted documents.</span>
        </div>
        <button className="primary-button" onClick={onAdd}>
          <Icon name="add" size={18} /> Add Document
        </button>
      </div>

      <section className="panel document-panel">
        <div className="toolbar">
          <div className="search-field">
            <Icon name="search" size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by document ID or title..."
              aria-label="Search documents"
            />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option>All Statuses</option>
            <option>Pending</option>
            <option>In Review</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>
        <div className="results-row">
          Showing <strong>{filtered.length}</strong> of {documents.length} documents
        </div>
        <DocumentTable documents={filtered} onView={onView} onEdit={onEdit} onDelete={onDelete} />
      </section>
    </>
  )
}

function StatusHistoryPage({
  documents,
  onView,
  onDelete,
}: {
  documents: DocumentRecord[]
  onView: (document: DocumentRecord) => void
  onDelete: (documentId: string, historyIndex: number) => void
}) {
  const events = documents
    .flatMap((document) => document.history.map((item, historyIndex) => ({ document, item, historyIndex })))
    .sort((a, b) => +new Date(b.item.date) - +new Date(a.item.date))

  return (
    <>
      <div className="page-heading">
        <p>Document Management</p>
        <h1>Status History</h1>
        <span>Review status changes across all documents.</span>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div><h2>All Status Updates</h2><p>{events.length} recorded updates</p></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Document</th><th>Status</th><th>Date</th><th>Remarks</th><th>Action</th></tr></thead>
            <tbody>
              {events.length === 0 ? (
                <tr><td colSpan={5} className="empty-state"><strong>No status history yet</strong></td></tr>
              ) : events.map(({ document, item, historyIndex }, index) => (
                <tr key={`${document.id}-${item.date}-${index}`}>
                  <td><span className="document-id">{document.id}</span><br />{document.title}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td className="muted-cell">{formatDate(item.date, true)}</td>
                  <td className="muted-cell">{item.remarks || '—'}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="view-button" onClick={() => onView(document)}>View</button>
                      <button className="view-button delete-button" onClick={() => onDelete(document.id, historyIndex)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function TrackDocumentsPage({
  documents,
  onView,
}: {
  documents: DocumentRecord[]
  onView: (document: DocumentRecord) => void
}) {
  const [trackingId, setTrackingId] = useState('')
  const [searchedId, setSearchedId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const document = searchedId
    ? documents.find((item) => item.id.toLowerCase() === searchedId.toLowerCase())
    : undefined

  const checkStatus = (event: FormEvent) => {
    event.preventDefault()
    const id = trackingId.trim()
    if (!id) {
      setSearchedId(null)
      setError('Enter a document tracking ID to check its status.')
      return
    }
    const match = documents.find((item) => item.id.toLowerCase() === id.toLowerCase())
    setSearchedId(id)
    setError(match ? '' : 'We could not find a document with that ID. Check the ID and try again.')
  }

  const latestUpdate = document?.history.reduce<HistoryItem | undefined>(
    (latest, item) => !latest || new Date(item.date) > new Date(latest.date) ? item : latest,
    undefined,
  )

  return (
    <>
      <div className="page-heading">
        <p>Document Management</p>
        <h1>Track Documents</h1>
        <span>Look up a document request and see its latest status.</span>
      </div>
      <div className="tracking-layout">
        <section className="tracking-card">
          <div className="tracking-card-icon"><Icon name="track" size={23} /></div>
          <h2>Document Request Tracking</h2>
          <p>Enter your tracking ID to check the latest status.</p>
          <form onSubmit={checkStatus}>
            <label className="tracking-label" htmlFor="tracking-id">Document tracking ID</label>
            <input
              id="tracking-id"
              value={trackingId}
              onChange={(event) => setTrackingId(event.target.value)}
              placeholder="e.g. DOC-2025-001"
              autoComplete="off"
            />
            <button className="primary-button" type="submit">
              <Icon name="search" size={17} /> Check Status
            </button>
          </form>
          {error && <p className="tracking-error" role="alert">{error}</p>}
          {document && (
            <div className="tracking-result" role="status" aria-live="polite">
              <div className="tracking-result-heading">
                <span>Status</span>
                <StatusBadge status={document.status} />
              </div>
              <strong className="tracking-document-title">{document.title}</strong>
              <span className="tracking-result-meta">{document.id} · Submitted {formatDate(document.submittedAt)}</span>
              {latestUpdate?.remarks && <p>{latestUpdate.remarks}</p>}
              <span className="tracking-result-meta">
                Last updated {latestUpdate ? formatDate(latestUpdate.date, true) : 'No updates yet'}
              </span>
              <button className="tracking-details-button" type="button" onClick={() => onView(document)}>
                View full document record <Icon name="chevron" size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

function EditDocumentPage({
  document,
  onCancel,
  onSave,
}: {
  document: DocumentRecord
  onCancel: () => void
  onSave: (updated: DocumentRecord) => void
}) {
  const [title, setTitle] = useState(document.title)
  const [type, setType] = useState(document.type)
  const [submittedBy, setSubmittedBy] = useState(document.submittedBy)
  const [description, setDescription] = useState(document.description)
  const [file, setFile] = useState<File | null>(null)
  const [removeFile, setRemoveFile] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !submittedBy.trim()) {
      setError('Document title and submitter are required.')
      return
    }
    if (file && (file.type !== 'application/pdf' || file.size > 1_500_000)) {
      setError('Choose a PDF file smaller than 1.5 MB.')
      return
    }
    let fileData = removeFile ? undefined : document.fileData
    if (file) {
      try {
        fileData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(new Error('Unable to read file'))
          reader.readAsDataURL(file)
        })
      } catch {
        setError('Unable to read the selected file. Please try again.')
        return
      }
    }
    onSave({
      ...document,
      title: title.trim(),
      type,
      submittedBy: submittedBy.trim(),
      description: description.trim(),
      fileName: removeFile ? undefined : file?.name ?? document.fileName,
      fileData,
    })
  }

  return (
    <>
      <div className="page-heading">
        <p>{document.id}</p><h1>Edit Document</h1>
        <span>Update the document information or PDF attachment.</span>
      </div>
      <form className="panel form-panel" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <div className="form-grid">
          <label className="full-width"><span>Document Title *</span><input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
          <label><span>Document Type</span><select value={type} onChange={(event) => setType(event.target.value)}><option>Application Form</option><option>Clearance</option><option>Certificate</option><option>Report</option><option>Other</option></select></label>
          <label><span>Submitted By *</span><input value={submittedBy} onChange={(event) => setSubmittedBy(event.target.value)} /></label>
          <label className="full-width"><span>Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} /></label>
          <label className="full-width"><span>Replace PDF attachment</span><input type="file" accept=".pdf,application/pdf" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setRemoveFile(false); setError('') }} /></label>
        </div>
        {document.fileName && !removeFile && <div className="edit-file-current"><span>Current file: {file?.name ?? document.fileName}</span><button type="button" className="view-button" onClick={() => { setFile(null); setRemoveFile(true) }}>Remove</button></div>}
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
          <button type="submit" className="primary-button"><Icon name="check" size={17} /> Save Changes</button>
        </div>
      </form>
    </>
  )
}

function AddDocumentPage({
  documents,
  onCancel,
  onSave,
}: {
  documents: DocumentRecord[]
  onCancel: () => void
  onSave: (document: DocumentRecord) => void
}) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState('Application Form')
  const [description, setDescription] = useState('')
  const [submittedBy, setSubmittedBy] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !submittedBy.trim()) {
      setError('Please complete all required fields.')
      return
    }
    if (file && file.type !== 'application/pdf') {
      setError('Please select a PDF file.')
      return
    }
    if (file && file.size > 1_500_000) {
      setError('Choose a PDF file smaller than 1.5 MB.')
      return
    }

    const now = new Date()
    const year = now.getFullYear()
    const largestNumber = documents.reduce((largest, document) => {
      const number = Number(document.id.split('-').pop())
      return Number.isFinite(number) ? Math.max(largest, number) : largest
    }, 0)
    const id = `DOC-${year}-${String(largestNumber + 1).padStart(3, '0')}`
    let fileData: string | undefined
    if (file) {
      try {
        fileData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(new Error('Unable to read file'))
          reader.readAsDataURL(file)
        })
      } catch {
        setError('Unable to read the selected file. Please try again.')
        return
      }
    }

    onSave({
      id,
      title: title.trim(),
      type,
      description: description.trim(),
      submittedBy: submittedBy.trim(),
      submittedAt: now.toISOString(),
      status: 'Pending',
      remarks: '',
      fileName: file?.name,
      fileData,
      history: [{ status: 'Pending', date: now.toISOString() }],
    })
  }

  return (
    <>
      <div className="page-heading">
        <p>Document Management</p>
        <h1>Add New Document</h1>
        <span>Enter the information below to submit a document for review.</span>
      </div>

      <form className="panel form-panel" onSubmit={submit}>
        <div className="form-section-header">
          <div className="section-number">1</div>
          <div>
            <h2>Document Information</h2>
            <p>Provide the basic details for this submission.</p>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-grid">
          <label className="full-width">
            <span>
              Document Title <em>*</em>
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter the document title"
            />
          </label>
          <label>
            <span>Document Type</span>
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option>Application Form</option>
              <option>Clearance</option>
              <option>Certificate</option>
              <option>Report</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            <span>
              Submitted By <em>*</em>
            </span>
            <input
              value={submittedBy}
              onChange={(event) => setSubmittedBy(event.target.value)}
              placeholder="Enter full name"
            />
          </label>
          <label className="full-width">
            <span>Description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a short description or purpose for this document"
              rows={4}
            />
          </label>
        </div>

        <div className="form-section-header upload-heading">
          <div className="section-number">2</div>
          <div>
            <h2>Upload Document</h2>
            <p>Attach the supporting PDF file.</p>
          </div>
        </div>
        <label className={`upload-box ${file ? 'has-file' : ''}`}>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null)
              setError('')
            }}
          />
          <span className="upload-icon">
            <Icon name={file ? 'check' : 'upload'} />
          </span>
          <strong>{file ? file.name : 'Choose a PDF document'}</strong>
          <small>
            {file
              ? `${(file.size / 1024).toFixed(0)} KB · Click to replace`
              : 'Click to browse your files · PDF only'}
          </small>
        </label>

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            <Icon name="check" size={17} /> Submit Document
          </button>
        </div>
      </form>
    </>
  )
}

function DocumentDetails({
  document,
  onBack,
  onSave,
}: {
  document: DocumentRecord
  onBack: () => void
  onSave: (document: DocumentRecord) => void
}) {
  const [status, setStatus] = useState<Status>(document.status)
  const [remarks, setRemarks] = useState(document.remarks)

  useEffect(() => {
    setStatus(document.status)
    setRemarks(document.remarks)
  }, [document.id, document.status, document.remarks])

  const save = (event: FormEvent) => {
    event.preventDefault()
    const changed = status !== document.status || remarks.trim() !== document.remarks
    if (!changed) return
    const history = [
      ...document.history,
      { status, date: new Date().toISOString(), remarks: remarks.trim() },
    ]
    onSave({ ...document, status, remarks: remarks.trim(), history })
  }

  return (
    <>
      <button className="back-button" onClick={onBack}>
        <Icon name="arrow" size={18} /> Back to Documents
      </button>
      <div className="page-heading detail-heading">
        <p>{document.id}</p>
        <div className="detail-title-row">
          <h1>{document.title}</h1>
          <StatusBadge status={document.status} />
        </div>
        <span>Submitted on {formatDate(document.submittedAt, true)}</span>
      </div>

      <div className="details-layout">
        <div className="details-main">
          <section className="panel detail-card">
            <div className="panel-header">
              <div>
                <h2>Document Details</h2>
                <p>Complete information for this submission</p>
              </div>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>Document ID</dt>
                <dd className="document-id">{document.id}</dd>
              </div>
              <div>
                <dt>Document Type</dt>
                <dd>{document.type}</dd>
              </div>
              <div>
                <dt>Submitted By</dt>
                <dd>{document.submittedBy}</dd>
              </div>
              <div>
                <dt>Date Submitted</dt>
                <dd>{formatDate(document.submittedAt, true)}</dd>
              </div>
              <div className="full-width">
                <dt>Description</dt>
                <dd>{document.description || 'No description provided.'}</dd>
              </div>
              <div className="full-width">
                <dt>Uploaded File</dt>
                {document.fileName ? (
                  <div className="file-row">
                    <span>
                      <Icon name="file" />
                    </span>
                    <div>
                      <strong>{document.fileName}</strong>
                      <small>PDF document</small>
                    </div>
                    {document.fileData ? (
                      <a href={document.fileData} download={document.fileName}>
                        Download
                      </a>
                    ) : (
                      <span className="file-unavailable">Sample file</span>
                    )}
                  </div>
                ) : (
                  <dd>No file attached.</dd>
                )}
              </div>
            </dl>
          </section>

          <section className="panel detail-card">
            <div className="panel-header">
              <div>
                <h2>Status History</h2>
                <p>Timeline of this document’s progress</p>
              </div>
            </div>
            <div className="timeline">
              {document.history.map((item, index) => (
                <div className="timeline-item" key={`${item.date}-${index}`}>
                  <div className={`timeline-marker ${statusStyle[item.status]}`}>
                    <Icon name={item.status === 'Rejected' ? 'close' : 'check'} size={13} />
                  </div>
                  <div>
                    <strong>
                      {item.status === 'Pending' && index === 0
                        ? 'Document Submitted'
                        : item.status}
                    </strong>
                    <span>{formatDate(item.date, true)}</span>
                    {item.remarks && <p>{item.remarks}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="panel status-manager">
          <div className="panel-header">
            <div>
              <h2>Update Status</h2>
              <p>Manage this document’s progress</p>
            </div>
          </div>
          <form onSubmit={save}>
            <label>
              <span>Current Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value as Status)}>
                <option>Pending</option>
                <option>In Review</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </label>
            <label>
              <span>Administrator Remarks</span>
              <textarea
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                rows={6}
                placeholder="Add notes about this status update..."
              />
            </label>
            <button
              className="primary-button full-button"
              type="submit"
              disabled={status === document.status && remarks.trim() === document.remarks}
            >
              <Icon name="check" size={17} /> Save Changes
            </button>
          </form>
          <div className="manager-note">
            <Icon name="clock" size={17} />
            Status changes are recorded in the document history.
          </div>
        </aside>
      </div>
    </>
  )
}
