import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldAlert, Award } from 'lucide-react';
import api from '../services/api';

export default function Footer() {
  const handleSubscribe = async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const email = data.get('newsletterEmail').toString();
    if (email) {
      try {
        await api.post('/newsletter', { email });
        alert('Thank you for subscribing to Ayurvade newsletters!');
        e.target.reset();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <footer className="bg-[#144B3D] text-[#cbdad2] border-t border-[#1e584a] pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Brand Block */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="text-3xl font-serif font-bold text-white tracking-tight">Ayurvade</Link>
          <p className="text-sm leading-relaxed text-[#a6bfb3]">
            Bridging 150+ years of classical Kerala Ayurvedic formulation shastras with the modern convenience of premium clinical organic supplements.
          </p>
          <div className="flex items-center gap-3 bg-[#1F6D5A] p-3 rounded-lg border border-[#2d7d6b] mt-2">
            <Award className="w-6 h-6 text-accent shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-white uppercase tracking-wider">GMP Certified Pharmacy</p>
              <p className="text-[#a6bfb3]">Govt Mfg License: DL-232-AYUR</p>
            </div>
          </div>
        </div>

        {/* Sitemap Links */}
        <div>
          <h3 className="font-serif text-lg font-bold text-white mb-6">Our Catalog</h3>
          <ul className="flex flex-col gap-3 text-sm">
            <li><Link to="/shop?condition=immunity" className="hover:text-accent transition">Immunity & Defence</Link></li>
            <li><Link to="/shop?condition=liver-care" className="hover:text-accent transition">Liver Detox & Care</Link></li>
            <li><Link to="/shop?condition=joint-care" className="hover:text-accent transition">Bone & Joint Lubrication</Link></li>
            <li><Link to="/shop?condition=hair-skin" className="hover:text-accent transition">Kesar Hair & Skin Oils</Link></li>
            <li><Link to="/shop?formulation=tablet" className="hover:text-accent transition">Classical Tablets</Link></li>
            <li><Link to="/shop?formulation=juice" className="hover:text-accent transition">Raw Herbal Juices</Link></li>
          </ul>
        </div>

        {/* Resources Sitemap */}
        <div>
          <h3 className="font-serif text-lg font-bold text-white mb-6">Quick Links</h3>
          <ul className="flex flex-col gap-3 text-sm">
            <li><Link to="/doctors" className="hover:text-accent transition">Expert Panel Consultation</Link></li>
            <li><Link to="/blog" className="hover:text-accent transition">Research Journals & Blogs</Link></li>
            <li><Link to="/account" className="hover:text-accent transition">My Customer Dashboard</Link></li>
            <li><Link to="/branch" className="hover:text-accent transition">Physical Branch Clinics</Link></li>
            <li><Link to="/disclaimer" className="hover:text-accent transition">Medical Disclaimer</Link></li>
            <li><Link to="/terms" className="hover:text-accent transition">Privacy & Shipping Terms</Link></li>
          </ul>
        </div>

        {/* Contact & Newsletter */}
        <div className="flex flex-col gap-4">
          <h3 className="font-serif text-lg font-bold text-white mb-2">Connect With Us</h3>
          <form onSubmit={handleSubscribe} className="flex gap-2 w-full">
            <input
              name="newsletterEmail"
              type="email"
              required
              placeholder="Your email address"
              className="bg-[#1a5547] border border-[#2d7d6b] text-white text-xs rounded-full py-2.5 px-4 outline-none focus:border-accent flex-1 placeholder:text-[#a6bfb3]"
            />
            <button type="submit" className="bg-accent text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-opacity-95 transition">Join</button>
          </form>
          <div className="flex flex-col gap-2.5 text-xs text-[#a6bfb3] mt-2">
            <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent" /> <span>+91 80 2244 5566</span></div>
            <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent" /> <span>care@ayurvade.com</span></div>
            <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-accent" /> <span>Kottakkal, Malappuram, Kerala - 676503</span></div>
          </div>
        </div>

      </div>

      {/* Regulatory Disclaimer Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-[#1e584a] text-center text-[10px] leading-relaxed text-[#94b1a4] flex flex-col items-center gap-3">
        <div className="flex items-center gap-1.5 text-accent font-bold uppercase tracking-wider">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Regulatory Medical Disclaimer</span>
        </div>
        <p className="max-w-4xl">
          The formulations, products, and medical literature available on this website represent classical and proprietary Ayurvedic formulations. Content descriptions are benefit-oriented guidelines and are not intended to replace professional medical checkups or diagnose, treat, or cure any chronic disease. Always consult with a registered Ayurvedic physician before beginning any medication. Individual results may vary.
        </p>
        <p className="mt-2 text-[#cbdad2]">
          © {new Date().getFullYear()} Ayurvade Healthcare Systems Pvt Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
