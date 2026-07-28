"use client";

import React from "react";
import { FiArrowLeft, FiArrowRight, FiCheck, FiMail, FiX } from "react-icons/fi";

const INVITED_VENDORS_STORAGE_KEY = "qcss_invited_vendors";

type StoredVendor = {
  id: string;
  vendorName: string;
  contactName: string;
  contactEmail: string;
  relationshipType: string;
  severity: string;
  dataAccess: string;
  dependencies: string;
  personalNote: string;
  invitedAt: string;
  status: "active" | "not_onboarded";
};

function TextField({
  label,
  name,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[14px] font-medium text-[#101828]">
        {label}
        <span className="text-[#0071bc]">*</span>
      </span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-[8px] border border-[#e5e7eb] bg-white px-4 text-[14px] text-[#101828] shadow-sm outline-none transition placeholder:text-[#98a2b3] focus:border-[#0071bc] focus:ring-2 focus:ring-[#0071bc]/10"
      />
    </label>
  );
}

function RadioSection({
  title,
  subtitle = "Single-select",
  name,
  options,
  value,
  onChange,
}: {
  title: string;
  subtitle?: string;
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <section>
      <h2 className="text-[16px] font-semibold text-[#101828]">
        {title} <span className="font-normal text-[#667085]">({subtitle})</span>
        <span className="text-[#0071bc]">*</span>
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-x-28 gap-y-5 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-3 text-[16px] text-[#101828]">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#d0d5dd] bg-white shadow-sm peer-checked:border-[#0071bc]">
              {value === option ? <span className="h-2 w-2 rounded-full bg-[#0071bc]" /> : null}
            </span>
            {option}
          </label>
        ))}
      </div>
    </section>
  );
}

