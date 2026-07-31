import React, { useEffect, useState } from 'react';
import { Stethoscope, Plus, Trash2, Calendar, User, Clock, CheckCircle, XCircle, Search, Upload, Download, Trash } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function DoctorsManager() {
  const [activeTab, setActiveTab] = useState('doctors'); // 'doctors' | 'bookings'
  const [doctors, setDoctors] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  // Doctor Form Modal State
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    qualifications: '',
    experienceYears: 10,
    specializations: 'Panchakarma, Chronic Arthritis, Detoxification',
    photo: '',
    bio: '',
    languages: 'English, Hindi, Malayalam',
    fee: 499,
  });

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected doctor profiles?`)) return;
    try {
      const res = await api.post('/admin/doctors/bulk-delete', { ids: selectedIds });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        fetchData();
      }
    } catch (err) {
      alert('Failed bulk deletion.');
    }
  };

  const handleExportCSV = () => {
    if (activeTab === 'doctors') {
      const exportItems = selectedIds.length > 0
        ? doctors.filter(d => selectedIds.includes(d.id))
        : doctors;
      exportToCSV(exportItems.map(d => ({
        ID: d.id,
        Name: d.name,
        Qualifications: d.qualifications,
        Experience: `${d.experienceYears} Years`,
        Fee: d.fee,
        Specializations: d.specializations
      })), 'Doctors_Directory.csv');
    } else {
      const exportItems = selectedIds.length > 0
        ? consultations.filter(c => selectedIds.includes(c.id))
        : consultations;
      exportToCSV(exportItems.map(c => ({
        ID: c.id,
        Doctor: c.doctor?.name || 'N/A',
        PatientName: c.customerName,
        PatientEmail: c.customerEmail,
        PatientPhone: c.customerPhone,
        Date: c.date,
        TimeSlot: c.timeSlot,
        Status: c.status
      })), 'Patient_Consultation_Bookings.csv');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dRes, cRes] = await Promise.all([
        api.get('/admin/doctors'),
        api.get('/admin/consultations')
      ]);
      if (dRes.data.success) setDoctors(dRes.data.data);
      if (cRes.data.success) setConsultations(cRes.data.data);
    } catch (err) {
      console.error('Error loading doctor data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Image File Upload Handler
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingImage(true);
    try {
      const res = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setDoctorForm(prev => ({ ...prev, photo: res.data.data.url }));
      }
    } catch (err) {
      alert('Failed to upload image file.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/doctors', doctorForm);
      if (res.data.success) {
        alert('Doctor profile added successfully!');
        setShowAddDoctorModal(false);
        setDoctorForm({
          name: '',
          qualifications: '',
          experienceYears: 10,
          specializations: 'Panchakarma, Chronic Arthritis, Detoxification',
          photo: '',
          bio: '',
          languages: 'English, Hindi, Malayalam',
          fee: 499,
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create doctor profile.');
    }
  };

  const handleDeleteDoctor = async (id, name) => {
    if (!window.confirm(`Delete doctor profile for ${name}?`)) return;
    try {
      const res = await api.delete(`/admin/doctors/${id}`);
      if (res.data.success) {
        setDoctors(prev => prev.filter(d => d.id !== id));
      }
    } catch (err) {
      alert('Failed to delete doctor profile.');
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const res = await api.put(`/admin/consultations/${id}/status`, { status });
      if (res.data.success) {
        setConsultations(prev => prev.map(c => c.id === id ? { ...c, status } : c));
      }
    } catch (err) {
      alert('Failed to update consultation status.');
    }
  };

  const filteredBookings = consultations.filter(c =>
    c.customerName.toLowerCase().includes(search.toLowerCase()) ||
    c.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
    c.customerPhone.includes(search) ||
    c.doctor?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 text-left max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <Stethoscope className="w-7 h-7 text-accent" /> Doctors & Consultation Hub
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Manage Ayurvedic medical practitioners, set consultation fees, and monitor patient appointment bookings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="border border-border font-bold text-xs py-2 px-3 rounded-xl hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700 bg-white"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
          </button>
          <button
            onClick={() => { setActiveTab('doctors'); setSelectedIds([]); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'doctors' ? 'bg-accent text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:bg-bg'}`}
          >
            Doctors ({doctors.length})
          </button>
          <button
            onClick={() => { setActiveTab('bookings'); setSelectedIds([]); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'bookings' ? 'bg-accent text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:bg-bg'}`}
          >
            Patient Bookings ({consultations.length})
          </button>
        </div>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-accent/10 border border-accent/30 p-3.5 rounded-2xl flex justify-between items-center text-xs mb-6">
          <span className="font-bold text-accent">{selectedIds.length} items selected</span>
          <div className="flex gap-2">
            <button onClick={handleExportCSV} className="bg-white border border-border px-3 py-1.5 rounded-md font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export Selected
            </button>
            {activeTab === 'doctors' && (
              <button onClick={handleBulkDelete} className="bg-red-600 text-white px-3 py-1.5 rounded-md font-bold hover:bg-red-700 flex items-center gap-1">
                <Trash className="w-3.5 h-3.5" /> Bulk Delete
              </button>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="shimmer h-96 rounded-2xl border border-border"></div>
      ) : (
        <>
          {/* TAB 1: DOCTORS DIRECTORY */}
          {activeTab === 'doctors' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-base text-text-primary">Registered Medical Specialists</h3>
                <button
                  onClick={() => setShowAddDoctorModal(true)}
                  className="bg-accent text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-accent/90 transition shadow flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> + Add New Doctor
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map(doctor => {
                  let specs = [];
                  try { specs = JSON.parse(doctor.specializations); } catch (e) { specs = [doctor.specializations]; }

                  return (
                    <div key={doctor.id} className="bg-white border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                      <div>
                        <div className="flex items-center gap-4 mb-4">
                          <img
                            src={doctor.photo?.startsWith('http') ? doctor.photo : `http://localhost:5000${doctor.photo}`}
                            alt={doctor.name}
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200'; }}
                            className="w-16 h-16 rounded-full object-cover border-2 border-accent/20 shrink-0 bg-bg"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-text-primary">{doctor.name}</h4>
                            <p className="text-xs text-accent font-semibold">{doctor.qualifications}</p>
                            <p className="text-[11px] text-text-muted mt-0.5">{doctor.experienceYears} Years Clinical Exp.</p>
                          </div>
                        </div>

                        <p className="text-xs text-text-muted line-clamp-3 leading-relaxed mb-4">{doctor.bio}</p>

                        <div className="flex flex-wrap gap-1 mb-4">
                          {specs.map((spec, i) => (
                            <span key={i} className="bg-bg border border-border text-text-muted text-[10px] font-semibold px-2 py-0.5 rounded-full">
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[10px] text-text-muted uppercase font-bold block">Consultation Fee</span>
                          <span className="font-bold text-accent text-sm">₹{doctor.fee}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="bg-accent/10 text-accent font-bold px-2.5 py-1 rounded-full text-[10px]">
                            {doctor._count?.consultations || 0} Bookings
                          </span>
                          <button
                            onClick={() => handleDeleteDoctor(doctor.id, doctor.name)}
                            className="text-error p-1.5 rounded-lg hover:bg-error/10 transition"
                            title="Delete Doctor"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: CONSULTATION BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bg/40">
                <h3 className="font-bold text-base text-text-primary">Patient Appointment Log</h3>
                
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="Search by patient, phone, doctor..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-border rounded-xl text-xs outline-none focus:border-accent"
                  />
                  <Search className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="text-center py-16 text-xs text-text-muted">
                  No consultation appointment bookings found matching your search.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-border">
                    <thead className="bg-bg text-text-muted uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="p-4">Patient Info</th>
                        <th className="p-4">Assigned Doctor</th>
                        <th className="p-4">Appointment Slot</th>
                        <th className="p-4">Patient Notes</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredBookings.map(book => (
                        <tr key={book.id} className="hover:bg-bg/20 transition">
                          <td className="p-4">
                            <p className="font-bold text-text-primary">{book.customerName}</p>
                            <p className="text-[11px] text-text-muted">{book.customerEmail}</p>
                            <p className="text-[11px] text-text-muted">Phone: {book.customerPhone}</p>
                          </td>

                          <td className="p-4">
                            <p className="font-bold text-accent">{book.doctor?.name || 'Dr. Specialist'}</p>
                            <p className="text-[10px] text-text-muted">{book.doctor?.qualifications}</p>
                          </td>

                          <td className="p-4">
                            <p className="font-bold text-text-primary flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-accent" /> {book.date}
                            </p>
                            <p className="text-[11px] text-text-muted flex items-center gap-1 mt-0.5">
                              <Clock className="w-3.5 h-3.5 text-text-muted" /> Time: {book.timeSlot}
                            </p>
                          </td>

                          <td className="p-4 max-w-xs text-[11px] text-text-muted italic">
                            {book.notes || 'No notes provided by patient.'}
                          </td>

                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full font-bold uppercase text-[9px] ${book.status === 'COMPLETED' ? 'bg-success/15 text-success' : book.status === 'CANCELLED' ? 'bg-error/15 text-error' : 'bg-accent/15 text-accent'}`}>
                              {book.status}
                            </span>
                          </td>

                          <td className="p-4 text-right space-x-1">
                            {book.status === 'BOOKED' && (
                              <>
                                <button
                                  onClick={() => handleUpdateBookingStatus(book.id, 'COMPLETED')}
                                  className="px-2.5 py-1 bg-success/10 text-success rounded font-bold hover:bg-success/20 transition text-[10px]"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleUpdateBookingStatus(book.id, 'CANCELLED')}
                                  className="px-2.5 py-1 bg-error/10 text-error rounded font-bold hover:bg-error/20 transition text-[10px]"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Add Doctor Modal */}
      {showAddDoctorModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-border max-w-lg w-full p-6 text-left shadow-2xl">
            <h3 className="font-bold text-lg text-text-primary mb-4 border-b border-border pb-3 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-accent" /> Register New Practitioner
            </h3>

            <form onSubmit={handleCreateDoctor} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Doctor Full Name</label>
                <input
                  type="text"
                  value={doctorForm.name}
                  onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                  placeholder="e.g. Dr. Vasudevan Namboothiri"
                  className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Medical Degrees</label>
                  <input
                    type="text"
                    value={doctorForm.qualifications}
                    onChange={(e) => setDoctorForm({ ...doctorForm, qualifications: e.target.value })}
                    placeholder="e.g. BAMS, MD (Ayurveda)"
                    className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Years of Experience</label>
                  <input
                    type="number"
                    value={doctorForm.experienceYears}
                    onChange={(e) => setDoctorForm({ ...doctorForm, experienceYears: e.target.value })}
                    className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Specializations (Comma separated)</label>
                <input
                  type="text"
                  value={doctorForm.specializations}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specializations: e.target.value })}
                  placeholder="e.g. Panchakarma, Joint Arthritis, Liver Care"
                  className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                  required
                />
              </div>

              {/* Photo Upload Picker */}
              <div>
                <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Profile Photo</label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={doctorForm.photo}
                    onChange={(e) => setDoctorForm({ ...doctorForm, photo: e.target.value })}
                    placeholder="/uploads/img-xxx.jpg"
                    className="flex-1 p-2.5 border border-border rounded-xl outline-none focus:border-accent text-xs"
                  />
                  <label className="bg-bg border border-border hover:bg-border px-3 py-2 rounded-xl font-bold cursor-pointer text-xs flex items-center gap-1.5 shrink-0">
                    <Upload className="w-4 h-4 text-accent" />
                    <span>{uploadingImage ? 'Uploading...' : 'Choose File'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Languages Spoken</label>
                  <input
                    type="text"
                    value={doctorForm.languages}
                    onChange={(e) => setDoctorForm({ ...doctorForm, languages: e.target.value })}
                    placeholder="English, Hindi, Malayalam"
                    className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    value={doctorForm.fee}
                    onChange={(e) => setDoctorForm({ ...doctorForm, fee: e.target.value })}
                    className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] text-text-muted mb-1">Biography & Expertise Summary</label>
                <textarea
                  rows="3"
                  value={doctorForm.bio}
                  onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                  placeholder="Doctor background, specialization details..."
                  className="w-full p-2.5 border border-border rounded-xl outline-none focus:border-accent"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddDoctorModal(false)}
                  className="px-4 py-2 text-text-muted font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-accent text-white font-bold rounded-xl hover:bg-accent/90 transition shadow"
                >
                  Create Practitioner Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
