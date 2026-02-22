export interface ValidationPolicy {
  validateStructuredOutput: boolean;
  validateProseDocuments: boolean;
}

export const defaultValidationPolicy: ValidationPolicy = {
  validateStructuredOutput: true,
  validateProseDocuments: false,
};
