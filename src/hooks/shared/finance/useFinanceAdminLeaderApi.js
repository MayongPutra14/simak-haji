import { useMemo } from 'react';
import { mockFinanceAdminLeaderResponse } from '../../../data/mock/financeAdminLeader';
import { useAuth } from '../../../features/auth/useAuth';
import {
  getAdminFinanceOverview,
  getAdminFinanceTransactionHistory,
  getAdminJamaahPaymentDetail,
  getAdminJamaahPaymentSummary,
  getAdminOrganizationFinance,
  getAdminZoneFinanceSummary,
} from '../../../utils/admin/api';
import { FINANCE_ADMIN_LEADER_USE_MOCK } from '../../../utils/helpers/constant';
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

// MOCK SHORTCUT — SAME ACTION NAMES, SAME PARAMS, NO AXIOS INSTANCE
const createMockActions = (role) =>
  Object.freeze({
    getOverview: (params) =>
      mockFinanceAdminLeaderResponse('get_finance_overview', {
        ...params,
        role,
      }),
    getJamaahPaymentSummary: (params) =>
      mockFinanceAdminLeaderResponse('get_jamaah_payment_summary', {
        ...params,
        role,
      }),
    getJamaahPaymentDetail: (params) =>
      mockFinanceAdminLeaderResponse('get_jamaah_payment_detail', {
        ...params,
        role,
      }),
    getOrganizationFinance: (params) =>
      mockFinanceAdminLeaderResponse('get_organization_finance', {
        ...params,
        role,
      }),
    getZoneFinanceSummary: (params) =>
      mockFinanceAdminLeaderResponse('get_zone_finance_summary', {
        ...params,
        role,
      }),
    getTransactionHistory: (params) =>
      mockFinanceAdminLeaderResponse('get_finance_transaction_history', {
        ...params,
        role,
      }),
  });

const MOCK_ADMIN_ACTIONS = createMockActions('admin');
const MOCK_LEADER_ACTIONS = createMockActions('leader');

const resolveRole = (rawRole) =>
  String(rawRole ?? '')
    .trim()
    .toLowerCase() === 'leader'
    ? 'leader'
    : 'admin';

/**
 * Role router for the shared Admin & Leader finance read actions.
 *
 * Returns the client matching the authenticated role. While
 * `FINANCE_ADMIN_LEADER_USE_MOCK` is true every action short-circuits to
 * `mockFinanceAdminLeaderResponse`, so flipping one flag swaps all six
 * actions without touching a component. No axios instance is created here.
 *
 * @returns {{role: 'admin' | 'leader', actions: object}}
 */
export const useFinanceAdminLeaderApi = () => {
  const { user } = useAuth();
  const role = resolveRole(user?.role);

  const actions = useMemo(() => {
    if (FINANCE_ADMIN_LEADER_USE_MOCK) {
      return role === 'leader' ? MOCK_LEADER_ACTIONS : MOCK_ADMIN_ACTIONS;
    }

    return role === 'leader' ? LEADER_ACTIONS : ADMIN_ACTIONS;
  }, [role]);

  return { role, actions };
};
