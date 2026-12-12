const normalizeFaqs = value => {
  const errors = [];
  let faqs = value;

  if (typeof faqs === 'string') {
    try {
      faqs = JSON.parse(faqs);
    } catch (error) {
      return { faqs: [], errors: ['faqs must be a valid JSON array'] };
    }
  }

  if (!Array.isArray(faqs)) {
    return { faqs: [], errors: ['faqs must be an array'] };
  }

  const normalizedFaqs = faqs.map((faq, index) => {
    if (!faq || typeof faq !== 'object' || Array.isArray(faq)) {
      errors.push(`faqs[${index}] must be an object`);
      return null;
    }

    const question = typeof faq.question === 'string' ? faq.question.trim() : '';
    const answer = typeof faq.answer === 'string' ? faq.answer.trim() : '';
    if (!question) errors.push(`faqs[${index}].question is required`);
    if (!answer) errors.push(`faqs[${index}].answer is required`);

    const normalizedFaq = { question, answer };

    if (faq.faqID !== undefined && faq.faqID !== '') {
      const faqID = Number(faq.faqID);
      if (!Number.isFinite(faqID)) {
        errors.push(`faqs[${index}].faqID must be a valid number`);
      } else {
        normalizedFaq.faqID = faqID;
      }
    }

    if (faq.displayOrder !== undefined && faq.displayOrder !== '') {
      const displayOrder = Number(faq.displayOrder);
      if (!Number.isFinite(displayOrder)) {
        errors.push(`faqs[${index}].displayOrder must be a valid number`);
      } else {
        normalizedFaq.displayOrder = displayOrder;
      }
    }

    if (faq.isActive !== undefined) {
      if (faq.isActive === true || faq.isActive === 'true') {
        normalizedFaq.isActive = true;
      } else if (faq.isActive === false || faq.isActive === 'false') {
        normalizedFaq.isActive = false;
      } else {
        errors.push(`faqs[${index}].isActive must be a boolean`);
      }
    }

    return normalizedFaq;
  }).filter(Boolean);

  return { faqs: normalizedFaqs, errors };
};

module.exports = normalizeFaqs;
