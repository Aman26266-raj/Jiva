import type { TrustedCustomerContext } from '../../core/types/agent-context.js';

type CaseOffer = NonNullable<TrustedCustomerContext['caseOffer']>;

export interface ParsedCaseOffer {
  caseOffer?: CaseOffer;
  invalidReason?: string;
}

/**
 * Treat the case offer as optional session enrichment. A stale Kai context
 * must never prevent the authenticated customer from starting a chat.
 */
export function parseSuppliedCaseOffer(suppliedOffer: unknown): ParsedCaseOffer {
  if (suppliedOffer === undefined) return {};
  if (!suppliedOffer || typeof suppliedOffer !== 'object') {
    return { invalidReason: 'offer is not an object' };
  }

  const offer = suppliedOffer as Record<string, unknown>;
  const cases = Array.isArray(offer.cases)
    ? offer.cases.slice(0, 5).flatMap((entry: unknown): CaseOffer['cases'] => {
      if (!entry || typeof entry !== 'object') return [];
      const value = entry as Record<string, unknown>;
      const caseNumber = typeof value.caseNumber === 'string'
        ? value.caseNumber.trim().slice(0, 80)
        : '';
      const caseId = typeof value.caseId === 'string'
        ? value.caseId.trim().slice(0, 120)
        : '';
      const subject = typeof value.subject === 'string'
        ? value.subject.trim().slice(0, 160)
        : null;
      return caseNumber ? [{ ...(caseId ? { caseId } : {}), caseNumber, subject }] : [];
    })
    : [];
  const status = offer.status;
  const selectedCaseNumber = typeof offer.selectedCaseNumber === 'string'
    ? offer.selectedCaseNumber.trim().slice(0, 80)
    : undefined;
  const selectedIsOffered = selectedCaseNumber
    ? cases.some((item) => item.caseNumber === selectedCaseNumber)
    : false;

  if (status !== 'pending' && status !== 'accepted') {
    return { invalidReason: 'unsupported offer status' };
  }
  if (cases.length === 0) {
    return { invalidReason: 'offer contains no cases' };
  }
  if (status === 'accepted' && !selectedIsOffered) {
    return { invalidReason: 'selected case is no longer offered' };
  }

  return {
    caseOffer: {
      status,
      cases,
      ...(selectedCaseNumber ? { selectedCaseNumber } : {}),
    },
  };
}
