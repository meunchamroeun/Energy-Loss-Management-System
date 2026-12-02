# Energy-Loss-Management-System

# ELMS UI Prototype — OMMD › Loss Management

ELMS គឺជា Module របស់ OMMD។ Prototype នេះបង្ហាញ Menu «Loss Management» ក្នុង OMMD តាមទំព័រសិក្សា **ELMS-Study-v4** (២ ធ្នូ ២០២៦)។

## បើក
បើក `index.html` ដោយផ្ទាល់ក្នុង Browser (គ្មាន Build)។ Login OMMD (Prototype)៖ ឈ្មោះណាក៏បាន ពាក្យសម្ងាត់ `edc1234`។

## រចនាសម្ព័ន្ធ (ដូច Sample EDC-LMS)
- `assets/css/` — `themes.css`, `main.css`, `components.css` (ពី Sample) និង `elms.css` (ថ្មី)
- `js/core/` — storage, i18n (ខ្មែរ/English), theme (ពន្លឺ/ងងឹត), router
- `js/services/` — auth (ជំនួស Login OMMD), data (ទិន្នន័យគំរូប្រចាំខែ), export (CSV)
- `js/components/` — sidebar, top-bar, chart, modal, toast, ui
- `js/screens/` — login, dashboard, generation, …

## ទិន្នន័យ
- ទិន្នន័យប្រចាំខែ (មករា–តុលា ២០២៦)។ ខែដំបូងពេលបើក៖ កញ្ញា ២០២៦ (L1–L5 មានទិន្នន័យ)។ ថ្ងៃកត់ Loss៖ ចុងខែ ២៤:០០។
- តួលេខពីការសិក្សាមានស្លាក «តួលេខពីការសិក្សា» ជាមួយផ្នែកយោង។ តួលេខផ្សេងទៀតមានស្លាក «ទិន្នន័យគំរូ»។
- តម្លៃនីមួយៗមានស្ថានភាពទិន្នន័យ (វាស់ដោយនាឡិកាស្ទង់ · ប៉ាន់ស្មានដោយប្រព័ន្ធ · បញ្ចូលដោយដៃ · បាត់ទិន្នន័យ)។ តម្លៃទទេមិនបង្ហាញជា 0% ទេ។

## ស្ថានភាពការងារ
| Menu | ស្ថានភាព |
|---|---|
| Shell (Sidebar, Top bar, Login OMMD) | ✓ ជំហានទី ១ |
| Dashboard (Energy balance) | ✓ ជំហានទី ១ |
| ផលិតកម្ម | ✓ ជំហានទី ១ |
| បញ្ជូន (៧ ទំព័រ) | ✓ ជំហានទី ២ |
| ការកំណត់ · ទិន្នន័យនាឡិកាស្ទង់ · ចែកចាយ · Energy balance · ទិន្នន័យ Billing | ជំហានបន្ទាប់ |

## ចំណុចត្រូវបញ្ជាក់
- តួលេខបញ្ជូនខែតុលា ២០២៦៖ ផ្នែកទាំងបួន = 2.68% (47,934,406 kWh) ខុសពីសរុបក្នុងលិខិត 2.58% (45,993,396 kWh)។ Prototype ប្រើផលបូកផ្នែក។
- Diagram ខ្សែតែមួយ GS‑X គូរពីតារាង GS ខែតុលា ២០២៥ ព្រោះមិនទាន់ទទួល .vsdx (TF‑10)។ ឈ្មោះ GS នៃតារាងនោះមិនមានក្នុងការសិក្សា។
- L1 = Line Loss (GS ទៅ GS), L2 = Loss ក្នុង GS (ត្រង់ស្វូ និង busbar) — ការសន្មតសម្រាប់ Prototype។
