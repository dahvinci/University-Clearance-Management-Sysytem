export interface StudentRegistrationValidationResult {
  isValid: boolean;
  error: string | null;
}

export function validateStudentRegistrationInput(input: {
  name: string;
  email: string;
  regNumber: string;
  phone: string;
}): StudentRegistrationValidationResult {
  const name = input.name.trim();
  const email = input.email.trim();
  const regNumber = input.regNumber.trim();
  const phone = input.phone.trim();

  if (!name) {
    return { isValid: false, error: 'Please enter your full name.' };
  }

  if (!/^[A-Za-z ]+$/.test(name)) {
    return { isValid: false, error: 'Name may only contain letters and spaces.' };
  }

  if (!regNumber) {
    return { isValid: false, error: 'Please enter your registration number.' };
  }

  if (!/^\d+$/.test(regNumber)) {
    return { isValid: false, error: 'Registration number must be numeric.' };
  }

  const regNumberValue = Number(regNumber);
  if (!Number.isInteger(regNumberValue) || regNumberValue < 1012785 || regNumberValue > 1069999) {
    return { isValid: false, error: 'Registration number must be between 1012785 and 1069999.' };
  }

  if (!email) {
    return { isValid: false, error: 'Please enter your email address.' };
  }

  const expectedEmail = `${regNumber}@jade.edu`;
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== expectedEmail.toLowerCase()) {
    return { isValid: false, error: `Please use the format ${expectedEmail}.` };
  }

  if (!phone) {
    return { isValid: false, error: 'Please enter your phone number.' };
  }

  if (!/^\d+$/.test(phone)) {
    return { isValid: false, error: 'Phone number must contain only integers.' };
  }

  if (!phone.startsWith('254')) {
    return { isValid: false, error: 'Phone number must start with 254.' };
  }

  if (phone.length > 12) {
    return { isValid: false, error: 'Phone number must be a maximum of 12 characters.' };
  }

  return { isValid: true, error: null };
}
