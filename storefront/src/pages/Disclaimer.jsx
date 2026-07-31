import React from 'react';
import { ShieldAlert, Award } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="pt-24 max-w-4xl mx-auto px-4 sm:px-6 pb-20 text-left">
      <div className="border border-border bg-white rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col gap-6 leading-relaxed text-sm">
        
        <div className="flex items-center gap-2 border-b border-border pb-4">
          <ShieldAlert className="w-8 h-8 text-warning shrink-0" />
          <div>
            <h1 className="font-serif font-bold text-2xl text-primary">Global Medical Disclaimer</h1>
            <p className="text-[10px] uppercase tracking-wider text-accent font-bold">Ayurvade Healthcare regulatory statement</p>
          </div>
        </div>

        <p className="font-serif italic text-text-muted text-base">
          Please read this medical disclaimer carefully before purchasing or consuming any formulations listed on the Ayurvade platform.
        </p>

        <div>
          <h3 className="font-serif font-bold text-lg text-primary mb-2">1. Educational Content Only</h3>
          <p className="text-text-muted text-xs sm:text-sm">
            All text, composition materials, dosage logs, blogs, and doctor articles hosted on this site are for educational and informational resource purposes only. They are not intended as personal medical consultations or diagnoses, nor do they establish direct doctor-patient relationships online.
          </p>
        </div>

        <div>
          <h3 className="font-serif font-bold text-lg text-primary mb-2">2. Physician Consultations Required</h3>
          <p className="text-text-muted text-xs sm:text-sm">
            Ayurvedic medicines rely on complex bio-individual diagnostics (Prakriti and Dosha states). Standard product listings cannot substitute targeted physician diagnostics. If you have chronic conditions, are pregnant, or are taking other concurrent modern medications, consult with a registered BAMS/MD physician before starting any herbal medicine.
          </p>
        </div>

        <div>
          <h3 className="font-serif font-bold text-lg text-primary mb-2">3. Product Benefit Claims</h3>
          <p className="text-text-muted text-xs sm:text-sm">
            Descriptions are oriented towards supporting general bodily health parameters (e.g. "supports liver health", "relieves joint stiffness"). They are not intended as therapeutic claims to cure chronic ailments. Individual results may vary based on diet, lifestyle, age, and adherence to dosage guidelines.
          </p>
        </div>

        <div className="bg-bg border border-border p-4 rounded-xl flex items-center gap-3 text-xs">
          <Award className="w-8 h-8 text-accent shrink-0" />
          <p className="text-text-muted">
            All proprietary formulations are manufactured in WHO-GMP certified facilities under strict hygienic control standards. Govt Mfg License: <strong>DL-232-AYUR</strong>.
          </p>
        </div>

      </div>
    </div>
  );
}
