# Sehat Saathi (صحت ساتھی)

**Jo bol nahi sakta, us ki awaaz. / A voice for those who cannot speak.**

Built for the **CPS'26 Hackathon**, domain: **MedTech, Health and Wellbeing**.

---

## Problem
Patients who cannot speak or hear struggle to explain their pain to a doctor. In an emergency, people forget first-aid steps and emergency numbers. Medical reports get lost or scattered.

## Solution
A bilingual (English/Urdu) web app that helps a patient communicate with a doctor, gives offline emergency guidance, and keeps medical records in one timeline. The patient always confirms what the app understood. The app never diagnoses.

---

## Live Demo
- **Link:** https://NoorulHudaImran209.github.io/Hackathon-CPS-26-/
- **QR code:** `qr.png` (add after deployment)
- **Guest login:** Not needed, no sign-up

---

## Features

| Feature | What it does | Status |
| :--- | :--- | :--- |
| **Home, language toggle, SOS** | English/Urdu, one-tap call to Rescue 1122 | Done |
| **Ishara Samjho** | Simple gestures and 5 PSL signs (beta) shown as text and pictures; patient confirms | Planned |
| **Emergency guide** | Step-by-step first aid in text and voice, works offline | Planned |
| **Medical records** | Photos of reports and prescriptions, oldest to newest, text read from printed reports | Planned |
| **Doctor to patient** | Ready questions as large text and pictures | Planned |
| **Medicine check** | Warns when two of 10 listed medicines share an ingredient; points to DRAP's Mehfooz Dawa app for authenticity | Planned |
| **Physiotherapy** | Camera counts reps and checks angle for two gentle seated arm exercises; a physiotherapist sets the targets | Planned |
| **Medical card** | QR with blood group and allergies | Planned |



---

## Privacy and Permissions
- Records and settings stay on the user's own device. Nothing is uploaded to a server.
- The camera is requested only for gesture, sign and exercise features. The microphone is requested only for voice input, if added.
- No trackers, no ads, no forced downloads.

## Limitations
- Not a medical device. It does not diagnose and does not replace a doctor.
- Sign recognition is a beta with a small vocabulary.
- Calling 1122 needs a mobile signal.

## Setup
Open `index.html` in a browser, or enable GitHub Pages (**Settings > Pages > Deploy from branch `main`, folder `/`**).

## Disclosures
- **AI tools:** Claude (Anthropic) assisted with planning and code. All code was reviewed and committed by the team members.
- **Boilerplate:** None declared yet.
- **Major libraries:** MediaPipe and Tesseract.js (add when used). PSL data from the open `sign-language-translator` datasets (check license before use).
- **Secrets:** No API keys are stored in this repository.

## Team
- Noor ul Huda Imran
- Hadia Saleem
- Ayesha Kausar