export default function CreateVendorPage() {
  const [step, setStep] = React.useState<"form" | "review">("form");
  const [showToast, setShowToast] = React.useState(false);
  const [vendorName, setVendorName] = React.useState("");
  const [contactName, setContactName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [relationshipType, setRelationshipType] = React.useState("");
  const [severity, setSeverity] = React.useState("");
  const [dataAccess, setDataAccess] = React.useState("");
  const [dependencies, setDependencies] = React.useState("");
  const [personalNote, setPersonalNote] = React.useState("");

  const canContinue =
    vendorName.trim() &&
    contactName.trim() &&
    contactEmail.trim() &&
    relationshipType &&
    severity &&
    dataAccess &&
    dependencies;

  function goToReview() {
    if (canContinue) {
      setStep("review");
    }
  }

  function sendInvitation() {
    const vendor: StoredVendor = {
      id: crypto.randomUUID(),
      vendorName: vendorName.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      relationshipType,
      severity,
      dataAccess,
      dependencies,
      personalNote: personalNote.trim(),
      invitedAt: new Date().toISOString(),
      status: "not_onboarded",
    };
    const storedVendors = JSON.parse(
      window.localStorage.getItem(INVITED_VENDORS_STORAGE_KEY) ?? "[]",
    ) as StoredVendor[];

    window.localStorage.setItem(INVITED_VENDORS_STORAGE_KEY, JSON.stringify([vendor, ...storedVendors]));
    window.dispatchEvent(new Event("qcss-vendors-updated"));

    setStep("form");
    setShowToast(true);
    setVendorName("");
    setContactName("");
    setContactEmail("");
    setRelationshipType("");
    setSeverity("");
    setDataAccess("");
    setDependencies("");
    setPersonalNote("");
    window.setTimeout(() => setShowToast(false), 4000);
  }

  const reviewRows = [
    ["Vendor Name", vendorName],
    ["Contact Name", contactName],
    ["Contact Email", contactEmail],
    ["Relationship Type", relationshipType],
    ["Severity", severity],
    ["Data Access", dataAccess],
    ["Operational Dependencies", dependencies],
  ];

  if (step === "review") {
    return (
      <>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[20px] font-bold leading-tight text-[#101828]">Send Invitation</h1>
            <p className="mt-2 text-[15px] text-[#475467]">Review and send the invitation.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#cbd5e1] bg-white px-5 text-[14px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
            >
              <FiArrowLeft size={18} />
              Go Back
            </button>
            <button
              type="button"
              onClick={sendInvitation}
              className="inline-flex h-10 items-center gap-3 rounded-full bg-[#0071bc] px-5 text-[14px] font-semibold text-white transition hover:bg-[#005f9e]"
            >
              Send Invitation
              <FiArrowRight size={18} />
            </button>
          </div>
        </div>

        <section className="mt-10 max-w-[554px] overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
          <div className="flex h-9 items-center gap-2 bg-[#fafafa] px-3 text-[14px] font-semibold text-[#344054]">
            <FiMail size={16} />
            Invitation Review
          </div>
          <div className="px-3">
            {reviewRows.map(([label, value]) => (
              <div
                key={label}
                className="flex min-h-[52px] items-center justify-between gap-6 border-t border-[#e5e7eb] text-[14px]"
              >
                <span className="text-[#667085]">{label}</span>
                <span className="text-right font-semibold text-[#101828]">{value}</span>
              </div>
            ))}
          </div>
        </section>

        <label className="mt-10 block max-w-[554px]">
          <span className="mb-2 block text-[14px] font-medium text-[#101828]">
            Personal Note <span className="font-normal text-[#667085]">(Optional)</span>
          </span>
          <div className="relative">
            <textarea
              value={personalNote}
              onChange={(event) => setPersonalNote(event.target.value.slice(0, 200))}
              placeholder="Eg. Looking for to hearing from you on your fintech assurance program."
              className="h-[132px] w-full resize-none rounded-[8px] border border-[#e5e7eb] bg-white px-4 py-3 text-[14px] text-[#101828] shadow-sm outline-none transition placeholder:text-[#98a2b3] focus:border-[#0071bc] focus:ring-2 focus:ring-[#0071bc]/10"
            />
            <span className="absolute bottom-3 right-4 text-[12px] text-[#98a2b3]">{personalNote.length}/200</span>
          </div>
        </label>
      </>
    );
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold leading-tight text-[#101828]">Create vendor</h1>
          <p className="mt-2 text-[15px] text-[#475467]">
            Register a vendor and invite them into the QCSS assurance ecosystem.
          </p>
        </div>
        {showToast ? (
          <div className="fixed left-1/2 top-[92px] z-50 flex -translate-x-1/2 items-center gap-3 rounded-[8px] bg-[#1FC16B] px-4 py-3 text-[14px] font-semibold text-white shadow-lg">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#24c47e]">
              <FiCheck size={13} />
            </span>
            Invitation Sent Successfully!
            <button
              type="button"
              onClick={() => setShowToast(false)}
              className="ml-2 text-white/90 transition hover:text-white"
              aria-label="Dismiss notification"
            >
              <FiX size={16} />
            </button>
          </div>
        ) : null}
        <button
          type="button"
          disabled={!canContinue}
          onClick={goToReview}
          className="hidden h-10 items-center gap-3 rounded-full bg-[#eef2f6] px-5 text-[14px] font-semibold text-[#98a2b3] transition enabled:bg-[#0071bc] enabled:text-white enabled:hover:bg-[#005f9e] sm:inline-flex"
        >
          Next Step
          <FiArrowRight size={18} />
        </button>
      </div>

      <form className="mt-10 max-w-[692px] space-y-9">
        <TextField
          label="Vendor Name"
          name="vendorName"
          placeholder="Enter company name..."
          value={vendorName}
          onChange={setVendorName}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField
            label="Contact Name"
            name="contactName"
            placeholder="Enter contact name..."
            value={contactName}
            onChange={setContactName}
          />
          <TextField
            label="Contact Email"
            name="contactEmail"
            type="email"
            placeholder="Enter contact email..."
            value={contactEmail}
            onChange={setContactEmail}
          />
        </div>

        <RadioSection
          title="Relationship Type"
          name="relationshipType"
          options={["SaaS", "Cloud", "MSP", "Software", "Data Processor", "Security", "Connectivity", "Consultancy", "Other"]}
          value={relationshipType}
          onChange={setRelationshipType}
        />

        <RadioSection
          title="Severity"
          name="severity"
          options={["High", "Critical", "Medium", "Low"]}
          value={severity}
          onChange={setSeverity}
        />

        <RadioSection
          title="Data Access"
          name="dataAccess"
          options={["Critical", "Sensitive", "Limited", "None"]}
          value={dataAccess}
          onChange={setDataAccess}
        />

        <RadioSection
          title="Operational Dependencies"
          name="dependencies"
          options={["High", "Critical", "Medium", "Low"]}
          value={dependencies}
          onChange={setDependencies}
        />

        <button
          type="button"
          disabled={!canContinue}
          onClick={goToReview}
          className="inline-flex h-11 w-full items-center justify-center gap-3 rounded-full bg-[#eef2f6] px-5 text-[14px] font-semibold text-[#98a2b3] transition enabled:bg-[#0071bc] enabled:text-white enabled:hover:bg-[#005f9e] sm:hidden"
        >
          Next Step
          <FiArrowRight size={18} />
        </button>
      </form>
    </>
  );
}
