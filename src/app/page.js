'use client';

import { useMemo, useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const mountedRef = useRef(false);

  // Default form values
  const defaultForm = {
    fullName: "MD. PIYAL ISLAM",
    jobTitle: "MERN Stack Developer",
    company: "",
    phone: "+8801956475904",
    email: "",
    website: "https://dev-piyal.vercel.app",
    address: "",
    tagline: "",
    facebook: "https://facebook.com/yourprofile",
    linkedin: "https://linkedin.com/in/yourprofile",
    twitter: "",
    instagram: "",
    github: "",
    youtube: "",
    whatsapp: "",
    customLink1: "",
    customLink1Label: "",
    customLink2: "",
    customLink2Label: "",
    imageUrl:
      "https://ui-avatars.com/api/?name=MD+Piyal+Islam&size=160&background=4F46E5&color=fff&bold=true",
  };

  // Default settings values
  const defaultSettings = {
    fontSize: "13",
    fontFamily: "Arial,Helvetica,sans-serif",
    textColor: "#202124",
    linkColor: "#1a73e8",
    nameColor: "#202124",
    profileSize: "80",
    borderColor: "#dadce0",
    borderWidth: "1",
    showEmail: false,
    showAddress: false,
    showTagline: false,
    showCustomLinks: false,
    spamSafeMode: false,
    textOnlyMode: false,
  };

  // Always start with default values to prevent hydration mismatch
  const [form, setForm] = useState(defaultForm);
  const [settings, setSettings] = useState(defaultSettings);

  // Load from localStorage after component mounts (client-side only)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    mountedRef.current = true;

    const savedForm = localStorage.getItem('gmailSignatureForm');
    const savedSettings = localStorage.getItem('gmailSignatureSettings');

    if (savedForm) {
      try {
        const parsed = JSON.parse(savedForm);
        // Merge with defaults to ensure new fields have default values
        setForm({ ...defaultForm, ...parsed });
      } catch {
        // Keep default if parsing fails
      }
    }

    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        // Merge with defaults to ensure new fields have default values
        setSettings({ ...defaultSettings, ...parsed });
      } catch {
        // Keep default if parsing fails
      }
    }
  }, []);

  // Save to localStorage whenever form or settings change (only after mount)
  useEffect(() => {
    if (!mountedRef.current || typeof window === 'undefined') return;

    localStorage.setItem('gmailSignatureForm', JSON.stringify(form));
    localStorage.setItem('gmailSignatureSettings', JSON.stringify(settings));
  }, [form, settings]);

  const handleChange = (field) => (event) => {
    setCopied(false);
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSettingChange = (field) => (event) => {
    setCopied(false);
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const resetToDefault = () => {
    setForm(defaultForm);
    setSettings(defaultSettings);
  };

  const signatureHtml = useMemo(() => {
    const {
      fullName,
      jobTitle,
      company,
      phone,
      email,
      website,
      address,
      tagline,
      facebook,
      linkedin,
      twitter,
      instagram,
      github,
      youtube,
      whatsapp,
      customLink1,
      customLink1Label,
      customLink2,
      customLink2Label,
      imageUrl,
    } = form;

    const {
      fontSize,
      fontFamily,
      textColor,
      linkColor,
      nameColor,
      profileSize,
      borderColor,
      borderWidth,
      showEmail,
      showAddress,
      showTagline,
      showCustomLinks,
      spamSafeMode,
      textOnlyMode,
    } = settings;

    // Helper function to make URLs safe
    const makeSafeUrl = (url) => {
      if (!url || typeof url !== 'string') return '';
      const trimmedUrl = url.trim();
      if (!trimmedUrl) return '';
      // If it already starts with http:// or https://, return as-is
      if (/^https?:\/\//i.test(trimmedUrl)) {
        return trimmedUrl;
      }
      // If it starts with github.com, add https://
      if (/^github\.com/i.test(trimmedUrl)) {
        return `https://${trimmedUrl}`;
      }
      // For other URLs, add https://
      return `https://${trimmedUrl}`;
    };

    // Helper function to convert Google Drive sharing links to direct image URLs
    const makeImageUrl = (url) => {
      if (!url || typeof url !== 'string') return '';
      const trimmed = url.trim();
      if (!trimmed) return '';

      // Check if it's a Google Drive sharing link
      // Format: https://drive.google.com/file/d/FILE_ID/view?usp=sharing
      const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (driveMatch) {
        const fileId = driveMatch[1];
        return `https://drive.google.com/uc?export=view&id=${fileId}`;
      }

      // Check if it's already a direct Google Drive link
      if (trimmed.includes('drive.google.com/uc?')) {
        return trimmed;
      }

      // Return as-is for other URLs (Imgur, etc.)
      return trimmed;
    };

    // Helper function for WhatsApp - converts phone number to wa.me link
    const makeWhatsAppUrl = (input) => {
      if (!input || typeof input !== 'string') return '';
      const trimmed = input.trim();
      if (!trimmed) return '';

      // If it's already a full URL, return as-is
      if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
      }

      // If it starts with wa.me, add https://
      if (/^wa\.me/i.test(trimmed)) {
        return `https://${trimmed}`;
      }

      // Otherwise, treat it as a phone number and create wa.me link
      // Remove all non-digit characters except +
      const phoneNumber = trimmed.replace(/[^\d+]/g, '');
      if (phoneNumber) {
        return `https://wa.me/${phoneNumber}`;
      }

      return '';
    };

    const safeWebsite = makeSafeUrl(website);
    const safeFacebook = makeSafeUrl(facebook);
    const safeLinkedin = makeSafeUrl(linkedin);
    const safeTwitter = makeSafeUrl(twitter);
    const safeInstagram = makeSafeUrl(instagram);
    const safeGithub = makeSafeUrl(github);
    const safeYoutube = makeSafeUrl(youtube);
    const safeWhatsapp = makeWhatsAppUrl(whatsapp);
    const safeCustomLink1 = makeSafeUrl(customLink1);
    const safeCustomLink2 = makeSafeUrl(customLink2);

    // Social media icons - using hosted images for Gmail compatibility
    const socialIcons = [];

    // Icon URLs from a reliable CDN (these work in Gmail)
    const iconUrls = {
      facebook: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/Facebook.png',
      linkedin: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/LinkedIN.png',
      twitter: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/Twitter.png',
      instagram: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/Instagram.png',
      github: 'https://cdn-icons-png.flaticon.com/512/25/25231.png',
      youtube: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/Youtube.png',
      whatsapp: 'https://cdn.jsdelivr.net/gh/gauravghongde/social-icons@latest/PNG/Color/WhatsApp.png'
    };

    // In spam-safe mode, only show LinkedIn and WhatsApp (max 2 icons)
    if (spamSafeMode) {
      if (safeLinkedin) {
        socialIcons.push(`<a href="${safeLinkedin}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.linkedin}" alt="LinkedIn" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeWhatsapp) {
        socialIcons.push(`<a href="${safeWhatsapp}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.whatsapp}" alt="WhatsApp" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
    } else {
      // Normal mode - show all icons
      if (safeFacebook) {
        socialIcons.push(`<a href="${safeFacebook}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.facebook}" alt="Facebook" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeLinkedin) {
        socialIcons.push(`<a href="${safeLinkedin}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.linkedin}" alt="LinkedIn" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeTwitter) {
        socialIcons.push(`<a href="${safeTwitter}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.twitter}" alt="Twitter" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeInstagram) {
        socialIcons.push(`<a href="${safeInstagram}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.instagram}" alt="Instagram" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeGithub && safeGithub.length > 0) {
        socialIcons.push(`<a href="${safeGithub}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.github}" alt="GitHub" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeYoutube) {
        socialIcons.push(`<a href="${safeYoutube}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.youtube}" alt="YouTube" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
      if (safeWhatsapp) {
        socialIcons.push(`<a href="${safeWhatsapp}" style="display:inline-block;text-decoration:none;margin-right:6px;vertical-align:middle;" target="_blank" rel="noopener noreferrer"><img src="${iconUrls.whatsapp}" alt="WhatsApp" width="24" height="24" style="display:block;border:0;"/></a>`);
      }
    }

    const nameSize = Math.max(parseInt(fontSize) + 2, 14);
    const profileSizeNum = parseInt(profileSize);

    // Convert Google Drive links to direct image URLs
    const safeImageUrl = makeImageUrl(imageUrl);

    // Text-only mode: No images, minimal HTML, maximum deliverability
    if (textOnlyMode) {
      return `
<table cellpadding="0" cellspacing="0" style="font-family:${fontFamily};font-size:${fontSize}px;line-height:1.5;color:${textColor};">
  <tr>
    <td style="vertical-align:middle;">
      <div style="font-size:${nameSize}px;font-weight:bold;color:${nameColor};line-height:1.3;margin:0;padding:0;">${fullName}</div>
      ${jobTitle ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:2px 0 0 0;padding:0;">${jobTitle}</div>` : ""}
      ${company ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:2px 0 0 0;padding:0;">${company}</div>` : ""}
      ${phone ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:4px 0 0 0;padding:0;">Phone: ${phone}</div>` : ""}
      ${safeWebsite ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;">Web: ${website}</div>` : ""}
      ${safeLinkedin ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;">LinkedIn: ${linkedin}</div>` : ""}
      ${safeWhatsapp ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;">WhatsApp: ${whatsapp}</div>` : ""}
    </td>
  </tr>
</table>
`.trim();
    }

    return `
<table cellpadding="0" cellspacing="0" style="font-family:${fontFamily};font-size:${fontSize}px;line-height:1.5;color:${textColor};">
  <tr>
    <td style="padding-right:14px;vertical-align:middle;">
      ${safeImageUrl
        ? `<img src="${safeImageUrl}" alt="${fullName}" width="${profileSizeNum}" height="${profileSizeNum}" style="border-radius:9999px;display:block;object-fit:cover;">`
        : ""
      }
    </td>
    <td style="border-left:${borderWidth}px solid ${borderColor};padding-left:14px;vertical-align:middle;">
      <div style="font-size:${nameSize}px;font-weight:bold;color:${nameColor};text-transform:uppercase;line-height:1.3;margin:0;padding:0;">${fullName}</div>
      ${jobTitle
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:2px 0 0 0;padding:0;">${jobTitle}</div>`
        : ""
      }
      ${company
        ? `<div style="font-size:${fontSize}px;font-weight:bold;color:${textColor};line-height:1.4;margin:2px 0 ${tagline || showTagline ? '4px' : '8px'} 0;padding:0;">${company}</div>`
        : ""
      }
      ${tagline && showTagline
        ? `<div style="font-size:${Math.max(parseInt(fontSize) - 1, 11)}px;color:${textColor};font-style:italic;line-height:1.4;margin:0 0 8px 0;padding:0;">${tagline}</div>`
        : ""
      }
      ${safeWebsite
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;"><span style="white-space:nowrap;">Site: </span><a href="${safeWebsite}" style="color:${linkColor};text-decoration:underline;white-space:nowrap;">${website}</a></div>`
        : ""
      }
      ${email && showEmail
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;"><span style="white-space:nowrap;">Email: </span><a href="mailto:${email}" style="color:${linkColor};text-decoration:underline;white-space:nowrap;">${email}</a></div>`
        : ""
      }
      ${phone
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;"><span style="white-space:nowrap;">Phone: </span><span style="white-space:nowrap;">${phone}</span></div>`
        : ""
      }
      ${address && showAddress
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;">${address}</div>`
        : ""
      }
      ${showCustomLinks && (safeCustomLink1 || safeCustomLink2)
        ? `<div style="font-size:${fontSize}px;color:${textColor};line-height:1.4;margin:0;padding:0;">
              ${safeCustomLink1 ? `<div><span style="white-space:nowrap;">${customLink1Label || 'Link'}: </span><a href="${safeCustomLink1}" style="color:${linkColor};text-decoration:underline;">${customLink1}</a></div>` : ''}
              ${safeCustomLink2 ? `<div><span style="white-space:nowrap;">${customLink2Label || 'Link'}: </span><a href="${safeCustomLink2}" style="color:${linkColor};text-decoration:underline;">${customLink2}</a></div>` : ''}
            </div>`
        : ""
      }
      ${socialIcons.length > 0 && !spamSafeMode ? `<div style="margin-top:6px;padding:0;line-height:1;">${socialIcons.join('')}</div>` : ""}
      ${socialIcons.length > 0 && spamSafeMode ? `<div style="margin-top:6px;padding:0;line-height:1;">${socialIcons.join('')}</div>` : ""}
    </td>
  </tr>
</table>
`.trim();
  }, [form, settings]);

  const handleCopy = async () => {
    try {
      // Try to copy as rich HTML so Gmail treats it as a formatted signature.
      if (navigator.clipboard && window.ClipboardItem) {
        const blob = new Blob([signatureHtml], { type: "text/html" });
        const item = new ClipboardItem({ "text/html": blob });
        await navigator.clipboard.write([item]);
      } else {
        // Fallback to plain text (still usable in other editors).
        await navigator.clipboard.writeText(signatureHtml);
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy signature", error);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-10 font-sans dark:bg-black">
      <main className="w-full max-w-5xl rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200/70 dark:bg-zinc-950 dark:ring-zinc-800 md:p-10">
        <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-3xl">
              Gmail Signature Creator
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Fill in your details, preview the signature, then copy the HTML
              and paste it into Gmail&apos;s signature settings.
            </p>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs"
          >
            {showAdvanced ? "Hide" : "Show"} Advanced Settings
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={resetToDefault}
            className="text-xs"
          >
            Reset to Default
          </Button>
        </div>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {/* Left: form */}
          <section className="space-y-5 max-h-[80vh] overflow-y-auto pr-2">
            {/* Basic Information */}
            <div className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Basic Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Full name
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.fullName}
                    onChange={handleChange("fullName")}
                    placeholder="Jane Doe"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Job title
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.jobTitle}
                    onChange={handleChange("jobTitle")}
                    placeholder="Product Designer"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Company
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.company}
                    onChange={handleChange("company")}
                    placeholder="Acme Inc."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Phone
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.phone}
                    onChange={handleChange("phone")}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                  Website
                </label>
                <input
                  type="text"
                  className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  value={form.website}
                  onChange={handleChange("website")}
                  placeholder="www.example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                  Profile image URL
                </label>
                <input
                  type="url"
                  className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  value={form.imageUrl}
                  onChange={handleChange("imageUrl")}
                  placeholder="https://..."
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-500">
                  Paste a direct image URL. The picture in the signature is automatically rounded.
                </p>
              </div>
            </div>

            {/* Additional Content */}
            <div className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Additional Content</h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Spam-Safe Mode</label>
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-0.5">Reduces links to avoid spam filters (LinkedIn + WhatsApp only)</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.spamSafeMode}
                    onChange={handleSettingChange("spamSafeMode")}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Text-Only Mode</label>
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-0.5">No images at all - maximum deliverability</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.textOnlyMode}
                    onChange={handleSettingChange("textOnlyMode")}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Show Email</label>
                  <input
                    type="checkbox"
                    checked={settings.showEmail}
                    onChange={handleSettingChange("showEmail")}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                  />
                </div>
                {settings.showEmail && (
                  <input
                    type="email"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.email}
                    onChange={handleChange("email")}
                    placeholder="you@company.com"
                  />
                )}

                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Show Address</label>
                  <input
                    type="checkbox"
                    checked={settings.showAddress}
                    onChange={handleSettingChange("showAddress")}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                  />
                </div>
                {settings.showAddress && (
                  <textarea
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.address}
                    onChange={handleChange("address")}
                    placeholder="123 Main St, City, State 12345"
                    rows={2}
                  />
                )}

                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Show Tagline</label>
                  <input
                    type="checkbox"
                    checked={settings.showTagline}
                    onChange={handleSettingChange("showTagline")}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                  />
                </div>
                {settings.showTagline && (
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.tagline}
                    onChange={handleChange("tagline")}
                    placeholder="Your tagline or motto"
                  />
                )}
              </div>
            </div>

            {/* Social Media */}
            <div className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Social Media</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Facebook
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.facebook}
                    onChange={handleChange("facebook")}
                    placeholder="https://facebook.com/yourprofile"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    LinkedIn
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.linkedin}
                    onChange={handleChange("linkedin")}
                    placeholder="https://www.linkedin.com/in/piyal-islam"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Twitter
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.twitter}
                    onChange={handleChange("twitter")}
                    placeholder="https://twitter.com/yourprofile"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    Instagram
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.instagram}
                    onChange={handleChange("instagram")}
                    placeholder="https://instagram.com/yourprofile"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    GitHub
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.github}
                    onChange={handleChange("github")}
                    placeholder="https://github.com/piyal007"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    YouTube
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.youtube}
                    onChange={handleChange("youtube")}
                    placeholder="https://youtube.com/yourchannel"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    WhatsApp
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    value={form.whatsapp}
                    onChange={handleChange("whatsapp")}
                    placeholder="+8801234567890"
                  />
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">
                    Enter your phone number with country code (e.g., +8801234567890)
                  </p>
                </div>
              </div>
            </div>

            {/* Advanced Settings */}
            {showAdvanced && (
              <>
                {/* Styling Options */}
                <div className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Styling Options</h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Font Size: {settings.fontSize}px
                      </label>
                      <input
                        type="range"
                        min="10"
                        max="18"
                        value={settings.fontSize}
                        onChange={handleSettingChange("fontSize")}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Profile Size: {settings.profileSize}px
                      </label>
                      <input
                        type="range"
                        min="50"
                        max="120"
                        value={settings.profileSize}
                        onChange={handleSettingChange("profileSize")}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Font Family</label>
                      <select
                        value={settings.fontFamily}
                        onChange={handleSettingChange("fontFamily")}
                        className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                      >
                        <option value="Arial,Helvetica,sans-serif">Arial</option>
                        <option value="Georgia,serif">Georgia</option>
                        <option value="'Times New Roman',serif">Times New Roman</option>
                        <option value="Verdana,sans-serif">Verdana</option>
                        <option value="'Courier New',monospace">Courier New</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Border Width: {settings.borderWidth}px</label>
                      <input
                        type="range"
                        min="0"
                        max="5"
                        value={settings.borderWidth}
                        onChange={handleSettingChange("borderWidth")}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Text Color</label>
                      <input
                        type="color"
                        value={settings.textColor}
                        onChange={handleSettingChange("textColor")}
                        className="h-10 w-full rounded-md border border-zinc-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Name Color</label>
                      <input
                        type="color"
                        value={settings.nameColor}
                        onChange={handleSettingChange("nameColor")}
                        className="h-10 w-full rounded-md border border-zinc-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Link Color</label>
                      <input
                        type="color"
                        value={settings.linkColor}
                        onChange={handleSettingChange("linkColor")}
                        className="h-10 w-full rounded-md border border-zinc-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Border Color</label>
                      <input
                        type="color"
                        value={settings.borderColor}
                        onChange={handleSettingChange("borderColor")}
                        className="h-10 w-full rounded-md border border-zinc-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Links */}
                <div className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Custom Links</h3>
                    <input
                      type="checkbox"
                      checked={settings.showCustomLinks}
                      onChange={handleSettingChange("showCustomLinks")}
                      className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary"
                    />
                  </div>
                  {settings.showCustomLinks && (
                    <div className="space-y-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                          value={form.customLink1Label}
                          onChange={handleChange("customLink1Label")}
                          placeholder="Label (e.g., Portfolio)"
                        />
                        <input
                          type="text"
                          className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                          value={form.customLink1}
                          onChange={handleChange("customLink1")}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                          value={form.customLink2Label}
                          onChange={handleChange("customLink2Label")}
                          placeholder="Label (e.g., Blog)"
                        />
                        <input
                          type="text"
                          className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                          value={form.customLink2}
                          onChange={handleChange("customLink2")}
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {/* Right: preview & HTML */}
          <section className="flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                Live preview
              </h2>
              <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-900 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
                <div
                  className="signature-preview"
                  dangerouslySetInnerHTML={{ __html: signatureHtml }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                  HTML for Gmail
                </h2>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={handleCopy}
                    className="px-3 text-xs"
                  >
                    Copy HTML
                  </Button>
                  {copied && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      Copied!
                    </span>
                  )}
                </div>
              </div>
              <textarea
                className="h-44 w-full resize-none rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-mono text-zinc-900 shadow-xs outline-none ring-0 focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                readOnly
                value={signatureHtml}
              />
              <p className="mt-1 text-[11px] leading-snug text-zinc-500 dark:text-zinc-500">
                Gmail does not have a separate &quot;HTML&quot; button. The easiest way is to{" "}
                <span className="font-medium">click the Copy HTML button here, then paste (Ctrl/Cmd + V) directly into the Gmail signature box</span>.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
