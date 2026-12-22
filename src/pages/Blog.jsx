import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/seo/Seo';
import Footer from '../components/layout/Footer';
import { useLanguage } from '../context/LanguageContext';
import '../styles/blog.css';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

export default function Blog() {
  const { slug } = useParams();
  const { language } = useLanguage();
  return <BlogContent key={JSON.stringify([slug, language])} />;
}

function BlogContent() {
  const { slug } = useParams();
  const { language } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = slug ? `/content/posts/${encodeURIComponent(slug)}?language=${language}` : '/content/posts';
    fetch(`${API_BASE}${endpoint}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Post could not be loaded');
        return data;
      })
      .then((data) => { if (slug) setPost(data.post); else setPosts(data.posts || []); })
      .catch((err) => { if (err.name !== 'AbortError') setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, language]);

  const visiblePosts = posts.filter((item) => item.language === language);
  if (slug) return <><main className="blog-page">
    {error && <Seo title={language === 'ar' ? 'المقال غير موجود' : language === "ge" ? "პოსტი ვერ მოიძებნა" : "Post not found"} description="404" path={window.location.pathname} noindex />}
    {post && <Seo title={`${post.seoTitle || post.title} | VanTravelGeorgia`} description={post.seoDescription || post.excerpt} path={`/blog/${post.slug}`} image={post.coverImage || '/images/logo.png'} jsonLd={{ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.seoDescription || post.excerpt, datePublished: post.publishedAt, dateModified: post.updatedAt, image: post.coverImage || `${import.meta.env.VITE_SITE_URL || window.location.origin}/images/logo.png`, mainEntityOfPage: `${import.meta.env.VITE_SITE_URL || window.location.origin}/blog/${encodeURIComponent(post.slug)}${language === 'ar' ? '?lang=ar' : language === "ge" ? "?lang=ka" : ""}`, publisher: { '@type': 'Organization', name: 'VanTravelGeorgia' } }} />}
    {loading ? <p role="status">{language === 'ar' ? 'جارٍ التحميل…' : language === "ge" ? "იტვირთება…" : "Loading…"}</p> : error || !post ? <><h1>{language === 'ar' ? 'المقال غير موجود' : language === 'ge' ? 'პოსტი ვერ მოიძებნა' : 'Post not found'}</h1><Link to="/blog">{language === 'ar' ? 'العودة إلى المدونة' : language === 'ge' ? 'ბლოგზე დაბრუნება' : 'Back to the blog'}</Link></> : <article className="blog-article">
      <Link to="/blog" className="blog-back">← {language === 'ar' ? 'جميع المقالات' : language === 'ge' ? 'ყველა პოსტი' : 'All posts'}</Link>
      {post.coverImage && <img src={post.coverImage} alt={post.imageAlt || ''} />}
      <p className="blog-date">{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : language === 'ge' ? 'ka-GE' : 'en-US') : ''}</p>
      <h1>{post.title}</h1><p className="blog-excerpt">{post.excerpt}</p>
      <div className="blog-body">{post.body}</div>
    </article>}
  </main><Footer />
  </>;

  return <><main className="blog-page">
    <Seo title={language === 'ar' ? 'مدونة السفر | VanTravelGeorgia' : language === 'ge' ? 'ბლოგი | VanTravelGeorgia' : 'Travel blog | VanTravelGeorgia'} description={language === 'ar' ? 'قصص ونصائح للسفر في جورجيا.' : language === 'ge' ? 'მოგზაურობის ამბები და რჩევები საქართველოს შესახებ.' : 'Stories and practical travel notes about Georgia.'} path="/blog" image="/images/logo.png" />
    <header className="blog-heading"><h1>{language === 'ar' ? 'مدونة السفر' : language === 'ge' ? 'მოგზაურობის ბლოგი' : 'Travel blog'}</h1><p>{language === 'ar' ? 'قصص ونصائح من جورجيا.' : language === 'ge' ? 'ამბები და რჩევები საქართველოს შესახებ.' : 'Stories and practical notes from Georgia.'}</p></header>
    {loading ? <p role="status">{language === 'ar' ? 'جارٍ التحميل…' : language === "ge" ? "იტვირთება…" : "Loading…"}</p> : error ? <p role="alert">{language === 'ar' ? 'تعذر تحميل المقالات.' : language === 'ge' ? 'პოსტების ჩატვირთვა ვერ მოხერხდა.' : 'Could not load posts.'}</p> : visiblePosts.length === 0 ? <p className="blog-empty">{language === 'ar' ? 'لا توجد مقالات منشورة بعد.' : language === 'ge' ? 'პოსტები ჯერ გამოქვეყნებული არ არის.' : 'There are no published posts yet.'}</p> : <div className="blog-grid">{visiblePosts.map((item) => <article className="blog-card" key={item._id}>{item.coverImage && <img src={item.coverImage} alt={item.imageAlt || ''} loading="lazy" />}
      <div><p className="blog-date">{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : language === 'ge' ? 'ka-GE' : 'en-US') : ''}</p><h2><Link to={`/blog/${item.slug}`}>{item.title}</Link></h2><p>{item.excerpt}</p><Link to={`/blog/${item.slug}`}>{language === 'ar' ? 'اقرأ المزيد' : language === 'ge' ? 'სრულად ნახვა' : 'Read more'} →</Link></div></article>)}</div>}
  </main><Footer />
  </>;
}
