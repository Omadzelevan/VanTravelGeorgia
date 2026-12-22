import { useEffect, useRef, useState } from 'react';
import Rating from '../../components/common/Rating';
import { useLanguage } from '../../context/LanguageContext';

const blank = {
  post: { title:'', slug:'', body:'', excerpt:'', coverImage:'', imageAlt:'', seoTitle:'', seoDescription:'' },
  review: { displayName:'', location:'', rating:0, body:'', response:'', sourceUrl:'', consentConfirmed:false }
};

function slugify(value) {
  return value.normalize('NFC').toLowerCase().trim().replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .slice(0,140).replace(/^-+|-+$/g, '');
}

function postUrl(post) {
  return '/blog/' + encodeURIComponent(post.slug) + '?lang=' + (post.language === 'ge' ? 'ka' : post.language);
}

export default function ContentManager({ active, kind, canPublish, request, upload }) {
  const { language } = useLanguage();
  const isPost = kind === 'post';
  const [items, setItems] = useState(null);
  const [draft, setDraft] = useState(null);
  const [manualSlug, setManualSlug] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [preview, setPreview] = useState(false);
  const [reload, setReload] = useState(0);
  const alert = useRef(null);
  const editing = !!draft;

  useEffect(() => {
    if (!editing) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editing]);

  useEffect(() => {
    if (!active || editing) return;
    let current = true;
    request('/content/manage?kind=' + kind)
      .then(data => { if (current) setItems(data.items); })
      .catch(err => { if (current) setError(err.message); });
    return () => { current = false; };
  }, [kind, request, reload, active, editing]);

  useEffect(() => { if (error) alert.current?.focus(); }, [error]);

  function edit(item) {
    setNotice('');
    setError('');
    setPreview(false);
    setManualSlug(Boolean(item));
    const status = !canPublish && item?.status === 'published' ? 'draft' : item?.status || 'draft';
    setDraft({ ...blank[kind], kind, language, ...item, status });
  }

  function change(field, value) {
    setDraft(current => ({ ...current, [field]:value,
      ...(field === 'title' && !manualSlug ? { slug:slugify(value) } : {}) }));
  }

  function field(name) {
    return { value:draft[name], onChange:event => change(name, event.target.value) };
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(Object.keys(blank[kind]).map(key => [key, draft[key]]));
    if (isPost) {
      values.slug = slugify(draft.slug || draft.title);
      if (!values.slug) return setError('Enter a URL slug containing letters or numbers.');
      values.coverImage = values.coverImage.trim();
    }
    setBusy('Saving…');
    setError('');
    try {
      const { item } = await request('/content/manage' + (draft._id ? '/' + draft._id : ''), {
        method: draft._id ? 'PUT' : 'POST',
        body: { ...values, kind, language:draft.language, status:draft.status }
      });
      setItems(previous => [item, ...previous.filter(row => row._id !== item._id)]);
      setDraft(null);
      setQuery('');
      setFilter('');
      setNotice(item.status === 'published' ? 'Published successfully.' : item.status === 'hidden' ? 'Saved and hidden from the website.' : 'Draft saved. Only staff can see it.');
    } catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }

  async function uploadCover(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setBusy('Uploading…');
    setError('');
    try { change('coverImage', await upload(file)); }
    catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }

  const results = (items || []).filter(item => (!filter || item.status === filter) &&
    [item.title,item.displayName,item.slug,item.location].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const errorBox = error && <div ref={alert} tabIndex="-1" role="alert" className="error-banner">{error}</div>;

  if (!active) return null;
  return <section className="content-manager">
    <div className="content-manager-heading">
      <div>
        <h2>{draft ? (draft._id ? 'Edit ' : 'New ') + kind : isPost ? 'Posts' : 'Reviews'}</h2>
        <p className="muted">{isPost ? 'Write in English or Georgian. Only published posts appear on the blog.' : 'Publication requires customer consent and a source link.'}</p>
      </div>
      {!draft && <button disabled={!items} onClick={() => edit(null)}>Add {kind}</button>}
    </div>
    {!draft ? <>
      {errorBox}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {!items ? error ? <button onClick={() => { setError(''); setReload(reload+1); }}>Retry</button> : <p role="status">Loading…</p> : <>
        <div className="admin-search">
          <input type="search" aria-label={'Search ' + kind + 's'} placeholder={isPost ? 'Search by title or URL' : 'Search by name or location'} value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="hidden">Hidden</option>
          </select>
        </div>
        {!results.length && <div className="content-empty">{items.length ? 'No results. Adjust your search or status filter.' : 'No ' + kind + 's yet.'}</div>}
        {results.map(item => <article className="content-admin-card" key={item._id}>
          {isPost && item.coverImage && <img src={item.coverImage} alt="" loading="lazy" />}
          <div><span className={'badge ' + (item.status === 'published' ? 'badge-confirmed' : 'badge-pending')}>{item.status}</span>
            <h3>{isPost ? item.title : item.displayName}</h3>
            <p className="muted">{item.language === 'ar' ? 'العربية' : item.language === 'ge' ? 'ქართული' : 'English'} · {isPost ? '/blog/' + item.slug : item.rating + '/5'} · {new Date(item.updatedAt).toLocaleDateString()}</p>
          </div>
          {isPost && item.status === 'published' && <a href={postUrl(item)} target="_blank" rel="noreferrer">View post</a>}
          <button onClick={() => edit(item)}>Edit</button>
        </article>)}
      </>}
    </> : <form className="tour-editor content-editor" onSubmit={save}>
      <fieldset className="content-fields wide" disabled={!!busy}>
        <label>Language<select {...field('language')}><option value="en">English</option><option value="ge">Georgian</option><option value="ar">Arabic</option></select></label>
        <label>Publication status<select {...field('status')}>
          <option value="draft">Draft</option><option value="published" disabled={!canPublish}>Published</option><option value="hidden">Hidden</option>
        </select></label>
        {!canPublish && <p className="wide muted">An administrator must approve publication. Editing a published item returns it to draft.</p>}
        {isPost ? <>
          <label className="wide">Title<input autoFocus required maxLength={160} {...field('title')} /></label>
          <label className="wide">URL slug<input value={draft.slug} maxLength={140} placeholder="Generated from the title" onChange={e => { setManualSlug(!!e.target.value); change('slug',e.target.value); }} /></label>
          <label className="wide">Excerpt<textarea rows="2" maxLength={500} {...field('excerpt')} /></label>
          <label className="wide">Post body<textarea required rows="9" maxLength={20000} {...field('body')} /></label>
          <label>Cover image URL<input type="url" placeholder="https://" {...field('coverImage')} /></label>
          <label>Upload cover (up to 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadCover} /></label>
          <label className="wide">Image alt text<input maxLength={200} {...field('imageAlt')} /></label>
          <details className="wide seo-settings"><summary>Search engine settings</summary>
            <label>SEO title<input maxLength={70} {...field('seoTitle')} /></label>
            <label>SEO description<textarea maxLength={180} {...field('seoDescription')} /></label>
          </details>
          {preview && <article className="post-preview wide" lang={draft.language === 'ge' ? 'ka' : draft.language}>
            {draft.coverImage && /^(https?:)\/\//i.test(draft.coverImage) && <img src={draft.coverImage} alt={draft.imageAlt} />}
            <h3>{draft.title}</h3><p>{draft.excerpt}</p><p>{draft.body}</p>
          </article>}
        </> : <>
          <label>Display name<input required maxLength={100} {...field('displayName')} /></label>
          <label>Location (optional)<input maxLength={100} {...field('location')} /></label>
          <Rating required value={draft.rating} onChange={value => change('rating',value)} />
          <label>Source URL (HTTPS)<input type="url" pattern="https://.+" required={draft.status === 'published'} {...field('sourceUrl')} /></label>
          <label className="wide">Review text<textarea required rows="5" maxLength={20000} {...field('body')} /></label>
          <label className="wide">Business response (optional)<textarea rows="2" maxLength={2000} {...field('response')} /></label>
          <label className="checkbox-label wide"><input type="checkbox" required={draft.status === 'published'} checked={draft.consentConfirmed} onChange={e => change('consentConfirmed',e.target.checked)} /> Customer approved publication</label>
        </>}
      </fieldset>
      <div className="wide content-save">{errorBox}
        <div className="editor-actions">
          <button type="submit" disabled={!!busy}>{busy || 'Save ' + kind}</button>
          {isPost && <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Close preview' : 'Preview'}</button>}
          <button type="button" disabled={!!busy} onClick={() => { setDraft(null); setError(''); }}>Cancel</button>
        </div>
      </div>
    </form>}
  </section>;
}
