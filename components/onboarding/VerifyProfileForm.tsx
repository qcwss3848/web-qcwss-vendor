"use client";

import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  email: string;
  token: string;
  initialOrganization: string;
  invitedBy: string;
};

const inputClass =
  "h-11 w-full rounded-xl border border-[#e4e7ec] bg-white px-4 text-[14px] outline-none transition placeholder:text-[#98a2b3] focus:border-[#087cbd] focus:ring-2 focus:ring-[#087cbd]/10";

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-[14px] font-medium" htmlFor={htmlFor}>
      {children}<span className="text-[#087cbd]">*</span>
    </label>
  );
}

export default function VerifyProfileForm({ email, token, initialOrganization, invitedBy }: Props) {
  const router = useRouter();
  const [companyName, setCompanyName] = React.useState(initialOrganization);
  const [website, setWebsite] = React.useState("https://adelanaofficial.com");
  const [industry, setIndustry] = React.useState("");
  const [companySize, setCompanySize] = React.useState("");
  const [contactName, setContactName] = React.useState("Ayomide Ogunlade");
  const [countryCode, setCountryCode] = React.useState("+1");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [jobTitle, setJobTitle] = React.useState("");
  const [officeAddress, setOfficeAddress] = React.useState("");

  const canSubmit =
    companyName.trim().length > 1 &&
    /^https?:\/\/.+\..+/.test(website.trim()) &&
    industry !== "" &&
    companySize !== "" &&
    contactName.trim().length > 1 &&
    phoneNumber.replace(/\D/g, "").length >= 7 &&
    jobTitle.trim().length > 1 &&
    officeAddress.trim().length > 4;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const params = new URLSearchParams();
    if (token) params.set("token", token);
    params.set("email", email);
    params.set("organization", companyName.trim());
    params.set("contactName", contactName.trim());
    params.set("invitedBy", invitedBy);
    router.push(`/complete?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10"
    >
      <div className="mb-8">
        <h2 className="mb-1 text-[20px] font-semibold tracking-[-0.025em]">
          Verify your vendor profile
        </h2>
        <p className="max-w-[510px] text-[16px] leading-6 text-[#344054]">
          Manage and maintain your vendor information for your assurance programme.
        </p>
      </div>

      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="company-name">Company Name</FieldLabel>
          <input
            id="company-name"
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <FieldLabel htmlFor="website">Website</FieldLabel>
          <input
            id="website"
            type="url"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <FieldLabel htmlFor="industry">Industry</FieldLabel>
          <select
            id="industry"
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
            className={`${inputClass} appearance-none bg-[linear-gradient(45deg,transparent_50%,#98a2b3_50%),linear-gradient(135deg,#98a2b3_50%,transparent_50%)] bg-[position:calc(100%-20px)_19px,calc(100%-15px)_19px] bg-[size:5px_5px,5px_5px] bg-no-repeat pr-10 ${
              industry ? "text-[#101828]" : "text-[#98a2b3]"
            }`}
          >
            <option value="">Select industry...</option>
            <option value="technology">Technology</option>
            <option value="financial-services">Financial Services</option>
            <option value="healthcare">Healthcare</option>
            <option value="manufacturing">Manufacturing</option>
            <option value="professional-services">Professional Services</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="company-size">Company Size</FieldLabel>
          <select
            id="company-size"
            value={companySize}
            onChange={(event) => setCompanySize(event.target.value)}
            className={`${inputClass} appearance-none bg-[linear-gradient(45deg,transparent_50%,#98a2b3_50%),linear-gradient(135deg,#98a2b3_50%,transparent_50%)] bg-[position:calc(100%-20px)_19px,calc(100%-15px)_19px] bg-[size:5px_5px,5px_5px] bg-no-repeat pr-10 ${
              companySize ? "text-[#101828]" : "text-[#98a2b3]"
            }`}
          >
            <option value="">Select company size...</option>
            <option value="1-10">1–10 employees</option>
            <option value="11-50">11–50 employees</option>
            <option value="51-200">51–200 employees</option>
            <option value="201-500">201–500 employees</option>
            <option value="501+">501+ employees</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="contact-name">Contact Name</FieldLabel>
          <input
            id="contact-name"
            value={contactName}
            onChange={(event) => setContactName(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <FieldLabel htmlFor="phone-number">Phone Number</FieldLabel>
          <div className="flex h-11 overflow-hidden rounded-xl border border-[#e4e7ec] bg-white focus-within:border-[#087cbd] focus-within:ring-2 focus-within:ring-[#087cbd]/10">
            <select
              aria-label="Phone country code"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
              className="w-[88px] border-r border-[#e4e7ec] bg-white px-2 text-[14px] outline-none"
            >
              <option value="+1">🇺🇸 +1</option>
              <option value="+234">🇳🇬 +234</option>
              <option value="+44">🇬🇧 +44</option>
            </select>
            <input
              id="phone-number"
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value.replace(/[^\d\s()-]/g, ""))}
              placeholder="(555) 000-0000"
              className="min-w-0 flex-1 px-3 text-[14px] outline-none placeholder:text-[#98a2b3]"
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="contact-email">Contact Email</FieldLabel>
          <input
            id="contact-email"
            type="email"
            value={email}
            readOnly
            aria-readonly="true"
            className={`${inputClass} cursor-not-allowed border-transparent bg-[#f7f8fa] text-[#667085]`}
          />
        </div>

        <div>
          <FieldLabel htmlFor="job-title">Job Title</FieldLabel>
          <input
            id="job-title"
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            placeholder="Enter job title..."
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="office-address">Office Address</FieldLabel>
          <input
            id="office-address"
            value={officeAddress}
            onChange={(event) => setOfficeAddress(event.target.value)}
            placeholder="Enter address..."
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#087cbd] text-[14px] font-semibold text-white transition hover:bg-[#066da7] disabled:cursor-not-allowed disabled:bg-[#eef0f3] disabled:text-[#98a2b3]"
      >
        Complete Setup
      </button>
    </form>
  );
}
