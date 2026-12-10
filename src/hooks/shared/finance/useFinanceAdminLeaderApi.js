import { useMemo } from 'react';
import { useAuth } from '../../../features/auth/useAuth';
import {
  getAdminFinanceOverview,
  getAdminFinanceTransactionHistory,
  getAdminJamaahPaymentDetail,
  getAdminJamaahPaymentSummary,
  getAdminOrganizationFinance,
  getAdminZoneFinanceSummary,
} from '../../../utils/admin/api';
import {
  getLeaderFinanceOverview,
  getLeaderFinanceTransactionHistory,
  getLeaderJamaahPaymentDetail,
  getLeaderJamaahPaymentSummary,
  getLeaderOrganizationFinance,
  getLeaderZoneFinanceSummary,
} from '../../../utils/leader/api';

// ONE ACTION SET PER ROLE — THE PHP SESSION DECIDES THE SCOPE, NEVER THE BODY
const ADMIN_ACTIONS = Object.freeze({
  getOverview: getAdminFinanceOverview,
  getJamaahPaymentSummary: getAdminJamaahPaymentSummary,
  getJamaahPaymentDetail: getAdminJamaahPaymentDetail,
  getOrganizationFinance: getAdminOrganizationFinance,
  getZoneFinanceSummary: getAdminZoneFinanceSummary,
  getTransactionHistory: getAdminFinanceTransactionHistory,
});

const LEADER_ACTIONS = Object.freeze({
  getOverview: getLeaderFinanceOverview,
  getJamaahPaymentSummary: getLeaderJamaahPaymentSummary,
  getJamaahPaymentDetail: getLeaderJamaahPaymentDetail,
  getOrganizationFinance: getLeaderOrganizationFinance,
  getZoneFinanceSummary: getLeaderZoneFinanceSummary,
  getTransactionHistory: getLeaderFinanceTransactionHistory,
});

const resolveRole = (rawRole) =>
  String(rawRole ?? '')
    .trim()
    .toLowerCase() === 'leader'
    ? 'leader'
    : 'admin';

/**
 * Role router for the shared Admin & Leader finance read actions.
 *
 * Returns the client matching the authenticated role, so every hook sends the
 * same params through `src/utils/admin/api.js` or `src/utils/leader/api.js`.
 * No axios instance is created here.
 *
 * @returns {{role: 'admin' | 'leader', actions: object}}
 */
export const useFinanceAdminLeaderApi = () => {
  const { user } = useAuth();
  const role = resolveRole(user?.role);

  const actions = useMemo(
    () => (role === 'leader' ? LEADER_ACTIONS : ADMIN_ACTIONS),
    [role],
  );

  return { role, actions };
};
