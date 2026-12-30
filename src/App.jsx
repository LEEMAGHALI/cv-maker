
import { useEffect, useState } from 'react'
import {
  FileText,
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Wrench,
  Eye,
  Download,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Globe,
  Plus,
  Trash2,
  CalendarDays,
  Check,
} from 'lucide-react'

const sections = [
  {
    id: 'personal',
    title: 'Personal Information',
    description: 'Add your basic details',
    icon: UserRound,
  },
  {
    id: 'education',
    title: 'Education',
    description: 'Add your education history',
    icon: GraduationCap,
  },
  {
    id: 'experience',
    title: 'Work Experience',
    description: 'Add your work history',
    icon: BriefcaseBusiness,
  },
  {
    id: 'skills',
    title: 'Skills',
    description: 'Add your relevant skills',
    icon: Wrench,
  },
]

const templates = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional and professional',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Bold with a purple header',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple and monochrome',
  },
]

const initialData = {
  fullName: '',
  jobTitle: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  website: '',
  summary: '',
}

const emptyEducation = {
  institution: '',
  qualification: '',
  field: '',
  startDate: '',
  endDate: '',
  description: '',
}

const emptyExperience = {
  jobTitle: '',
  company: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
}

function loadSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [activeSection, setActiveSection] = useState(null)

  const [personalInfo, setPersonalInfo] = useState(() => ({
    ...initialData,
    ...loadSavedData('cv-maker-personal-info', {}),
  }))

  const [education, setEducation] = useState(() =>
    loadSavedData('cv-maker-education', [])
  )

  const [experience, setExperience] = useState(() =>
    loadSavedData('cv-maker-experience', [])
  )

  const [skills, setSkills] = useState(() =>
    loadSavedData('cv-maker-skills', [])
  )

  const [newSkill, setNewSkill] = useState('')

  const [selectedTemplate, setSelectedTemplate] = useState(() => {
    const saved = loadSavedData('cv-maker-template', 'classic')
    return templates.some((template) => template.id === saved)
      ? saved
      : 'classic'
  })

  useEffect(() => {
    localStorage.setItem(
      'cv-maker-personal-info',
      JSON.stringify(personalInfo)
    )
  }, [personalInfo])

  useEffect(() => {
    localStorage.setItem(
      'cv-maker-education',
      JSON.stringify(education)
    )
  }, [education])

  useEffect(() => {
    localStorage.setItem(
      'cv-maker-experience',
      JSON.stringify(experience)
    )
  }, [experience])

  useEffect(() => {
    localStorage.setItem(
      'cv-maker-skills',
      JSON.stringify(skills)
    )
  }, [skills])

  useEffect(() => {
    localStorage.setItem('cv-maker-template', selectedTemplate)
  }, [selectedTemplate])

  const downloadCV = () => {
    const preview = document.getElementById('cv-preview')

    if (!preview) {
      window.alert('Your CV preview could not be found. Please refresh and try again.')
      return
    }

    // Use the browser's native PDF/print engine. This avoids html2canvas,
    // which currently cannot parse some Tailwind CSS v4 oklch() colors.
    const printWindow = window.open('', '_blank', 'width=900,height=700')

    if (!printWindow) {
      window.alert('Please allow pop-ups for this site, then try downloading your CV again.')
      return
    }

    const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((link) => `<link rel="stylesheet" href="${link.href}">`)
      .join('\n')

    const styleTags = Array.from(document.querySelectorAll('style'))
      .map((style) => style.outerHTML)
      .join('\n')

    const cvMarkup = preview.outerHTML
      .replace('id="cv-preview"', 'id="cv-preview-print"')

    const safeName = (personalInfo.fullName || 'My CV')
      .replace(/[\\/:*?"<>|]/g, '')
      .trim()

    printWindow.document.open()
    printWindow.document.write(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>${safeName || 'My CV'}</title>
          ${stylesheets}
          ${styleTags}
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            html, body { margin: 0; padding: 0; background: #fff; }
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            #cv-preview-print {
              width: 186mm !important;
              max-width: none !important;
              min-width: 0 !important;
              min-height: 0 !important;
              margin: 0 auto !important;
              box-shadow: none !important;
              box-sizing: border-box !important;
            }
            #cv-preview-print * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            @media screen {
              body { padding: 24px; background: #e5e7eb; }
              #cv-preview-print { min-height: 260mm !important; }
            }
          </style>
        </head>
        <body>
          ${cvMarkup}
          <script>
            window.addEventListener('load', async () => {
              try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (error) {}
              setTimeout(() => { window.focus(); window.print(); }, 400);
            });
            window.addEventListener('afterprint', () => window.close());
          <\/script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  const updatePersonalField = (field, value) => {
    setPersonalInfo((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const updateEducation = (id, field, value) => {
    setEducation((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    )
  }

  const addEducation = () => {
    setEducation((previous) => [
      ...previous,
      { id: crypto.randomUUID(), ...emptyEducation },
    ])
  }

  const removeEducation = (id) => {
    setEducation((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  const updateExperience = (id, field, value) => {
    setExperience((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    )
  }

  const addExperience = () => {
    setExperience((previous) => [
      ...previous,
      { id: crypto.randomUUID(), ...emptyExperience },
    ])
  }

  const removeExperience = (id) => {
    setExperience((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  const addSkill = (e) => {
    e.preventDefault()
    const trimmedSkill = newSkill.trim()

    if (
      trimmedSkill &&
      !skills.some(
        (skill) => skill.toLowerCase() === trimmedSkill.toLowerCase()
      )
    ) {
      setSkills((previous) => [...previous, trimmedSkill])
      setNewSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    )
  }

  const selectedSection = sections.find(
    (section) => section.id === activeSection
  )

  const SelectedIcon = selectedSection?.icon

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

  const labelClass = 'mb-2 block text-sm font-medium text-slate-700'

  const formatDate = (date) => {
    if (!date) return ''

    const [year, month] = date.split('-')
    const dateObject = new Date(Number(year), Number(month) - 1)

    return dateObject.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })
  }

  const renderPersonalSection = () => (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Full Name</label>
        <input
          className={inputClass}
          placeholder="e.g. Ama Mensah"
          value={personalInfo.fullName}
          onChange={(e) =>
            updatePersonalField('fullName', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Professional Title</label>
        <input
          className={inputClass}
          placeholder="e.g. Frontend Developer"
          value={personalInfo.jobTitle}
          onChange={(e) =>
            updatePersonalField('jobTitle', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Email Address</label>
        <input
          type="email"
          className={inputClass}
          placeholder="ama@example.com"
          value={personalInfo.email}
          onChange={(e) =>
            updatePersonalField('email', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Phone Number</label>
        <input
          type="tel"
          className={inputClass}
          placeholder="+233 XX XXX XXXX"
          value={personalInfo.phone}
          onChange={(e) =>
            updatePersonalField('phone', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Location</label>
        <input
          className={inputClass}
          placeholder="e.g. Accra, Ghana"
          value={personalInfo.location}
          onChange={(e) =>
            updatePersonalField('location', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>LinkedIn Profile</label>
        <input
          className={inputClass}
          placeholder="https://linkedin.com/in/yourname"
          value={personalInfo.linkedin}
          onChange={(e) =>
            updatePersonalField('linkedin', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Portfolio / Website</label>
        <input
          className={inputClass}
          placeholder="https://yourwebsite.com"
          value={personalInfo.website}
          onChange={(e) =>
            updatePersonalField('website', e.target.value)
          }
        />
      </div>

      <div>
        <label className={labelClass}>Professional Summary</label>
        <textarea
          rows={5}
          className={inputClass}
          placeholder="Write a short introduction about your professional background, strengths and career goals..."
          value={personalInfo.summary}
          onChange={(e) =>
            updatePersonalField('summary', e.target.value)
          }
        />
        <p className="mt-1 text-xs text-slate-400">
          Briefly describe what you bring to an employer.
        </p>
      </div>
    </div>
  )

  const renderEducationSection = () => (
    <div className="space-y-5">
      <div>
        <h4 className="font-semibold text-slate-800">
          Education History
        </h4>
        <p className="mt-1 text-sm text-slate-500">
          Add your academic qualifications and training.
        </p>
      </div>

      {education.map((item, index) => (
        <div
          key={item.id}
          className="space-y-4 rounded-xl border border-slate-200 p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-700">
              Education {index + 1}
            </h4>
            <button
              type="button"
              onClick={() => removeEducation(item.id)}
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              aria-label="Remove education"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <div>
            <label className={labelClass}>Institution</label>
            <input
              className={inputClass}
              placeholder="e.g. University of Ghana"
              value={item.institution}
              onChange={(e) =>
                updateEducation(item.id, 'institution', e.target.value)
              }
            />
          </div>

          <div>
            <label className={labelClass}>Qualification / Degree</label>
            <input
              className={inputClass}
              placeholder="e.g. Bachelor of Science"
              value={item.qualification}
              onChange={(e) =>
                updateEducation(item.id, 'qualification', e.target.value)
              }
            />
          </div>

          <div>
            <label className={labelClass}>Field of Study</label>
            <input
              className={inputClass}
              placeholder="e.g. Computer Science"
              value={item.field}
              onChange={(e) =>
                updateEducation(item.id, 'field', e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Start Date</label>
              <input
                type="month"
                className={inputClass}
                value={item.startDate}
                onChange={(e) =>
                  updateEducation(item.id, 'startDate', e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>End Date</label>
              <input
                type="month"
                className={inputClass}
                value={item.endDate}
                onChange={(e) =>
                  updateEducation(item.id, 'endDate', e.target.value)
                }
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Description / Achievements
            </label>
            <textarea
              rows={3}
              className={inputClass}
              placeholder="Add relevant coursework, honors or achievements..."
              value={item.description}
              onChange={(e) =>
                updateEducation(item.id, 'description', e.target.value)
              }
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addEducation}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-300 py-4 text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
      >
        <Plus size={18} />
        Add Education
      </button>

      {education.length === 0 && (
        <p className="text-center text-sm text-slate-400">
          No education entries yet. Click above to add one.
        </p>
      )}
    </div>
  )

  const renderExperienceSection = () => (
    <div className="space-y-5">
      <div>
        <h4 className="font-semibold text-slate-800">
          Work Experience
        </h4>
        <p className="mt-1 text-sm text-slate-500">
          Include your previous and current professional roles.
        </p>
      </div>

      {experience.map((item, index) => (
        <div
          key={item.id}
          className="space-y-4 rounded-xl border border-slate-200 p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-700">
              Experience {index + 1}
            </h4>
            <button
              type="button"
              onClick={() => removeExperience(item.id)}
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              aria-label="Remove experience"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <div>
            <label className={labelClass}>Job Title</label>
            <input
              className={inputClass}
              placeholder="e.g. Software Developer"
              value={item.jobTitle}
              onChange={(e) =>
                updateExperience(item.id, 'jobTitle', e.target.value)
              }
            />
          </div>

          <div>
            <label className={labelClass}>Company</label>
            <input
              className={inputClass}
              placeholder="e.g. ABC Technologies"
              value={item.company}
              onChange={(e) =>
                updateExperience(item.id, 'company', e.target.value)
              }
            />
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input
              className={inputClass}
              placeholder="e.g. Accra, Ghana"
              value={item.location}
              onChange={(e) =>
                updateExperience(item.id, 'location', e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Start Date</label>
              <input
                type="month"
                className={inputClass}
                value={item.startDate}
                onChange={(e) =>
                  updateExperience(item.id, 'startDate', e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>End Date</label>
              <input
                type="month"
                className={inputClass}
                disabled={item.current}
                value={item.endDate}
                onChange={(e) =>
                  updateExperience(item.id, 'endDate', e.target.value)
                }
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={item.current}
              onChange={(e) =>
                updateExperience(item.id, 'current', e.target.checked)
              }
              className="h-4 w-4 accent-violet-600"
            />
            I currently work here
          </label>

          <div>
            <label className={labelClass}>
              Responsibilities / Achievements
            </label>
            <textarea
              rows={4}
              className={inputClass}
              placeholder="Describe your responsibilities and achievements..."
              value={item.description}
              onChange={(e) =>
                updateExperience(item.id, 'description', e.target.value)
              }
            />
            <p className="mt-1 text-xs text-slate-400">
              Use separate lines for different responsibilities.
            </p>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addExperience}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-300 py-4 text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
      >
        <Plus size={18} />
        Add Work Experience
      </button>

      {experience.length === 0 && (
        <p className="text-center text-sm text-slate-400">
          No work experience added yet. Click above to add one.
        </p>
      )}
    </div>
  )

  const renderSkillsSection = () => (
    <div className="space-y-5">
      <div>
        <h4 className="font-semibold text-slate-800">
          Your Skills
        </h4>
        <p className="mt-1 text-sm text-slate-500">
          Add skills that are relevant to the roles you are applying for.
        </p>
      </div>

      <form onSubmit={addSkill} className="flex gap-2">
        <input
          className={inputClass}
          placeholder="e.g. React, Communication, Excel"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
        />
        <button
          type="submit"
          disabled={!newSkill.trim()}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Add
        </button>
      </form>

      <div>
        <p className="mb-3 text-sm font-medium text-slate-700">
          Added Skills ({skills.length})
        </p>

        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-violet-500 hover:text-red-600"
                  aria-label={`Remove ${skill}`}
                >
                  <Trash2 size={14} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Wrench className="mx-auto mb-2 text-slate-400" size={25} />
            <p className="text-sm text-slate-500">
              No skills added yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Enter a skill above and click Add.
            </p>
          </div>
        )}
      </div>
    </div>
  )

  const previewStyles = {
    classic: {
      page: 'bg-white text-slate-900',
      header: 'border-b-2 border-violet-600 pb-5',
      name: 'text-slate-900',
      title: 'text-violet-600',
      contact: 'text-slate-500',
      divider: 'border-violet-600',
      section: 'text-violet-700',
      body: 'text-slate-600',
      skill: 'bg-slate-100 text-slate-700',
    },
    modern: {
      page: 'bg-white text-slate-900',
      header: 'rounded-lg bg-violet-700 p-6 text-white',
      name: 'text-white',
      title: 'text-violet-100',
      contact: 'text-violet-100',
      divider: 'border-violet-200',
      section: 'text-violet-700',
      body: 'text-slate-600',
      skill: 'bg-violet-50 text-violet-700',
    },
    minimal: {
      page: 'bg-white text-slate-900',
      header: 'border-b border-slate-300 pb-5',
      name: 'text-black',
      title: 'text-slate-600',
      contact: 'text-slate-500',
      divider: 'border-slate-800',
      section: 'text-slate-900',
      body: 'text-slate-600',
      skill: 'border border-slate-300 bg-white text-slate-700',
    },
  }

  const renderPreview = () => {
    const style = previewStyles[selectedTemplate]

    return (
      <div
        id="cv-preview"
        className={`mx-auto min-h-[700px] w-full min-w-[280px] max-w-[480px] p-7 shadow-sm sm:p-9 ${style.page}`}
      >
        <div className={style.header}>
          <h2 className={`break-words text-2xl font-bold ${style.name}`}>
            {personalInfo.fullName || 'Your Name'}
          </h2>

          <p className={`mt-1 break-words font-medium ${style.title}`}>
            {personalInfo.jobTitle || 'Professional Title'}
          </p>

          <div className={`mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs ${style.contact}`}>
            {personalInfo.email && (
              <span className="flex items-center gap-1">
                <Mail size={13} />
                {personalInfo.email}
              </span>
            )}

            {personalInfo.phone && (
              <span className="flex items-center gap-1">
                <Phone size={13} />
                {personalInfo.phone}
              </span>
            )}

            {personalInfo.location && (
              <span className="flex items-center gap-1">
                <MapPin size={13} />
                {personalInfo.location}
              </span>
            )}

            {personalInfo.linkedin && (
              <span className="flex items-center gap-1 break-all">
                <Globe size={13} />
                {personalInfo.linkedin}
              </span>
            )}

            {personalInfo.website && (
              <span className="flex items-center gap-1 break-all">
                <Globe size={13} />
                {personalInfo.website}
              </span>
            )}
          </div>
        </div>

        <div className={`my-6 border-t ${style.divider}`} />

        {personalInfo.summary && (
          <div className="mb-7">
            <h3 className={`mb-2 text-xs font-bold uppercase tracking-widest ${style.section}`}>
              Professional Summary
            </h3>
            <p className={`whitespace-pre-wrap text-xs leading-6 ${style.body}`}>
              {personalInfo.summary}
            </p>
          </div>
        )}

        <div className="mb-7">
          <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${style.section}`}>
            Work Experience
          </h3>

          {experience.length > 0 ? (
            <div className="space-y-4">
              {experience.map((item) => (
                <div key={item.id}>
                  <h4 className="text-sm font-bold text-slate-800">
                    {item.jobTitle || 'Job Title'}
                  </h4>
                  <p className={`mt-0.5 text-xs font-medium ${style.body}`}>
                    {[item.company, item.location].filter(Boolean).join(' · ')}
                  </p>

                  {(item.startDate || item.endDate || item.current) && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={11} />
                      {formatDate(item.startDate)} – {item.current ? 'Present' : formatDate(item.endDate)}
                    </p>
                  )}

                  {item.description && (
                    <p className={`mt-2 whitespace-pre-wrap text-xs leading-5 ${style.body}`}>
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Your work experience will appear here.
            </p>
          )}
        </div>

        <div className="mb-7">
          <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${style.section}`}>
            Education
          </h3>

          {education.length > 0 ? (
            <div className="space-y-4">
              {education.map((item) => (
                <div key={item.id}>
                  <h4 className="text-sm font-bold text-slate-800">
                    {item.qualification || 'Qualification'}
                  </h4>
                  <p className={`mt-0.5 text-xs font-medium ${style.body}`}>
                    {[item.institution, item.field].filter(Boolean).join(' · ')}
                  </p>

                  {(item.startDate || item.endDate) && (
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(item.startDate)} – {formatDate(item.endDate)}
                    </p>
                  )}

                  {item.description && (
                    <p className={`mt-2 whitespace-pre-wrap text-xs leading-5 ${style.body}`}>
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Your education will appear here.
            </p>
          )}
        </div>

        <div className="mb-7">
          <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${style.section}`}>
            Skills
          </h3>

          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className={`rounded-md px-2.5 py-1.5 text-xs ${style.skill}`}
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Your skills will appear here.
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-2.5 text-white">
              <FileText size={23} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              CV Maker
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:block">
              Untitled CV
            </span>

            <button
              type="button"
              onClick={downloadCV}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Download size={17} />
              Download CV
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-violet-600">
            Your career starts here
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Build your professional CV
          </h1>

          <p className="mt-2 text-slate-500">
            Create a CV that showcases your experience, skills and potential.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="min-h-[620px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">CV Editor</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Complete each section to build your CV.
                </p>
              </div>

              <Sparkles className="text-violet-500" size={24} />
            </div>

            {selectedSection ? (
              <div>
                <button
                  type="button"
                  onClick={() => setActiveSection(null)}
                  className="mb-6 flex items-center gap-2 text-sm font-medium text-violet-600 hover:text-violet-800"
                >
                  <ArrowLeft size={17} />
                  Back to all sections
                </button>

                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    {SelectedIcon && <SelectedIcon size={23} />}
                  </div>

                  <div>
                    <h3 className="font-bold">
                      {selectedSection.title}
                    </h3>
                    <p className="text-sm text-slate-500">
                      Add information to this section.
                    </p>
                  </div>
                </div>

                {activeSection === 'personal' && renderPersonalSection()}
                {activeSection === 'education' && renderEducationSection()}
                {activeSection === 'experience' && renderExperienceSection()}
                {activeSection === 'skills' && renderSkillsSection()}

                <p className="mt-5 text-xs text-green-600">
                  Your information is automatically saved in this browser.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sections.map((section) => {
                  const Icon = section.icon

                  return (
                    <button
                      type="button"
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className="group flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-violet-300 hover:bg-violet-50/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-violet-50 p-2.5 text-violet-600">
                          <Icon size={21} />
                        </div>

                        <div>
                          <h3 className="font-semibold">
                            {section.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {section.description}
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        size={19}
                        className="text-slate-400 group-hover:text-violet-600"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Live Preview</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your CV updates as you type.
                </p>
              </div>

              <Eye size={22} className="text-violet-600" />
            </div>

            <div className="mb-5">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Choose a CV template
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Switch designs and see your CV update instantly.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {templates.map((template) => (
                  <button
                    type="button"
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    aria-pressed={selectedTemplate === template.id}
                    className={`rounded-xl border p-3 text-left transition ${
                      selectedTemplate === template.id
                        ? 'border-violet-600 bg-violet-50 ring-1 ring-violet-600'
                        : 'border-slate-200 bg-white hover:border-violet-300'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">
                        {template.name}
                      </span>

                      {selectedTemplate === template.id && (
                        <Check size={15} className="text-violet-600" />
                      )}
                    </div>

                    <p className="text-[11px] leading-4 text-slate-500">
                      {template.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl bg-slate-100 p-4 sm:p-6">
              {renderPreview()}
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">
              {templates.find((template) => template.id === selectedTemplate)?.name} template · All sections update live
            </p>
          </section>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-slate-400">
        CV Maker · Build a CV you're proud of.
      </footer>
    </div>
  )
}

export default App
