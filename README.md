# DemoQA Student Registration — Playwright POM Automation (JavaScript)

Automates **Scenario 06 — Student Registration Form Submission (Form Validation)**
on https://demoqa.com/automation-practice-form using Playwright + JavaScript,
Page Object Model (POM) design.

## Folder Structure

```
demoqa-playwright-pom-js/
├── package.json
├── playwright.config.js
├── pages/
│   └── PracticeFormPage.js       # POM: locators + actions for the practice form
├── tests/
│   └── studentRegistration.spec.js  # Test spec (E2E flow + assertions)
├── utils/
│   └── testDataGenerator.js      # Generates a dummy profile image for upload
├── test-data/
│   └── sample-profile.png        # Auto-generated at test runtime
└── README.md
```

## Step-wise Setup

1. **Install Node.js** (v18+ recommended).

2. **Initialize the project** (if not already):
   ```bash
   npm init -y
   ```

3. **Install Playwright**:
   ```bash
   npm install -D @playwright/test
   npx playwright install --with-deps
   ```

4. **Copy the files** from this project into your working directory,
   preserving the folder structure above.

## What Is Automated (mapped to the scenario steps)

| Step # | Action | Implemented in |
|---|---|---|
| 1 | Navigate to practice form | `PracticeFormPage.goto()` |
| 2-4 | First Name, Last Name, Email | `fillFirstName / fillLastName / fillEmail` |
| 5 | Gender radio | `selectGender()` |
| 6 | Mobile number | `fillMobile()` |
| 7 | Date of Birth via date picker | `setDateOfBirth()` |
| 8 | Subject autocomplete | `enterSubject()` |
| 9 | Hobby checkbox | `selectHobby()` |
| 10 | Upload profile picture | `uploadPicture()` |
| 11 | Current Address | `fillCurrentAddress()` |
| 12-13 | State / City dropdown | `selectState() / selectCity()` |
| 14 | Submit | `clickSubmit()` |
| 15-16 | Verify modal title + table data | `getModalTitleText() / getModalTableData()` |
| 17 | Close modal | `closeModal()` |

## Assertions Handled

- **Submit button / mandatory fields** — DemoQA does not literally disable
  the Submit button; instead it relies on native HTML5 `required` validation.
  The test `Submit button does not succeed while mandatory fields are empty`
  proves the form is rejected (no confirmation modal, fields report
  `:invalid`) until Name, Gender and Mobile are filled.
- **Modal displays exact values entered for all fields** — verified row by
  row against the `studentData` used to fill the form.
- **Date displayed in `DD Month,YYYY` format** — verified both with an exact
  string match and a regex (`/^\d{2} [A-Za-z]+,\d{4}$/`).

## Run Commands

Run all tests (headless):
```bash
npx playwright test
```

Run in headed (visible browser) mode:
```bash
npx playwright test --headed
```

Run a single spec file:
```bash
npx playwright test tests/studentRegistration.spec.js
```

Debug mode (step through with Playwright Inspector):
```bash
npx playwright test --debug
```

View the HTML report after a run:
```bash
npx playwright show-report
```

## Notes

- Ad banners/iframes on demoqa.com sometimes overlap form elements
  (e.g. the Submit button). `removeAdOverlays()` in the POM strips these
  out before critical interactions.
- A tiny placeholder PNG is generated automatically at
  `test-data/sample-profile.png` so the "sample image file available for
  upload" pre-condition is always satisfied — swap in a real image path
  if you prefer.
- This has not been executed in this environment (no network access here) —
  see setup instructions above to run it locally.
