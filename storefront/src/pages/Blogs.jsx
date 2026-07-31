import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Calendar, Clock, ChevronRight, Share2, Sparkles, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function Blogs() {
  const { slug } = useParams();
  const [blogs, setBlogs] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [loading, setLoading] = useState(true);

  // Load all blogs if listing, or specific blog if slug exists
  useEffect(() => {
    const loadBlogs = async () => {
      setLoading(true);
      try {
        if (slug) {
          const res = await api.get(`/blogs/${slug}`);
          if (res.data.success) {
            setSelectedBlog(res.data.data.blog);
            setRelatedProducts(res.data.data.relatedProducts || []);
          }
        } else {
          // List view
          const params = activeCategory ? `?category=${activeCategory}` : '';
          const res = await api.get(`/blogs${params}`);
          if (res.data.success) {
            setBlogs(res.data.data);
          }
        }
      } catch (err) {
        console.error('Error fetching blog data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadBlogs();
  }, [slug, activeCategory]);

  if (loading) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="shimmer h-96 rounded-2xl border border-border"></div>
      </div>
    );
  }

  // 1. DETAIL VIEW MODE
  if (slug && selectedBlog) {
    return (
      <div className="pt-24 max-w-4xl mx-auto px-4 sm:px-6 pb-20 text-left">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 text-xs text-text-muted mb-6">
          <Link to="/" className="hover:text-primary transition">Home</Link> <ChevronRight className="w-3 h-3" />
          <Link to="/blog" className="hover:text-primary transition">Wellness Articles</Link> <ChevronRight className="w-3 h-3" />
          <span className="text-text-primary font-bold line-clamp-1">{selectedBlog.title}</span>
        </div>

        {/* Article Header */}
        <article className="flex flex-col gap-6">
          <div>
            <span className="text-accent text-xs font-bold uppercase tracking-widest bg-accent-light px-3 py-1 rounded-full w-fit">
              {selectedBlog.category}
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-black text-text-primary mt-3 leading-tight">
              {selectedBlog.title}
            </h1>
            
            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted mt-4 border-y border-border py-3">
              {selectedBlog.authorDoctor && (
                <div className="flex items-center gap-2">
                  <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"
                    alt={selectedBlog.authorDoctor.name}
                    className="w-8 h-8 rounded-full object-cover border border-border bg-bg"
                  />
                  <span className="font-bold text-text-primary">Authored by: {selectedBlog.authorDoctor.name}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-accent" /> <span>{new Date(selectedBlog.createdAt).toLocaleDateString()}</span></div>
              <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-accent" /> <span>6 min read</span></div>
            </div>
          </div>

          {/* Banner cover */}
          <div className="rounded-2xl overflow-hidden aspect-[16/9] border border-border bg-bg relative">
            <img src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=1000" alt={selectedBlog.title} className="w-full h-full object-cover" />
          </div>

          {/* Rich Content body */}
          <div
            className="prose prose-sm sm:prose max-w-none text-text-primary leading-relaxed flex flex-col gap-4 mt-2"
            dangerouslySetInnerHTML={{ __html: selectedBlog.richContent }}
          />

          {/* Contextual Products Embedded Box */}
          {relatedProducts.length > 0 && (
            <div className="border border-primary/20 bg-primary-light/10 p-5 rounded-2xl mt-10">
              <h3 className="font-serif font-bold text-lg text-primary flex items-center gap-1.5 mb-4">
                <Sparkles className="w-5 h-5 text-accent" /> Physician Recommended Remedies
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProducts.map(p => (
                  <div key={p.id} className="bg-white border border-border p-4 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🌿</span>
                      <div className="text-left">
                        <Link to={`/product/${p.slug}`} className="font-serif font-bold text-sm text-text-primary hover:text-primary transition line-clamp-1">{p.name}</Link>
                        <span className="text-xs font-bold">₹{p.salePrice}</span>
                      </div>
                    </div>
                    <Link to={`/product/${p.slug}`} className="bg-primary text-white font-bold text-[10px] px-3.5 py-1.5 rounded-full hover:bg-primary-dark transition">Shop</Link>
                  </div>
                ))}
              </div>
            </div>
          )}

        </article>
      </div>
    );
  }

  // 2. LIST VIEW MODE
  const categories = ['Ayurvade Core', 'Liver Health', 'Stress & Mental Wellness', 'Joint Care', 'Digestive Health', 'Skin & Beauty', 'Superfoods', 'Metabolic Wellness'];

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-left">
      
      {/* Banner Title */}
      <div className="border-b border-border pb-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <span className="text-accent text-xs font-bold uppercase tracking-wider">Ayurvedic Literature</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-primary mt-1">Wellness Journals & Articles</h1>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveCategory('')}
            className={`text-xs py-1.5 px-3 rounded-full font-semibold border transition ${!activeCategory ? 'bg-primary border-primary text-white' : 'border-border bg-white hover:bg-bg'}`}
          >
            All Categories
          </button>
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs py-1.5 px-3 rounded-full font-semibold border transition ${activeCategory === cat ? 'bg-primary border-primary text-white' : 'border-border bg-white hover:bg-bg'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {blogs.length === 0 ? (
        <div className="bg-white border border-border p-12 text-center rounded-xl text-text-muted font-medium">No articles published in this category. Check back later!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map(blog => (
            <Link to={`/blog/${blog.slug}`} key={blog.id} className="group bg-white border border-border rounded-2xl overflow-hidden hover:shadow-xl transition flex flex-col justify-between h-96">
              <div>
                <div className="aspect-[16/10] bg-bg overflow-hidden relative">
                  <img src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600" alt="" className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute bottom-3 left-3 bg-white text-primary text-[9px] font-bold py-1 px-2.5 rounded shadow uppercase">
                    {blog.category}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-2">
                  <span className="text-[9px] text-accent uppercase font-bold tracking-wider">{blog.authorDoctor?.name || 'Ayurvade Experts'}</span>
                  <h3 className="font-serif font-bold text-base text-text-primary group-hover:text-primary transition leading-snug line-clamp-2">{blog.title}</h3>
                  <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">Expand your scientific understanding of traditional medicine systems.</p>
                </div>
              </div>

              <div className="p-4 border-t border-border flex items-center justify-between text-[10px] text-text-muted font-semibold bg-bg">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 6 min read .</span>
              </div>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}
