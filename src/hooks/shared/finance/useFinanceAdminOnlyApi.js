import { useMemo } from 'react';
import { useAuth } from '../../../features/auth/useAuth';
import { mockFinanceAdminOnlyResponse } from '../../../data/mock/financeAdminOnly';
import { FINANCE_ADMIN_ONLY_USE_MOCK } from '../../../utils/helpers/constant';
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

// ONE DEFINITION PER ACTION: MOCK KEY, PHP ACTION, AND THE ROLE HANDLERS
const ACTION_DEFINITIONS = Object.freeze([
  {
    key: 'getPaymentItems',
    action: 'get_payment_items',
    admin: getAdminPaymentItems,
  },
  {
    key: 'createPaymentItem',
    action: 'create_payment_item',
    admin: createAdminPaymentItem,
  },
  {
    key: 'updatePaymentItem',
    action: 'update_payment_item',
    admin: updateAdminPaymentItem,
  },
  {
    key: 'setPaymentItemActive',
    action: 'set_payment_item_active',
    admin: setAdminPaymentItemActive,
  },
  {
    key: 'getHolyLandReport',
    action: 'get_holy_land_payment_report',
    admin: getAdminHolyLandPaymentReport,
  },
  {
    key: 'getAuditLog',
    action: 'get_finance_audit_logs',
    admin: getAdminFinanceAuditLogs,
    leader: getLeaderFinanceAuditLogs,
  },
  {
    key: 'recordJamaahPayment',
    action: 'record_jamaah_payment',
    admin: recordAdminJamaahPayment,
    leader: recordLeaderJamaahPayment,
  },
  {
    key: 'updateJamaahPayment',
    action: 'update_jamaah_payment',
    admin: updateAdminJamaahPayment,
    leader: updateLeaderJamaahPayment,
  },
  {
    key: 'verifyJamaahPayment',
    action: 'verify_jamaah_payment',
    admin: verifyAdminJamaahPayment,
    leader: verifyLeaderJamaahPayment,
  },
  {
    key: 'rejectJamaahPayment',
    action: 'reject_jamaah_payment',
    admin: rejectAdminJamaahPayment,
    leader: rejectLeaderJamaahPayment,
  },
  {
    key: 'overrideObligationStatus',
    action: 'override_obligation_status',
    admin: overrideAdminObligationStatus,
    leader: overrideLeaderObligationStatus,
  },
  {
    key: 'recordOrganizationTransaction',
    action: 'record_organization_transaction',
    admin: recordAdminOrganizationTransaction,
    leader: recordLeaderOrganizationTransaction,
  },
  {
    key: 'updateOrganizationTransaction',
    action: 'update_organization_transaction',
    admin: updateAdminOrganizationTransaction,
    leader: updateLeaderOrganizationTransaction,
  },
  {
    key: 'voidOrganizationTransaction',
    action: 'void_organization_transaction',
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
      if (FINANCE_ADMIN_ONLY_USE_MOCK) {
        return mockFinanceAdminOnlyResponse(definition.action, params, { role });
      }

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
 * While `FINANCE_ADMIN_ONLY_USE_MOCK` is `true` every key short-circuits to the
 * deterministic mock dispatcher; otherwise it calls the Admin or Leader client.
 * No axios instance is created here.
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
