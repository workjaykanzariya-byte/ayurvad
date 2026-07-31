import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, HeartPulse, Award, Users, Star, MessageSquare } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [bestSellers, setBestSellers] = useState([]);
  const [combos, setCombos] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, cRes, dRes, tRes, bRes] = await Promise.all([
          api.get('/products?isBestSeller=true&limit=4'),
          api.get('/combos'),
          api.get('/doctors'),
          api.get('/testimonials'),
          api.get('/blogs?limit=3')
        ]);
        
        if (pRes.data.success) setBestSellers(pRes.data.data);
        if (cRes.data.success) setCombos(cRes.data.data);
        if (dRes.data.success) setDoctors(dRes.data.data);
        if (tRes.data.success) setTestimonials(tRes.data.data);
        if (bRes.data.success) setBlogs(bRes.data.data);
      } catch (err) {
        console.error('Error fetching home dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="pt-20">
      
      {/* 1. Hero Section */}
      <section className="relative bg-[#E4F2EC] overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-accent blur-3xl animate-spin-slow"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-primary blur-3xl animate-spin-slow"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6 text-left">
            <span className="text-accent text-xs font-bold uppercase tracking-widest bg-accent-light px-3 py-1 rounded-full w-fit">Authentic Kerala Apothecary</span>
            <h1 className="text-4xl sm:text-6xl font-serif font-black tracking-tight text-primary leading-[1.1]">
              Natural Healing, <br /><span className="text-accent font-serif italic">Scientifically Verified.</span>
            </h1>
            <p className="text-text-muted text-base sm:text-lg max-w-lg leading-relaxed">
              Experience therapeutic remedies crafted from ancient shastra texts. Over 150 years of family formulation heritage, GMP certified and validated by modern medical experts.
            </p>
            <div className="flex flex-wrap gap-4 mt-2">
              <Link to="/shop" className="bg-primary text-white font-bold text-sm px-8 py-3.5 rounded-full hover:bg-primary-dark shadow-md flex items-center gap-2 transition">
                Shop Apothecary <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/doctors" className="border border-primary text-primary font-bold text-sm px-8 py-3.5 rounded-full hover:bg-primary-light transition">
                Book Consultation
              </Link>
            </div>
          </div>
          
          <div className="relative flex justify-center">
            {/* Hero Image / Design */}
            <div className="w-80 h-80 sm:w-96 sm:h-96 rounded-3xl bg-primary border-4 border-white shadow-2xl overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/40 to-transparent"></div>
              <img src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1000" alt="Herbs and oil" className="w-full h-full object-cover transition duration-700 group-hover:scale-105" />
            </div>
            {/* Float badge */}
            <div className="absolute -bottom-6 -left-6 bg-white border border-border p-4 rounded-xl shadow-lg flex items-center gap-3">
              <Award className="w-10 h-10 text-accent" />
              <div>
                <p className="font-bold text-sm text-primary">150+ Years</p>
                <p className="text-[10px] text-text-muted">Apothecary Legacy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Badges Strip */}
      <section className="bg-white border-y border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary">100% GMP Certified</h4>
            <p className="text-[10px] text-text-muted">Govt Registered Labs</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <HeartPulse className="w-8 h-8 text-primary" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary">Benefit First formulas</h4>
            <p className="text-[10px] text-text-muted">Targeted bodily remedies</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Users className="w-8 h-8 text-primary" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary">Doctor Endorsed</h4>
            <p className="text-[10px] text-text-muted">Clinical case clearances</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Star className="w-8 h-8 text-primary" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary">98% Happy Customers</h4>
            <p className="text-[10px] text-text-muted">4.8+ Google rating stars</p>
          </div>
        </div>
      </section>

      {/* 3. Best Sellers Catalog */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div className="text-left">
            <span className="text-accent text-xs font-bold uppercase tracking-wider">Top Rated Remedies</span>
            <h2 className="text-3xl font-serif font-bold text-primary mt-1">Best Selling Formulations</h2>
          </div>
          <Link to="/shop" className="text-primary hover:text-accent font-bold text-sm flex items-center gap-1 group transition">
            View All Catalog <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="shimmer h-96 rounded-xl border border-border"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Brand Legacy Story Block */}
      <section className="bg-[#f5f1e6] border-y border-border py-20 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center flex flex-col items-center gap-6 relative z-10">
          <Award className="w-12 h-12 text-accent" />
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-primary">Preserving the Shastra Integrity</h2>
          <div className="w-20 h-0.5 bg-accent"></div>
          <p className="text-text-muted text-base leading-relaxed max-w-2xl font-serif italic">
            "Unlike mass-produced modern alternatives, our oils and lehyams are prepared following the slow, traditional decoction methods in brass vessels (Urulis). We cook medicated roots in organic oils for hours until active alkaloids bind completely, ensuring authentic shastra potency in every bottle."
          </p>
          <p className="font-bold text-xs uppercase tracking-widest text-primary mt-2">
            — Ashtavaidyan Kerala Traditions
          </p>
          <Link to="/about" className="text-primary font-bold text-sm underline hover:text-accent transition mt-4">Read Our Timeline Heritage</Link>
        </div>
      </section>

      {/* 5. Health Combo Bundles */}
      <section className="py-16 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-accent text-xs font-bold uppercase tracking-wider">Synergetic Wellness</span>
            <h2 className="text-3xl font-serif font-bold text-primary mt-1">Ayurvedic Curated Combos</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {combos.map(combo => {
              const savings = Math.round(((combo.comboMrp - combo.comboSalePrice) / combo.comboMrp) * 100);
              return (
                <div key={combo.id} className="border border-border rounded-2xl p-5 bg-bg flex flex-col justify-between hover:shadow-lg transition">
                  <div>
                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-4">
                      <span className="absolute top-2 left-2 z-10 bg-success text-white text-[10px] font-bold py-0.5 px-2 rounded-full uppercase">
                        Save {savings}%
                      </span>
                      <img src={`http://localhost:5000${JSON.parse(combo.images || '[]')[0]}`} alt={combo.name} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=600" }} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="font-serif font-bold text-lg text-text-primary line-clamp-1">{combo.name}</h3>
                    <p className="text-xs text-text-muted mt-2 line-clamp-2 leading-relaxed">{combo.description}</p>
                  </div>

                  <div className="border-t border-border mt-5 pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-text-muted line-through mr-1">MRP ₹{combo.comboMrp}</span>
                      <span className="text-lg font-bold text-text-primary">₹{combo.comboSalePrice}</span>
                    </div>
                    <Link to={`/combo/${combo.slug}`} className="bg-primary text-white font-bold text-xs px-4 py-2 rounded-full hover:bg-primary-dark transition flex items-center gap-1">
                      Configure Combo
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Medical Panel Spotlights */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-accent text-xs font-bold uppercase tracking-wider">Expert Guidance</span>
          <h2 className="text-3xl font-serif font-bold text-primary mt-1">Our Registered Physicians</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {doctors.map(doc => (
            <div key={doc.id} className="border border-border rounded-xl p-5 bg-white text-center hover:shadow-lg transition">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-bg mx-auto mb-4 border border-border">
                {/* Fallback image */}
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300" alt={doc.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="font-serif font-bold text-lg text-text-primary">{doc.name}</h3>
              <p className="text-xs text-accent font-semibold mt-1">{doc.degrees}</p>
              <p className="text-[10px] text-text-muted mt-0.5">{doc.yearsOfExperience} Years Clinical Experience</p>
              <p className="text-xs text-text-muted mt-3 line-clamp-3 px-2 leading-relaxed">{doc.bio}</p>
              <Link to="/doctors" className="bg-primary-light text-primary font-bold text-xs px-6 py-2 rounded-full mt-5 inline-block hover:bg-primary hover:text-white transition">
                Book Video Appointment
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Customer Testimonials */}
      <section className="bg-bg border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-accent text-xs font-bold uppercase tracking-wider">Verified Reviews</span>
            <h2 className="text-3xl font-serif font-bold text-primary mt-1">What Our Patients Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map(test => (
              <div key={test.id} className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex text-yellow-500 mb-3">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-text-primary font-serif italic leading-relaxed mb-4">"{test.quote}"</p>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-text-muted font-medium">
                  <span className="font-bold text-text-primary">{test.customerName}</span>
                  <span>{test.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Recent Blogs Feed */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div className="text-left">
            <span className="text-accent text-xs font-bold uppercase tracking-wider">Academic Journals</span>
            <h2 className="text-3xl font-serif font-bold text-primary mt-1">Read Ayurvedic Health Articles</h2>
          </div>
          <Link to="/blog" className="text-primary hover:text-accent font-bold text-sm flex items-center gap-1 group transition">
            Browse All Articles <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map(blog => (
            <Link to={`/blog/${blog.slug}`} key={blog.id} className="group flex flex-col gap-3">
              <div className="rounded-xl overflow-hidden aspect-[16/10] bg-bg relative">
                <img src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800" alt={blog.title} className="w-full h-full object-cover transition group-hover:scale-105" />
                <span className="absolute bottom-3 left-3 bg-white text-primary text-[10px] font-bold py-1 px-2.5 rounded shadow">
                  {blog.category}
                </span>
              </div>
              <span className="text-[10px] text-accent uppercase font-bold tracking-wider">{blog.authorDoctor?.name || 'Ayurvade Experts'}</span>
              <h3 className="font-serif font-bold text-lg text-text-primary group-hover:text-primary transition leading-snug">{blog.title}</h3>
              <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">Expand your understanding on ancient shastras and biochemical herbal effects in modern daily lifestyle.</p>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
