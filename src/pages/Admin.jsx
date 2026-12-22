import ContentManager from "../features/admin/ContentManager";
import { useCallback, useEffect, useState } from 'react';
import '../styles/admin.css';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');
async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data.errors?.join?.(' · ') || data.message || `Request failed (${response.status})`); error.status = response.status; throw error; }
  return data;
}

async function uploadImage(file) {
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image no larger than 8 MB.');
  const response = await fetch(`${API_BASE}/media/manage`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': file.type, 'X-File-Name': encodeURIComponent(file.name) }, body: file });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.errors?.join?.(' · ') || data.message || `Upload failed (${response.status})`);
  return new URL(`${API_BASE}/media/${data.asset.id}`, window.location.origin).href;
}

const sections = [
  ['bookings','Bookings'], ['tours','Tours'], ['media','Media'], ['content-posts','Posts'],
  ['content-reviews','Reviews'], ['emails','Email log'], ['audit','Change history'],
  ['settings','Site settings'], ['users','Users']
];
const editorSections = ['tours','media','content-posts','content-reviews'];

const statuses = ['pending', 'confirmed', 'cancelled', 'completed'];
const blankTour = { title: '', titleGe: '', titleAr: '', location: '', locationGe: '', locationAr: '', duration: '', durationGe: '', durationAr: '', pickupLocation: '', pickupLocationGe: '', pickupLocationAr: '', groupSizeMin: '', groupSizeMax: '', difficulty: '', weatherPlan: '', weatherPlanGe: '', weatherPlanAr: '', price: '', currency: 'USD', category: 'mountain', image: '', imageAlt: '', imageAltGe: '', imageAltAr: '', videoUrl: '', description: '', descriptionGe: '', descriptionAr: '', highlights: '', highlightsGe: '', highlightsAr: '', included: '', includedGe: '', includedAr: '', excluded: '', excludedGe: '', excludedAr: '', gallery: '', itinerary: '[]', itineraryGe: '[]', itineraryAr: '[]', seoTitle: '', seoTitleGe: '', seoTitleAr: '', seoDescription: '', seoDescriptionGe: '', seoDescriptionAr: '', published: false };
export default function Admin() {
  // Remount all forms and cached data together when a staff session ends.
  const [session, setSession] = useState(0);
  const resetSession = useCallback(() => setSession(current => current + 1), []);
  return <AdminSession key={session} resetSession={resetSession} />;
}

function AdminSession({ resetSession }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('admin');
  const [adminUser, setAdminUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, limit: 20, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('bookings');
  const [tours, setTours] = useState([]);
  const [editingTour, setEditingTour] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [emailLogs, setEmailLogs] = useState([]);
  const [mediaAssets, setMediaAssets] = useState([]);
  const [auditEntries, setAuditEntries] = useState([]);
  const [users, setUsers] = useState([]);
  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'editor' });
  const [siteSettings, setSiteSettings] = useState({ phone: '', email: '', whatsapp: '', address: '', facebook: '', instagram: '', businessHours: '', businessHoursGe: '', businessHoursAr: '', currency: 'USD', bannerTitle: '', bannerTitleGe: '', bannerTitleAr: '', bannerImage: '', cancellationPolicy: '', cancellationPolicyGe: '', cancellationPolicyAr: '', privacyPolicy: '', privacyPolicyGe: '', privacyPolicyAr: '', termsOfService: '', termsOfServiceGe: '', termsOfServiceAr: '' });

  const fetchTours = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/tours/manage/list'); setTours(data.tours || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchEmailLogs = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/email-logs'); setEmailLogs(data.logs || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchMedia = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/media/manage'); setMediaAssets(data.assets || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchAudit = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/admin/audit'); setAuditEntries(data.entries || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/admin/users'); setUsers(data.users || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchSettings = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await apiRequest('/settings'); setSiteSettings((prev) => ({ ...prev, ...(data.settings || {}) })); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const query = new URLSearchParams({ page: String(pagination.page), limit: String(pagination.limit), q: searchQuery });
      if (statusFilter) query.set('status', statusFilter);
      const [items, summary] = await Promise.all([apiRequest(`/bookings?${query}`), apiRequest('/bookings/stats/summary')]);
      setBookings(items.bookings || []);
      setPagination((previous) => ({ ...previous, pages: items.pagination?.pages || 1, total: items.pagination?.total || 0 }));
      setStats(summary.stats || null);
    } catch (err) {
      if (err.status === 401) return resetSession();
      setError(err.message);
    } finally { setLoading(false); }
  }, [pagination.limit, pagination.page, statusFilter, searchQuery, resetSession]);

  useEffect(() => {
    apiRequest('/admin/session').then((data) => { setAdminUser(data.user); setActiveTab(data.user?.role === 'admin' ? 'bookings' : 'tours'); setAuthenticated(true); }).catch(() => {});
  }, []);
  useEffect(() => { if (!authenticated) return; if (activeTab === 'bookings') fetchData(); else if (activeTab === 'tours') fetchTours(); else if (activeTab === 'media') fetchMedia(); else if (activeTab === 'emails') fetchEmailLogs(); else if (activeTab === 'audit') fetchAudit(); else if (activeTab === 'users') fetchUsers(); else if (activeTab === 'settings') fetchSettings(); }, [authenticated, activeTab, fetchData, fetchTours, fetchMedia, fetchEmailLogs, fetchAudit, fetchUsers, fetchSettings]);

  async function login(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try { const data = await apiRequest('/admin/login', { method: 'POST', body: { username, password } }); setAdminUser(data.user); setPassword(''); setActiveTab(data.user.role === 'admin' ? 'bookings' : 'tours'); setAuthenticated(true); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  async function logout() {
    try {
      await apiRequest('/admin/logout', { method: 'POST' });
      resetSession();
    } catch {
      setError('Sign out failed. Your session may still be active. Please try again.');
    }
  }
  async function updateStatus(id, status, expectedStatus) {
    setError('');
    try { await apiRequest(`/bookings/${id}/status`, { method: 'PATCH', body: { status, expectedStatus } }); await fetchData(); }
    catch (err) { setError(err.message); }
  }
  async function updatePaymentStatus(id, paymentStatus) {
    try { await apiRequest(`/bookings/${id}/payment`, { method: 'PATCH', body: { paymentStatus } }); await fetchData(); }
    catch (err) { setError(err.message); }
  }
  async function updateBookingPrice(id, totalPrice) {
    try { await apiRequest(`/bookings/${id}/price`, { method: 'PATCH', body: { totalPrice } }); await fetchData(); }
    catch (err) { setError(err.message); }
  }
  async function updateBookingDate(id, date) {
    try { await apiRequest(`/bookings/${id}/date`, { method: 'PATCH', body: { date } }); await fetchData(); }
    catch (err) { setError(err.message); }
  }

  function editTour(tour) {
    setEditingTour({
      id: tour.id,
      title: tour.title || '', location: tour.location || '', duration: tour.duration || '',
      titleGe: tour.titleGe || '', titleAr: tour.titleAr || '', locationGe: tour.locationGe || '', locationAr: tour.locationAr || '', durationGe: tour.durationGe || '', durationAr: tour.durationAr || '',
      pickupLocation: tour.pickupLocation || '', groupSizeMin: tour.groupSizeMin == null ? '' : String(tour.groupSizeMin), groupSizeMax: tour.groupSizeMax == null ? '' : String(tour.groupSizeMax), difficulty: tour.difficulty || '', weatherPlan: tour.weatherPlan || '',
      pickupLocationGe: tour.pickupLocationGe || '', pickupLocationAr: tour.pickupLocationAr || '', weatherPlanGe: tour.weatherPlanGe || '', weatherPlanAr: tour.weatherPlanAr || '',
      price: String(tour.price ?? ''), currency: tour.currency || 'USD', category: tour.category || 'mountain',
      image: tour.image || '', imageAlt: tour.imageAlt || '', imageAltGe: tour.imageAltGe || '', imageAltAr: tour.imageAltAr || '', videoUrl: tour.videoUrl || '', description: tour.description || '', descriptionGe: tour.descriptionGe || '', descriptionAr: tour.descriptionAr || '',
      highlights: (tour.highlights || []).join('\n'), included: (tour.included || []).join('\n'), excluded: (tour.excluded || []).join('\n'),
      highlightsGe: (tour.highlightsGe || []).join('\n'), highlightsAr: (tour.highlightsAr || []).join('\n'), includedGe: (tour.includedGe || []).join('\n'), includedAr: (tour.includedAr || []).join('\n'), excludedGe: (tour.excludedGe || []).join('\n'), excludedAr: (tour.excludedAr || []).join('\n'),
      gallery: (tour.gallery || []).join('\n'), itinerary: JSON.stringify(tour.itinerary || [], null, 2), itineraryGe: JSON.stringify(tour.itineraryGe || [], null, 2), itineraryAr: JSON.stringify(tour.itineraryAr || [], null, 2),
      seoTitle: tour.seoTitle || '', seoTitleGe: tour.seoTitleGe || '', seoTitleAr: tour.seoTitleAr || '', seoDescription: tour.seoDescription || '', seoDescriptionGe: tour.seoDescriptionGe || '', seoDescriptionAr: tour.seoDescriptionAr || '', published: adminUser?.role === "admin" && tour.published !== false
    });
  }
  async function saveTour(event) {
    event.preventDefault(); setError('');
    let itinerary;
    let itineraryGe, itineraryAr;
    try { itinerary = JSON.parse(editingTour.itinerary || '[]'); itineraryGe = JSON.parse(editingTour.itineraryGe || '[]'); itineraryAr = JSON.parse(editingTour.itineraryAr || '[]'); }
    catch { setError('Itinerary must be valid JSON.'); return; }
    const payload = {
      ...editingTour, price: Number(editingTour.price), itinerary,
      itineraryGe, itineraryAr,
      ...Object.fromEntries(["highlightsAr","includedAr","excludedAr"].map(key => [key,(editingTour[key] || "").split("\n").map(x=>x.trim()).filter(Boolean)])),
      groupSizeMin: editingTour.groupSizeMin ? Number(editingTour.groupSizeMin) : null, groupSizeMax: editingTour.groupSizeMax ? Number(editingTour.groupSizeMax) : null,
      highlights: editingTour.highlights.split('\n').map((line) => line.trim()).filter(Boolean),
      included: editingTour.included.split('\n').map((line) => line.trim()).filter(Boolean),
      excluded: editingTour.excluded.split('\n').map((line) => line.trim()).filter(Boolean),
      gallery: editingTour.gallery.split('\n').map((line) => line.trim()).filter(Boolean)
      ,highlightsGe: editingTour.highlightsGe.split('\n').map((line) => line.trim()).filter(Boolean),
      includedGe: editingTour.includedGe.split('\n').map((line) => line.trim()).filter(Boolean),
      excludedGe: editingTour.excludedGe.split('\n').map((line) => line.trim()).filter(Boolean)
    };
    try {
      await apiRequest(editingTour.id ? `/tours/manage/${editingTour.id}` : '/tours/manage', { method: editingTour.id ? 'PUT' : 'POST', body: payload });
      setEditingTour(null); await fetchTours();
    } catch (err) { setError(err.message); }
  }
  async function saveInternalNote(booking) {
    try { await apiRequest(`/bookings/${booking._id}/note`, { method: 'PATCH', body: { internalNote: booking.internalNote || '' } }); }
    catch (err) { setError(err.message); }
  }
  async function retryEmail(id) {
    try { await apiRequest(`/email-logs/${id}/retry`, { method: 'POST' }); await fetchEmailLogs(); }
    catch (err) { setError(err.message); }
  }
  async function uploadMedia(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(''); setLoading(true);
    try {
      await uploadImage(file);
      await fetchMedia();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); event.target.value = ''; }
  }
  async function deleteMedia(asset) {
    if (!window.confirm(`Delete ${asset.originalName}?`)) return;
    try { await apiRequest(`/media/manage/${asset._id}`, { method: 'DELETE' }); await fetchMedia(); }
    catch (err) { setError(err.message); }
  }
  async function createUser(event) {
    event.preventDefault();
    try { await apiRequest('/admin/users', { method: 'POST', body: userForm }); setUserForm({ username: '', password: '', role: 'editor' }); await fetchUsers(); }
    catch (err) { setError(err.message); }
  }
  async function updateUser(user, changes) {
    try { await apiRequest(`/admin/users/${user._id}`, { method: 'PATCH', body: changes }); await fetchUsers(); }
    catch (err) { setError(err.message); }
  }
  async function saveSettings(event) {
    event.preventDefault(); setError('');
    try { const data = await apiRequest('/settings', { method: 'PUT', body: siteSettings }); setSiteSettings((prev) => ({ ...prev, ...(data.settings || {}) })); }
    catch (err) { setError(err.message); }
  }
  async function exportCsv() {
    try {
      const query = new URLSearchParams({ q: searchQuery });
      if (statusFilter) query.set('status', statusFilter);
      const response = await fetch(`${API_BASE}/bookings/export.csv?${query}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Could not export bookings');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a'); link.href = url; link.download = 'vantravelgeorgia-bookings.csv'; link.click(); URL.revokeObjectURL(url);
    } catch (err) { setError(err.message); }
  }

  if (!authenticated) return <main className="admin-page"><section className="admin-login">
    <h1>Admin sign in</h1><p className="muted">Use your private admin password.</p>
    <form onSubmit={login}><label htmlFor="admin-username">Username</label><input id="admin-username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      <button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>{error && <div className="error-banner" role="alert">{error}</div>}
  </section></main>;

  return <div className="admin-page">
    <header className="admin-header"><div><h1>Admin Panel</h1><p className="muted">Signed in as {adminUser?.username} ({adminUser?.role})</p></div><button onClick={logout}>Sign out</button></header>
    <nav className="admin-tabs" aria-label="Admin sections">
      {sections.filter(([id]) => adminUser?.role === 'admin' || editorSections.includes(id)).map(([id,label]) =>
        <button key={id} className={activeTab === id ? 'active' : ''} aria-current={activeTab === id ? 'page' : undefined}
          onClick={() => { if (activeTab !== id) { setError(''); setActiveTab(id); } }}>{label}</button>)}
    </nav>
    <main className="admin-workspace">
      {error && <div className="error-banner" role="alert">{error}</div>}
    {activeTab === 'bookings' && <><section className="controls"><div className="filters"><label htmlFor="status-filter">Status</label><select id="status-filter" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPagination((p) => ({ ...p, page: 1 })); }}><option value="">All</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select><label htmlFor="booking-search">Search</label><input id="booking-search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setPagination((p) => ({ ...p, page: 1 })); }} placeholder="Reference, customer, email, tour" /></div><button onClick={exportCsv}>Download CSV</button>
      <div className="pagination"><button onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))} disabled={pagination.page <= 1 || loading}>← Prev</button><span>Page {pagination.page} / {pagination.pages} ({pagination.total})</span><button onClick={() => setPagination((p) => ({ ...p, page: Math.min(p.pages, p.page + 1) }))} disabled={pagination.page >= pagination.pages || loading}>Next →</button></div></section>

    {stats && <section className="stats-grid"><div className="stat-card"><p className="label">Requests</p><p className="value">{stats.total}</p></div>{stats.total > 0 && <div className="stat-card"><p className="label">Confirmed or completed share</p><p className="value">{Math.round(100 * stats.byStatus.filter(item => ['confirmed','completed'].includes(item._id)).reduce((sum,item) => sum + item.count,0) / stats.total)}%</p></div>}{stats.paidRevenueByCurrency?.map((item) => <div key={item._id} className="stat-card"><p className="label">Paid revenue ({item._id})</p><p className="value">{new Intl.NumberFormat('en-US', { style: 'currency', currency: item._id }).format(item.totalRevenue)}</p></div>)}{stats.byStatus?.map((item) => <div key={item._id} className="stat-card small"><p className="label">{item._id}</p><p className="value">{item.count}</p></div>)}</section>}
    <section className="table-wrapper">{loading ? <p className="muted">Loading…</p> : bookings.length === 0 ? <p className="muted">No booking requests found.</p> : <table className="bookings-table"><thead><tr><th>Reference</th><th>Customer</th><th>Tour</th><th>Date</th><th>Guests</th><th>Final total</th><th>Status</th><th>Payment status</th><th>Change status</th><th>Internal note</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking._id}><td>{booking.reference}</td><td><div>{booking.name}</div><div className="muted small">{booking.email}</div><div className="muted small">{booking.phone}</div></td><td>{booking.tourTitle}<div className="muted small">{booking.message}</div></td><td><input aria-label={`Travel date for ${booking.reference}`} type="date" value={new Date(booking.date).toISOString().slice(0, 10)} onChange={(event) => event.target.value && updateBookingDate(booking._id, event.target.value)} /></td><td>{booking.guests}</td><td><div className="admin-price-input"><input aria-label={`Final total for ${booking.reference}`} type="number" min="0" step="0.01" defaultValue={booking.totalPrice} onBlur={(event) => { const amount = Number(event.target.value); if (event.target.value !== '' && Number.isFinite(amount) && amount !== booking.totalPrice) updateBookingPrice(booking._id, amount); }} /><span>{booking.currency || 'USD'}</span></div></td><td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td><td><select aria-label={`Payment status for ${booking.reference}`} value={booking.paymentStatus || 'unpaid'} onChange={(event) => updatePaymentStatus(booking._id, event.target.value)}>{['unpaid','deposit','paid','refunded'].map((payment) => <option key={payment} value={payment}>{payment}</option>)}</select></td><td className="actions">{statuses.map((status) => <button key={status} onClick={() => updateStatus(booking._id, status, booking.status)} disabled={loading || booking.status === status}>{status}</button>)}</td><td><textarea aria-label={`Internal note for ${booking.reference}`} defaultValue={booking.internalNote || ''} maxLength={1000} rows="2" onBlur={(event) => { if (event.target.value !== (booking.internalNote || '')) { booking.internalNote = event.target.value; saveInternalNote(booking); } }} /></td></tr>)}</tbody></table>}</section></>}
    {activeTab === 'tours' && <section className="content-manager"><div className="content-manager-heading"><div><h2>Tours</h2><p className="muted">Edit English, Georgian and Arabic details, prices, images and SEO text. Put one list item per line.</p></div><button onClick={() => setEditingTour({ ...blankTour, currency: siteSettings.currency || 'USD' })}>Add tour</button></div>
      {!editingTour ? <div className="tour-admin-list">{tours.map((tour) => <article key={tour.id} className="tour-admin-card"><div>{tour.image && <img src={tour.image} alt={tour.imageAlt || ''} />}<div><h3>{tour.title} <span className={`badge ${tour.published === false ? 'badge-cancelled' : 'badge-confirmed'}`}>{tour.published === false ? 'Hidden' : 'Published'}</span></h3><p>{tour.location} · {tour.duration} · {tour.currency || 'USD'} {tour.price}</p></div></div><button onClick={() => editTour(tour)}>Edit</button></article>)}</div> : <form className="tour-editor" onSubmit={saveTour}>
        {[['title','Title'],['location','Location'],['duration','Duration'],['pickupLocation','Pickup point'],['groupSizeMin','Minimum group size'],['groupSizeMax','Maximum group size'],['price','Price'],['image','Main image URL'],['imageAlt','Image alt text'],['videoUrl','Video URL (HTTPS)'],['seoTitle','SEO title'],['seoDescription','SEO description']].map(([key,label]) => <label key={key}>{label}<input required={['title','location','duration','price','image'].includes(key)} type={['price','groupSizeMin','groupSizeMax'].includes(key) ? 'number' : 'text'} min={['price','groupSizeMin','groupSizeMax'].includes(key) ? (key === 'price' ? '0' : '1') : undefined} max={key === 'groupSizeMax' ? '20' : undefined} value={editingTour[key]} onChange={(event) => setEditingTour((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
        <label>Physical difficulty<select value={editingTour.difficulty} onChange={(event) => setEditingTour((prev) => ({ ...prev, difficulty: event.target.value }))}>{['easy','moderate','challenging'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label>Category<select value={editingTour.category} onChange={(event) => setEditingTour((prev) => ({ ...prev, category: event.target.value }))}>{['mountain','wine','sea','culture','city','other'].map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
        <label>Currency<select value={editingTour.currency} onChange={(event) => setEditingTour((prev) => ({ ...prev, currency: event.target.value }))}>{['USD','GEL','EUR'].map((currency) => <option key={currency}>{currency}</option>)}</select></label>
        <label className="wide">Description<textarea required rows="4" value={editingTour.description} onChange={(event) => setEditingTour((prev) => ({ ...prev, description: event.target.value }))} /></label>
        {[['highlights','Highlights'],['included',"What's included"],['excluded',"What's excluded"],['gallery','Gallery image URLs']].map(([key,label]) => <label key={key}>{label}<textarea rows="5" value={editingTour[key]} onChange={(event) => setEditingTour((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
        <label className="wide">Weather plan<textarea rows="3" value={editingTour.weatherPlan} onChange={(event) => setEditingTour((prev) => ({ ...prev, weatherPlan: event.target.value }))} /></label>
        <label className="wide">Itinerary JSON<textarea rows="8" value={editingTour.itinerary} onChange={(event) => setEditingTour((prev) => ({ ...prev, itinerary: event.target.value }))} /></label>
        <fieldset className="wide translation-editor"><legend>Georgian content (required before publishing)</legend><div className="translation-grid">
          {[["titleGe","Title"],["locationGe","Location"],["durationGe","Duration"],["pickupLocationGe","Pickup point"],["imageAltGe","Image alt text"],["seoTitleGe","SEO title"],["seoDescriptionGe","SEO description"]].map(([key,label]) => <label key={key}>ქართული — {label}<input required={['titleGe','locationGe','durationGe'].includes(key)} value={editingTour[key]} onChange={(event) => setEditingTour((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
          <label className="wide">ქართული — აღწერა<textarea required rows="4" value={editingTour.descriptionGe} onChange={(event) => setEditingTour((prev) => ({ ...prev, descriptionGe: event.target.value }))} /></label>
          {[['highlightsGe','ძირითადი ღირსშესანიშნაობები'],['includedGe','ფასში შედის'],['excludedGe','ფასში არ შედის']].map(([key,label]) => <label key={key}>{label}<textarea rows="4" value={editingTour[key]} onChange={(event) => setEditingTour((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
          <label className="wide">ამინდის გეგმა<textarea rows="3" value={editingTour.weatherPlanGe} onChange={(event) => setEditingTour((prev) => ({ ...prev, weatherPlanGe: event.target.value }))} /></label>
          <label className="wide">ქართული მარშრუტის JSON<textarea rows="8" value={editingTour.itineraryGe} onChange={(event) => setEditingTour((prev) => ({ ...prev, itineraryGe: event.target.value }))} /></label>
          <h3 className="wide">العربية · Arabic (optional)</h3>
          {['title','location','duration','pickupLocation','description','weatherPlan','imageAlt','seoTitle','seoDescription','highlights','included','excluded','itinerary'].map(field => {
            const key = field + 'Ar';
            return <label key={key}>{field}{field === 'itinerary' ? ' JSON' : ['included','excluded','highlights'].includes(field) ? ' (one per line)' : ''}
              <textarea dir="auto" rows={field === 'itinerary' ? 8 : 3} value={editingTour[key] || ''} onChange={event => setEditingTour(prev => ({...prev,[key]:event.target.value}))} />
            </label>;
          })}
        </div></fieldset>
        {adminUser?.role !== 'admin' ? <p>Saving returns this tour to draft until an administrator publishes it.</p> : <label className="checkbox-label"><input type="checkbox" checked={editingTour.published} onChange={(event) => setEditingTour((prev) => ({ ...prev, published: event.target.checked }))} /> Published on the website</label>}
        <div className="editor-actions"><button type="submit" disabled={loading}>Save tour</button><button type="button" onClick={() => setEditingTour(null)}>Cancel</button></div>
      </form>}
    </section>}
    {activeTab === 'emails' && <section className="table-wrapper"><h2>Email delivery history</h2>{loading ? <p className="muted">Loading…</p> : emailLogs.length === 0 ? <p className="muted">No email attempts recorded.</p> : <table className="bookings-table"><thead><tr><th>Time</th><th>Reference</th><th>Type</th><th>Recipient</th><th>Status</th><th>Attempts</th><th>Last error</th><th /></tr></thead><tbody>{emailLogs.map((log) => <tr key={log._id}><td>{new Date(log.lastAttemptAt).toLocaleString()}</td><td>{log.reference}</td><td>{log.type}</td><td>{log.recipient}</td><td>{log.status}</td><td>{log.attempts}</td><td>{log.lastError}</td><td>{log.status === 'failed' && <button onClick={() => retryEmail(log._id)}>Retry</button>}</td></tr>)}</tbody></table>}</section>}
    {activeTab === 'media' && <section className="content-manager"><div className="content-manager-heading"><div><h2>Image library</h2><p className="muted">JPEG, PNG or WebP · maximum 8 MB. Copy an image URL into a tour, post, or site setting.</p></div><label className="media-upload-control">Upload image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadMedia} disabled={loading} /></label></div><div className="media-admin-grid">{mediaAssets.map((asset) => { const apiBase = /^https?:\/\//i.test(API_BASE) ? API_BASE : `${import.meta.env.VITE_SITE_URL || window.location.origin}${API_BASE.startsWith('/') ? API_BASE : `/${API_BASE}`}`; const imageUrl = `${apiBase}/media/${asset._id}`; return <article className="media-admin-card" key={asset._id}><img src={imageUrl} alt={asset.originalName} /><div><strong>{asset.originalName}</strong><p>{(asset.size / 1024).toFixed(0)} KB · {new Date(asset.createdAt).toLocaleDateString()}</p><input aria-label={`URL for ${asset.originalName}`} readOnly value={imageUrl} onFocus={(event) => event.target.select()} /><div className="editor-actions"><button onClick={() => navigator.clipboard?.writeText(imageUrl)}>Copy URL</button>{adminUser?.role === 'admin' && <button onClick={() => deleteMedia(asset)}>Delete</button>}</div></div></article>; })}</div>{!loading && mediaAssets.length === 0 && <p className="muted">No images uploaded yet.</p>}</section>}
    {activeTab === 'audit' && adminUser?.role === 'admin' && <section className="table-wrapper"><h2>Administrator change history</h2><p className="muted">Records account and content actions without storing passwords or submitted form contents.</p>{loading ? <p className="muted">Loading…</p> : auditEntries.length === 0 ? <p className="muted">No changes recorded yet.</p> : <table className="bookings-table"><thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Area</th><th>Record</th></tr></thead><tbody>{auditEntries.map((entry) => <tr key={entry._id}><td>{new Date(entry.occurredAt).toLocaleString()}</td><td>{entry.actorUsername}</td><td>{entry.role}</td><td>{entry.action}</td><td>{entry.resource}</td><td>{entry.resourceId || '—'}</td></tr>)}</tbody></table>}</section>}
    {activeTab === 'users' && adminUser?.role === 'admin' && <section className="content-manager"><h2>Admin users</h2><form className="user-create-form" onSubmit={createUser}><label>Username<input required minLength="3" maxLength="80" value={userForm.username} onChange={(event) => setUserForm((prev) => ({ ...prev, username: event.target.value }))} /></label><label>Temporary password (12+ characters)<input required minLength="12" maxLength="128" type="password" autoComplete="new-password" value={userForm.password} onChange={(event) => setUserForm((prev) => ({ ...prev, password: event.target.value }))} /></label><label>Role<select value={userForm.role} onChange={(event) => setUserForm((prev) => ({ ...prev, role: event.target.value }))}><option value="editor">Editor</option><option value="admin">Admin</option></select></label><button type="submit">Create account</button></form><div className="table-wrapper"><table className="bookings-table"><thead><tr><th>Username</th><th>Role</th><th>Active</th><th>Added</th></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td>{user.username}</td><td><select value={user.role} onChange={(event) => updateUser(user, { role: event.target.value })}><option value="admin">Admin</option><option value="editor">Editor</option></select></td><td><input type="checkbox" checked={user.active} onChange={(event) => updateUser(user, { active: event.target.checked })} /></td><td>{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></section>}
    {activeTab === 'settings' && adminUser?.role === 'admin' && <section className="content-manager"><div><h2>Site settings</h2><p className="muted">Add verified contact details, policies, currencies and hero content. Empty fields are hidden on the site.</p></div><form className="tour-editor" onSubmit={saveSettings}>
      {[['phone','Public phone'],['email','Public email'],['whatsapp','WhatsApp HTTPS link'],['address','Business address'],['facebook','Facebook HTTPS URL'],['instagram','Instagram HTTPS URL'],['businessHours','Business hours (English)'],['businessHoursGe','Business hours (Georgian)'], ['businessHoursAr','businessHours (Arabic)'],['bannerTitle','Home banner headline (English)'],['bannerTitleGe','Home banner headline (Georgian)'], ['bannerTitleAr','bannerTitle (Arabic)'],['bannerImage','Home banner image HTTPS URL']].map(([key,label]) => <label key={key}>{label}<input value={siteSettings[key] || ''} onChange={(event) => setSiteSettings((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
      <label>Default currency<select value={siteSettings.currency || 'USD'} onChange={(event) => setSiteSettings((prev) => ({ ...prev, currency: event.target.value }))}>{['USD','GEL','EUR'].map((currency) => <option key={currency}>{currency}</option>)}</select></label>
      {[['cancellationPolicy','Cancellation policy (English)'],['cancellationPolicyGe','Cancellation policy (Georgian)'], ['cancellationPolicyAr','cancellationPolicy (Arabic)'],['privacyPolicy','Privacy policy (English)'],['privacyPolicyGe','Privacy policy (Georgian)'], ['privacyPolicyAr','privacyPolicy (Arabic)'],['termsOfService','Terms of service (English)'],['termsOfServiceGe','Terms of service (Georgian)'], ['termsOfServiceAr','termsOfService (Arabic)']].map(([key,label]) => <label key={key}>{label}<textarea rows="5" value={siteSettings[key] || ''} onChange={(event) => setSiteSettings((prev) => ({ ...prev, [key]: event.target.value }))} /></label>)}
      <div className="editor-actions"><button type="submit">Save settings</button></div>
    </form></section>}
    {['post','review'].map(kind =>
      <ContentManager key={kind} kind={kind} active={activeTab === 'content-' + kind + 's'}
        canPublish={adminUser?.role === 'admin'} request={apiRequest} upload={uploadImage} />)}
    </main>
  </div>;
}
