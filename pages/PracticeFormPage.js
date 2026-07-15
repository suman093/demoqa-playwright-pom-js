const { expect } = require('@playwright/test');

/**
 * @typedef {'Male'|'Female'|'Other'} Gender
 * @typedef {'Sports'|'Reading'|'Music'} Hobby
 *
 * @typedef {Object} StudentData
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {Gender} gender
 * @property {string} mobile
 * @property {string} dobDay
 * @property {string} dobMonth
 * @property {string} dobYear
 * @property {string} subject
 * @property {string} subjectSelection
 * @property {Hobby} hobby
 * @property {string} picturePath
 * @property {string} address
 * @property {string} state
 * @property {string} city
 */

class PracticeFormPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    this.firstNameInput = page.locator('#firstName');
    this.lastNameInput = page.locator('#lastName');
    this.emailInput = page.locator('#userEmail');
    this.mobileInput = page.locator('#userNumber');
    this.dateOfBirthInput = page.locator('#dateOfBirthInput');
    this.subjectsInput = page.locator('#subjectsInput');
    this.uploadPictureInput = page.locator('#uploadPicture');
    this.currentAddressInput = page.locator('#currentAddress');
    this.stateDropdown = page.locator('#state');
    this.cityDropdown = page.locator('#city');
    this.submitButton = page.locator('#submit');

    this.modal = page.locator('.modal-content');
    this.modalTitle = page.locator('#example-modal-sizes-title-lg');
    this.modalTable = page.locator('.table-responsive tbody');
    this.modalCloseButton = page.locator('#closeLargeModal');

    // Ad elements that commonly overlap the form on demoqa.com
    this.adBanners = ['#fixedban', 'iframe[id^="google_ads"]', '.adsbygoogle'];
  }

  async goto() {
    await this.page.goto('/automation-practice-form');
    await expect(this.page.locator('.practice-form-wrapper')).toBeVisible();
    await this.removeAdOverlays();
  }

  /**
   * DemoQA regularly renders ad iframes/banners that intercept clicks
   * (e.g. covering the Submit button). We strip them out defensively.
   */
  async removeAdOverlays() {
    await this.page.evaluate((selectors) => {
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => el.remove());
      });
    }, this.adBanners);
  }

  async fillFirstName(value) {
    await this.firstNameInput.fill(value);
  }

  async fillLastName(value) {
    await this.lastNameInput.fill(value);
  }

  async fillEmail(value) {
    await this.emailInput.fill(value);
  }

  /** @param {Gender} gender */
  async selectGender(gender) {
    const map = {
      Male: 'gender-radio-1',
      Female: 'gender-radio-2',
      Other: 'gender-radio-3',
    };
    // The radio inputs are visually hidden; DemoQA uses <label for="..."> to trigger them
    await this.page.locator(`label[for="${map[gender]}"]`).click();
  }

  async fillMobile(value) {
    await this.mobileInput.fill(value);
  }

  async setDateOfBirth(day, month, year) {
    await this.dateOfBirthInput.click();
    await this.page.locator('.react-datepicker__month-select').selectOption({ label: month });
    await this.page.locator('.react-datepicker__year-select').selectOption(year);
    const dayLocator = this.page
      .locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)')
      .filter({ hasText: new RegExp(`^${parseInt(day, 10)}$`) });
    await dayLocator.click();
  }

  async enterSubject(typed, selection) {
    await this.subjectsInput.click();
    await this.subjectsInput.fill(typed);
    const option = this.page.locator('#subjectsContainer .subjects-auto-complete__option', {
      hasText: selection,
    });
    await option.first().waitFor({ state: 'visible' });
    await option.first().click();
  }

  /** @param {Hobby} hobby */
  async selectHobby(hobby) {
    const map = {
      Sports: 'hobbies-checkbox-1',
      Reading: 'hobbies-checkbox-2',
      Music: 'hobbies-checkbox-3',
    };
    await this.page.locator(`label[for="${map[hobby]}"]`).click();
  }

  async uploadPicture(filePath) {
    await this.uploadPictureInput.setInputFiles(filePath);
  }

  async fillCurrentAddress(value) {
    await this.currentAddressInput.fill(value);
  }

  async selectState(state) {
    await this.stateDropdown.click();
    await this.page.locator('#stateCity-wrapper #react-select-3-input').fill(state);
    await this.page.getByText(state, { exact: true }).click();
  }

  async selectCity(city) {
    await this.cityDropdown.click();
    await this.page.locator('#stateCity-wrapper #react-select-4-input').fill(city);
    await this.page.getByText(city, { exact: true }).click();
  }

  async clickSubmit() {
    await this.removeAdOverlays();
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.submitButton.click();
  }

  async isModalVisible() {
    return this.modal.isVisible().catch(() => false);
  }

  async getModalTitleText() {
    const text = await this.modalTitle.textContent();
    return text ? text.trim() : '';
  }

  /**
   * Reads the "Label -> Value" confirmation table shown in the success modal.
   * @returns {Promise<Record<string,string>>}
   */
  async getModalTableData() {
    const rows = this.modalTable.locator('tr');
    const count = await rows.count();
    const data = {};
    for (let i = 0; i < count; i++) {
      const cells = rows.nth(i).locator('td');
      const label = (await cells.nth(0).textContent())?.trim() ?? '';
      const value = (await cells.nth(1).textContent())?.trim() ?? '';
      data[label] = value;
    }
    return data;
  }

  async closeModal() {
    // Ad overlays can re-inject themselves after the modal opens, sitting
    // on top of the Close button and swallowing the click.
    await this.removeAdOverlays();
    await this.modalCloseButton.scrollIntoViewIfNeeded();

    try {
      await this.modalCloseButton.click({ timeout: 5000 });
    } catch {
      // Fall through to a more forceful approach below.
    }

    if (await this.modal.isVisible().catch(() => false)) {
      await this.removeAdOverlays();
      // Bypass coordinate-based clicking (which can still hit an overlay
      // sitting on top) by invoking the DOM click handler directly.
      await this.modalCloseButton.evaluate((el) => el.click());
    }

    if (await this.modal.isVisible().catch(() => false)) {
      // Last resort: Bootstrap modals also close on Escape.
      await this.page.keyboard.press('Escape');
    }

    await expect(this.modal).toBeHidden();
  }
  /**
   * Checks whether a required field is currently flagged invalid by the
   * browser's native HTML5 validation (used to prove Submit does not
   * succeed while mandatory fields are empty).
   */
  async isFieldInvalid(locator) {
    return locator.evaluate((el) => !el.checkValidity());
  }

  /**
   * High level convenience method: fills every field for a given
   * StudentData object in the order defined by the test scenario.
   * @param {StudentData} data
   */
  async fillFullForm(data) {
    await this.fillFirstName(data.firstName);
    await this.fillLastName(data.lastName);
    await this.fillEmail(data.email);
    await this.selectGender(data.gender);
    await this.fillMobile(data.mobile);
    await this.setDateOfBirth(data.dobDay, data.dobMonth, data.dobYear);
    await this.enterSubject(data.subject, data.subjectSelection);
    await this.selectHobby(data.hobby);
    await this.uploadPicture(data.picturePath);
    await this.fillCurrentAddress(data.address);
    await this.selectState(data.state);
    await this.selectCity(data.city);
  }
}

module.exports = { PracticeFormPage };
