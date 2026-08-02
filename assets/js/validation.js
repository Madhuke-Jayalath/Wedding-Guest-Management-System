export const Validator = {
  isValidPhone: (phone) => {
    const phoneRegex = /^\+?[\d\s\-()]{9,15}$/;
    return phoneRegex.test(phone);
  },
  
  checkRequired: (obj, fields) => {
    for (let field of fields) {
      if (!obj[field] || obj[field].trim() === "") {
        return false;
      }
    }
    return true;
  }
};