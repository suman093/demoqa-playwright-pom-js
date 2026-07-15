const { test, expect } = require('@playwright/test');
const { PracticeFormPage } = require('../pages/PracticeFormPage');
const { ensureSampleProfileImage } = require('../utils/testDataGenerator');

test.describe('Scenario 06 — Student Registration Form Submission (Form Validation)', () => {
  /** @type {PracticeFormPage} */
  let formPage;
  let picturePath;

  const studentData = {
    firstName: 'Jane',
    lastName: 'Williams',
    email: 'jane.williams@test.com',
    gender: 'Female',
    mobile: '9876543210',
    dobDay: '01',
    dobMonth: 'January',
    dobYear: '2000',
    subject: 'C',
    subjectSelection: 'Computer Science',
    hobby: 'Reading',
    picturePath: '', // set in beforeEach
    address: '221B Baker Street, London',
    state: 'Haryana',
    city: 'Karnal',
  };

  test.beforeEach(async ({ page }) => {
    picturePath = ensureSampleProfileImage();
    studentData.picturePath = picturePath;

    formPage = new PracticeFormPage(page);
    await formPage.goto();
  });

  test('Submit button does not succeed while mandatory fields are empty', async () => {
    // Assertion: Submit button enabled only after mandatory fields (Name, Gender, Mobile) are filled
    await formPage.clickSubmit();

    // Native HTML5 validation should block submission -> modal must NOT appear
    expect(await formPage.isModalVisible()).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.firstNameInput)).toBeTruthy();
    expect(await formPage.isFieldInvalid(formPage.lastNameInput)).toBeTruthy();
    expect(await formPage.isFieldInvalid(formPage.mobileInput)).toBeTruthy();

    // Now fill only the mandatory fields and confirm they become valid
    await formPage.fillFirstName(studentData.firstName);
    await formPage.fillLastName(studentData.lastName);
    await formPage.selectGender(studentData.gender);
    await formPage.fillMobile(studentData.mobile);

    expect(await formPage.isFieldInvalid(formPage.firstNameInput)).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.lastNameInput)).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.mobileInput)).toBeFalsy();
  });

  test('End-to-end: fill, submit and verify confirmation modal', async () => {
    // Steps 2-13: populate every field of the form
    await formPage.fillFullForm(studentData);

    // Step 14: submit
    await formPage.clickSubmit();

    // Step 15: modal appears with expected title
    await expect(formPage.modal).toBeVisible();
    const title = await formPage.getModalTitleText();
    expect(title).toBe('Thanks for submitting the form');

    // Step 16 + Assertions: modal table matches exactly what was entered
    const tableData = await formPage.getModalTableData();

    expect(tableData['Student Name']).toBe(`${studentData.firstName} ${studentData.lastName}`);
    expect(tableData['Student Email']).toBe(studentData.email);
    expect(tableData['Gender']).toBe(studentData.gender);
    expect(tableData['Mobile']).toBe(studentData.mobile);

    // Assertion: Date displayed in "DD Month,YYYY" format, e.g. "01 January,2000"
    const expectedDob = `${studentData.dobDay} ${studentData.dobMonth},${studentData.dobYear}`;
    expect(tableData['Date of Birth']).toBe(expectedDob);
    expect(tableData['Date of Birth']).toMatch(/^\d{2} [A-Za-z]+,\d{4}$/);

    expect(tableData['Subjects']).toBe(studentData.subjectSelection);
    expect(tableData['Hobbies']).toBe(studentData.hobby);
    expect(tableData['Picture']).toBe('sample-profile.png');
    expect(tableData['Address']).toBe(studentData.address);
    expect(tableData['State and City']).toBe(`${studentData.state} ${studentData.city}`);

    // Step 17: close modal
    await formPage.closeModal();
    expect(await formPage.isModalVisible()).toBeFalsy();
  });
});
