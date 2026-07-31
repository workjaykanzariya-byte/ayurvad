import React, { useEffect, useState } from 'react';
import { Award, Calendar, Clock, CheckCircle2, ShieldAlert } from 'lucide-react';
import api from '../services/api';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Consultation booking state
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMsg, setBookingMsg] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/doctors');
        if (res.data.success) {
          setDoctors(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching doctors panel:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingMsg(null);

    const payload = {
      doctorId: selectedDoctor.id,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      date,
      timeSlot,
      notes
    };

    try {
      const res = await api.post('/consultations', payload);
      if (res.data.success) {
        setBookingMsg({ success: true, text: 'Appointment scheduled successfully! Check email/SMS for meeting credentials.' });
        // Reset form details
        setDate('');
        setTimeSlot('');
        setName('');
        setEmail('');
        setPhone('');
        setNotes('');
        setTimeout(() => setSelectedDoctor(null), 3000);
      }
    } catch (err) {
      console.error(err);
      setBookingMsg({ success: false, text: err.response?.data?.message || 'Consultation slot booking failed.' });
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-left">
      
      {/* Banner */}
      <div className="border-b border-border pb-6 mb-10">
        <span className="text-accent text-xs font-bold uppercase tracking-wider">Expert Physicians Panel</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-primary mt-1">Book Video Consultations</h1>
        <p className="text-sm text-text-muted mt-1.5 leading-relaxed max-w-2xl">
          Connect virtually with certified BAMS/MD Ayurvedic practitioners. Get individualized diagnostics of Prakriti (constitutions), lifestyle regulations, and herbal prescription sheets.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="shimmer h-96 rounded-xl border border-border"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {doctors.map(doc => {
            const languages = JSON.parse(doc.languages);
            const specs = JSON.parse(doc.specializations);

            return (
              <div key={doc.id} className="border border-border bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 border-b border-border pb-4 mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300"
                      alt={doc.name}
                      className="w-16 h-16 rounded-full object-cover border border-border bg-bg"
                    />
                    <div>
                      <h3 className="font-serif font-bold text-lg text-text-primary leading-tight">{doc.name}</h3>
                      <p className="text-xs text-accent font-semibold mt-1">{doc.degrees}</p>
                      <p className="text-[10px] text-text-muted mt-0.5">{doc.yearsOfExperience} Years Exp</p>
                    </div>
                  </div>

                  <p className="text-xs text-text-muted leading-relaxed mb-4">{doc.bio}</p>

                  <div className="flex flex-col gap-2 border-t border-border pt-4">
                    <div className="text-xs">
                      <span className="font-bold text-text-primary block mb-1">Expertise Specialization:</span>
                      <div className="flex flex-wrap gap-1">
                        {specs.map((s, idx) => (
                          <span key={idx} className="bg-primary-light text-primary text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">{s}</span>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs mt-2">
                      <span className="font-bold text-text-primary block">Languages spoken:</span>
                      <span className="text-text-muted">{languages.join(', ')}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => { setSelectedDoctor(doc); setBookingMsg(null); }}
                  className="w-full bg-primary text-white py-2.5 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow mt-6 flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-4 h-4" /> Book Appointment
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Appointment Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border w-full max-w-lg rounded-2xl p-6 shadow-2xl relative text-left">
            <h3 className="font-serif font-bold text-xl text-primary border-b border-border pb-3 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" /> Book Consultation with {selectedDoctor.name}
            </h3>

            <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Appointment Date</label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Select Time Slot</label>
                <select
                  required
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary bg-white"
                >
                  <option value="">Choose time...</option>
                  <option value="10:00">10:00 AM (Morning)</option>
                  <option value="11:30">11:30 AM (Morning)</option>
                  <option value="15:00">03:00 PM (Afternoon)</option>
                  <option value="16:30">04:30 PM (Evening)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="rahul@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Mobile Phone (WhatsApp Notifications)</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Symptom notes (Optional)</label>
                <textarea
                  placeholder="Describe your general stress levels, digestive fatigue, or allergy symptoms here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-border rounded p-3 text-xs outline-none focus:border-primary resize-none h-20"
                />
              </div>

              {bookingMsg && (
                <div className={`sm:col-span-2 text-xs font-semibold p-3 rounded border flex items-center gap-1.5 ${bookingMsg.success ? 'bg-success/5 border-success/20 text-success' : 'bg-error/5 border-error/20 text-error'}`}>
                  {bookingMsg.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <ShieldAlert className="w-4 h-4 shrink-0" />}
                  <span>{bookingMsg.text}</span>
                </div>
              )}

              <div className="sm:col-span-2 border-t border-border pt-4 mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="border border-border text-text-muted py-2 px-6 rounded-full text-xs font-bold hover:bg-bg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="bg-primary text-white py-2.5 px-8 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow"
                >
                  {bookingLoading ? 'Reserving slot...' : 'Confirm Appointment'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
