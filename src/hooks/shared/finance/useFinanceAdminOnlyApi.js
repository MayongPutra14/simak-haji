import { useMemo } from 'react';
import { useAuth } from '../../../features/auth/useAuth';
import {
  createAdminPaymentItem,
  getAdminFinanceAuditLogs,
  getAdminHolyLandPaymentReport,
  getAdminPaymentItems,
  overrideAdminObligationStatus,
  recordAdminJamaahPayment,
  recordAdminOrganizationTransaction,
  rejectAdminJamaahPayment,
  setAdminPaymentItemActive,
  updateAdminJamaahPayment,
  updateAdminOrganizationTransaction,
  updateAdminPaymentItem,
  verifyAdminJamaahPayment,
  voidAdminOrganizationTransaction,
} from '../../../utils/admin/api';
import {
  getLeaderFinanceAuditLogs,
  overrideLeaderObligationStatus,
  recordLeaderJamaahPayment,
  recordLeaderOrganizationTransaction,
  rejectLeaderJamaahPayment,
  updateLeaderJamaahPayment,
  updateLeaderOrganizationTransaction,
  verifyLeaderJamaahPayment,
  voidLeaderOrganizationTransaction,
} from '../../../utils/leader/api';

// ONE DEFINITION PER ACTION: SHARED KEY AND THE ROLE HANDLERS
const ACTION_DEFINITIONS = Object.freeze([
  {
    key: 'getPaymentItems',
    admin: getAdminPaymentItems,
  },
  {
    key: 'createPaymentItem',
    admin: createAdminPaymentItem,
  },
  {
    key: 'updatePaymentItem',
    admin: updateAdminPaymentItem,
  },
  {
    key: 'setPaymentItemActive',
    admin: setAdminPaymentItemActive,
  },
  {
    key: 'getHolyLandReport',
    admin: getAdminHolyLandPaymentReport,
  },
  {
    key: 'getAuditLog',
    admin: getAdminFinanceAuditLogs,
    leader: getLeaderFinanceAuditLogs,
  },
  {
    key: 'recordJamaahPayment',
    admin: recordAdminJamaahPayment,
    leader: recordLeaderJamaahPayment,
  },
  {
    key: 'updateJamaahPayment',
    admin: updateAdminJamaahPayment,
    leader: updateLeaderJamaahPayment,
  },
  {
    key: 'verifyJamaahPayment',
    admin: verifyAdminJamaahPayment,
    leader: verifyLeaderJamaahPayment,
  },
  {
    key: 'rejectJamaahPayment',
    admin: rejectAdminJamaahPayment,
    leader: rejectLeaderJamaahPayment,
  },
  {
    key: 'overrideObligationStatus',
    admin: overrideAdminObligationStatus,
    leader: overrideLeaderObligationStatus,
  },
  {
    key: 'recordOrganizationTransaction',
    admin: recordAdminOrganizationTransaction,
    leader: recordLeaderOrganizationTransaction,
  },
  {
    key: 'updateOrganizationTransaction',
    admin: updateAdminOrganizationTransaction,
    leader: updateLeaderOrganizationTransaction,
  },
  {
    key: 'voidOrganizationTransaction',
    admin: voidAdminOrganizationTransaction,
    leader: voidLeaderOrganizationTransaction,
  },
]);

const resolveRole = (rawRole) =>
  String(rawRole ?? '')
    .trim()
    .toLowerCase() === 'leader'
    ? 'leader'
    : 'admin';

// LEADER NEVER SENDS `zone`: THE PHP SESSION RESOLVES IT
const stripZone = (params) => {
  const { zone: _zone, ...rest } = params;

  return rest;
};

const buildAction =
  (definition, role) =>
    async (params = {}) => {
      const handler = role === 'leader' ? definition.leader : definition.admin;

      // ADMIN-ONLY ACTIONS HAVE NO LEADER COUNTERPART (CONTRACT §1.3)
      if (!handler) {
        return {
          status: 'failed',
          message: 'Aksi ini hanya dapat diakses oleh admin.',
        };
      }

      return handler(role === 'leader' ? stripZone(params) : params);
    };

/**
 * Role router for every Phase 2 finance action (admin-only reads, the shared
 * audit read, and the eight mutations).
 *
 * Every key calls the Admin or Leader client directly; the mock gate has been
 * removed for the live-API swap. No axios instance is created here.
 *
 * @returns {{role: 'admin' | 'leader', actions: object}}
 */
export const useFinanceAdminOnlyApi = () => {
  const { user } = useAuth();
  const role = resolveRole(user?.role);

  const actions = useMemo(
    () =>
      Object.freeze(
        ACTION_DEFINITIONS.reduce((accumulator, definition) => {
          accumulator[definition.key] = buildAction(definition, role);

          return accumulator;
        }, {}),
      ),
    [role],
  );

  return { role, actions };
};
