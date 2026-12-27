import React, { useState, useEffect } from "react";
import { DoctorContact, Medicine, MedicalReport, EmergencyContact } from "../types";
import { ShieldAlert, Plus, Phone, Mail, FileText, Pill, Stethoscope } from "lucide-react";
import { fetchEmergencyFromFirestore, saveEmergencyToFirestore } from "../firebase";

interface EmergencyCareProps {
  uid: string;
}

export default function EmergencyCare({ uid }: EmergencyCareProps) {
  const [doctor, setDoctor] = useState<DoctorContact | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  
  // Form toggles and inputs
  const [showMedForm, setShowMedForm] = useState(false);
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("");
  const [medTiming, setMedTiming] = useState("");

  const [showReportForm, setShowReportForm] = useState(false);
  const [repTitle, setRepTitle] = useState("");
  const [repSummary, setRepSummary] = useState("");
  const [repDate, setRepDate] = useState("");

  const fetchEmergencyData = async () => {
    try {
      let data = await fetchEmergencyFromFirestore(uid);
      if (!data) {
        // Seed default emergency data for user first time
        data = {
          doctorName: "Dr. Elena Vance",
          doctorSpecialty: "Reproductive Endocrinologist & Gynecologist",
          doctorPhone: "+1 (555) 019-2834",
          doctorEmail: "dr.vance@herhealth.org",
          medicines: [
            { id: "1", name: "Metformin", dosage: "500mg", timing: "With Dinner" },
            { id: "2", name: "Myo-Inositol", dosage: "2000mg", timing: "Before Breakfast" }
          ],
          medicalReports: [
            { id: "r1", title: "Pelvic Ultrasound Report", date: "2026-05-12", summary: "Polycystic appearance in left and right ovaries, 12+ small follicles on each. Normal uterine outline." },
            { id: "r2", title: "Hormone Panel Blood Test", date: "2026-05-14", summary: "LH/FSH ratio of 3:1 (indicated PCOS), elevated total testosterone (85 ng/dL), moderate insulin resistance." }
          ],
          emergencyContacts: [
            { name: "Sarah Jenkins", relationship: "Sister", phone: "+1 (555) 014-9988" },
            { name: "Marcus Thompson", relationship: "Partner", phone: "+1 (555) 012-3456" }
          ]
        };
        await saveEmergencyToFirestore(uid, data);
      }

      setDoctor({
        doctorName: data.doctorName,
        doctorSpecialty: data.doctorSpecialty,
        doctorPhone: data.doctorPhone,
        doctorEmail: data.doctorEmail
      });
      setMedicines(data.medicines || []);
      setReports(data.medicalReports || []);
      setContacts(data.emergencyContacts || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchEmergencyData();
  }, [uid]);

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;

    try {
      const newMed = {
        id: "med_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        name: medName,
        dosage: medDosage,
        timing: medTiming
      };

      const updatedMedicines = [...medicines, newMed];
      const currentEmergency = await fetchEmergencyFromFirestore(uid) || {
        doctorName: "",
        doctorSpecialty: "",
        doctorPhone: "",
        doctorEmail: "",
        medicines: [],
        medicalReports: [],
        emergencyContacts: []
      };

      const nextEmergency = {
        ...currentEmergency,
        medicines: updatedMedicines
      };

      await saveEmergencyToFirestore(uid, nextEmergency);
      
      setMedName("");
      setMedDosage("");
      setMedTiming("");
      setShowMedForm(false);
      setMedicines(updatedMedicines);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repTitle.trim()) return;

    try {
      const newReport = {
        id: "rep_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        title: repTitle,
        date: repDate || new Date().toISOString().split("T")[0],
        summary: repSummary
      };

      const updatedReports = [...reports, newReport];
      const currentEmergency = await fetchEmergencyFromFirestore(uid) || {
        doctorName: "",
        doctorSpecialty: "",
        doctorPhone: "",
        doctorEmail: "",
        medicines: [],
        medicalReports: [],
        emergencyContacts: []
      };

      const nextEmergency = {
        ...currentEmergency,
        medicalReports: updatedReports
      };

      await saveEmergencyToFirestore(uid, nextEmergency);

      setRepTitle("");
      setRepSummary("");
      setRepDate("");
      setShowReportForm(false);
      setReports(updatedReports);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Title Header */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal flex items-center justify-center gap-1.5">
          <ShieldAlert className="w-5 h-5 text-bloom-pink-dark animate-pulse" /> Clinic & Care Records
        </h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Secure clinical logs, physician contacts, and active therapeutic medicines.</p>
      </div>

      {/* Doctor card */}
      {doctor && (
        <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-3.5">
          <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
            <Stethoscope className="w-5 h-5 text-bloom-pink-dark" />
            <span>Consulting Physician</span>
          </h3>

          <div className="bg-bloom-lavender-light/40 p-4 rounded-2xl border border-bloom-purple-light/50 flex gap-3.5 items-center">
            <div className="w-12 h-12 rounded-full bg-bloom-pink text-bloom-pink-dark flex items-center justify-center font-serif text-lg font-black shrink-0 border border-bloom-pink">
              Dr
            </div>
            <div>
              <span className="text-sm font-bold text-bloom-charcoal block">{doctor.doctorName}</span>
              <span className="text-[10px] text-bloom-charcoal/50 block leading-tight">{doctor.doctorSpecialty}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <a
              href={`tel:${doctor.doctorPhone}`}
              className="flex items-center justify-center gap-2 py-3 bg-bloom-pink-light/30 hover:bg-bloom-pink-light/60 border border-bloom-pink/30 text-bloom-pink-dark text-xs font-bold rounded-xl transition-all"
            >
              <Phone className="w-4 h-4" /> Call Clinic
            </a>
            <a
              href={`mailto:${doctor.doctorEmail}`}
              className="flex items-center justify-center gap-2 py-3 bg-bloom-purple-light/30 hover:bg-bloom-purple-light/60 border border-bloom-purple/30 text-bloom-purple-dark text-xs font-bold rounded-xl transition-all"
            >
              <Mail className="w-4 h-4" /> Email Doc
            </a>
          </div>
        </div>
      )}

      {/* Medicines History Checklist */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
            <Pill className="w-5 h-5 text-bloom-pink-dark" />
            <span>Active Medicines & Supplements</span>
          </h3>
          <button
            onClick={() => setShowMedForm(!showMedForm)}
            className="p-1.5 bg-bloom-pink-light hover:bg-bloom-pink text-bloom-pink-dark hover:text-white rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showMedForm && (
          <form onSubmit={handleAddMedicine} className="bg-bloom-lavender-light/40 p-4 rounded-2xl border border-bloom-purple/30 space-y-3 animate-fadeIn">
            <div>
              <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Medicine Name</label>
              <input
                id="med-name"
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="e.g. Metformin"
                className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Dosage</label>
                <input
                  id="med-dosage"
                  type="text"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="e.g. 500mg"
                  className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Timing</label>
                <input
                  id="med-timing"
                  type="text"
                  value={medTiming}
                  onChange={(e) => setMedTiming(e.target.value)}
                  placeholder="e.g. With dinner"
                  className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-bloom-pink-dark text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Add Medicine
            </button>
          </form>
        )}

        <div className="space-y-2.5">
          {medicines.map(med => (
            <div key={med.id} className="p-3.5 bg-bloom-lavender-light/20 rounded-2xl border border-bloom-purple-light/50 flex gap-3 items-center text-xs">
              <div className="w-8 h-8 rounded-xl bg-bloom-purple-light text-bloom-purple-dark flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <span className="font-bold text-bloom-charcoal block leading-tight">{med.name}</span>
                <span className="text-[10px] text-bloom-charcoal/50">{med.dosage} • {med.timing}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Medical Reports Vault */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
            <FileText className="w-5 h-5 text-bloom-pink-dark" />
            <span>Clinical Reports Vault</span>
          </h3>
          <button
            onClick={() => setShowReportForm(!showReportForm)}
            className="p-1.5 bg-bloom-pink-light hover:bg-bloom-pink text-bloom-pink-dark hover:text-white rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showReportForm && (
          <form onSubmit={handleAddReport} className="bg-bloom-lavender-light/40 p-4 rounded-2xl border border-bloom-purple/30 space-y-3 animate-fadeIn">
            <div>
              <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Report Title</label>
              <input
                id="rep-title"
                type="text"
                required
                value={repTitle}
                onChange={(e) => setRepTitle(e.target.value)}
                placeholder="e.g. Ultrasound Left Ovary"
                className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Date</label>
              <input
                id="rep-date"
                type="date"
                value={repDate}
                onChange={(e) => setRepDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-bloom-charcoal/60 uppercase mb-1">Summary Details</label>
              <textarea
                id="rep-summary"
                value={repSummary}
                onChange={(e) => setRepSummary(e.target.value)}
                placeholder="Add major notes or results here..."
                className="w-full px-3.5 py-2.5 bg-white border border-bloom-purple rounded-xl text-xs text-bloom-charcoal h-20 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-bloom-pink-dark text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Add Report
            </button>
          </form>
        )}

        <div className="space-y-3">
          {reports.map(rep => (
            <div key={rep.id} className="p-4 bg-bloom-pink-light/20 rounded-2xl border border-bloom-pink/10 space-y-2 text-xs">
              <div className="flex justify-between items-start">
                <span className="font-bold text-bloom-charcoal block leading-tight">{rep.title}</span>
                <span className="text-[9px] font-semibold text-bloom-charcoal/40 bg-white px-2 py-0.5 rounded-full border border-bloom-purple/25">
                  {rep.date}
                </span>
              </div>
              <p className="text-[11px] text-bloom-charcoal/70 leading-relaxed bg-white/70 p-3 rounded-xl border border-bloom-purple/10">
                {rep.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-3">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal">
          Emergency Care Contacts
        </h3>
        <div className="space-y-2">
          {contacts.map((contact, idx) => (
            <div key={idx} className="p-3.5 bg-bloom-lavender-light/20 border border-bloom-purple-light/40 rounded-2xl flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-bloom-charcoal block">{contact.name}</span>
                <span className="text-[10px] text-bloom-charcoal/40 font-medium">{contact.relationship}</span>
              </div>
              <a
                href={`tel:${contact.phone}`}
                className="p-2 bg-bloom-pink-light hover:bg-bloom-pink text-bloom-pink-dark hover:text-white rounded-xl transition-all flex items-center justify-center"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
